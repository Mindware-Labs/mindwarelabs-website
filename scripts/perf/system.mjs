/* Lo que gasta el equipo, visto desde fuera de la página: procesador de cada
   proceso de Chrome y, en Windows, tiempo ocupado y memoria de la gráfica. */

import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

/* Un solo PowerShell para toda la medición: arrancarlo cada vez tarda más que
   la consulta. */
const script = `
while ($null -ne ($target = [Console]::In.ReadLine())) {
  $busy = 0; $dedicated = 0
  Get-CimInstance -Query "SELECT RunningTime FROM Win32_PerfRawData_GPUPerformanceCounters_GPUEngine WHERE Name LIKE 'pid_$($target)_%'" | ForEach-Object { $busy += $_.RunningTime }
  Get-CimInstance -Query "SELECT DedicatedUsage FROM Win32_PerfRawData_GPUPerformanceCounters_GPUProcessMemory WHERE Name LIKE 'pid_$($target)_%'" | ForEach-Object { $dedicated += $_.DedicatedUsage }
  [Console]::Out.WriteLine("$busy $dedicated $([DateTime]::UtcNow.Ticks)")
}`;

export function gpuMeter() {
  if (process.platform !== "win32") return { read: async () => null, stop() {} };
  const shell = spawn("powershell", ["-NoProfile", "-Command", script], { stdio: ["pipe", "pipe", "ignore"] });
  const lines = createInterface({ input: shell.stdout })[Symbol.asyncIterator]();
  return {
    /* Milisegundos ocupada desde que nació el proceso, memoria en bytes y hora. */
    async read(process_) {
      shell.stdin.write(`${process_}\n`);
      const { value } = await lines.next();
      const [busy, dedicated, ticks] = value.split(" ").map(Number);
      return { busy: busy / 1e4, dedicated, at: ticks / 1e4 };
    },
    stop() { shell.stdin.end(); shell.kill(); },
  };
}

/* Segundos de procesador por tipo de proceso. */
export async function processes(browser) {
  const { processInfo } = await browser.send("SystemInfo.getProcessInfo");
  const sum = (type) => processInfo.filter((one) => one.type === type).reduce((total, { cpuTime }) => total + cpuTime, 0);
  return { browser: sum("browser"), renderer: sum("renderer"), gpu: sum("GPU"), gpuId: processInfo.find(({ type }) => type === "GPU")?.id };
}

export async function metrics(page) {
  const { metrics: list } = await page.send("Performance.getMetrics");
  return Object.fromEntries(list.map(({ name, value }) => [name, value]));
}

/* Gasto durante `seconds` sin tocar nada. */
export async function spent({ browser, page, gpu }, seconds, action = () => new Promise((done) => setTimeout(done, seconds * 1000))) {
  const { gpuId } = await processes(browser);
  const graphics = await gpu.read(gpuId);
  const [before, was, asked, drawn] = [await processes(browser), await metrics(page), await page.run(() => window.__perf.asked), await drawsOf(page)];
  const from = performance.now();
  await action();
  const time = (performance.now() - from) / 1000;
  const [after, now, askedNow, drawnNow] = [await processes(browser), await metrics(page), await page.run(() => window.__perf.asked), await drawsOf(page)];
  const later = await gpu.read(gpuId);
  const share = (value) => round(100 * value / time);
  return {
    seconds: round(time),
    cpu: { renderer: share(after.renderer - before.renderer), gpu: share(after.gpu - before.gpu), browser: share(after.browser - before.browser) },
    main: share(now.TaskDuration - was.TaskDuration),
    script: share(now.ScriptDuration - was.ScriptDuration),
    styles: round((now.RecalcStyleCount - was.RecalcStyleCount) / time),
    layouts: round((now.LayoutCount - was.LayoutCount) / time),
    frames: round((askedNow - asked) / time),
    draws: drawn === null ? null : round((drawnNow - drawn) / time),
    gpu: graphics && { busy: round(100 * (later.busy - graphics.busy) / (later.at - graphics.at)), megabytes: round(later.dedicated / 2 ** 20) },
  };
}

const drawsOf = (page) => page.run(() => window.__tally ? window.__tally().reduce((sum, { draws }) => sum + draws, 0) : null);

export const round = (value, places = 1) => Math.round(value * 10 ** places) / 10 ** places;
