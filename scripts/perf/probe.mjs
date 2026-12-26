/* Lo que se inyecta en la página antes de cargarla. Solo existe durante la
   medición: la aplicación no lleva nada de esto. */

/* Métricas de carga, tareas largas y ritmo de fotogramas. */
export function watch() {
  const log = { lcp: 0, lcpOf: "", lcpUrl: "", cls: 0, shifts: [], long: [], loaf: [], events: [], frames: [], asked: 0, clicks: 0 };
  window.__perf = log;
  const see = (type, each, options = {}) => {
    try { new PerformanceObserver((list) => list.getEntries().forEach(each)).observe({ type, buffered: true, ...options }); } catch { /* No existe en este navegador. */ }
  };
  const nameOf = (node) => node ? `${node.nodeName?.toLowerCase()}${node.id ? `#${node.id}` : ""}${typeof node.className === "string" && node.className ? `.${node.className.split(" ")[0]}` : ""}` : "";
  see("largest-contentful-paint", (entry) => { log.lcp = entry.startTime; log.lcpOf = nameOf(entry.element); log.lcpUrl = entry.url; });
  see("layout-shift", (entry) => {
    if (entry.hadRecentInput) return;
    log.cls += entry.value;
    log.shifts.push({ at: entry.startTime, value: entry.value, of: entry.sources?.map(({ node }) => nameOf(node)) });
  });
  see("longtask", ({ startTime, duration }) => log.long.push({ at: startTime, ms: duration }));
  see("long-animation-frame", ({ startTime, duration, blockingDuration, scripts, styleAndLayoutStart }) => log.loaf.push({
    at: startTime, ms: duration, blocking: blockingDuration, layout: startTime + duration - styleAndLayoutStart,
    scripts: scripts.map((script) => ({ ms: script.duration, forced: script.forcedStyleAndLayoutDuration, by: script.invoker, fn: script.sourceFunctionName, url: script.sourceURL.split("/").pop(), char: script.sourceCharPosition })),
  }));
  see("event", ({ name, duration, startTime, processingStart, processingEnd, interactionId }) => {
    if (interactionId) log.events.push({ name, at: startTime, ms: duration, delay: processingStart - startTime, work: processingEnd - processingStart });
  }, { durationThreshold: 16 });

  window.addEventListener("click", () => log.clicks++, { capture: true });

  const next = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => { log.asked++; return next(callback); };
  /* El ritmo se mide solo cuando se pide: un bucle propio despertaría una
     página en reposo. */
  let turn = 0;
  log.record = () => {
    const mine = ++turn;
    log.frames = [];
    const beat = (now) => {
      /* El último aviso de una medida anterior no abre un segundo bucle. */
      if (turn !== mine) return;
      log.frames.push(now);
      next(beat);
    };
    next(beat);
  };
  log.halt = () => { turn++; return log.frames; };
}

/* Cuenta lo que cada lienzo guarda en la gráfica y lo que dibuja. */
export function count() {
  const contexts = [];
  window.__gl = contexts;
  const sizes = { 0x8814: 16, 0x822e: 4, 0x881b: 6, 0x881a: 8, 0x81a6: 4, 0x8058: 4, 0x8051: 3, 0x1908: 4, 0x1907: 3, 0x8229: 1, 0x88f0: 4, 0x8cac: 4 };
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function getContext(kind, ...rest) {
    const gl = original.call(this, kind, ...rest);
    if (kind === "webgl2" && gl && !contexts.some((one) => one.gl === gl)) contexts.push(meter(gl, this));
    return gl;
  };

  function meter(gl, canvas) {
    const book = { gl, canvas, draws: 0, vertices: 0, sent: 0, programs: 0, held: new Map(), born: performance.now() };
    const wrap = (name, after) => {
      const real = gl[name].bind(gl);
      gl[name] = (...args) => { const out = real(...args); after(args, out); return out; };
    };
    const bound = {};
    wrap("bindBuffer", ([target, buffer]) => { bound[target] = buffer; });
    wrap("bindTexture", ([target, texture]) => { bound[target] = texture; });
    wrap("bindRenderbuffer", ([target, buffer]) => { bound[target] = buffer; });
    wrap("bufferData", ([target, data]) => {
      const bytes = typeof data === "number" ? data : data?.byteLength ?? 0;
      if (bound[target]) book.held.set(bound[target], bytes);
      if (typeof data !== "number") book.sent += bytes;
    });
    wrap("bufferSubData", ([, , data, , length]) => { book.sent += length ? length * (data.BYTES_PER_ELEMENT ?? 1) : data.byteLength; });
    wrap("texImage2D", (args) => {
      if (args.length < 9) return;
      const [target, , format, width, height, , , , data] = args;
      if (bound[target]) book.held.set(bound[target], width * height * (sizes[format] ?? 4));
      if (data) book.sent += data.byteLength;
    });
    if (gl.texStorage2D) wrap("texStorage2D", ([target, , format, width, height]) => { if (bound[target]) book.held.set(bound[target], width * height * (sizes[format] ?? 4)); });
    wrap("texSubImage2D", (args) => { book.sent += args.at(-1)?.byteLength ?? 0; });
    wrap("renderbufferStorage", ([target, format, width, height]) => { book.held.set(bound[target], width * height * (sizes[format] ?? 4)); });
    wrap("renderbufferStorageMultisample", ([target, samples, format, width, height]) => { book.held.set(bound[target], samples * width * height * (sizes[format] ?? 4)); });
    for (const name of ["deleteBuffer", "deleteTexture", "deleteRenderbuffer"]) wrap(name, ([thing]) => book.held.delete(thing));
    wrap("linkProgram", () => { book.programs++; });
    wrap("drawArrays", ([, , vertices]) => { book.draws++; book.vertices += vertices; });
    wrap("drawElements", ([, vertices]) => { book.draws++; book.vertices += vertices; });
    wrap("drawArraysInstanced", ([, , vertices, copies]) => { book.draws++; book.vertices += vertices * copies; });
    wrap("drawElementsInstanced", ([, vertices, , , copies]) => { book.draws++; book.vertices += vertices * copies; });
    return book;
  }

  window.__tally = () => contexts.map(({ gl, canvas, draws, vertices, sent, programs, held, born }) => {
    const frame = canvas.width * canvas.height * 4;
    return {
      of: canvas.closest("section, footer")?.id || canvas.closest("footer, main")?.tagName.toLowerCase() || "suelto",
      size: [canvas.width, canvas.height], lost: gl.isContextLost(), draws, vertices, sent, programs, born,
      /* Lo creado por la página más dos búferes del propio lienzo. */
      bytes: [...held.values()].reduce((sum, bytes) => sum + bytes, 0) + 2 * frame,
      resources: held.size,
    };
  });
}
