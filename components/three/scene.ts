import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ShapeId } from "@/lib/projectTheme";
import { COUNT, getShape, type Shape } from "@/components/three/shapes";

export interface SceneTheme {
  shape: ShapeId;
  colors: [string, string, string];
}

export interface Placement {
  /** Centre of the form, as a fraction of the canvas. */
  x: number;
  y: number;
  /** Half width available for the form, as a fraction of the canvas width. */
  half: number;
  /** Half height available, as a fraction of the canvas height. */
  tall: number;
}

const FOV = 26;
const DIST = 12;
/** Visible height at the origin, in scene units. */
const VIEW_H = 2 * DIST * Math.tan((FOV * Math.PI) / 360);

/**
 * 973 spheres that settle into one form or another. Every sphere is on a
 * spring, so changing form, pushing them with the pointer or scattering them
 * is the same motion.
 */
export class SpheresScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 1, 40);
  /** Fits the form to the space available. */
  private rig = new Group();
  /** Turns with the pointer and with time. */
  private body = new Group();
  private mesh: InstancedMesh;
  private light = new DirectionalLight(0xffffff, 2.1);

  private shape: Shape;
  private pos = new Float32Array(COUNT * 3);
  private vel = new Float32Array(COUNT * 3);
  private size = new Float32Array(COUNT);
  private col = new Float32Array(COUNT * 3);
  private target: Float32Array;
  private targetSize: Float32Array;
  private targetCol = new Float32Array(COUNT * 3);
  private stiff = new Float32Array(COUNT);

  private place: Placement = { x: 0.5, y: 0.5, half: 0.4, tall: 0.4 };
  /** Where the form is now, on its way to `place`. */
  private centre: { x: number; y: number } | null = null;
  private pointer = { x: 0, y: 0, inside: false };
  private lean = { x: 0, y: 0 };
  private turn = 0;
  private turnVel = 0;
  private raf = 0;
  private last = 0;
  private time = 0;
  private slow = 0;
  private frames = 0;
  private width = 1;
  private height = 1;

  private m = new Matrix4();
  private q = new Quaternion();
  private v = new Vector3();
  private s = new Vector3();
  private push = new Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    theme: SceneTheme,
    private still: boolean,
  ) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    const pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    this.scene.environmentIntensity = 0.62;
    pmrem.dispose();

    this.camera.position.set(0, 1.5, DIST);
    this.camera.lookAt(0, 0, 0);

    this.light.position.set(-3.2, 7, 4.5);
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.radius = 7;
    this.light.shadow.bias = -0.0006;
    this.light.shadow.normalBias = 0.03;
    Object.assign(this.light.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
    this.scene.add(new AmbientLight(0xdfe4ff, 0.55));

    this.mesh = new InstancedMesh(
      new SphereGeometry(1, 20, 14),
      new MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.3 }),
      COUNT,
    );
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;

    const floor = new Mesh(new PlaneGeometry(24, 24), new ShadowMaterial({ color: 0x1b1f5e, opacity: 0.13 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.05;
    floor.receiveShadow = true;

    this.body.add(this.mesh);
    this.rig.add(this.body, floor, this.light, this.light.target);
    this.scene.add(this.rig);

    this.shape = getShape(theme.shape);
    this.target = this.shape.pos.slice();
    this.targetSize = this.shape.size.slice();
    for (let i = 0; i < COUNT; i++) {
      this.stiff[i] = 14 + ((i * 7919) % 100) * 0.16;
      // They come in from around the form.
      const k = i * 3;
      const a = i * 2.4;
      const r = 3 + ((i * 31) % 17) * 0.12;
      this.pos.set([Math.cos(a) * r, this.target[k + 1] * 1.6, Math.sin(a) * r * 0.6], k);
    }
    this.setTheme(theme);
    if (still) this.settle();
    this.col.set(this.targetCol);
  }

  setTheme(theme: SceneTheme) {
    this.held = -1;
    this.shape = getShape(theme.shape);
    this.target.set(this.shape.pos);
    this.targetSize.set(this.shape.size);
    const [a, b, c] = theme.colors.map((h) => new Color(h));
    const white = new Color("#ffffff");
    const out = new Color();
    for (let i = 0; i < COUNT; i++) {
      const t = this.shape.tone[i];
      if (t > 1.5) out.copy(white);
      else if (t < 0.5) out.lerpColors(a, b, Math.max(0, t) * 2);
      else out.lerpColors(b, c, Math.min(1, (t - 0.5) * 2));
      this.targetCol.set([out.r, out.g, out.b], i * 3);
    }
    // Take the short way back to the front.
    this.turn = Math.atan2(Math.sin(this.turn), Math.cos(this.turn));
    if (this.still) {
      this.settle();
      this.draw();
    }
  }

  setPlacement(p: Placement) {
    this.place = p;
    this.fit();
    if (this.still) this.draw();
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.slow > 1 ? 1 : 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.fit();
    if (this.still || !this.raf) this.draw();
  }

  /** Pointer in canvas fractions, or null when it leaves. */
  setPointer(x: number | null, y = 0) {
    this.pointer.inside = x !== null;
    if (x === null) this.held = -1;
    else {
      this.pointer.x = x;
      this.pointer.y = y;
    }
  }

  drag(dx: number) {
    this.turnVel = dx * 7;
    this.turn += dx * 3.4;
  }

  scatter() {
    if (this.still) return;
    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      const f = 5 + ((i * 53) % 29) * 0.28;
      const l = Math.hypot(this.pos[k], this.pos[k + 1], this.pos[k + 2]) || 1;
      for (let j = 0; j < 3; j++) this.vel[k + j] += (this.pos[k + j] / l) * f + (((i * (j + 3) * 17) % 13) / 13 - 0.5) * 4;
    }
  }

  /** The sphere being read: it stays put and grows. */
  private held = -1;

  /** Index of the sphere nearest to the pointer, if one is close enough. */
  pick(): number | null {
    if (!this.pointer.inside) return null;
    let best = -1;
    let bestScore = Infinity;
    for (let i = 0; i < COUNT; i++) {
      this.v.fromArray(this.pos, i * 3).applyMatrix4(this.mesh.matrixWorld);
      const depth = this.v.distanceTo(this.camera.position);
      this.v.project(this.camera);
      const dx = ((this.v.x + 1) / 2 - this.pointer.x) * this.width;
      const dy = ((1 - this.v.y) / 2 - this.pointer.y) * this.height;
      const d = Math.hypot(dx, dy);
      if (d > 64) continue;
      const score = d + depth * 14; // prefer the ones in front
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    this.held = best;
    return best < 0 ? null : best;
  }

  start() {
    if (this.raf || this.still) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const ms = now - this.last;
      this.last = now;
      this.watchSpeed(ms);
      if (this.still) return this.draw();
      // Fixed small steps, so the motion takes the same time on slow devices.
      const steps = Math.min(6, Math.max(1, Math.round(ms / 17)));
      for (let i = 0; i < steps; i++) this.step(Math.min(ms / 1000 / steps, 1 / 40));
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

  /** On slow devices, first drop the resolution, then the shadows, and at worst show a still. */
  private watchSpeed(ms: number) {
    if (this.slow > 2 || ms > 2000) return;
    this.frames = ms > (this.slow === 2 ? 90 : 34) ? this.frames + 1 : Math.max(0, this.frames - 1);
    if (this.frames < (ms > 90 ? 10 : 30)) return;
    this.frames = 0;
    this.slow++;
    if (this.slow === 1) {
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(this.width, this.height, false);
    } else if (this.slow === 3) {
      this.stop();
      this.still = true;
      this.settle();
    } else {
      this.mesh.receiveShadow = false;
      this.light.shadow.mapSize.set(512, 512);
      this.light.shadow.map?.dispose();
      this.light.shadow.map = null;
    }
  }

  private fit() {
    const { half, tall } = this.place;
    if (!this.centre || this.still) this.centre = { x: this.place.x, y: this.place.y };
    const { x, y } = this.centre;
    this.camera.setViewOffset(this.width, this.height, (0.5 - x) * this.width, (0.5 - y) * this.height, this.width, this.height);
    const viewW = VIEW_H * (this.width / this.height);
    const room = Math.min((viewW * half) / this.shape.extent, (VIEW_H * tall) / 2);
    if (this.still) this.rig.scale.setScalar(room);
    this.room = room;
  }
  private room = 1;

  private settle() {
    this.pos.set(this.target);
    this.size.set(this.targetSize);
    this.col.set(this.targetCol);
    this.vel.fill(0);
    this.fit();
  }

  private step(dt: number) {
    this.time += dt;
    if (this.centre) {
      const glide = 1 - Math.exp(-dt * 4);
      this.centre.x += (this.place.x - this.centre.x) * glide;
      this.centre.y += (this.place.y - this.centre.y) * glide;
    }
    this.fit();
    this.rig.scale.setScalar(this.rig.scale.x + (this.room - this.rig.scale.x) * (1 - Math.exp(-dt * 4)));
    this.shape.tick?.(this.time, this.target, this.targetSize);

    // Rotation: idle spin plus whatever drag left, and a lean towards the pointer.
    this.turnVel *= Math.exp(-dt * 2.2);
    this.turn += (this.shape.spin + this.turnVel) * dt;
    if (!this.shape.spin) this.turn *= Math.exp(-dt * 0.7);
    const px = this.pointer.inside ? this.pointer.x - this.place.x : 0;
    const py = this.pointer.inside ? this.pointer.y - this.place.y : 0;
    const e = 1 - Math.exp(-dt * 3);
    this.lean.x += (py * 0.5 - this.lean.x) * e;
    this.lean.y += (px * 0.7 - this.lean.y) * e;
    this.body.rotation.set(this.shape.rot[0] + this.lean.x, this.shape.rot[1] + this.turn + this.lean.y, 0);
    this.body.updateWorldMatrix(true, false);

    // Pointer as a line of sight, in the form's own space.
    let near = false;
    if (this.pointer.inside) {
      this.push.set(this.pointer.x * 2 - 1, 1 - this.pointer.y * 2, 0).unproject(this.camera);
      this.v.copy(this.camera.position);
      this.body.worldToLocal(this.push);
      this.body.worldToLocal(this.v);
      this.push.sub(this.v).normalize();
      near = true;
    }
    const { x: ox, y: oy, z: oz } = this.v;
    const { x: dx, y: dy, z: dz } = this.push;

    const damp = Math.exp(-dt * 5.2);
    const mix = 1 - Math.exp(-dt * 3.4);
    for (let i = 0; i < COUNT; i++) {
      const k = i * 3;
      let fx = (this.target[k] - this.pos[k]) * this.stiff[i];
      let fy = (this.target[k + 1] - this.pos[k + 1]) * this.stiff[i];
      let fz = (this.target[k + 2] - this.pos[k + 2]) * this.stiff[i];
      if (near && i !== this.held) {
        const ax = this.pos[k] - ox;
        const ay = this.pos[k + 1] - oy;
        const az = this.pos[k + 2] - oz;
        const along = ax * dx + ay * dy + az * dz;
        const rx = ax - dx * along;
        const ry = ay - dy * along;
        const rz = az - dz * along;
        const r = Math.hypot(rx, ry, rz) || 0.001;
        if (r < 0.46) {
          const f = ((0.46 - r) * 15) / r;
          fx += rx * f;
          fy += ry * f;
          fz += rz * f;
        }
      }
      this.vel[k] = (this.vel[k] + fx * dt) * damp;
      this.vel[k + 1] = (this.vel[k + 1] + fy * dt) * damp;
      this.vel[k + 2] = (this.vel[k + 2] + fz * dt) * damp;
      this.pos[k] += this.vel[k] * dt;
      this.pos[k + 1] += this.vel[k + 1] * dt;
      this.pos[k + 2] += this.vel[k + 2] * dt;
      this.size[i] += (this.targetSize[i] - this.size[i]) * mix * 1.6;
      for (let j = k; j < k + 3; j++) this.col[j] += (this.targetCol[j] - this.col[j]) * mix;
    }
  }

  private draw() {
    if (this.still) this.body.rotation.set(this.shape.rot[0], this.shape.rot[1] + (this.shape.spin ? 0.3 : 0), 0);
    const c = new Color();
    for (let i = 0; i < COUNT; i++) {
      this.v.fromArray(this.pos, i * 3);
      this.m.compose(this.v, this.q, this.s.setScalar(this.size[i] * (i === this.held ? 1.7 : 1)));
      this.mesh.setMatrixAt(i, this.m);
      this.mesh.setColorAt(i, c.fromArray(this.col, i * 3));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor!.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }
}
