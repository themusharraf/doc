import { createProgram, SCREEN } from "./program";

const LEVELS = 6;

const DOWN = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;    // of the source
uniform vec2 uTarget;   // size of the target
out vec4 color;
void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec3 sum = texture(uSource, uv).rgb * 4.0;
  for (int i = 0; i < 4; i++) {
    vec2 side = vec2(i & 1, i >> 1) * 2.0 - 1.0;
    sum += min(texture(uSource, uv + side * uTexel).rgb, 8.0);
  }
  color = vec4(sum / 8.0, 1.0);
}`;

const UP = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform vec2 uTarget;
out vec4 color;
void main() {
  vec2 uv = gl_FragCoord.xy / uTarget;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 side = vec2(i & 1, i >> 1) * 2.0 - 1.0;
    sum += texture(uSource, uv + side * uTexel).rgb * 2.0;
    vec2 axis = i < 2 ? vec2(side.x, 0.0) : vec2(0.0, side.x);
    sum += texture(uSource, uv + axis * uTexel * 2.0).rgb;
  }
  color = vec4(sum / 12.0, 1.0);
}`;

const FINISH = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform sampler2D uGlow;
uniform vec2 uTarget;
uniform float uStrength;
out vec4 color;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  vec3 col = texelFetch(uSource, ivec2(gl_FragCoord.xy), 0).rgb;
  col += texture(uGlow, gl_FragCoord.xy / uTarget).rgb * uStrength;
  // Filmic curve, then a little noise against banding in the dark areas.
  col *= 1.5;
  col = clamp(col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col = pow(col, vec3(1.0 / 2.2));
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = vec4(col, 1.0);
}`;

type Layer = { texture: WebGLTexture; buffer: WebGLFramebuffer; width: number; height: number };

/**
 * Light that spills over bright details, like in a camera. Draw the scene in
 * linear HDR colour between begin() and end().
 */
export function createBloom(gl: WebGL2RenderingContext) {
  const down = createProgram(gl, SCREEN, DOWN);
  const up = createProgram(gl, SCREEN, UP);
  const finish = createProgram(gl, SCREEN, FINISH);
  if (!down || !up || !finish) return null;
  const format = gl.getExtension("EXT_color_buffer_float") ? gl.R11F_G11F_B10F : gl.RGBA8;
  let layers: Layer[] = [];

  const clear = () => {
    for (const it of layers) {
      gl.deleteTexture(it.texture);
      gl.deleteFramebuffer(it.buffer);
    }
    layers = [];
  };

  const createLayer = (width: number, height: number): Layer => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
    const buffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, buffer, width, height };
  };

  const pass = (program: typeof down, source: Layer, target: Layer) => {
    program.use();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.buffer);
    gl.viewport(0, 0, target.width, target.height);
    gl.bindTexture(gl.TEXTURE_2D, source.texture);
    gl.uniform2f(program.at("uTexel"), 1 / source.width, 1 / source.height);
    gl.uniform2f(program.at("uTarget"), target.width, target.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    programs: [down, up, finish],
    begin(width: number, height: number) {
      if (layers[0]?.width !== width || layers[0]?.height !== height) {
        clear();
        for (let i = 0; i <= LEVELS; i++) {
          layers.push(createLayer(Math.max(1, width >> i), Math.max(1, height >> i)));
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, layers[0].buffer);
      gl.viewport(0, 0, width, height);
    },
    end(strength: number) {
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0);
      for (let i = 1; i <= LEVELS; i++) pass(down, layers[i - 1], layers[i]);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = LEVELS; i > 1; i--) pass(up, layers[i], layers[i - 1]);
      gl.disable(gl.BLEND);

      const { width, height, texture } = layers[0];
      finish.use();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, layers[1].texture);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(finish.at("uSource"), 0);
      gl.uniform1i(finish.at("uGlow"), 1);
      gl.uniform2f(finish.at("uTarget"), width, height);
      gl.uniform1f(finish.at("uStrength"), strength / LEVELS);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // A texture must not stay bound while it is being drawn to.
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
    },
    remove() {
      clear();
      for (const it of [down, up, finish]) it.remove();
    },
  };
}
