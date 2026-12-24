type Program<Name extends string> = {
  start: () => void;
  at: Record<Name, WebGLUniformLocation | null>;
};

/* Un programa y el lugar de sus variables. El compilador trabaja aparte: solo
   se le espera la primera vez que se usa. */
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
  const at = {} as Record<Name, WebGLUniformLocation | null>;
  let known = false;
  return {
    at,
    start: () => {
      gl.useProgram(program);
      if (known) return;
      known = true;
      if (process.env.NODE_ENV !== "production" && !gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program)!.map((shader) => gl.getShaderInfoLog(shader)));
      }
      for (const name of names) at[name] = gl.getUniformLocation(program, name);
    },
  };
}
