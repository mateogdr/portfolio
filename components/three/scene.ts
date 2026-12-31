import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  Mesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ShapeId } from "@/lib/projectTheme";
import { BALL, CAMERA, COUNT, getShape, PALE, type Pieces, project, type Shape, WHITE } from "@/components/three/shapes";

export interface SceneTheme {
  shape: ShapeId;
  colors: [string, string, string];
}

const FIXED: Record<number, string> = { [WHITE]: "#ffffff", [PALE]: "#dfe3f4", [BALL]: "#d8ee3c" };
/** Seconds a piece takes to reach its place, and how long the last one waits to leave. */
const TRAVEL = 0.95;
const STAGGER = 0.5;

/**
 * A block with rounded corners whose size and radius are set per piece. Each vertex knows
 * its corner (±1, ±1, ±1) and its direction from it, so rounding never gets stretched.
 */
function pieceGeometry() {
  const N = 7;
  const g = new BoxGeometry(2, 2, 2, N, N, N);
  const { position, normal } = g.attributes;
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    position.setXYZ(i, Math.sign(v.x), Math.sign(v.y), Math.sign(v.z));
    const open = (c: number) => Math.tan(((Math.abs(c) - 1 / N) / (1 - 1 / N)) * (Math.PI / 4)) * Math.sign(c);
    v.set(open(v.x), open(v.y), open(v.z)).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute("uv");
  return g;
}

function sized<T extends Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aBox;")
      .replace("#include <begin_vertex>", "vec3 transformed = position * (aBox.xyz - aBox.w) + normal * aBox.w;");
  };
  return material;
}

/**
 * COUNT pieces that go from one form to another. The way there is a fixed interpolation, so a
 * form always ends exactly in place; pushes from the pointer are added on top and die away.
 */
export class PieceScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(CAMERA.fov, 1, 1, 40);
  private body = new Group();
  private mesh: InstancedMesh;
  private boxes: InstancedBufferAttribute;
  private floor: Mesh;
  private light = new DirectionalLight(0xffffff, 2.3);

  private shape: Shape;
  /** Where every piece leaves from, goes to, and is. */
  private from = blank();
  private to = blank();
  private now = blank();
  private fromCol = new Float32Array(COUNT * 3);
  private toCol = new Float32Array(COUNT * 3);
  private col = new Float32Array(COUNT * 3);
  private fromFloor = 0;
  /** Seconds since the current form was chosen. */
  private age = 0;
  private push = new Float32Array(COUNT * 3);
  private vel = new Float32Array(COUNT * 3);

  private pointer = { x: 0, y: 0, inside: false };
  private lean = { x: 0, y: 0 };
  private raf = 0;
  private last = 0;
  private slow = 0;
  private late = 0;
  private width = 1;
  private height = 1;
  private a = new Vector3();
  private b = new Vector3();

  /** Called after every drawn frame. */
  onFrame?: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    theme: SceneTheme,
    /** Reduced motion: always the final state, drawn once. */
    public still: boolean,
    /** Start with the form already built instead of loose. */
    built: boolean,
  ) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    this.scene.environmentIntensity = 0.7;
    pmrem.dispose();

    this.camera.position.set(0, CAMERA.y, CAMERA.z);
    this.camera.lookAt(0, 0, 0);

    this.light.position.set(-3.4, 7, 5);
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.radius = 5;
    this.light.shadow.bias = -0.0006;
    this.light.shadow.normalBias = 0.02;
    Object.assign(this.light.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
    this.scene.add(new AmbientLight(0xdfe4ff, 0.5), this.light);

    const geometry = pieceGeometry();
    this.boxes = new InstancedBufferAttribute(this.now.box, 4);
    this.boxes.setUsage(DynamicDrawUsage);
    geometry.setAttribute("aBox", this.boxes);
    this.mesh = new InstancedMesh(geometry, sized(new MeshStandardMaterial({ roughness: 0.42 })), COUNT);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.instanceColor = new InstancedBufferAttribute(this.col, 3);
    this.mesh.instanceColor.setUsage(DynamicDrawUsage);
    this.mesh.customDepthMaterial = sized(new MeshDepthMaterial());
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.body.add(this.mesh);

    this.floor = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({ color: 0x1b1f5e, opacity: 0.13 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.body, this.floor);

    this.shape = getShape(theme.shape);
    this.setTheme(theme);
    this.fromFloor = this.shape.floor;
    this.fromCol.set(this.toCol);
    if (built || still) this.age = TRAVEL + STAGGER;
    else
      for (let i = 0; i < COUNT; i++) {
        // Loose, around the place where the form will be.
        const angle = i * 2.4;
        const r = 1.1 + ((i * 31) % 17) * 0.085;
        this.from.pos.set([Math.cos(angle) * r, (((i * 13) % 41) / 41 - 0.42) * 4, Math.sin(angle) * r * 0.5], i * 3);
        const s = 0.05 + ((i * 7) % 11) * 0.008;
        this.from.box.set([s, s, s, s], i * 4);
        this.from.quat.set([0, 0, 0, 1], i * 4);
      }
    this.pose();
  }

  setTheme(theme: SceneTheme) {
    copy(this.from, this.now);
    this.fromCol.set(this.col);
    this.fromFloor = this.floor.position.y;
    this.shape = getShape(theme.shape);
    copy(this.to, this.shape);
    this.age = this.still ? TRAVEL + STAGGER : 0;
    const [a, b, c] = theme.colors.map((h) => new Color(h));
    const out = new Color();
    for (let i = 0; i < COUNT; i++) {
      const t = this.shape.tone[i];
      if (t > 1) out.set(FIXED[t]);
      else if (t < 0.5) out.lerpColors(a, b, t * 2);
      else out.lerpColors(b, c, (t - 0.5) * 2);
      this.toCol.set([out.r, out.g, out.b], i * 3);
    }
    if (this.still) {
      this.pose();
      this.draw();
    }
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    // The form is framed in the largest centred square; the rest is margin.
    this.camera.aspect = w / h;
    this.camera.fov = (2 * Math.atan(Math.tan((CAMERA.fov * Math.PI) / 360) * Math.max(1, h / w)) * 180) / Math.PI;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, [2, 1.5, 1][Math.min(2, this.slow)]));
    this.renderer.setSize(w, h, false);
    if (!this.raf) this.draw();
  }

  /** Pointer in canvas fractions, or null when it leaves. */
  setPointer(x: number | null, y = 0) {
    this.pointer.inside = x !== null;
    if (x !== null) Object.assign(this.pointer, { x, y });
  }

  /** Throws the pieces apart; they come back on their own. */
  scatter() {
    if (this.still || !this.shape.loose) return;
    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      const l = Math.hypot(this.now.pos[k], this.now.pos[k + 1], this.now.pos[k + 2]) || 1;
      const f = 3 + ((i * 53) % 29) * 0.13;
      for (let j = 0; j < 3; j++) this.vel[k + j] += (this.now.pos[k + j] / l) * f;
    }
  }

  /** Index of the named state the form is in. */
  get phase() {
    return this.still ? 0 : (this.shape.phase?.(this.age) ?? 0);
  }

  /** Where a point of the form is on the square, from 0 to 1. */
  place(at: [number, number, number]) {
    this.a.fromArray(at).applyEuler(this.body.rotation);
    return project([this.a.x, this.a.y, this.a.z]);
  }

  get stats() {
    const { calls, triangles } = this.renderer.info.render;
    return { calls, triangles, ratio: this.renderer.getPixelRatio(), slow: this.slow };
  }

  start() {
    if (this.raf || this.still) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const ms = now - this.last;
      this.last = now;
      this.watchSpeed(ms);
      this.step(Math.min(ms, 100) / 1000);
      this.draw();
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  dispose() {
    this.stop();
    this.mesh.geometry.dispose();
    this.mesh.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  /** On slow devices: less resolution, then no shadows between pieces, and at worst a still form. */
  private watchSpeed(ms: number) {
    if (this.slow > 3 || ms > 2000) return;
    this.late = ms > (this.slow === 3 ? 90 : 30) ? this.late + 1 : Math.max(0, this.late - 1);
    if (this.late < (ms > 90 ? 10 : 24)) return;
    this.late = 0;
    this.slow++;
    if (this.slow <= 2) this.resize(this.width, this.height);
    else if (this.slow === 3) {
      this.mesh.receiveShadow = false;
      (this.mesh.material as Material).needsUpdate = true;
      this.light.shadow.mapSize.set(512, 512);
      this.light.shadow.map?.dispose();
      this.light.shadow.map = null;
    } else {
      this.stop();
      this.still = true;
      this.age = TRAVEL + STAGGER;
      copy(this.to, this.shape);
      this.push.fill(0);
      this.lean = { x: 0, y: 0 };
      this.body.rotation.set(0, 0, 0);
      this.pose();
      this.draw();
    }
  }

  private step(dt: number) {
    this.age += dt;
    this.shape.tick?.(this.age, this.to);

    const ease = 1 - Math.exp(-dt * 4);
    const { x, y, inside } = this.pointer;
    this.lean.x += ((inside ? (y - 0.5) * 0.22 : 0) - this.lean.x) * ease;
    this.lean.y += ((inside ? (x - 0.5) * 0.42 : 0) - this.lean.y) * ease;
    this.body.rotation.set(this.lean.x, this.lean.y, 0);

    this.shove(dt);
    this.pose();
  }

  /** The pointer moves loose pieces aside, and what is out of place returns. */
  private shove(dt: number) {
    const near = this.pointer.inside && this.shape.loose;
    if (near) {
      // Line of sight, in the form's own space.
      this.body.updateWorldMatrix(true, false);
      this.b.set(this.pointer.x * 2 - 1, 1 - this.pointer.y * 2, 0).unproject(this.camera);
      this.a.copy(this.camera.position);
      this.body.worldToLocal(this.b);
      this.body.worldToLocal(this.a);
      this.b.sub(this.a).normalize();
    }
    const { a: o, b: d } = this;
    const damp = Math.exp(-dt * 6.5);
    const p = this.now.pos;
    for (let k = 0; k < COUNT * 3; k += 3) {
      if (near) {
        const ax = p[k] - o.x;
        const ay = p[k + 1] - o.y;
        const az = p[k + 2] - o.z;
        const along = ax * d.x + ay * d.y + az * d.z;
        const rx = ax - d.x * along;
        const ry = ay - d.y * along;
        const rz = az - d.z * along;
        const r = Math.hypot(rx, ry, rz) || 0.001;
        if (r < 0.42) {
          const f = (((0.42 - r) * 26) / r) * dt;
          this.vel[k] += rx * f;
          this.vel[k + 1] += ry * f;
          this.vel[k + 2] += rz * f;
        }
      }
      for (let j = k; j < k + 3; j++) {
        this.vel[j] = (this.vel[j] - this.push[j] * 15 * dt) * damp;
        this.push[j] += this.vel[j] * dt;
      }
    }
  }

  /** Works out where every piece is at this moment. */
  private pose() {
    const { from, to, now, age, col, fromCol, toCol } = this;
    const done = age >= TRAVEL + STAGGER;
    const whole = Math.min(1, age / TRAVEL);
    this.floor.position.y = this.fromFloor + (this.shape.floor - this.fromFloor) * whole;
    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      const q = i * 4;
      const u = done ? 1 : Math.min(1, Math.max(0, (age - (((i * 37) % 100) / 100) * STAGGER) / TRAVEL));
      const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
      const arc = Math.sin(Math.PI * e) * 0.35;
      now.pos[k] = from.pos[k] + (to.pos[k] - from.pos[k]) * e + arc * Math.sin(i * 1.7) + this.push[k];
      now.pos[k + 1] = from.pos[k + 1] + (to.pos[k + 1] - from.pos[k + 1]) * e + arc * Math.sin(i * 2.9) + this.push[k + 1];
      now.pos[k + 2] = from.pos[k + 2] + (to.pos[k + 2] - from.pos[k + 2]) * e + arc * Math.cos(i * 4.1) + this.push[k + 2];
      for (let j = k; j < k + 3; j++) col[j] = fromCol[j] + (toCol[j] - fromCol[j]) * e;
      let dot = 0;
      for (let j = q; j < q + 4; j++) {
        now.box[j] = from.box[j] + (to.box[j] - from.box[j]) * e;
        dot += from.quat[j] * to.quat[j];
      }
      const sign = dot < 0 ? -1 : 1;
      let n = 0;
      for (let j = q; j < q + 4; j++) {
        now.quat[j] = from.quat[j] * (1 - e) * sign + to.quat[j] * e;
        n += now.quat[j] ** 2;
      }
      n = Math.sqrt(n) || 1;
      for (let j = q; j < q + 4; j++) now.quat[j] /= n;
    }
  }

  private draw() {
    const m = this.mesh.instanceMatrix.array;
    const { pos, quat } = this.now;
    for (let i = 0; i < COUNT; i++) {
      const x = quat[i * 4];
      const y = quat[i * 4 + 1];
      const z = quat[i * 4 + 2];
      const w = quat[i * 4 + 3];
      const o = i * 16;
      m[o] = 1 - 2 * (y * y + z * z);
      m[o + 1] = 2 * (x * y + w * z);
      m[o + 2] = 2 * (x * z - w * y);
      m[o + 4] = 2 * (x * y - w * z);
      m[o + 5] = 1 - 2 * (x * x + z * z);
      m[o + 6] = 2 * (y * z + w * x);
      m[o + 8] = 2 * (x * z + w * y);
      m[o + 9] = 2 * (y * z - w * x);
      m[o + 10] = 1 - 2 * (x * x + y * y);
      m[o + 12] = pos[i * 3];
      m[o + 13] = pos[i * 3 + 1];
      m[o + 14] = pos[i * 3 + 2];
      m[o + 15] = 1;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor!.needsUpdate = true;
    this.boxes.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.onFrame?.();
  }
}

function blank(): Pieces {
  return { pos: new Float32Array(COUNT * 3), box: new Float32Array(COUNT * 4), quat: new Float32Array(COUNT * 4) };
}
function copy(a: Pieces, b: Pieces) {
  a.pos.set(b.pos);
  a.box.set(b.box);
  a.quat.set(b.quat);
}
