// Un WebGL 2 de mentira: apunta cada orden y no dibuja nada. Sirve para
// comprobar qué se sube, qué se libera y cuándo se dibuja.
export function fakeGl({ compiled = () => true, parallel = true } = {}) {
  const calls = [];
  const state = { lost: false };
  const canvas = { width: 1, height: 1, style: {}, getContext: () => gl, addEventListener() {}, removeEventListener() {} };
  const extensions = {
    KHR_parallel_shader_compile: parallel ? { COMPLETION_STATUS_KHR: "completion" } : null,
    WEBGL_lose_context: { loseContext: () => { state.lost = true; } },
  };
  const answers = {
    getExtension: (name) => extensions[name] ?? null,
    getProgramParameter: (program, name) => name === "completion" ? compiled(program) : true,
    isContextLost: () => state.lost,
  };
  const gl = new Proxy({}, {
    get(_, name) {
      if (name === "canvas") return canvas;
      if (name === "drawingBufferWidth") return canvas.width;
      if (name === "drawingBufferHeight") return canvas.height;
      // Las constantes van en mayúsculas y basta con su nombre.
      if (/^[A-Z][A-Z0-9_]*$/.test(name)) return name;
      return (...args) => {
        calls.push([name, ...args]);
        return answers[name]?.(...args) ?? (/^(create|getUniformLocation)/.test(name) ? { name, of: args.at(-1) } : null);
      };
    },
  });
  const count = (name) => calls.filter(([called]) => called === name).length;
  return { gl, canvas, calls, count, state };
}

// Fotogramas que avanzan cuando se pide.
export function fakeFrames() {
  let asked = [];
  let now = 0;
  globalThis.requestAnimationFrame = (run) => asked.push(run);
  globalThis.cancelAnimationFrame = () => { asked = []; };
  return {
    get waiting() { return asked.length; },
    next(ms = 1000 / 60) {
      now += ms;
      const ready = asked;
      asked = [];
      for (const run of ready) run(now);
    },
  };
}
