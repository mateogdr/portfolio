import { buildBlock, pose, STRIDE, TRAYS } from "./geometry";
import { fragment, vertex } from "./shaders";

/** The picture is 3:4; the camera looks down 27 degrees through a long lens. */
const DISTANCE = 20.5;
const TILT = (27 * Math.PI) / 180;
const LENS = 100 / 18;
const NEAR = 10;
const FAR = 32;
const EYE = [0, -DISTANCE * Math.cos(TILT), DISTANCE * Math.sin(TILT)];

/** World to clip space, column by column. */
const VIEW = (() => {
  const [s, c] = [Math.sin(TILT), Math.cos(TILT)];
  const sx = LENS / (3 / 4);
  const k = (FAR + NEAR) / (FAR - NEAR);
  const m = (2 * FAR * NEAR) / (FAR - NEAR);
  // Camera axes: right (1,0,0), up (0,s,c), forward (0,c,-s).
  return new Float32Array([sx, 0, 0, 0, 0, LENS * s, k * c, c, 0, LENS * c, -k * s, -s, 0, 0, k * DISTANCE - m, DISTANCE]);
})();

/** Right-hand corner of each layer on the picture, from 0 to 1, for its label. */
export function anchors(p: number, sway = 0) {
  const { z, turn } = pose(p);
  const [c, s] = [Math.cos(turn + sway), Math.sin(turn + sway)];
  return z.map((h, i) => {
    const point = [1.4 * c + 1.4 * s, 1.4 * s - 1.4 * c, h + TRAYS[i] / 2];
    const clip = [0, 1, 3].map((r) => VIEW[r] * point[0] + VIEW[4 + r] * point[1] + VIEW[8 + r] * point[2] + VIEW[12 + r]);
    return [0.5 + clip[0] / clip[2] / 2, 0.5 - clip[1] / clip[2] / 2];
  });
}

export interface BlockRenderer {
  /** p: 0 closed, 1 open. sway: extra turn, in radians. */
  draw(p: number, sway: number): void;
  resize(width: number, height: number): void;
  /** Milliseconds that a whole frame takes, waiting for the graphics card. */
  time(): number;
  dispose(): void;
}

/** Null when there is no WebGL 2 or it would run without a graphics card: the caller shows a still picture. */
export async function createBlock(canvas: HTMLCanvasElement): Promise<BlockRenderer | null> {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // Where it can be done, the shader is compiled without stopping the page.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise((next) => setTimeout(next, 20));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [heights, turn] = [at("heights"), at("turn")];
  gl.uniformMatrix4fv(at("view"), false, VIEW);
  gl.uniform3fv(at("eye"), EYE);

  const parts = buildBlock().map(({ vertices, indices }) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, STRIDE * 4, i * 12);
    }
    return { vao, count: indices.length };
  });
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);

  const block: BlockRenderer = {
    draw(p, sway) {
      const state = pose(p);
      gl.uniform4fv(heights, state.z);
      gl.uniform2f(turn, Math.cos(state.turn + sway), Math.sin(state.turn + sway));
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const [solid, lid] = parts;
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(solid.vao);
      gl.drawElements(gl.TRIANGLES, solid.count, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.bindVertexArray(lid.vao);
      gl.drawElements(gl.TRIANGLES, lid.count, gl.UNSIGNED_SHORT, 0);
    },
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
    time() {
      const pixel = new Uint8Array(4);
      const frame = () => {
        const start = performance.now();
        block.draw(0, 0);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        return performance.now() - start;
      };
      frame(); // the first one includes the preparation
      return frame();
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
  return block;
}
