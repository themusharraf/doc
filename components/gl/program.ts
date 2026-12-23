/** Vertex shader of a triangle that covers the whole screen, no buffers needed. */
export const SCREEN = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`;

export type Program = {
  use: () => void;
  at: (uniform: string) => WebGLUniformLocation | null;
  attribute: (name: string) => number;
  remove: () => void;
};

export function createProgram(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
): Program | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error(gl.getShaderInfoLog(shader));
    }
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const locations = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(program),
    at: (name) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
      return locations.get(name)!;
    },
    attribute: (name) => gl.getAttribLocation(program, name),
    remove: () => gl.deleteProgram(program),
  };
}

/** Longest side of a drawing buffer: 4K. */
const MAX_SIDE = 3840;

/** Matches the canvas buffer to its size on screen. */
export function fitCanvas(canvas: HTMLCanvasElement, scale: number) {
  const { clientWidth, clientHeight } = canvas;
  const fit = Math.min(scale, MAX_SIDE / Math.max(clientWidth, clientHeight, 1));
  const width = Math.max(1, Math.round(clientWidth * fit));
  const height = Math.max(1, Math.round(clientHeight * fit));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height, aspect: clientWidth / Math.max(clientHeight, 1) };
}
