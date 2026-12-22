import * as THREE from "three";
import { unpackFrag, unpackVert } from "./shaders";

/** One shape in desk.bin. */
export type Part = {
  name: string;
  mat: string;
  prop: string | null;
  /** points and corners */
  n: number;
  i: number;
  /** the box the packed positions are measured in */
  lo: number[];
  span: number[];
  /** where each list starts in the file */
  pos: number;
  nor: number;
  uv: number;
  uv1?: number;
  idx: number;
};

export type DeskInfo = {
  parts: Part[];
  props: Record<string, [number, number, number, number]>;
  desk: { x0: number; x1: number; z0: number; z1: number };
  screen: { w: number; h: number; x: number; y: number; z: number };
  /** code, middle x, middle z, width */
  keys: [string, number, number, number][];
  pitch: number;
  bulb: [number, number, number];
  dome: number;
  hinge: [number, number, number];
  lean: number;
  page: [number, number];
  /** what a full white pixel stands for, for each light in each map */
  light: Record<string, [number, number, number, number]>;
};

export type Desk = { info: DeskInfo; shapes: Map<string, THREE.BufferGeometry> };

/** Fetches the shapes and turns each into geometry. Everything stays packed as whole numbers on the GPU. */
export async function loadDesk(jsonUrl: string, binUrl: string): Promise<Desk> {
  const get = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Could not load ${url}`);
    return r;
  };
  const [info, bin] = await Promise.all([
    get(jsonUrl).then((r) => r.json() as Promise<DeskInfo>),
    get(binUrl).then((r) => r.arrayBuffer()),
  ]);
  const shapes = new Map<string, THREE.BufferGeometry>();
  for (const p of info.parts) {
    const g = new THREE.BufferGeometry();
    const raw = new Uint16Array(bin, p.pos, p.n * 4);
    const pos = new Float32Array(p.n * 3);
    for (let k = 0; k < p.n; k++) for (let a = 0; a < 3; a++) pos[k * 3 + a] = p.lo[a] + (raw[k * 4 + a] / 65535) * p.span[a];
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(bin, p.nor, p.n * 4), 4), 3, 0, true));
    g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(bin, p.uv, p.n * 2), 2, true));
    if (p.uv1 !== undefined) g.setAttribute("aPage", new THREE.BufferAttribute(new Uint16Array(bin, p.uv1, p.n * 2), 2, true));
    if (p.name === "caps") {
      // Which key each point belongs to, and where it sits on that key's cap, for the lettering
      const key = new Float32Array(p.n * 3);
      for (let k = 0; k < p.n; k++) {
        const id = raw[k * 4 + 3];
        const [, x, z] = info.keys[id];
        key[k * 3] = id;
        key[k * 3 + 1] = (pos[k * 3] - x) / info.pitch;
        key[k * 3 + 2] = (pos[k * 3 + 2] - z) / info.pitch;
      }
      g.setAttribute("aKey", new THREE.BufferAttribute(key, 3));
    }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, p.idx, p.i), 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    shapes.set(p.name, g);
  }
  return { info, shapes };
}

/** Loads one light map and packs its four tiles into one texture on the GPU, with mipmaps. */
export async function loadLight(renderer: THREE.WebGLRenderer, url: string): Promise<THREE.WebGLRenderTarget> {
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  const img = t.image as { width: number; height: number };
  const w = img.width / 2;
  const h = img.height / 2;
  const target = new THREE.WebGLRenderTarget(w, h, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
  });
  const mat = new THREE.ShaderMaterial({
    vertexShader: unpackVert,
    fragmentShader: unpackFrag,
    uniforms: { tTiles: { value: t }, uSize: { value: new THREE.Vector2(w, h) } },
    depthTest: false,
    blending: THREE.NoBlending,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const before = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, new THREE.Camera());
  renderer.setRenderTarget(before);
  quad.geometry.dispose();
  mat.dispose();
  t.dispose();
  return target;
}
