import { isDark } from "@/lib/theme";

type Program<Name extends string> = {
  start: () => void;
  at: Record<Name, WebGLUniformLocation | null>;
};

/* Lo que aún se compila en cada contexto. Preguntarlo no espera a nadie. */
const pending = new WeakMap<WebGL2RenderingContext, Set<() => boolean>>();

/* Si ya se puede dibujar sin que la página se detenga a esperar al compilador.
   Donde el navegador no lo dice, se da por hecho. */
export function compiled(gl: WebGL2RenderingContext) {
  const waiting = pending.get(gl);
  if (!waiting) return true;
  for (const done of waiting) if (done()) waiting.delete(done);
  return !waiting.size;
}

function watch(gl: WebGL2RenderingContext, program: WebGLProgram) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (!parallel) return;
  const waiting = pending.get(gl) ?? new Set();
  waiting.add(() => gl.isContextLost() || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
  pending.set(gl, waiting);
}

/* Un programa y el lugar de sus variables. El compilador trabaja aparte: quien
   dibuja pregunta antes con `compiled`. Usarlo sin esperar detiene la página
   hasta que termine. */
export function programOf<Name extends string>(gl: WebGL2RenderingContext, vertex: string, fragment: string, names: readonly Name[]): Program<Name> {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\n${source}`);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  watch(gl, program);
  const at = {} as Record<Name, WebGLUniformLocation | null>;
  let known = false;
  let dark: WebGLUniformLocation | null = null;
  return {
    at,
    start: () => {
      gl.useProgram(program);
      if (known) {
        if (dark) gl.uniform1f(dark, Number(isDark()));
        return;
      }
      known = true;
      if (process.env.NODE_ENV !== "production" && !gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program)!.map((shader) => gl.getShaderInfoLog(shader)));
      }
      for (const name of names) at[name] = gl.getUniformLocation(program, name);
      /* El tema de las tintas: ver `brain/shaders/inks.ts`. */
      dark = gl.getUniformLocation(program, "uDark");
      if (dark) gl.uniform1f(dark, Number(isDark()));
    },
  };
}
