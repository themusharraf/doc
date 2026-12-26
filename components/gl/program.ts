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
  /** False while the graphics driver is still compiling. */
  settled: () => boolean;
  linked: () => boolean;
};

/** Opens WebGL 2 on a graphics chip. Without one (or with a software renderer) the scene shows its light fallback. */
export function openCanvas(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) canvas.dataset.fallback = "";
  return gl;
}

/** Frees the drawing buffer at once instead of waiting for the garbage collector. */
export function closeCanvas(canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = 1;
}

/** Sharpness to start with. Phones have dense screens and small chips. */
export const startScale = () =>
  matchMedia("(pointer: coarse)").matches ? Math.min(devicePixelRatio, 1.5) : devicePixelRatio;

/** Asking for the result too early would block the page until the driver has compiled everything. */
export async function whenLinked(programs: Program[]) {
  while (!programs.every((it) => it.settled())) await new Promise((next) => setTimeout(next, 16));
  return programs.every((it) => it.linked());
}

export function createProgram(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
): Program | null {
  const program = gl.createProgram();
  if (!program) return null;
  const shaders: WebGLShader[] = [];
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    shaders.push(shader);
  }
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");

  const locations = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(program),
    at: (name) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
      return locations.get(name)!;
    },
    attribute: (name) => gl.getAttribLocation(program, name),
    remove: () => {
      shaders.forEach((it) => gl.deleteShader(it));
      gl.deleteProgram(program);
    },
    settled: () => !parallel || gl.isContextLost() || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR),
    linked: () => {
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) return true;
      if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program), ...shaders.map((it) => gl.getShaderInfoLog(it)));
      return false;
    },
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
