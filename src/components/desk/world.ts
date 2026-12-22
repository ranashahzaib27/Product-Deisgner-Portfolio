import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { lampColors, type DeskScreen } from "@/lib/desk";

/**
 * A small desk built from code, lit in real time: a monitor that plays real
 * screens from the case studies, a keyboard that types to itself, a mug with
 * steam, a sketchbook, a lamp you can switch off, and dust in the light of
 * the screen. No downloaded models or textures beyond the screens themselves.
 *
 * Modes:
 * - pinned: the camera follows a path scrubbed by scroll, ending with the
 *   screen filling the view.
 * - compact: a fixed view with a slow sway, for phones and tablets.
 * - still: one frame per change, for reduced motion.
 */
export type DeskMode = "pinned" | "compact" | "still";

/** The things on the desk that answer a tap. */
export type Hit = "screen" | "lamp" | "calendar" | "keyboard" | "mug";

/** Where a tappable thing sits on the canvas this frame, in CSS pixels. */
export type Spot = { kind: Hit; x: number; y: number; show: boolean };

type Options = {
  canvas: HTMLCanvasElement;
  /** Each screen with its image addresses resolved, one or more parts from the top down */
  screens: (DeskScreen & { urls: string[]; name: string; sub: string })[];
  mode: DeskMode;
  onOpen?: (slug: string) => void;
  onLamp?: (on: boolean) => void;
  /** The desk calendar was tapped: move on to the next screen */
  onNext?: () => void;
  /** Each frame: where the tappable things are, for the dots and labels drawn over the canvas */
  onSpots?: (spots: Spot[]) => void;
  /** The mouse moved onto or off a tappable thing */
  onHover?: (kind: Hit | null) => void;
  onReady?: () => void;
  /** Phones and tablets: fewer pixels and particles, and touch never sways the camera */
  lite?: boolean;
};

/* Layout, in metres */
const SCREEN = { w: 1.0, h: 0.625, x: 0, y: 0.56, z: -0.25 };
const GLASS_Z = SCREEN.z + 0.0162;

const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const screenVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const screenFrag = /* glsl */ `
uniform sampler2D tA;
uniform sampler2D tA2;
uniform sampler2D tB;
uniform sampler2D tB2;
uniform vec2 wA;      // x: share of the image's height in view, y: top of the view (1 is the top)
uniform vec2 wB;
uniform float sA;     // share of the page held by the first part; 1 for a single image
uniform float sB;
uniform float uMix;   // 0 shows A, 1 shows B; B is uncovered from the foot
uniform float uPower; // 0 off, 1 on
uniform float uClose; // 1 once the camera is right at the glass
uniform float uTime;
varying vec2 vUv;

// A tall page comes in two parts; d is the distance from the top of the whole page.
// Both parts are sampled with clamped coordinates, so the seam has no mip blur line.
vec3 pick(sampler2D t1, sampler2D t2, vec2 w, float split, vec2 uv) {
  float d = 1.0 - (w.y - (1.0 - uv.y) * w.x);
  vec3 a = texture2D(t1, vec2(uv.x, 1.0 - clamp(d / split, 0.0, 1.0))).rgb;
  if (split >= 0.999) return a;
  vec3 b = texture2D(t2, vec2(uv.x, 1.0 - clamp((d - split) / (1.0 - split), 0.0, 1.0))).rgb;
  return mix(a, b, step(split, d));
}

void main() {
  vec2 uv = vUv;
  float e = uMix < 0.5 ? 4.0 * uMix * uMix * uMix : 1.0 - pow(-2.0 * uMix + 2.0, 3.0) / 2.0;
  float edge = e * 1.08;
  float m = 1.0 - smoothstep(edge - 0.08, edge, uv.y);
  vec3 a = pick(tA, tA2, wA, sA, uv);
  // The next screen rises into place as it is uncovered
  vec3 b = pick(tB, tB2, wB, sB, vec2(uv.x, uv.y + (1.0 - e) * 0.05));
  vec3 col = mix(a, b, m);
  float moving = step(0.001, uMix) * step(uMix, 0.999);
  col += vec3(0.9) * exp(-abs(uv.y - (edge - 0.04)) * 90.0) * 0.22 * moving;

  // Power on: a bright line widens, then opens to the full picture
  float lineW = smoothstep(0.0, 0.35, uPower);
  float halfH = mix(0.0015, 0.52, smoothstep(0.35, 1.0, uPower));
  float band = (1.0 - smoothstep(halfH, halfH + 0.006, abs(uv.y - 0.5)))
             * (1.0 - smoothstep(lineW * 0.5, lineW * 0.5 + 0.006, abs(uv.x - 0.5)));
  float flash = (1.0 - smoothstep(0.35, 0.95, uPower)) * step(0.001, uPower);
  col = col * band + vec3(0.85) * band * flash * 0.7;

  // Glass: a soft falloff to the edges and a faint diagonal sheen, both gone at the glass
  vec2 c = (uv - 0.5) * vec2(1.0, 1.25);
  float vig = mix(0.86, 1.0, smoothstep(0.75, 0.2, length(c)));
  col *= mix(vig, 1.0, uClose);
  float d = uv.x * 0.55 + uv.y;
  float sheen = smoothstep(0.08, 0.0, abs(d - 1.12 - sin(uTime * 0.15) * 0.04)) * 0.045;
  col += sheen * (1.0 - uClose) * band;
  col *= 0.94;

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

type Key = { mesh: THREE.InstancedMesh; base: THREE.Matrix4[]; press: Float32Array };

export class DeskWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.01, 30);
  private clock = new THREE.Clock();
  private raf = 0;
  private running = false;
  private disposed = false;
  private mode: DeskMode;
  private opts: Options;

  /* Camera */
  private posCurve!: THREE.CatmullRomCurve3;
  private tgtCurve!: THREE.CatmullRomCurve3;
  private times: number[] = [];
  private progress = 0;
  private shown = 0;
  private pointer = new THREE.Vector2();
  private pointerS = new THREE.Vector2();
  private look = new THREE.Vector3();

  /* Screen */
  private screenMat!: THREE.ShaderMaterial;
  private screenMesh!: THREE.Mesh;
  private textures: (THREE.Texture[] | null)[] = [];
  private current = 0;
  private target = 0;
  private incoming = 0;
  private mixT = 0;
  private mixing = false;
  private power = 0;
  private powerTarget = 0;
  private scrollPhase = 0;
  private lightNow = new THREE.Color("#2fb3b1");
  private lightTo = new THREE.Color("#2fb3b1");
  private front!: THREE.RectAreaLight;
  private back!: THREE.RectAreaLight;

  /* Props */
  private keys!: Key;
  private steam!: THREE.Points;
  private steamSeeds!: Float32Array;
  private dust!: THREE.Points;
  private dustSeeds!: Float32Array;
  private lamp!: THREE.SpotLight;
  private lampGroup!: THREE.Group;
  private bulb!: THREE.MeshStandardMaterial;
  private lampOn = true;
  private lampLevel = 1;
  private lampIndex = 0;
  private lampNow = new THREE.Color(lampColors[0]);
  private lampTo = new THREE.Color(lampColors[0]);

  /* Props that drop onto the desk as the section scrolls in, and lift under the mouse */
  private props: {
    obj: THREE.Object3D;
    base: THREE.Vector3;
    at: number;
    kind: Hit | null;
    lift: number;
    shadow: THREE.Mesh;
    landed: number;
  }[] = [];
  private shadowMats: THREE.MeshBasicMaterial[] = [];

  /* Drag to look around */
  private dragging = false;
  private dragX0 = 0;
  private dragMoved = false;
  private orbit = 0;
  private orbitTo = 0;
  private spots: Spot[] = [];
  private assembled = 0;

  /* Lamp pull cord */
  private cord!: THREE.Group;
  private cordPulled = -10;

  /* Flip calendar */
  private calPages: THREE.Texture[] = [];
  private calUnder!: THREE.MeshStandardMaterial;
  private calFlip!: THREE.Group;
  private calFlipFront!: THREE.MeshStandardMaterial;
  private calShown = 0;
  private calT = 1;

  /* Little reactions */
  private burst = 0;
  private puff = 0;

  /* Theme */
  private deskMat!: THREE.MeshStandardMaterial;
  private wallMat!: THREE.MeshStandardMaterial;
  private hemi!: THREE.HemisphereLight;
  private rim!: THREE.DirectionalLight;
  private light = false;

  private ray = new THREE.Raycaster();
  private hovering: Hit | null = null;
  private needsFrame = true;
  private readyFired = false;

  constructor(opts: Options) {
    this.opts = opts;
    this.mode = opts.mode;
    const { canvas } = opts;
    // Throws when WebGL is not available; the caller shows the still picture instead
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    RectAreaLightUniformsLib.init();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.12;
    pmrem.dispose();
    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = new THREE.Fog(0x000000, 3.4, 7.5);

    this.build();
    this.loadScreens();
    this.resize();
    this.bindPointer();
  }

  /* ------------------------------------------------------------------ */
  /* Building the desk                                                   */
  /* ------------------------------------------------------------------ */

  private build() {
    const s = this.scene;
    const matte = (color: string, roughness = 0.6, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    // Desk and the wall behind it
    this.deskMat = matte("#151515", 0.38);
    const desk = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.06, 1.5, 2, 0.01), this.deskMat);
    desk.position.set(0, -0.03, 0.12);
    s.add(desk);
    this.wallMat = matte("#1a1a1a", 0.95);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), this.wallMat);
    wall.position.set(0, 1.6, -0.75);
    s.add(wall);

    // Monitor: bezel, glass, housing, neck and foot
    const black = matte("#0b0b0b", 0.32, 0.55);
    const alu = matte("#8d8d8d", 0.28, 1);
    const monitor = new THREE.Group();
    const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.67, 0.03, 4, 0.016), black);
    bezel.position.set(SCREEN.x, SCREEN.y, SCREEN.z);
    const housing = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.48, 0.06, 4, 0.03), alu);
    housing.position.set(SCREEN.x, SCREEN.y - 0.02, SCREEN.z - 0.04);
    const neck = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.5, 0.024, 3, 0.01), alu);
    neck.position.set(0, 0.27, SCREEN.z - 0.085);
    neck.rotation.x = 0.1;
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.014, 0.22, 3, 0.006), alu);
    foot.position.set(0, 0.007, SCREEN.z - 0.06);
    monitor.add(bezel, housing, neck, foot);
    s.add(monitor);
    this.contactShadow(0, SCREEN.z - 0.06, 0.62, 0.42);

    this.screenMat = new THREE.ShaderMaterial({
      vertexShader: screenVert,
      fragmentShader: screenFrag,
      toneMapped: false,
      fog: false,
      uniforms: {
        tA: { value: null },
        tA2: { value: null },
        tB: { value: null },
        tB2: { value: null },
        sA: { value: 1 },
        sB: { value: 1 },
        wA: { value: new THREE.Vector2(1, 1) },
        wB: { value: new THREE.Vector2(1, 1) },
        uMix: { value: 0 },
        uPower: { value: 0 },
        uClose: { value: 0 },
        uTime: { value: 0 },
      },
    });
    this.screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), this.screenMat);
    this.screenMesh.position.set(SCREEN.x, SCREEN.y, GLASS_Z);
    s.add(this.screenMesh);

    // The screen lights the desk in front, and a glow on the wall behind
    this.front = new THREE.RectAreaLight(this.lightNow, 0, SCREEN.w, SCREEN.h);
    this.front.position.set(SCREEN.x, SCREEN.y, GLASS_Z + 0.002);
    this.front.lookAt(SCREEN.x, SCREEN.y, 3);
    this.back = new THREE.RectAreaLight(this.lightNow, 0, 0.8, 0.42);
    this.back.position.set(SCREEN.x, SCREEN.y, SCREEN.z - 0.075);
    this.back.lookAt(SCREEN.x, SCREEN.y + 0.15, -3);
    s.add(this.front, this.back);

    this.hemi = new THREE.HemisphereLight(0x9aa0a6, 0x050505, 0.18);
    s.add(this.hemi);
    const rim = new THREE.DirectionalLight(0xc8d0dc, 0.55);
    this.rim = rim;
    rim.position.set(-2.4, 2.2, -1.6);
    s.add(rim);

    this.buildKeyboard(matte);
    this.buildMug(matte);
    this.buildSketchbook(matte);
    this.buildLamp(matte, alu);
    this.buildDust();

    // Mouse
    const mouse = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), matte("#1b1b1b", 0.35, 0.2));
    mouse.scale.set(0.034, 0.016, 0.055);
    mouse.position.set(0.5, 0.012, 0.38);
    mouse.rotation.y = -0.12;
    s.add(mouse);
    this.addProp(mouse, 0.012, null, [0.12, 0.17]);
    this.buildCalendar(matte);
  }

  private addProp(obj: THREE.Object3D, at: number, kind: Hit | null, shadow: [number, number] = [0.2, 0.2]) {
    const s = this.contactShadow(obj.position.x, obj.position.z, shadow[0], shadow[1], obj.rotation.y);
    this.props.push({ obj, base: obj.position.clone(), at, kind, lift: 0, shadow: s, landed: 0 });
    obj.userData.hit = kind;
  }

  /** A soft dark patch on the desk under a thing, so it sits on the desk instead of floating. */
  private contactShadow(x: number, z: number, w: number, d: number, rotY = 0) {
    const mat = new THREE.MeshBasicMaterial({ map: shadowBlob(), color: 0x000000, transparent: true, depthWrite: false, opacity: 0.55 });
    this.shadowMats.push(mat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    // Laid flat, then turned to match the thing above it
    m.rotation.set(-Math.PI / 2, rotY, 0, "YXZ");
    m.scale.set(w, d, 1);
    m.position.set(x, 0.0015, z);
    m.renderOrder = 1;
    this.scene.add(m);
    return m;
  }

  /** A desk calendar whose page shows the project on the screen, and flips over when it changes. */
  private buildCalendar(matte: (c: string, r?: number, m?: number) => THREE.MeshStandardMaterial) {
    const g = new THREE.Group();
    g.position.set(-0.78, 0, -0.16);
    g.rotation.y = 0.42;
    const W = 0.17;
    const H = 0.12;
    // A tent stand leaning back
    const stand = new THREE.Mesh(new RoundedBoxGeometry(W + 0.01, 0.135, 0.006, 2, 0.002), matte("#1e1e1e", 0.6));
    stand.position.set(0, 0.066, -0.025);
    stand.rotation.x = -0.32;
    g.add(stand);
    const face = new THREE.Group();
    face.position.set(0, 0.126, -0.002);
    face.rotation.x = -0.32;
    g.add(face);
    // The page underneath, then the page that flips up over the rings
    const paper = (map?: THREE.Texture) => new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : 0xe9e7e1, roughness: 0.9 });
    this.calPages = this.opts.screens.map((sc, i) => calendarPage(sc.name, sc.sub, i + 1, this.opts.screens.length));
    this.calUnder = paper(this.calPages[0]);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(W, H), this.calUnder);
    under.position.set(0, -H / 2, 0.004);
    face.add(under);
    this.calFlip = new THREE.Group();
    this.calFlip.position.set(0, 0, 0.006);
    this.calFlipFront = paper(this.calPages[0]);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), this.calFlipFront);
    front.position.y = -H / 2;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), paper());
    back.position.set(0, -H / 2, -0.0005);
    back.rotation.y = Math.PI;
    this.calFlip.add(front, back);
    this.calFlip.visible = false;
    face.add(this.calFlip);
    // Spiral rings along the top
    const ring = matte("#bdbdbd", 0.3, 1);
    for (let k = 0; k < 9; k++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0012, 6, 12), ring);
      r.position.set(-W / 2 + 0.014 + k * ((W - 0.028) / 8), 0.002, 0.006);
      r.rotation.y = Math.PI / 2;
      face.add(r);
    }
    this.scene.add(g);
    this.addProp(g, 0.044, "calendar", [0.28, 0.18]);
  }

  private buildKeyboard(matte: (c: string, r?: number, m?: number) => THREE.MeshStandardMaterial) {
    const kb = new THREE.Group();
    kb.position.set(-0.02, 0, 0.36);
    kb.rotation.y = 0.02;
    const base = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.016, 0.215, 3, 0.006), matte("#8d8d8d", 0.3, 1));
    base.position.y = 0.008;
    kb.add(base);

    const cols = 14;
    const rows = 5;
    const pitch = 0.0445;
    const count = cols * rows;
    const geo = new RoundedBoxGeometry(0.037, 0.009, 0.037, 2, 0.004);
    const mesh = new THREE.InstancedMesh(geo, matte("#1d1d1d", 0.5, 0.1), count + 1);
    const base4: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // The bottom row is shorter around the space bar
        if (r === rows - 1 && c >= 4 && c <= 9) continue;
        m.makeTranslation((c - (cols - 1) / 2) * pitch, 0.02, (r - (rows - 1) / 2) * pitch);
        base4.push(m.clone());
        mesh.setMatrixAt(i++, m);
      }
    }
    // Space bar
    m.compose(new THREE.Vector3(0, 0.02, (rows - 1) / 2 * pitch), new THREE.Quaternion(), new THREE.Vector3(6.6, 1, 1));
    base4.push(m.clone());
    mesh.setMatrixAt(i++, m);
    mesh.count = i;
    kb.add(mesh);
    this.keys = { mesh, base: base4, press: new Float32Array(i) };
    this.scene.add(kb);
    this.addProp(kb, 0.004, "keyboard", [0.82, 0.36]);
  }

  private buildMug(matte: (c: string, r?: number, m?: number) => THREE.MeshStandardMaterial) {
    const mug = new THREE.Group();
    mug.position.set(-0.68, 0, 0.12);
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.042, 0),
      new THREE.Vector2(0.045, 0.004),
      new THREE.Vector2(0.046, 0.1),
      new THREE.Vector2(0.041, 0.1),
      new THREE.Vector2(0.04, 0.012),
      new THREE.Vector2(0, 0.012),
    ];
    const ceramic = matte("#d8d8d4", 0.22, 0);
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), ceramic);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0065, 12, 24, Math.PI), ceramic);
    handle.position.set(0.046, 0.052, 0);
    handle.rotation.z = -Math.PI / 2;
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.0405, 32), matte("#1a110b", 0.15));
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.085;
    mug.add(body, handle, coffee);
    this.scene.add(mug);
    this.addProp(mug, 0.02, "mug", [0.17, 0.17]);

    // Steam: soft points that rise, sway and fade
    const n = 26;
    const pos = new Float32Array(n * 3);
    this.steamSeeds = new Float32Array(n);
    for (let k = 0; k < n; k++) this.steamSeeds[k] = Math.random();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.steam = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.05,
        map: softDot(),
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        color: 0xffffff,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.steam.position.set(-0.68, 0.09, 0.12);
    this.scene.add(this.steam);
  }

  private buildSketchbook(matte: (c: string, r?: number, m?: number) => THREE.MeshStandardMaterial) {
    const book = new THREE.Group();
    book.position.set(-0.98, 0.0, 0.42);
    book.rotation.y = 0.32;
    const cover = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.014, 0.23, 2, 0.004), matte("#202020", 0.7));
    cover.position.y = 0.007;
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 0.215),
      new THREE.MeshStandardMaterial({ map: sketchTexture(), roughness: 0.92 }),
    );
    paper.rotation.x = -Math.PI / 2;
    paper.position.y = 0.0145;
    const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.17, 6), matte("#c9c9c9", 0.5));
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.5;
    pencil.position.set(0.2, 0.006, 0.02);
    book.add(cover, paper, pencil);
    this.scene.add(book);
    this.addProp(book, 0.028, null, [0.44, 0.34]);
  }

  private buildLamp(
    matte: (c: string, r?: number, m?: number) => THREE.MeshStandardMaterial,
    alu: THREE.MeshStandardMaterial,
  ) {
    const g = new THREE.Group();
    g.position.set(0.98, 0, -0.18);
    const dark = matte("#141414", 0.4, 0.6);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.022, 40), dark);
    base.position.y = 0.011;
    // Two arms, the second bent back over the desk
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 12), alu);
    arm1.position.set(0.02, 0.26, 0);
    arm1.rotation.z = -0.15;
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 12), dark);
    joint.position.set(0.057, 0.505, 0);
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.42, 12), alu);
    arm2.position.set(-0.13, 0.59, 0.07);
    arm2.rotation.set(0.35, 0, 1.15);
    const head = new THREE.Group();
    head.position.set(-0.31, 0.65, 0.15);
    // Tipped toward the middle of the desk
    head.rotation.set(0.25, 0, -0.55);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.13, 40, 1, true), dark);
    shade.material = dark.clone();
    (shade.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    this.bulb = new THREE.MeshStandardMaterial({ color: "#222", emissive: new THREE.Color("#fff1dc"), emissiveIntensity: 3 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 12), this.bulb);
    bulb.position.y = -0.045;
    head.add(shade, bulb);
    // A pull cord with a bead hangs from the shade: tap the lamp and it is pulled
    this.cord = new THREE.Group();
    this.cord.position.set(-0.265, 0.6, 0.16);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 1, 6), matte("#9a9a9a", 0.6));
    string.position.y = -0.5;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), matte("#d9d9d9", 0.25, 0.4));
    bead.name = "bead";
    this.cord.add(string, bead);
    g.add(base, arm1, joint, arm2, head, this.cord);
    this.lampGroup = g;
    this.scene.add(g);
    this.addProp(g, 0.036, "lamp", [0.26, 0.26]);

    this.lamp = new THREE.SpotLight(0xffe9cf, 6, 3.2, 0.62, 0.65, 1.6);
    const hw = new THREE.Vector3();
    g.updateMatrixWorld(true);
    bulb.getWorldPosition(hw);
    this.lamp.position.copy(hw);
    this.lamp.target.position.set(0.25, 0, 0.3);
    this.scene.add(this.lamp, this.lamp.target);
  }

  private buildDust() {
    const n = this.opts.lite ? 30 : this.mode === "pinned" ? 70 : 40;
    const pos = new Float32Array(n * 3);
    this.dustSeeds = new Float32Array(n * 3);
    for (let k = 0; k < n * 3; k++) this.dustSeeds[k] = Math.random();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.008,
        map: softDot(),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: this.lightNow,
      }),
    );
    this.scene.add(this.dust);
  }

  /* ------------------------------------------------------------------ */
  /* Screens                                                             */
  /* ------------------------------------------------------------------ */

  private loadScreens() {
    const loader = new THREE.TextureLoader();
    const aniso = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = this.opts.screens.map(() => null);
    this.opts.screens.forEach((sc, i) => {
      const parts: THREE.Texture[] = [];
      let left = sc.urls.length;
      sc.urls.forEach((url, k) => {
        loader.load(url, (t) => {
          if (this.disposed) return t.dispose();
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = aniso;
          t.generateMipmaps = true;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.magFilter = THREE.LinearFilter;
          parts[k] = t;
          if (--left > 0) return;
          this.textures[i] = parts;
          if (i === this.current) this.bind("A", i, this.scrollPhase);
          this.needsFrame = true;
          if (!this.running) this.frame(0);
          if (!this.readyFired && this.textures[this.current]) {
            this.readyFired = true;
            this.opts.onReady?.();
          }
        });
      });
    });
    this.lightNow.set(this.opts.screens[0]?.light ?? "#ffffff");
    this.lightTo.copy(this.lightNow);
  }

  /** Put screen i's images on slot A or B, at a scroll position for a tall page. */
  private bind(slot: "A" | "B", i: number, phase: number) {
    const u = this.screenMat.uniforms;
    const tx = this.textures[i];
    if (!tx) return;
    u[`t${slot}`].value = tx[0];
    u[`t${slot}2`].value = tx[1] ?? tx[0];
    u[`s${slot}`].value = tx.length > 1 ? 1 / tx.length : 1;
    this.setWindow(slot === "A" ? "wA" : "wB", i, phase);
  }

  /** The window onto a tall image: how much of it shows, and where the top sits. */
  private setWindow(which: "wA" | "wB", i: number, phase: number) {
    const sc = this.opts.screens[i];
    const h = Math.min(1, SCREEN.h / SCREEN.w / (sc?.ratio ?? 0.625));
    const top = 1 - phase * (1 - h);
    (this.screenMat.uniforms[which].value as THREE.Vector2).set(h, top);
  }

  private flipCalendar(i: number) {
    if (i === this.calShown) return;
    this.calFlipFront.map = this.calPages[this.calShown];
    this.calFlipFront.needsUpdate = true;
    this.calUnder.map = this.calPages[i];
    this.calUnder.needsUpdate = true;
    this.calShown = i;
    if (this.mode === "still") return;
    this.calT = 0;
    this.calFlip.visible = true;
  }

  /** Show screen i, uncovering it from the foot over the one before. */
  show(i: number) {
    const n = this.opts.screens.length;
    this.target = ((i % n) + n) % n;
    this.lightTo.set(this.opts.screens[this.target].light);
    if (this.mode === "still") {
      this.current = this.target;
      this.bind("A", this.current, 0);
      this.flipCalendar(this.current);
      this.lightNow.copy(this.lightTo);
      this.needsFrame = true;
    }
  }

  setProgress(p: number) {
    this.progress = Math.min(1, Math.max(0, p));
    this.needsFrame = true;
  }

  setPower(on: boolean) {
    this.powerTarget = on ? 1 : 0;
    if (this.mode === "still") this.power = this.powerTarget;
    this.needsFrame = true;
  }

  /**
   * The site's light theme: a pale room in daylight. The desk turns light
   * oak, the wall and the background white, and steam and dust are drawn
   * darker so they still show against a bright room.
   */
  setLight(light: boolean) {
    if (light === this.light) return;
    this.light = light;
    const bg = new THREE.Color(light ? 0xffffff : 0x000000);
    this.renderer.setClearColor(bg, 1);
    (this.scene.background as THREE.Color).copy(bg);
    (this.scene.fog as THREE.Fog).color.copy(bg);
    this.deskMat.color.set(light ? "#cfc6b8" : "#151515");
    this.deskMat.roughness = light ? 0.5 : 0.38;
    this.wallMat.color.set(light ? "#ececea" : "#1a1a1a");
    this.hemi.color.set(light ? 0xffffff : 0x9aa0a6);
    this.hemi.groundColor.set(light ? 0xb8b4ae : 0x050505);
    this.hemi.intensity = light ? 1.5 : 0.18;
    this.rim.intensity = light ? 0.9 : 0.55;
    this.scene.environmentIntensity = light ? 0.5 : 0.12;
    this.renderer.toneMappingExposure = light ? 1.0 : 1.05;
    const steam = this.steam.material as THREE.PointsMaterial;
    steam.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    steam.color.set(light ? 0x8a8a8a : 0xffffff);
    steam.needsUpdate = true;
    const dust = this.dust.material as THREE.PointsMaterial;
    dust.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    dust.needsUpdate = true;
    this.shadowMats.forEach((m) => (m.opacity = light ? 0.32 : 0.55));
    this.needsFrame = true;
    if (!this.running) this.frame(0);
  }

  /** Kept for callers; the greeting now lives in the card beside the desk. */
  setNote(company: string) {
    void company;
  }

  /** Each tap moves the lamp to its next colour; after the last colour it goes off, and the next tap starts over. */
  toggleLamp() {
    this.cordPulled = this.clock.elapsedTime;
    if (!this.lampOn) {
      this.lampOn = true;
      this.lampIndex = 0;
    } else if (this.lampIndex < lampColors.length - 1) {
      this.lampIndex++;
    } else {
      this.lampOn = false;
    }
    this.lampTo.set(lampColors[this.lampIndex]);
    this.opts.onLamp?.(this.lampOn);
    if (this.mode === "still") {
      this.lampLevel = this.lampOn ? 1 : 0;
      this.lampNow.copy(this.lampTo);
    }
    this.needsFrame = true;
    if (!this.running) this.frame(0);
  }

  /* ------------------------------------------------------------------ */
  /* Camera                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Where the push-in stops. On a wide view the screen covers the whole view.
   * On a narrow or portrait view covering it would crop most of the screen
   * away, so the screen fits the width exactly instead, sharp edge to edge.
   */
  private fitDistance() {
    const f = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const byH = SCREEN.h / 2 / Math.tan(f);
    const byW = SCREEN.w / 2 / (Math.tan(f) * this.camera.aspect);
    if (this.camera.aspect < 1.2) return byW;
    return Math.min(byH, byW) * 0.985;
  }

  /** Portrait: the monitor sits across the phone's width, the desk below it, the title above. */
  private portraitPath(d: number) {
    const Z = (k: number) => GLASS_Z + d * k;
    return {
      pos: [
        new THREE.Vector3(0.55, 1.5, Z(1.9)),
        new THREE.Vector3(0.3, 1.05, Z(1.45)),
        new THREE.Vector3(-0.12, 0.86, Z(1.22)),
        new THREE.Vector3(-0.24, 0.76, Z(1.16)),
        new THREE.Vector3(0.06, 0.62, Z(1.07)),
        new THREE.Vector3(SCREEN.x, SCREEN.y, Z(1)),
      ],
      tgt: [
        new THREE.Vector3(0, 0.3, -0.1),
        new THREE.Vector3(0, 0.38, -0.15),
        new THREE.Vector3(0.01, 0.44, -0.2),
        new THREE.Vector3(-0.02, 0.47, -0.22),
        new THREE.Vector3(0, 0.53, -0.25),
        new THREE.Vector3(SCREEN.x, SCREEN.y, GLASS_Z),
      ],
    };
  }

  private buildPath() {
    const d = this.fitDistance();
    const a = this.camera.aspect;
    this.times = [0, 0.14, 0.4, 0.66, 0.84, 1];
    if (a < 1) {
      const p = this.portraitPath(d);
      this.posCurve = new THREE.CatmullRomCurve3(p.pos, false, "centripetal");
      this.tgtCurve = new THREE.CatmullRomCurve3(p.tgt, false, "centripetal");
      return;
    }
    // Narrower views stand further back so the whole desk still fits
    const back = a < 1.3 ? 1.25 : 1;
    const P = (x: number, y: number, z: number) => new THREE.Vector3(x * back, y, z * back);
    const pos = [
      P(2.05, 1.55, 3.3),
      P(1.25, 1.0, 2.35),
      P(0.1, 0.86, 2.05),
      P(-0.55, 0.78, 1.75),
      new THREE.Vector3(0.22, 0.66, 1.15),
      new THREE.Vector3(SCREEN.x, SCREEN.y, GLASS_Z + d),
    ];
    const tgt = [
      new THREE.Vector3(0, 0.36, -0.1),
      new THREE.Vector3(0, 0.42, -0.15),
      new THREE.Vector3(0.02, 0.46, -0.2),
      new THREE.Vector3(-0.05, 0.48, -0.22),
      new THREE.Vector3(0, 0.53, -0.25),
      new THREE.Vector3(SCREEN.x, SCREEN.y, GLASS_Z),
    ];
    this.posCurve = new THREE.CatmullRomCurve3(pos, false, "centripetal");
    this.tgtCurve = new THREE.CatmullRomCurve3(tgt, false, "centripetal");
  }

  /** Scroll progress to a point along the path, so each keyframe lands at its own scroll position. */
  private pathU(p: number) {
    const t = this.times;
    const n = t.length - 1;
    for (let k = 0; k < n; k++) {
      if (p <= t[k + 1]) {
        const local = (p - t[k]) / (t[k + 1] - t[k]);
        // Ease only into the very last stop, so the push-in settles exactly on the glass
        const l = k === n - 1 ? 1 - Math.pow(1 - local, 2) : local;
        return (k + l) / n;
      }
    }
    return 1;
  }

  private placeCamera(dt: number, t: number) {
    const cam = this.camera;
    if (this.mode === "pinned") {
      this.shown = damp(this.shown, this.progress, 5, dt);
      const u = this.pathU(this.shown);
      this.posCurve.getPoint(u, cam.position);
      this.tgtCurve.getPoint(u, this.look);
      const loose = 1 - smooth(0.78, 0.96, this.shown);
      this.pointerS.x = damp(this.pointerS.x, this.pointer.x, 4, dt);
      this.pointerS.y = damp(this.pointerS.y, this.pointer.y, 4, dt);
      cam.position.x += this.pointerS.x * 0.12 * loose;
      cam.position.y += this.pointerS.y * 0.07 * loose;
      // A slow breath so the scene never sits dead still
      cam.position.y += Math.sin(t * 0.6) * 0.008 * loose;
    } else {
      const a = cam.aspect;
      // The lens widens for narrow views (see resize), so these stay close to 1
      const back = a < 1 ? 1.05 : a < 1.3 ? 1.1 : a < 1.4 ? 1.3 : 1.05;
      const sway = this.mode === "compact" ? Math.sin(t * 0.25) : 0;
      this.pointerS.x = damp(this.pointerS.x, this.pointer.x, 3, dt);
      this.pointerS.y = damp(this.pointerS.y, this.pointer.y, 3, dt);
      cam.position.set(
        (0.75 + sway * 0.35 + this.pointerS.x * 0.15) * back,
        0.92 + this.pointerS.y * 0.06,
        2.25 * back,
      );
      this.look.set(0, 0.4, -0.12);
    }
    // Drag to look around: the camera swings round the desk and springs back on release
    this.orbit = damp(this.orbit, this.orbitTo, this.dragging ? 10 : 4, dt);
    const swing = this.mode === "pinned" ? this.orbit * (1 - smooth(0.78, 0.94, this.shown)) : this.orbit;
    if (Math.abs(swing) > 1e-4) {
      const dx = cam.position.x - this.look.x;
      const dz = cam.position.z - this.look.z;
      const c = Math.cos(swing);
      const sn = Math.sin(swing);
      cam.position.x = this.look.x + dx * c + dz * sn;
      cam.position.z = this.look.z - dx * sn + dz * c;
    }
    cam.lookAt(this.look);
  }

  /* ------------------------------------------------------------------ */
  /* Pointer                                                             */
  /* ------------------------------------------------------------------ */

  private onDown = (e: PointerEvent) => {
    if (this.mode === "still") return;
    this.dragging = true;
    this.dragMoved = false;
    this.dragX0 = e.clientX;
  };

  private onUp = () => {
    if (!this.dragging) return;
    this.dragging = false;
    this.orbitTo = 0;
    this.opts.canvas.style.cursor = this.hovering ? "pointer" : "grab";
  };

  private onMove = (e: PointerEvent) => {
    if (this.dragging) {
      const dx = e.clientX - this.dragX0;
      if (Math.abs(dx) > 6) this.dragMoved = true;
      const w = this.opts.canvas.clientWidth || 1;
      this.orbitTo = Math.max(-0.5, Math.min(0.5, (dx / w) * 1.6));
      if (this.dragMoved) this.opts.canvas.style.cursor = "grabbing";
    }
    // A finger dragging to scroll should not swing the camera or hover anything
    if (e.pointerType !== "mouse") return;
    const r = this.opts.canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = -((e.clientY - r.top) / r.height) * 2 + 1;
    this.pointer.set(x, y);
    const hit = this.pick(x, y);
    if (hit !== this.hovering) {
      this.hovering = hit;
      if (!this.dragging) this.opts.canvas.style.cursor = hit ? "pointer" : "grab";
      this.opts.onHover?.(hit);
    }
    this.needsFrame = true;
  };

  private onLeave = () => {
    this.pointer.set(0, 0);
    if (this.hovering) this.opts.onHover?.(null);
    this.hovering = null;
    this.onUp();
  };

  private onClick = (e: MouseEvent) => {
    // The end of a drag is not a tap
    if (this.dragMoved) {
      this.dragMoved = false;
      return;
    }
    const r = this.opts.canvas.getBoundingClientRect();
    const hit = this.pick(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (hit) this.act(hit);
  };

  /** What a tap on each thing does. The dots over the canvas call this too. */
  act(kind: Hit) {
    if (kind === "lamp") this.toggleLamp();
    else if (kind === "screen" && this.power > 0.5) this.opts.onOpen?.(this.opts.screens[this.current].slug);
    else if (kind === "calendar") this.opts.onNext?.();
    else if (kind === "keyboard") this.burst = 1.4;
    else if (kind === "mug") this.puff = 1.6;
    this.needsFrame = true;
    if (!this.running) this.frame(0);
  }

  private pick(x: number, y: number): Hit | null {
    this.ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    const targets: THREE.Object3D[] = [this.screenMesh, ...this.props.filter((p) => p.kind).map((p) => p.obj)];
    const first = this.ray.intersectObjects(targets, true)[0]?.object;
    if (!first) return null;
    if (first === this.screenMesh) return "screen";
    // Walk up to the prop that owns the mesh that was hit
    for (let o: THREE.Object3D | null = first; o; o = o.parent) if (o.userData.hit) return o.userData.hit as Hit;
    return null;
  }

  private bindPointer() {
    const c = this.opts.canvas;
    c.addEventListener("pointermove", this.onMove);
    c.addEventListener("pointerleave", this.onLeave);
    c.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
    c.addEventListener("click", this.onClick);
    if (this.mode !== "still") c.style.cursor = "grab";
  }

  /* ------------------------------------------------------------------ */
  /* Loop                                                                */
  /* ------------------------------------------------------------------ */

  resize() {
    const c = this.opts.canvas;
    const w = c.clientWidth || 1;
    const h = c.clientHeight || 1;
    const cap = this.opts.lite ? 1.5 : this.mode === "pinned" ? 2 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Portrait views widen the lens and push the fog back, so the desk still reads
    const portrait = this.camera.aspect < 1;
    this.camera.fov = portrait ? 50 : this.camera.aspect < 1.3 ? 38 : 32;
    const fog = this.scene.fog as THREE.Fog;
    fog.near = portrait ? 5 : 3.4;
    fog.far = portrait ? 11 : 7.5;
    this.camera.updateProjectionMatrix();
    this.buildPath();
    this.needsFrame = true;
    if (!this.running) this.frame(0);
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.clock.getDelta();
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.frame(Math.min(this.clock.getDelta(), 1 / 20));
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  /** Render one frame now, for the still mode after a change. */
  renderNow() {
    this.needsFrame = true;
    this.frame(0);
  }

  private frame(dt: number) {
    const animate = this.mode !== "still";
    const t = this.clock.elapsedTime;
    const u = this.screenMat.uniforms;
    u.uTime.value = t;

    // Power: scrubbed by scroll when pinned, eased on otherwise
    if (this.mode === "pinned") this.power = smooth(0.035, 0.13, this.shown);
    else if (animate) this.power = damp(this.power, this.powerTarget, 2.2, dt);
    u.uPower.value = this.power;
    u.uClose.value = this.mode === "pinned" ? smooth(0.82, 1, this.shown) : 0;

    // Screen changes run on time, not scroll, so a fast scroll never tears a wipe
    if (animate) {
      if (!this.mixing && this.target !== this.current && this.textures[this.target]) {
        this.mixing = true;
        this.incoming = this.target;
        this.mixT = 0;
        this.bind("B", this.target, 0);
      }
      if (this.mixing) {
        this.mixT = Math.min(1, this.mixT + dt / 1.1);
        u.uMix.value = this.mixT;
        if (this.mixT >= 1) {
          // The new screen becomes A, at the top of its page
          this.current = this.incoming;
          this.flipCalendar(this.current);
          this.scrollPhase = 0;
          this.bind("A", this.current, 0);
          u.uMix.value = 0;
          this.mixing = false;
        }
      }
      // A tall page scrolls slowly down and back up while it is on the glass
      const sc = this.opts.screens[this.current];
      if (!this.mixing && sc && sc.ratio > 0.7) {
        // About 14 seconds top to bottom: slow enough to read, eased at both ends
        this.scrollPhase += dt * 0.07;
        this.setWindow("wA", this.current, 0.5 - 0.5 * Math.cos(this.scrollPhase * Math.PI));
      }

      this.lightNow.lerp(this.lightTo, 1 - Math.exp(-dt * 2.5));
      // Soft fades: the lamp dims and changes colour over about half a second
      this.lampLevel = damp(this.lampLevel, this.lampOn ? 1 : 0, 4, dt);
      this.lampNow.lerp(this.lampTo, 1 - Math.exp(-dt * 4));
    }

    // Lights follow the screen and the lamp
    const glow = this.power;
    this.front.color.copy(this.lightNow);
    this.front.intensity = 5.5 * glow + (1 - this.lampLevel) * 1.5 * glow;
    this.back.color.copy(this.lightNow);
    this.back.intensity = 14 * glow;
    this.lamp.color.copy(this.lampNow);
    // The lamp only lights once it has landed on the desk
    this.lamp.intensity = 6 * this.lampLevel * Math.min(1, this.assembled * 1.6);
    this.bulb.emissive.copy(this.lampNow);
    this.bulb.emissiveIntensity = 3 * this.lampLevel;
    (this.dust.material as THREE.PointsMaterial).color.copy(this.lightNow);

    if (animate) {
      this.tickKeys(dt);
      this.tickSteam(t, dt);
      this.tickDust(t, glow);
      this.tickProps(dt, t);
    } else if (this.needsFrame) {
      this.tickSteam(0, 0);
      this.tickDust(0, glow);
      this.tickProps(1, t);
    }

    this.placeCamera(animate ? dt : 1, t);
    this.renderer.render(this.scene, this.camera);
    this.reportSpots();
    this.needsFrame = false;
  }

  private spotAt = new THREE.Vector3();
  /** Where each tappable thing is on the canvas, for the dots drawn over it. */
  private reportSpots() {
    if (!this.opts.onSpots) return;
    const w = this.opts.canvas.clientWidth;
    const h = this.opts.canvas.clientHeight;
    // No dots while the desk is still being set, or once the screen fills the view
    const calm = this.mode !== "pinned" || (this.shown > 0.12 && this.shown < 0.8);
    const anchor: Record<Hit, [THREE.Object3D | null, number, number, number]> = {
      screen: [null, SCREEN.x + SCREEN.w * 0.36, SCREEN.y + SCREEN.h * 0.36, GLASS_Z],
      lamp: [this.lampGroup, -0.31, 0.62, 0.15],
      calendar: [this.props.find((p) => p.kind === "calendar")?.obj ?? null, 0, 0.16, 0.02],
      mug: [this.props.find((p) => p.kind === "mug")?.obj ?? null, 0, 0.14, 0],
      keyboard: [this.props.find((p) => p.kind === "keyboard")?.obj ?? null, 0.2, 0.04, 0],
    };
    this.spots = (Object.keys(anchor) as Hit[]).map((kind) => {
      const [obj, x, y, z] = anchor[kind];
      this.spotAt.set(x, y, z);
      if (obj) obj.localToWorld(this.spotAt);
      const landed = kind === "screen" ? this.power : (this.props.find((p) => p.obj === obj)?.landed ?? 1);
      this.spotAt.project(this.camera);
      const sx = ((this.spotAt.x + 1) / 2) * w;
      const sy = ((1 - this.spotAt.y) / 2) * h;
      const inView = this.spotAt.z < 1 && sx > 16 && sx < w - 16 && sy > 16 && sy < h - 16;
      return { kind, x: sx, y: sy, show: calm && inView && landed > 0.95 };
    });
    this.opts.onSpots(this.spots);
  }

  private tickKeys(dt: number) {
    const k = this.keys;
    // Someone is typing, a few keys a second, in little bursts
    // A tap on the keyboard sets off a fast burst
    this.burst = Math.max(0, this.burst - dt);
    const rate = (this.power > 0.5 ? 9 : 0) + (this.burst > 0 ? 70 : 0);
    if (Math.random() < rate * dt * (0.6 + 0.4 * Math.sin(this.clock.elapsedTime * 1.7))) {
      k.press[Math.floor(Math.random() * k.press.length)] = 1;
    }
    const m = new THREE.Matrix4();
    let changed = false;
    for (let i = 0; i < k.press.length; i++) {
      if (k.press[i] <= 0) continue;
      k.press[i] = Math.max(0, k.press[i] - dt * 7);
      const down = Math.sin(k.press[i] * Math.PI) * 0.005;
      m.copy(k.base[i]);
      m.elements[13] -= down;
      k.mesh.setMatrixAt(i, m);
      changed = true;
    }
    if (changed) k.mesh.instanceMatrix.needsUpdate = true;
  }

  private steamClock = 0;
  private tickSteam(t: number, dt: number) {
    // A tap on the mug sends up a thicker, faster puff
    this.puff = Math.max(0, this.puff - dt);
    const boost = Math.min(1, this.puff);
    this.steamClock += dt * (0.18 + boost * 0.5);
    const tt = dt === 0 ? t * 0.18 : this.steamClock;
    const attr = this.steam.geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = attr.array as Float32Array;
    for (let k = 0; k < this.steamSeeds.length; k++) {
      const s = this.steamSeeds[k];
      const life = (tt + s) % 1;
      const spread = 1 + boost * 1.5;
      a[k * 3] = Math.sin(life * 6 + s * 20) * 0.018 * life * spread;
      a[k * 3 + 1] = life * (0.22 + boost * 0.12);
      a[k * 3 + 2] = Math.cos(life * 5 + s * 13) * 0.014 * life * spread;
    }
    attr.needsUpdate = true;
    (this.steam.material as THREE.PointsMaterial).opacity = (this.light ? 0.24 : 0.16) + boost * 0.22;
  }

  /** Props drop in as the section scrolls in, lift under the mouse; the cord springs; the calendar page flips. */
  private tickProps(dt: number, t: number) {
    // How far the desk has been set: scrubbed by scroll when pinned, played once on its own otherwise
    if (this.mode === "pinned") this.assembled = smooth(0, 0.11, this.shown) * 1.0001;
    else this.assembled = this.mode === "still" ? 1 : Math.min(1, this.assembled + dt / 1.6);
    for (const p of this.props) {
      const local = Math.min(1, Math.max(0, (this.assembled - p.at * 4) / 0.45));
      const e = backOut(local);
      const target = p.kind && p.kind === this.hovering ? 0.012 : 0;
      p.lift = dt >= 1 ? target : damp(p.lift, target, 12, dt);
      p.obj.position.set(p.base.x, p.base.y + (1 - e) * 0.35 + p.lift, p.base.z);
      p.obj.visible = local > 0.001 || p.at === 0;
      p.landed = local;
      // The shadow darkens and tightens as the thing comes down; a lifted thing casts a softer one
      const sh = Math.min(1, local * 1.2) * (1 - p.lift * 18);
      (p.shadow.material as THREE.MeshBasicMaterial).opacity = (this.light ? 0.32 : 0.55) * sh;
      p.shadow.visible = local > 0.01;
    }
    // Cord: pulled down for a moment, then springs back and wobbles to rest
    const since = t - this.cordPulled;
    let pull = 0;
    if (since >= 0 && since < 0.12) pull = Math.sin((since / 0.12) * (Math.PI / 2));
    else if (since >= 0.12) pull = Math.exp(-(since - 0.12) * 7) * Math.cos((since - 0.12) * 22);
    const len = 0.15 + pull * 0.035;
    this.cord.children[0].scale.y = len;
    this.cord.children[0].position.y = -len / 2;
    this.cord.children[1].position.y = -len;
    this.cord.rotation.z = Math.sin(t * 1.3) * 0.03 + (since < 2 ? pull * 0.05 : 0);
    // Calendar page: flips up and over the rings in about half a second
    if (this.calT < 1) {
      this.calT = Math.min(1, this.calT + dt / 0.55);
      const e = this.calT < 0.5 ? 2 * this.calT * this.calT : 1 - Math.pow(-2 * this.calT + 2, 2) / 2;
      this.calFlip.rotation.x = e * Math.PI * 0.95;
      if (this.calT >= 1) this.calFlip.visible = false;
    }
  }

  private tickDust(t: number, glow: number) {
    const attr = this.dust.geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = attr.array as Float32Array;
    const s = this.dustSeeds;
    const n = s.length / 3;
    for (let k = 0; k < n; k++) {
      // A slow drift inside the column of light in front of the screen
      const x = (s[k * 3] - 0.5) * 1.2 + Math.sin(t * 0.13 + k) * 0.04;
      const y = 0.08 + ((s[k * 3 + 1] + t * 0.012 * (0.5 + s[k * 3 + 2])) % 1) * 0.85;
      const z = GLASS_Z + 0.05 + s[k * 3 + 2] * 0.9 + Math.cos(t * 0.1 + k * 0.7) * 0.03;
      a[k * 3] = x;
      a[k * 3 + 1] = y;
      a[k * 3 + 2] = z;
    }
    attr.needsUpdate = true;
    (this.dust.material as THREE.PointsMaterial).opacity = 0.5 * glow;
  }

  dispose() {
    this.disposed = true;
    this.stop();
    const c = this.opts.canvas;
    c.removeEventListener("pointermove", this.onMove);
    c.removeEventListener("pointerleave", this.onLeave);
    c.removeEventListener("click", this.onClick);
    c.removeEventListener("pointerdown", this.onDown);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((m) => {
        const mm = m as THREE.MeshStandardMaterial;
        mm.map?.dispose();
        m.dispose();
      });
    });
    this.textures.forEach((tx) => tx?.forEach((t) => t.dispose()));
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}

/* -------------------------------------------------------------------- */
/* Small drawn textures                                                  */
/* -------------------------------------------------------------------- */

function canvas2d(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}

let dot: THREE.Texture | null = null;
function softDot() {
  if (dot) return dot;
  const { c, g } = canvas2d(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  dot = new THREE.CanvasTexture(c);
  return dot;
}

const fontFamily = () =>
  (typeof document !== "undefined" && getComputedStyle(document.body).fontFamily) || "system-ui, sans-serif";

/** A page of the sketchbook: a dotted grid and a quick wireframe of a screen and a flow. */
function sketchTexture() {
  const { c, g } = canvas2d(768, 552);
  g.fillStyle = "#e9e7e1";
  g.fillRect(0, 0, 768, 552);
  g.fillStyle = "rgba(0,0,0,0.12)";
  for (let x = 24; x < 768; x += 24) for (let y = 24; y < 552; y += 24) g.fillRect(x, y, 2, 2);
  g.strokeStyle = "#3a3a3a";
  g.lineWidth = 3;
  g.lineJoin = "round";
  g.lineCap = "round";
  const wob = (x: number) => x + (Math.random() - 0.5) * 2.5;
  const box = (x: number, y: number, w: number, h: number) => {
    g.beginPath();
    g.moveTo(wob(x), wob(y));
    g.lineTo(wob(x + w), wob(y));
    g.lineTo(wob(x + w), wob(y + h));
    g.lineTo(wob(x), wob(y + h));
    g.closePath();
    g.stroke();
  };
  // A screen: nav, sidebar, cards
  box(60, 70, 360, 260);
  box(60, 70, 360, 34);
  box(72, 118, 70, 200);
  for (let i = 0; i < 3; i++) box(158 + i * 86, 120, 74, 60);
  box(158, 196, 246, 120);
  g.beginPath();
  for (let i = 0; i < 6; i++) g.lineTo(wob(170 + i * 44), wob(290 - Math.sin(i) * 40 - i * 8));
  g.stroke();
  // A three step flow with arrows
  const steps = [470, 560, 650];
  steps.forEach((x, i) => {
    box(x, 120, 70, 110);
    if (i < steps.length - 1) {
      g.beginPath();
      g.moveTo(x + 76, 175);
      g.lineTo(x + 86, 175);
      g.moveTo(x + 80, 169);
      g.lineTo(x + 86, 175);
      g.lineTo(x + 80, 181);
      g.stroke();
    }
  });
  // Notes
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(470, 280 + i * 30);
    g.lineTo(470 + 120 + Math.random() * 110, 280 + i * 30);
    g.stroke();
  }
  g.beginPath();
  g.ellipse(250, 430, 150, 40, -0.05, 0, Math.PI * 2);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Ease out with a small overshoot, so a prop lands with a little bounce. */
function backOut(t: number) {
  const c = 1.4;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

/** One page of the desk calendar: the project's number, name and a short line. */
function calendarPage(name: string, sub: string, n: number, of: number) {
  const { c, g } = canvas2d(512, 360);
  g.fillStyle = "#f2f0ea";
  g.fillRect(0, 0, 512, 360);
  g.fillStyle = "#1b1b1b";
  g.fillRect(0, 0, 512, 64);
  const font = fontFamily();
  g.fillStyle = "#f2f0ea";
  g.font = `600 30px ${font}`;
  g.textBaseline = "middle";
  g.fillText("Now on screen", 28, 34);
  g.textAlign = "right";
  g.fillText(`${String(n).padStart(2, "0")} / ${String(of).padStart(2, "0")}`, 484, 34);
  g.textAlign = "left";
  g.fillStyle = "#151515";
  // Shrink a long name until it fits on one line
  let size = 74;
  do {
    g.font = `600 ${size}px ${font}`;
    size -= 4;
  } while (g.measureText(name).width > 456 && size > 30);
  g.fillText(name, 28, 172);
  g.fillStyle = "#5a5a5a";
  g.font = `500 30px ${font}`;
  g.fillText(sub, 28, 262);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let blob: THREE.Texture | null = null;
/** A soft round shadow, dark in the middle and fading to nothing at the edge. */
function shadowBlob() {
  if (blob) return blob;
  const { c, g } = canvas2d(128, 128);
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,1)");
  grad.addColorStop(0.5, "rgba(0,0,0,0.45)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  blob = new THREE.CanvasTexture(c);
  return blob;
}
