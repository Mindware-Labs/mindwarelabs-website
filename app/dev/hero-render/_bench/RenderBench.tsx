"use client";

import { useEffect, useRef } from "react";
import { DURATION, FPS, FRAMINGS, createHeroScene } from "../_scene/scene";
import { muxMp4, type ColorInfo, type Sample } from "../_scene/mp4";

type Preset = keyof typeof FRAMINGS;

const SIZES: Record<Preset, { width: number; height: number }> = {
  wide: { width: 1600, height: 1000 },
  square: { width: 720, height: 720 },
  stage: { width: 1920, height: 960 },
  squareHd: { width: 1080, height: 1080 },
};

type Bench = {
  frame: (t: number) => void;
  savePng: (name: string) => Promise<unknown>;
  saveWebp: (name: string, quality?: number) => Promise<unknown>;
  bake: (opts: { name: string; codec: string; bitrate: number; keyEvery?: number }) => Promise<unknown>;
  sample: (points: [number, number][]) => number[][];
};

declare global {
  interface Window {
    __heroBench?: (preset: Preset, supersample?: number) => Promise<Bench>;
  }
}

const PRIMARIES: Record<string, number> = { bt709: 1, bt470bg: 5, smpte170m: 6 };
const TRANSFER: Record<string, number> = { bt709: 1, smpte170m: 6, "iec61966-2-1": 13 };
const MATRIX: Record<string, number> = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };

async function post(name: string, blob: Blob) {
  const res = await fetch(`/dev/hero-render/save?name=${encodeURIComponent(name)}`, { method: "POST", body: blob });
  return res.json();
}

function createBench(preset: Preset, supersample: number): Bench {
  const { width, height } = SIZES[preset];
  const gl = document.createElement("canvas");
  const scene = createHeroScene(gl, { width: width * supersample, height: height * supersample, framing: FRAMINGS[preset] });
  const out = document.getElementById("bench-out") as HTMLCanvasElement;
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const frame = (t: number) => {
    scene.renderAt(t);
    ctx.drawImage(gl, 0, 0, width, height);
  };

  const toBlob = (type: string, quality?: number) =>
    new Promise<Blob>((resolve) => out.toBlob((b) => resolve(b!), type, quality));

  return {
    frame,
    savePng: async (name) => post(name, await toBlob("image/png")),
    saveWebp: async (name, quality = 0.9) => post(name, await toBlob("image/webp", quality)),
    sample: (points) => points.map(([x, y]) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3))),
    bake: async ({ name, codec, bitrate, keyEvery = 90 }) => {
      const samples: Sample[] = [];
      let avcC: Uint8Array | null = null;
      let color: ColorInfo | undefined;
      let colorRaw: unknown = null;
      const encoder = new VideoEncoder({
        output: (chunk, meta) => {
          const data = new Uint8Array(chunk.byteLength);
          chunk.copyTo(data);
          samples.push({ data, key: chunk.type === "key" });
          const desc = meta?.decoderConfig?.description;
          if (desc) {
            avcC = ArrayBuffer.isView(desc)
              ? new Uint8Array(desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength))
              : new Uint8Array(desc as ArrayBuffer);
          }
          const cs = meta?.decoderConfig?.colorSpace;
          if (cs && cs.primaries && cs.transfer && cs.matrix) {
            colorRaw = cs;
            color = {
              primaries: PRIMARIES[cs.primaries] ?? 1,
              transfer: TRANSFER[cs.transfer] ?? 1,
              matrix: MATRIX[cs.matrix] ?? 1,
              fullRange: !!cs.fullRange,
            };
          }
        },
        error: (e) => console.error(e),
      });
      encoder.configure({
        codec,
        width,
        height,
        bitrate,
        framerate: FPS,
        bitrateMode: "variable",
        latencyMode: "quality",
        avc: { format: "avc" },
      });
      const total = Math.round(DURATION * FPS);
      const started = performance.now();
      for (let i = 0; i < total; i++) {
        frame(i / FPS);
        const vf = new VideoFrame(out, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
        encoder.encode(vf, { keyFrame: i % keyEvery === 0 });
        vf.close();
        if (encoder.encodeQueueSize > 6) {
          await new Promise((r) => encoder.addEventListener("dequeue", r, { once: true }));
        }
      }
      await encoder.flush();
      encoder.close();
      if (!avcC) throw new Error("sin avcC");
      const mp4 = muxMp4({ samples, avcC, width, height, fps: FPS, color });
      const saved = await post(name, new Blob([mp4 as BlobPart], { type: "video/mp4" }));
      return {
        saved,
        frames: samples.length,
        keyframes: samples.filter((s) => s.key).length,
        colorRaw,
        seconds: Math.round(performance.now() - started) / 1000,
      };
    },
  };
}

export function RenderBench() {
  const cache = useRef(new Map<string, Bench>());

  useEffect(() => {
    window.__heroBench = async (preset, supersample = 2) => {
      const key = `${preset}-${supersample}`;
      let bench = cache.current.get(key);
      if (!bench) {
        bench = createBench(preset, supersample);
        cache.current.set(key, bench);
      }
      return bench;
    };
    return () => {
      delete window.__heroBench;
    };
  }, []);

  return (
    <main className="page-container py-section">
      <h1 className="text-title">Banco de render del hero</h1>
      <p className="text-body-sm text-muted-foreground">Desde la consola: await window.__heroBench(preset)</p>
      <canvas id="bench-out" className="mt-6 h-auto w-full border border-border" />
    </main>
  );
}
