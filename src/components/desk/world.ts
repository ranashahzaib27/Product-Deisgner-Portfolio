import * as THREE from "three";
import { DESK_CYCLE, lampColors, type DeskScreen } from "@/lib/desk";
import { calendarPage, keyLetters, letterOf, SearchBar } from "./drawn";
import { loadDesk, loadLight, type DeskInfo } from "./load";
import { clamp, damp, smooth, Spring } from "./motion";
import * as glsl from "./shaders";

/**
 * A desk you can use: pull the lamp's cord, turn the dial, type on the keyboard, pick up the mug, flip the
 * calendar, open what is on the monitor, or drag to look around.
 *
 * The shapes and the light on them come ready made from Blender (scripts/desk), so there are no lights to
 * work out here and a mid-range phone keeps up. The colours are added live, see shaders.ts.
 *
 * Modes:
 * - pinned: the camera follows a path scrubbed by scroll, ending with the screen filling the view.
 * - still: one frame per change, for reduced motion.
 */
export type DeskMode = "pinned" | "still";

/** The things on the desk that answer a tap. */
export type Hit = "screen" | "lamp" | "dial" | "keyboard" | "mug" | "calendar";
export const things: Hit[] = ["lamp", "dial", "keyboard", "mug", "calendar", "screen"];

/** Where a tappable thing sits on the canvas this frame, in CSS pixels. */
export type Spot = { kind: Hit; x: number; y: number; show: boolean };

type Options = {
  canvas: HTMLCanvasElement;
  files: { json: string; bin: string; light: (map: string) => string };
  /** Each screen with its image addresses resolved, one or more parts from the top down */
  screens: (DeskScreen & { urls: string[]; name: string; sub: string })[];
  mode: DeskMode;
  /** Phones and tablets: fewer pixels, and touch never sways the camera */
  lite?: boolean;
  onOpen?: (slug: string) => void;
  onLamp?: (on: boolean) => void;
  /** Go to screen i */
  onPick?: (i: number) => void;
  /** The dial was turned by this many projects, part ones included; then let go */
  onTurn?: (by: number) => void;
  onTurnEnd?: () => void;
  /** Something on the desk was used */
  onUse?: (kind: Hit) => void;
  onSpots?: (spots: Spot[]) => void;
  onHover?: (kind: Hit | null) => void;
  onReady?: () => void;
  onFail?: () => void;
};

type Prop = {
  name: string;
  group: THREE.Group;
  home: THREE.Vector3;
  /** when it lands, as a share of the setting of the desk, and how far it has */
  at: number;
  landed: number;
  lift: Spring;
  hit: Hit | null;
  box: THREE.Box3;
  /** how far its shadow reaches */
  reach: number;
};

/** One turn of the dial from click to click. */
const NOTCH = Math.PI / 3;
const CORD = 0.15;
const uv0 = () => new THREE.Vector2(1, 1);

export class DeskWorld {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.02, 20);
  private timer = 0;
  private raf = 0;
  private last = 0;
  private running = false;
  private disposed = false;
  private built = false;
  private info!: DeskInfo;
  private trash: { dispose(): void }[] = [];

  /* Uniforms every surface shares */
  private shared = {
    uNight: { value: new THREE.Color() },
    uDay: { value: new THREE.Color() },
    uLamp: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uBulb: { value: new THREE.Vector3() },
    uTheme: { value: 0 },
    uBg: { value: new THREE.Color(0) },
    uAccent: { value: new THREE.Color() },
  };
  private pic = {
    tA: { value: null as THREE.Texture | null },
    tA2: { value: null as THREE.Texture | null },
    tB: { value: null as THREE.Texture | null },
    tB2: { value: null as THREE.Texture | null },
    wA: { value: uv0() },
    wB: { value: uv0() },
    sA: { value: 1 },
    sB: { value: 1 },
    uMix: { value: 0 },
    uPower: { value: 0 },
  };
  private glassU = {
    tType: { value: null as THREE.Texture | null },
    uType: { value: 0 },
    uPointer: { value: new THREE.Vector3(0.62, 0.42, 0) },
    uClose: { value: 0 },
  };

  /* Camera */
  private S = { w: 1, h: 0.625, x: 0, y: 0.565, z: -0.2 };
  private pos!: THREE.CatmullRomCurve3;
  private tgt!: THREE.CatmullRomCurve3;
  private stops: number[] = [];
  private progress = 0;
  private shown = 0;
  private look = new THREE.Vector3();
  private aim = new THREE.Vector2();
  private aimS = new THREE.Vector2();
  private turnX = new Spring(0, 60, 13);
  private turnY = new Spring(0, 60, 13);
  private dive = 0;
  private diving = false;
  private stay = 0;

  /* Monitor */
  private textures: (THREE.Texture[] | null)[] = [];
  private current = 0;
  private target = 0;
  private incoming = 0;
  private mixing = false;
  private power = 0;
  private read = 0;
  private glowTo = new THREE.Color("#2fb3b1");
  private glow = new THREE.Color("#2fb3b1");
  private bar = new SearchBar();
  private typed = "";
  private typeShow = 0;
  private typeLeft = 0;
  private found = -1;
  private pickIn = -1;

  /* Things */
  private props: Prop[] = [];
  private things: THREE.Vector4[] = [];
  private mouseU = { value: new THREE.Vector4(0, 0, 0, 0) };
  private set = 0;
  private setU = { value: 0 };
  private press!: Float32Array;
  private held!: Float32Array;
  private keyFar!: number[];
  private wave = 9;
  private knobTurn = { value: 0 };
  private notch = 0;
  private flip = { value: 0 };
  private flipping = 0;
  private pages: THREE.Texture[] = [];
  private pageNow!: { value: THREE.Texture | null };
  private pageOld!: { value: THREE.Texture | null };
  private flyer!: THREE.Mesh;
  private pageAt = 0;
  private sip = 9;
  private steam!: THREE.ShaderMaterial;
  private lean = new Spring(0, 26, 4);

  /* Lamp */
  private lampOn = true;
  private lampIndex = 0;
  private lampLevel = 1;
  private lampNow = new THREE.Color(lampColors[0]);
  private lampTo = new THREE.Color(lampColors[0]);
  private bulb!: THREE.MeshBasicMaterial;
  private rope: { p: THREE.Vector3; o: THREE.Vector3 }[] = [];
  private ropeTop = new THREE.Vector3();
  private ropeMesh!: THREE.Mesh;
  private ropeMat!: THREE.MeshBasicMaterial;
  private bead!: THREE.Mesh;
  private pulled = false;
  private tug = 0;

  /* Theme */
  private light = false;
  private theme = 0;

  /* Pointer */
  private ray = new THREE.Raycaster();
  private hovering: Hit | null = null;
  private hoverKey = -1;
  private grabbed: "look" | "cord" | "dial" | null = null;
  private from = new THREE.Vector2();
  private lastX = 0;
  private moved = false;

  /* Keeping it smooth */
  private ratio = 1;
  private slow = 0;
  private frames = 0;

  constructor(private opts: Options) {
    // Throws when WebGL is not available; the caller shows the still picture instead
    this.renderer = new THREE.WebGLRenderer({ canvas: opts.canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setClearColor(0x000000, 1);
    this.glow.set(opts.screens[0]?.light ?? "#ffffff");
    this.glowTo.copy(this.glow);
    this.load().catch(() => {
      if (!this.disposed) opts.onFail?.();
    });
    this.resize();
    this.bindPointer();
  }

  /* ------------------------------------------------------------------ */
  /* Setting up                                                          */
  /* ------------------------------------------------------------------ */

  private async load() {
    const { files, screens } = this.opts;
    this.textures = screens.map(() => null);
    const first = this.loadScreen(0);
    const [desk, ...maps] = await Promise.all([
      loadDesk(files.json, files.bin),
      ...["desk", "bare", "wall", "small"].map((m) => loadLight(this.renderer, files.light(m))),
      // The typeface has to be there before anything is lettered with it
      document.fonts?.ready,
      first,
    ]);
    const lights = maps.slice(0, 4) as THREE.WebGLRenderTarget[];
    this.trash.push(...lights, ...desk.shapes.values());
    if (this.disposed) return this.trash.forEach((t) => t.dispose());
    this.info = desk.info;
    this.build(desk.shapes, { desk: lights[0].texture, bare: lights[1].texture, wall: lights[2].texture, small: lights[3].texture });
    this.built = true;
    this.buildPath();
    this.renderNow();
    this.opts.onReady?.();
    // The rest of the screens follow once the desk is up
    for (let i = 1; i < screens.length; i++) await this.loadScreen(i).catch(() => {});
  }

  private build(shapes: Map<string, THREE.BufferGeometry>, map: Record<"desk" | "bare" | "wall" | "small", THREE.Texture>) {
    const { info, scene, shared } = this;
    this.S = info.screen;
    const v4 = (a: number[]) => new THREE.Vector4(...(a as [number, number, number, number]));
    const keep = <T extends { dispose(): void }>(x: T) => (this.trash.push(x), x);

    /* Materials: colour in the dark room, colour in the light one, how rough, how much like metal */
    type Look = [dark: string, lite: string, rough: number, metal?: number, gloss?: number];
    const looks: Record<string, Look> = {
      desk: ["#1f1e1d", "#d2bd9f", 0.5],
      alu: ["#b9bbbf", "#dcdee1", 0.3, 1],
      glass: ["#050506", "#0a0a0b", 0.08, 0, 0.8],
      caps: ["#26272a", "#fafafa", 0.5],
      soft: ["#2c2d30", "#f1f0ee", 0.45],
      ceramic: ["#e9e7e2", "#ffffff", 0.16],
      coffee: ["#1d0f08", "#2b170c", 0.06],
      paper: ["#e8e6e1", "#ffffff", 0.9],
      page: ["#ffffff", "#ffffff", 0.9, 0, 0.3],
      dome: ["#2a2b2e", "#fbfbfa", 0.32],
      lining: ["#f2f0ec", "#ffffff", 0.6],
      knob: ["#a9abb0", "#d6d8dc", 0.26, 1],
    };
    const surface = (name: string, defines: Record<string, string | number> = {}, extra: Record<string, THREE.IUniform> = {}) => {
      const [dark, lite, rough, metal = 0, gloss = 1] = looks[name];
      return keep(
        new THREE.ShaderMaterial({
          vertexShader: glsl.surfaceVert,
          fragmentShader: glsl.surfaceFrag,
          defines,
          uniforms: {
            ...shared,
            tLight: { value: map.small },
            uScale: { value: v4(info.light.small) },
            uDark: { value: new THREE.Color(dark) },
            uLite: { value: new THREE.Color(lite) },
            uRough: { value: rough },
            uMetal: { value: metal },
            uGloss: { value: gloss },
            ...extra,
          },
        }),
      );
    };

    this.press = new Float32Array(info.keys.length);
    this.held = new Float32Array(info.keys.length);
    const enter = info.keys.findIndex((k) => k[0] === "Enter");
    this.keyFar = info.keys.map((k) => Math.hypot(k[1] - info.keys[enter][1], k[2] - info.keys[enter][2]));
    const letters = keep(keyLetters(info.keys.map((k) => k[0])));
    this.pages = this.opts.screens.map((s, i) => keep(calendarPage(s.name, s.sub, i + 1, s.light)));
    this.pageNow = { value: this.pages[0] };
    this.pageOld = { value: this.pages[0] };

    const mats: Record<string, THREE.Material> = {};
    for (const k of Object.keys(looks)) {
      if (k === "caps")
        mats[k] = surface(k, { KEYS: info.keys.length, RETURN: enter }, { uPress: { value: this.press }, tCaps: { value: letters } });
      else if (k === "knob") mats[k] = surface(k, { KNOB: 1 }, { uTurn: this.knobTurn });
      else if (k !== "page") mats[k] = surface(k);
    }
    // The page hangs a little in front of the pad, so its hinge does too
    const [, hy, hz] = info.hinge;
    const hinge = new THREE.Vector3(0, hy + 0.0078 * Math.sin(info.lean), hz + 0.0078 * Math.cos(info.lean));
    const page = (t: THREE.IUniform, f: THREE.IUniform) => {
      const m = surface("page", { PAGE: 1 }, { tPage: t, uFlip: f, uHinge: { value: hinge }, uLean: { value: info.lean } });
      m.side = THREE.DoubleSide;
      return m;
    };
    mats.page = page(this.pageNow, { value: 0 });

    mats.desktop = keep(
      new THREE.ShaderMaterial({
        vertexShader: glsl.topVert,
        fragmentShader: glsl.topFrag,
        defines: { THINGS: 5 },
        uniforms: {
          ...shared,
          ...this.pic,
          tFull: { value: map.desk },
          tBare: { value: map.bare },
          uScale: { value: v4(info.light.desk) },
          uThings: { value: this.things },
          uSet: this.setU,
          uMat: { value: new THREE.Vector4(0.025, 0.335, 0.455, 0.17) },
          uMouse: this.mouseU,
          uScreen: { value: new THREE.Vector4(this.S.x, this.S.y, this.S.z, this.S.w) },
        },
      }),
    );
    mats.wall = keep(
      new THREE.ShaderMaterial({
        vertexShader: glsl.topVert,
        fragmentShader: glsl.wallFrag,
        uniforms: { ...shared, tLight: { value: map.wall }, uScale: { value: v4(info.light.wall) } },
      }),
    );
    this.bulb = keep(new THREE.MeshBasicMaterial());
    mats.bulb = this.bulb;

    /* Things that land on the desk, in the order they land */
    const order: [string, Hit | null, number, number][] = [
      ["keyboard", "keyboard", 0, 0.5],
      ["mouse", null, 0.12, 0],
      ["lamp", "lamp", 0.2, 0.34],
      ["calendar", "calendar", 0.32, 0.28],
      ["mug", "mug", 0.42, 0.22],
      ["dial", "dial", 0.52, 0.2],
    ];
    for (const [name, hit, at, reach] of order) {
      const [x, y, z, turn] = info.props[name];
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = turn;
      scene.add(group);
      this.props.push({ name, group, home: group.position.clone(), at, landed: 0, lift: new Spring(0, 220, 20), hit, box: new THREE.Box3(), reach });
      if (reach) this.things.push(new THREE.Vector4(x, z, reach, 0));
    }
    for (const p of info.parts) {
      const g = shapes.get(p.name)!;
      const mesh = new THREE.Mesh(g, mats[p.mat]);
      if (p.name === "lining") (mesh.material as THREE.Material).side = THREE.DoubleSide;
      const prop = this.prop(p.prop);
      if (prop) {
        prop.group.add(mesh);
        prop.box.union(g.boundingBox!);
      } else scene.add(mesh);
      if (p.name === "page") {
        this.flyer = new THREE.Mesh(g, page(this.pageOld, this.flip));
        this.flyer.visible = false;
        this.flyer.frustumCulled = false;
        prop!.group.add(this.flyer);
      }
    }
    // Easier to hit than they are big
    for (const p of this.props) p.box.expandByScalar(p.name === "keyboard" ? 0.004 : 0.014);

    /* The glass */
    this.glassU.tType.value = keep(this.bar.texture);
    const glass = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(this.S.w, this.S.h)),
      keep(new THREE.ShaderMaterial({ vertexShader: glsl.screenVert, fragmentShader: glsl.screenFrag, uniforms: { ...this.pic, ...this.glassU } })),
    );
    glass.position.set(this.S.x, this.S.y, this.S.z + 0.0032);
    scene.add(glass);

    /* Lamp cord: a short rope with a bead, hung inside the front of the dome */
    const lamp = this.prop("lamp")!;
    const [bx, by, bz] = info.bulb;
    shared.uBulb.value.set(lamp.home.x + bx, lamp.home.y + by, lamp.home.z + bz);
    this.ropeTop.set(bx - 0.03, by + 0.002, bz + info.dome - 0.022);
    const start = this.ropeTop.clone().add(lamp.home);
    for (let i = 0; i < 9; i++) {
      const p = start.clone().setY(start.y - (CORD * i) / 8);
      this.rope.push({ p, o: p.clone() });
    }
    this.ropeMat = keep(new THREE.MeshBasicMaterial());
    this.ropeMesh = new THREE.Mesh(keep(new THREE.BufferGeometry()), this.ropeMat);
    this.ropeMesh.frustumCulled = false;
    this.bead = new THREE.Mesh(keep(new THREE.SphereGeometry(0.0105, 20, 14)), this.ropeMat);
    scene.add(this.ropeMesh, this.bead);

    /* Steam */
    const card = keep(new THREE.PlaneGeometry(0.13, 0.3, 1, 12));
    card.translate(0, 0.15, 0);
    this.steam = keep(
      new THREE.ShaderMaterial({
        vertexShader: glsl.steamVert,
        fragmentShader: glsl.steamFrag,
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uPuff: { value: 0 }, uLean: { value: 0 }, uColor: { value: new THREE.Color(1, 1, 1) }, uAlpha: { value: 0 } },
      }),
    );
    const steam = new THREE.Mesh(card, this.steam);
    steam.position.y = 0.088;
    steam.frustumCulled = false;
    this.prop("mug")!.group.add(steam);

    this.shown = this.progress;
    this.pageAt = this.current;
    this.pageNow.value = this.pages[this.current];
    this.bind("A", this.current, 0);
    if (this.opts.mode === "still") {
      this.power = 1;
      this.set = 1;
    }
  }

  private prop(name: string | null) {
    return this.props.find((p) => p.name === name);
  }

  /* ------------------------------------------------------------------ */
  /* Monitor                                                             */
  /* ------------------------------------------------------------------ */

  private async loadScreen(i: number) {
    const loader = new THREE.TextureLoader();
    const parts = await Promise.all(this.opts.screens[i].urls.map((u) => loader.loadAsync(u)));
    if (this.disposed) return parts.forEach((t) => t.dispose());
    for (const t of parts) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
      this.trash.push(t);
    }
    this.textures[i] = parts;
    if (i === this.current) this.bind("A", i, 0);
    if (!this.running) this.renderNow();
  }

  /** Put screen i on slot A or B, at a place down a tall page. */
  private bind(slot: "A" | "B", i: number, down: number) {
    const t = this.textures[i];
    if (!t) return;
    this.pic[`t${slot}`].value = t[0];
    this.pic[`t${slot}2`].value = t[1] ?? t[0];
    this.pic[`s${slot}`].value = 1 / t.length;
    if (slot === "A" && !this.pic.tB.value) {
      this.pic.tB.value = this.pic.tB2.value = t[0];
    }
    this.window(slot, i, down);
  }

  private window(slot: "A" | "B", i: number, down: number) {
    const h = Math.min(1, this.S.h / this.S.w / this.opts.screens[i].ratio);
    this.pic[`w${slot}`].value.set(h, 1 - down * (1 - h));
  }

  /** Show screen i. */
  show(i: number) {
    this.target = clamp(i, 0, this.opts.screens.length - 1);
    this.glowTo.set(this.opts.screens[this.target].light);
    if (this.opts.mode === "still") {
      this.current = this.target;
      this.glow.copy(this.glowTo);
      if (!this.built) return;
      this.bind("A", this.current, 0);
      this.pageNow.value = this.pages[this.current];
      this.knobTurn.value = this.current * NOTCH;
      this.renderNow();
    }
  }

  private tickScreen(dt: number) {
    const { screens } = this.opts;
    if (!this.mixing && this.target !== this.current && this.textures[this.target]) {
      this.mixing = true;
      this.incoming = this.target;
      this.pic.uMix.value = 0;
      this.bind("B", this.incoming, 0);
      this.turnPage(this.incoming);
      this.wave = 0;
    }
    if (this.mixing) {
      // On time, not on scroll, so a quick scroll never leaves two screens half way
      const m = Math.min(1, this.pic.uMix.value + dt / 0.9);
      this.pic.uMix.value = m;
      if (m >= 1) {
        this.current = this.incoming;
        this.read = 0;
        this.bind("A", this.current, 0);
        this.pic.uMix.value = 0;
        this.mixing = false;
      }
    } else if (screens[this.current].ratio > 0.7) {
      // A tall page reads itself, slowly down and back up
      this.read += dt * 0.07;
      this.window("A", this.current, 0.5 - 0.5 * Math.cos(this.read * Math.PI));
    }
    this.glow.lerp(this.glowTo, 1 - Math.exp(-dt * 3));
  }

  private turnPage(i: number) {
    if (i === this.pageAt) return;
    this.pageOld.value = this.pages[this.pageAt];
    this.pageNow.value = this.pages[i];
    this.pageAt = i;
    this.flipping = 0.0001;
  }

  /* ------------------------------------------------------------------ */
  /* Typing                                                              */
  /* ------------------------------------------------------------------ */

  /** True while the desk is in front of the visitor and set, so keys belong to it. */
  get listening() {
    return this.built && this.opts.mode === "pinned" && this.running && this.shown > 0.1 && this.shown < 0.84 && !this.diving;
  }

  /** Part way through typing a name. */
  get typing() {
    return this.typed.length > 0;
  }

  /** A key went down or up, on the visitor's own keyboard or on the desk's. */
  key(code: string, down: boolean) {
    const i = this.info?.keys.findIndex((k) => k[0] === code) ?? -1;
    if (i >= 0) this.held[i] = down ? 1 : 0;
    if (!down) return;
    const letter = letterOf(code);
    if (code === "Backspace") this.typed = this.typed.slice(0, -1);
    else if (code === "Escape") this.typed = "";
    else if (code === "Enter") {
      if (this.typed && this.found >= 0) this.pickIn = 0;
      else if (!this.typed) this.openScreen();
      return;
    } else if (letter && this.typed.length < 14) {
      if (letter === " " && !this.typed) return;
      this.typed += this.typed ? letter.toLowerCase() : letter;
    } else return;
    this.opts.onUse?.("keyboard");
    this.search();
  }

  /** Finds the project a few letters stand for: any word of its name will do. */
  private search() {
    const q = this.typed.toLowerCase().trim();
    this.typeLeft = q ? 2.6 : 0;
    this.found = -1;
    this.pickIn = -1;
    if (!q) return;
    let rest = "";
    this.opts.screens.some((s, i) => {
      const name = s.name.toLowerCase();
      const at = name.startsWith(q) ? 0 : name.indexOf(` ${q}`) + 1;
      if (at === 0 && !name.startsWith(q)) return false;
      this.found = i;
      rest = s.name.slice(at + q.length);
      return true;
    });
    if (this.found >= 0) this.pickIn = 0.75;
    this.bar.draw(this.typed, rest, this.found >= 0 ? `${this.found + 1} of ${this.opts.screens.length}` : "No project by that name");
  }

  private tickKeys(dt: number) {
    // When the screen changes, a ripple runs out over the keys from Return
    this.wave += dt;
    for (let i = 0; i < this.press.length; i++) {
      const w = (this.wave - this.keyFar[i] * 0.95) / 0.22;
      const ripple = w > 0 && w < 1 ? Math.sin(w * Math.PI) * 0.6 : 0;
      const to = Math.max(this.held[i], ripple, i === this.hoverKey ? 0.3 : 0);
      this.press[i] = damp(this.press[i], to, to > this.press[i] ? 45 : 14, dt);
    }
    if (this.pickIn >= 0 && (this.pickIn -= dt) <= 0) {
      this.pickIn = -1;
      if (this.found >= 0) this.opts.onPick?.(this.found);
      this.typeLeft = Math.min(this.typeLeft, 0.5);
    }
    this.typeLeft = Math.max(0, this.typeLeft - dt);
    if (this.typeLeft === 0) this.typed = "";
    this.typeShow = damp(this.typeShow, this.typeLeft > 0 ? 1 : 0, 12, dt);
    this.glassU.uType.value = this.typeShow < 0.01 ? 0 : this.typeShow;
  }

  /* ------------------------------------------------------------------ */
  /* Lamp                                                                */
  /* ------------------------------------------------------------------ */

  /** Each pull moves the lamp to its next colour; after the last it goes off, and the next pull starts over. */
  private nextLamp() {
    if (!this.lampOn) {
      this.lampOn = true;
      this.lampIndex = 0;
    } else if (this.lampIndex < lampColors.length - 1) this.lampIndex++;
    else this.lampOn = false;
    this.lampTo.set(lampColors[this.lampIndex]);
    if (this.opts.mode === "still") {
      this.lampLevel = this.lampOn ? 1 : 0;
      this.lampNow.copy(this.lampTo);
      this.renderNow();
    }
    this.opts.onLamp?.(this.lampOn);
    this.opts.onUse?.("lamp");
  }

  private tickRope(dt: number) {
    const lamp = this.prop("lamp")!;
    const seg = CORD / 8;
    const n = this.rope.length;
    const bead = this.rope[n - 1];
    // While the lamp is coming down the cord comes with it
    const drop = this.ropeTop.y + lamp.group.position.y - this.rope[0].p.y;
    for (const r of this.rope) {
      r.p.y += drop;
      r.o.y += drop;
    }
    const h = clamp(dt, 0.004, 0.02);
    // A quick tug, for a tap: straight down, then let go
    this.tug = Math.max(0, this.tug - dt);
    for (let i = 1; i < n; i++) {
      const r = this.rope[i];
      const vx = (r.p.x - r.o.x) * 0.985;
      const vy = (r.p.y - r.o.y) * 0.985;
      const vz = (r.p.z - r.o.z) * 0.985;
      r.o.copy(r.p);
      r.p.x += vx;
      r.p.y += vy - 9.8 * h * h * (this.tug > 0 ? 9 : 1);
      r.p.z += vz;
    }
    const slack = this.tug > 0 || this.grabbed === "cord" ? 1.3 : 1;
    if (this.grabbed === "cord") {
      const d = this.hand.distanceTo(this.rope[0].p);
      const max = CORD * slack;
      bead.p.copy(this.hand);
      if (d > max) bead.p.sub(this.rope[0].p).multiplyScalar(max / d).add(this.rope[0].p);
      if (d > CORD * 1.17 && !this.pulled) {
        this.pulled = true;
        this.nextLamp();
      }
    }
    for (let k = 0; k < 10; k++)
      for (let i = 1; i < n; i++) {
        const a = this.rope[i - 1].p;
        const b = this.rope[i].p;
        const d = a.distanceTo(b) || 1e-5;
        const over = d - seg * slack;
        if (over <= 0 && slack > 1) continue;
        const fixA = i === 1;
        const fixB = i === n - 1 && this.grabbed === "cord";
        const f = over / d / (fixA || fixB ? 1 : 2);
        const dx = (b.x - a.x) * f;
        const dy = (b.y - a.y) * f;
        const dz = (b.z - a.z) * f;
        if (!fixA) a.set(a.x + dx, a.y + dy, a.z + dz);
        if (!fixB) b.set(b.x - dx, b.y - dy, b.z - dz);
      }
    this.drawRope();
  }

  private drawRope() {
    this.ropeMesh.geometry.dispose();
    this.ropeMesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(this.rope.map((r) => r.p)), 14, 0.0013, 5);
    this.bead.position.copy(this.rope[this.rope.length - 1].p);
    const on = this.prop("lamp")!.landed > 0.4;
    this.ropeMesh.visible = this.bead.visible = on;
  }

  /* ------------------------------------------------------------------ */
  /* Camera                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Where the push-in stops. On a wide view the screen covers the whole view. On a narrow or portrait view
   * covering it would crop most of the screen away, so it fits the width exactly instead.
   */
  private fit() {
    const f = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const byH = this.S.h / 2 / Math.tan(f);
    const byW = this.S.w / 2 / (Math.tan(f) * this.camera.aspect);
    return this.camera.aspect < 1.2 ? byW : Math.min(byH, byW) * 0.985;
  }

  private buildPath() {
    const { x, y } = this.S;
    const z = this.S.z + 0.0032;
    const d = this.fit();
    const a = this.camera.aspect;
    const V = (...p: [number, number, number]) => new THREE.Vector3(...p);
    this.stops = [0, 0.13, 0.42, 0.72, 0.86, 1];
    let pos: THREE.Vector3[];
    let tgt: THREE.Vector3[];
    if (a < 1) {
      // Portrait: the monitor across the phone's width, the desk below it, the words above
      const Z = (k: number) => z + d * k;
      pos = [V(0.75, 1.66, Z(2.1)), V(0.4, 1.62, Z(1.78)), V(0.0, 1.6, Z(1.74)), V(-0.38, 1.52, Z(1.68)), V(0.0, 0.8, Z(1.2)), V(x, y, Z(1))];
      tgt = [V(0.03, 0.36, 0), V(0.03, 0.31, 0), V(0.02, 0.31, 0), V(0.0, 0.31, 0), V(0, 0.52, -0.1), V(x, y, z)];
    } else {
      // Narrower views stand further back so the whole desk still fits
      const k = a < 1.3 ? 1.3 : a < 1.55 ? 1.1 : 1;
      const P = (px: number, py: number, pz: number) => V(px * k, 0.4 + (py - 0.4) * k, pz * k);
      pos = [P(1.75, 1.5, 3.3), P(0.95, 1.1, 2.85), P(0.1, 1.02, 2.78), P(-0.8, 0.94, 2.6), V(-0.12, 0.66, 1.4), V(x, y, z + d)];
      tgt = [V(0.0, 0.34, 0), V(0.02, 0.34, 0), V(0.03, 0.34, 0), V(0.0, 0.34, 0), V(0, 0.53, -0.1), V(x, y, z)];
    }
    this.pos = new THREE.CatmullRomCurve3(pos, false, "centripetal");
    this.tgt = new THREE.CatmullRomCurve3(tgt, false, "centripetal");
  }

  /** Scroll progress to a point along the path, so each stop lands at its own scroll position. */
  private along(p: number) {
    const t = this.stops;
    const n = t.length - 1;
    for (let k = 0; k < n; k++)
      if (p <= t[k + 1]) {
        const l = (p - t[k]) / (t[k + 1] - t[k]);
        // Eases only into the very last stop, so the push-in settles on the glass
        return (k + (k === n - 1 ? 1 - (1 - l) ** 2 : l)) / n;
      }
    return 1;
  }

  private placeCamera(dt: number) {
    const cam = this.camera;
    const still = this.opts.mode === "still";
    this.shown = still ? 0.3 : damp(this.shown, this.progress, 6, dt);
    const u = this.along(this.shown);
    this.pos.getPoint(u, cam.position);
    this.tgt.getPoint(u, this.look);
    const free = (1 - smooth(0.76, 0.94, this.shown)) * (1 - this.dive);
    this.aimS.x = damp(this.aimS.x, this.aim.x, 5, dt);
    this.aimS.y = damp(this.aimS.y, this.aim.y, 5, dt);
    // Swing round the desk: a little with the pointer, a lot when dragged
    const yaw = (this.turnX.step(dt) - this.aimS.x * 0.05) * free;
    const pitch = (this.turnY.step(dt) - this.aimS.y * 0.03) * free;
    const o = cam.position.clone().sub(this.look);
    const r = o.length();
    const az = Math.atan2(o.x, o.z) + yaw;
    const el = clamp(Math.asin(o.y / r) + pitch, 0.02, 1.2);
    cam.position.set(this.look.x + r * Math.cos(el) * Math.sin(az), this.look.y + r * Math.sin(el), this.look.z + r * Math.cos(el) * Math.cos(az));
    // Opening a project: on into the screen
    if (this.dive > 0) {
      const e = this.dive * this.dive * (3 - 2 * this.dive);
      const z = this.S.z + 0.0032;
      cam.position.lerp(new THREE.Vector3(this.S.x, this.S.y, z + this.fit()), e);
      this.look.lerp(new THREE.Vector3(this.S.x, this.S.y, z), e);
    }
    cam.lookAt(this.look);
    // On a wide view the desk moves over to make room for the card at the left
    const w = this.opts.canvas.clientWidth || 1;
    const h = this.opts.canvas.clientHeight || 1;
    const over = still || cam.aspect < 1.3 ? 0 : 0.085 * smooth(0.02, 0.16, this.shown) * free;
    // In portrait the opening sits lower, clear of the words. On phones the desk then rises, clear of the card
    const lower = still || cam.aspect >= 1 ? 0 : 0.1 * h * (1 - smooth(0.05, 0.14, this.shown)) * free;
    const raise = still || w >= 640 ? 0 : 56 * smooth(0.05, 0.16, this.shown) * free;
    cam.setViewOffset(w, h, -over * w, raise - lower, w, h);
    cam.updateMatrixWorld();
  }

  private openScreen() {
    if (this.diving || this.dive > 0 || this.power < 0.5) return;
    this.opts.onUse?.("screen");
    if (this.opts.mode === "still") return this.opts.onOpen?.(this.opts.screens[this.current].slug);
    this.diving = true;
  }

  /* ------------------------------------------------------------------ */
  /* Pointer                                                             */
  /* ------------------------------------------------------------------ */

  private hand = new THREE.Vector3();
  private aimRay(e: { clientX: number; clientY: number }) {
    const r = this.opts.canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(v, this.camera);
    return v;
  }

  /** What is under the ray, by simple boxes: forgiving to hit and next to free to check. */
  private under(): { hit: Hit | null; bead: boolean; key: number } {
    if (!this.built) return { hit: null, bead: false, key: -1 };
    const ray = this.ray.ray;
    const grip = this.opts.lite ? 0.045 : 0.026;
    if (ray.distanceToPoint(this.bead.position) < grip) return { hit: "lamp", bead: true, key: -1 };
    let best = Infinity;
    let hit: Hit | null = null;
    let key = -1;
    const at = new THREE.Vector3();
    const local = new THREE.Ray();
    const inv = new THREE.Matrix4();
    for (const p of this.props) {
      if (p.landed < 0.9) continue;
      local.copy(ray).applyMatrix4(inv.copy(p.group.matrixWorld).invert());
      if (!local.intersectBox(p.box, at)) continue;
      const d = at.distanceTo(local.origin);
      // The lamp's box is mostly air: only its dome, its pole and its foot count
      if (p.name === "lamp") {
        const [bx, by, bz] = this.info.bulb;
        const dome = local.distanceToPoint(new THREE.Vector3(bx, by, bz)) < this.info.dome;
        const pole = local.distanceSqToSegment(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.75, 0)) < 0.0012;
        if (!dome && !pole) continue;
      }
      if (d >= best) continue;
      best = d;
      hit = p.hit;
      key = -1;
      if (p.name === "keyboard") {
        const { keys, pitch } = this.info;
        key = keys.findIndex(([, x, z, w]) => Math.abs(at.x - x) < w / 2 && Math.abs(at.z - z) < pitch / 2);
      }
    }
    const t = (this.S.z - ray.origin.z) / ray.direction.z;
    if (t > 0 && t < best) {
      ray.at(t, at);
      if (Math.abs(at.x - this.S.x) < this.S.w / 2 && Math.abs(at.y - this.S.y) < this.S.h / 2) {
        hit = "screen";
        key = -1;
      }
    }
    return { hit, bead: false, key };
  }

  /** Take hold of the cord or the dial. The buttons over the canvas call this too, so a finger can. */
  grab(kind: Hit | null, e: PointerEvent) {
    if (this.opts.mode === "still" || !this.built) return;
    this.moved = false;
    this.from.set(e.clientX, e.clientY);
    this.lastX = e.clientX;
    if (kind === "lamp") {
      this.grabbed = "cord";
      this.pulled = false;
      this.reach(e);
    } else this.grabbed = kind === "dial" ? "dial" : "look";
  }

  /** The hand moves in a flat plane through the bead, facing the camera. */
  private reach(e: PointerEvent) {
    this.aimRay(e);
    const n = this.camera.getWorldDirection(new THREE.Vector3());
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.rope[this.rope.length - 1].p);
    this.ray.ray.intersectPlane(plane, this.hand);
  }

  private onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.aimRay(e);
    const u = this.under();
    this.grab(u.bead ? "lamp" : u.hit === "dial" ? "dial" : null, e);
  };

  private onUp = () => {
    if (!this.grabbed) return;
    if (this.grabbed === "dial" && this.moved) this.opts.onTurnEnd?.();
    this.grabbed = null;
    this.turnX.to = this.turnY.to = 0;
    // The tap that ends a drag comes straight after this; anything later is a tap of its own
    window.setTimeout(() => (this.moved = false), 60);
  };

  private onMove = (e: PointerEvent) => {
    const c = this.opts.canvas;
    if (this.grabbed) {
      const dx = e.clientX - this.from.x;
      const dy = e.clientY - this.from.y;
      if (Math.hypot(dx, dy) > 6) this.moved = true;
      if (this.grabbed === "look" && this.moved) {
        const w = c.clientWidth || 1;
        this.turnX.to = clamp((-dx / w) * 2.2, -0.75, 0.75);
        this.turnY.to = e.pointerType === "mouse" ? clamp((dy / w) * 1.4, -0.3, 0.45) : 0;
      } else if (this.grabbed === "dial") {
        // 90 pixels of hand to one project
        this.opts.onTurn?.((e.clientX - this.lastX) / 90);
        if (this.moved) this.opts.onUse?.("dial");
      } else if (this.grabbed === "cord") this.reach(e);
      this.lastX = e.clientX;
    }
    // A finger on its way down the page should not sway the camera or wake anything
    if (e.pointerType !== "mouse" || e.target !== c) return;
    const v = this.aimRay(e);
    if (this.steam) this.lean.v += clamp((v.x - this.aim.x) * 26, -3, 3);
    this.aim.copy(v);
    const u = this.under();
    this.hoverKey = u.key;
    this.hover(u.hit);
  };

  private hover(k: Hit | null) {
    if (k === this.hovering) return;
    this.hovering = k;
    this.opts.canvas.style.cursor = k ? "pointer" : "grab";
    this.opts.onHover?.(k);
  }

  private onLeave = () => {
    this.aim.set(0, 0);
    this.hoverKey = -1;
    this.hover(null);
  };

  private onClick = (e: MouseEvent) => {
    // The end of a drag is not a tap
    if (this.moved) return;
    this.aimRay(e);
    const u = this.under();
    if (!u.hit) return;
    // On a phone the keys are too small to aim for, so the whole keyboard answers as one
    if (u.key >= 0 && !this.opts.lite) {
      if (this.opts.mode === "still") return;
      // Pressed on the desk's own keyboard
      const code = this.info.keys[u.key][0];
      this.key(code, true);
      window.setTimeout(() => this.key(code, false), 110);
    } else this.act(u.hit);
  };

  /** What a tap on each thing does. */
  act(kind: Hit) {
    if (!this.built) return;
    // The end of a pull or a turn arrives as a tap too
    if (this.moved) return;
    const n = this.opts.screens.length;
    if (kind === "lamp") {
      this.tug = 0.09;
      this.nextLamp();
    } else if (kind === "screen") this.openScreen();
    else if (kind === "calendar" || kind === "dial") this.opts.onPick?.((this.target + 1) % n);
    else if (this.opts.mode === "still") return;
    else if (kind === "mug") this.sip = 0;
    else if (kind === "keyboard") {
      // Types the start of the next project, to show how it is done
      const next = this.opts.screens[(this.target + 1) % n].name.replace(/^the /i, "");
      this.typed = "";
      [...next.slice(0, 3)].forEach((ch, i) => {
        const code = `Key${ch.toUpperCase()}`;
        window.setTimeout(() => !this.disposed && this.key(code, true), i * 170);
        window.setTimeout(() => !this.disposed && this.key(code, false), i * 170 + 110);
      });
    }
    this.opts.onUse?.(kind);
  }

  private bindPointer() {
    const c = this.opts.canvas;
    c.addEventListener("pointerdown", this.onDown);
    c.addEventListener("pointerleave", this.onLeave);
    c.addEventListener("click", this.onClick);
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
    if (this.opts.mode !== "still") c.style.cursor = "grab";
  }

  /* ------------------------------------------------------------------ */
  /* Things                                                              */
  /* ------------------------------------------------------------------ */

  private tickThings(dt: number) {
    if (this.opts.mode === "pinned") this.set = smooth(0, 0.115, this.shown);
    this.setU.value = smooth(0.5, 1, this.set);
    let slot = 0;
    for (const p of this.props) {
      const l = clamp((this.set - p.at) / 0.42);
      p.landed = l;
      // Falls, touches down, and gives once
      const fall = l < 0.72 ? 1 - (l / 0.72) ** 2 : -0.035 * Math.sin(((l - 0.72) / 0.28) * Math.PI) * -1;
      p.lift.to = p.hit && p.hit === this.hovering && (p.name === "mug" || p.name === "calendar") ? 0.008 : 0;
      const lift = p.lift.step(dt);
      p.group.visible = l > 0.001;
      // Grows out of nothing on the way down, so nothing blinks into the air
      p.group.scale.setScalar(Math.max(smooth(0, 0.4, l), 0.001));
      p.group.position.set(p.home.x, p.home.y + fall * 0.42 + Math.max(lift, 0), p.home.z);
      if (p.reach) {
        let solid = smooth(0.5, 0.74, l) * (1 - clamp(lift, 0, 0.05) * 12);
        if (p.name === "mug") solid *= 1 - this.mugUp * 0.85;
        this.things[slot++].w = solid;
      }
    }

    // The desk's mouse follows the visitor's, and so does the pointer on the monitor
    const mouse = this.prop("mouse")!;
    const mx = this.aimS.x * 0.045;
    const mz = -this.aimS.y * 0.03;
    mouse.group.position.x += mx;
    mouse.group.position.z += mz;
    this.mouseU.value.set(mouse.group.position.x, mouse.group.position.z, mouse.group.rotation.y, smooth(0.55, 0.74, mouse.landed));
    const p = this.glassU.uPointer.value;
    p.x = clamp(0.5 + this.aimS.x * 0.52, 0.03, 0.97);
    p.y = clamp(0.46 + this.aimS.y * 0.5, 0.06, 0.97);
    p.z = damp(p.z, !this.opts.lite && this.hovering !== "screen" && this.aim.lengthSq() > 0 ? this.power * (1 - this.glassU.uClose.value) : 0, 8, dt);

    // Mug: up, a sip, and back down
    this.sip += dt;
    const up = smooth(0, 0.35, this.sip) * (1 - smooth(0.95, 1.4, this.sip));
    this.mugUp = up;
    const mug = this.prop("mug")!;
    mug.group.position.y += up * 0.13;
    mug.group.position.z += up * 0.05;
    mug.group.rotation.x = 0.5 * smooth(0.25, 0.6, this.sip) * (1 - smooth(0.75, 1.1, this.sip));
    const puff = smooth(0, 0.3, this.sip) * (1 - smooth(1.2, 2.6, this.sip));
    const s = this.steam.uniforms;
    s.uTime.value += dt * (0.55 + puff * 0.7);
    s.uPuff.value = puff;
    s.uLean.value = clamp(this.lean.step(dt), -1.2, 1.2);
    s.uColor.value.setScalar(1 - this.theme * 0.45);
    s.uAlpha.value = (0.3 + this.theme * 0.12) * smooth(0.8, 1, mug.landed);

    // Dial: one click per project, in step with the page
    const [a, b] = DESK_CYCLE;
    if (this.opts.mode === "pinned") {
      const at = clamp((this.progress - a) / (b - a)) * this.opts.screens.length - 0.5;
      // Rests in the notches: slow in the middle of a project, quick between two
      const near = Math.round(at);
      const off = at - near;
      const to = (near + Math.sign(off) * Math.pow(Math.abs(off) * 2, 1.7) * 0.5) * NOTCH;
      this.notch = damp(this.notch, to, 14, dt);
      this.knobTurn.value = this.notch;
    }

    // Calendar page, up and over
    if (this.flipping > 0) {
      this.flipping = Math.min(1, this.flipping + dt / 0.85);
      this.flip.value = this.flipping;
      this.flyer.visible = this.flipping < 1;
      if (this.flipping >= 1) this.flipping = 0;
    }
  }
  private mugUp = 0;

  /* ------------------------------------------------------------------ */
  /* Light                                                               */
  /* ------------------------------------------------------------------ */

  /** The site's light theme: a bright room and a pale oak desk. */
  setLight(light: boolean) {
    this.light = light;
    if (!this.running) this.theme = light ? 1 : 0;
    if (!this.running) this.renderNow();
  }

  private tickLight(dt: number) {
    const u = this.shared;
    this.theme = damp(this.theme, this.light ? 1 : 0, 9, dt);
    if (Math.abs(this.theme - (this.light ? 1 : 0)) < 0.004) this.theme = this.light ? 1 : 0;
    const t = this.theme;
    this.lampLevel = damp(this.lampLevel, this.lampOn ? 1 : 0, 7, dt);
    this.lampNow.lerp(this.lampTo, 1 - Math.exp(-dt * 7));
    const lamp = this.lampLevel * smooth(0.6, 1, this.prop("lamp")!.landed);
    u.uTheme.value = t;
    u.uBg.value.setScalar(t);
    this.renderer.setClearColor(new THREE.Color().setScalar(t), 1);
    u.uNight.value.setRGB(0.8, 0.88, 1).multiplyScalar(0.95 * (1 - t));
    u.uDay.value.setRGB(1, 0.985, 0.955).multiplyScalar(0.8 * t);
    u.uLamp.value.copy(this.lampNow).multiplyScalar(lamp * (2.9 - 2.3 * t));
    const white = new THREE.Color(1, 1, 1);
    u.uGlow.value.copy(this.glow).lerp(white, 0.18).multiplyScalar(this.power * (1.35 - 1.0 * t));
    u.uAccent.value.copy(this.glow);
    this.bulb.color.setRGB(0.2, 0.2, 0.2).lerp(white.copy(this.lampNow).lerp(new THREE.Color(1, 1, 1), 0.5), lamp);
    const beadLight = 0.16 - t * 0.06;
    this.ropeMat.color.setScalar(beadLight).lerp(this.lampNow, lamp * (0.55 - t * 0.45));
  }

  /* ------------------------------------------------------------------ */
  /* Loop                                                                */
  /* ------------------------------------------------------------------ */

  setProgress(p: number) {
    this.progress = clamp(p);
  }

  resize() {
    const c = this.opts.canvas;
    const w = c.clientWidth || 1;
    const h = c.clientHeight || 1;
    this.ratio = Math.min(window.devicePixelRatio || 1, this.opts.lite ? 1.75 : 2);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1 ? 46 : 28;
    this.camera.updateProjectionMatrix();
    if (this.built) this.buildPath();
    if (!this.running) this.renderNow();
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = (now - this.last) / 1000;
      this.last = now;
      this.pace(dt);
      this.frame(clamp(dt, 0, 1 / 20));
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  /** If the device can't keep up, draw fewer pixels rather than fewer frames. */
  private pace(dt: number) {
    if (dt > 0.2) return;
    this.frames++;
    if (dt > 0.024) this.slow++;
    if (this.frames < 60) return;
    if (this.slow > 30 && this.ratio > 1) {
      this.ratio = Math.max(1, this.ratio - 0.25);
      this.renderer.setPixelRatio(this.ratio);
    }
    this.frames = this.slow = 0;
  }

  /** Draw one frame now, for the still mode and before the loop starts. */
  renderNow() {
    this.frame(0);
  }

  private frame(dt: number) {
    if (!this.built || this.disposed) return;
    const pinned = this.opts.mode === "pinned";
    this.timer += dt;
    if (this.diving) {
      this.dive = Math.min(1, this.dive + dt / 0.75);
      if (this.dive >= 1) {
        this.diving = false;
        this.stay = 1.6;
        this.opts.onOpen?.(this.opts.screens[this.current].slug);
      }
    } else if (this.stay > 0) this.stay -= dt;
    // Still here after a while: the page did not change, so sit back down
    else if (this.dive > 0) this.dive = Math.max(0, this.dive - dt / 0.9);
    this.placeCamera(dt);
    if (pinned) this.power = smooth(0.05, 0.13, this.shown);
    this.pic.uPower.value = this.power;
    this.glassU.uClose.value = Math.max(pinned ? smooth(0.88, 1, this.shown) : 0, smooth(0.7, 1, this.dive));
    if (pinned) this.tickScreen(dt);
    this.tickThings(dt);
    this.tickKeys(dt);
    this.tickLight(dt);
    if (dt > 0) this.tickRope(dt);
    else this.drawRope();
    this.renderer.render(this.scene, this.camera);
    this.reportSpots();
  }

  private spot = new THREE.Vector3();
  /** Where each tappable thing is on the canvas, for the hint and buttons drawn over it. */
  private reportSpots() {
    if (!this.opts.onSpots) return;
    const w = this.opts.canvas.clientWidth;
    const h = this.opts.canvas.clientHeight;
    const calm = this.opts.mode === "still" || (this.shown > 0.12 && this.shown < 0.8 && !this.diving);
    const above: Partial<Record<Hit, [number, number, number]>> = { dial: [0, 0.04, 0], keyboard: [0.12, 0.03, 0], mug: [0, 0.075, 0.047], calendar: [0, 0.09, 0.05] };
    this.opts.onSpots(
      things.map((kind) => {
        const p = this.props.find((x) => x.hit === kind);
        if (kind === "screen") this.spot.set(this.S.x + this.S.w * 0.38, this.S.y - this.S.h * 0.36, this.S.z);
        else if (kind === "lamp") this.spot.copy(this.bead.position);
        else p!.group.localToWorld(this.spot.set(...above[kind]!));
        this.spot.project(this.camera);
        const x = ((this.spot.x + 1) / 2) * w;
        const y = ((1 - this.spot.y) / 2) * h;
        const inside = this.spot.z < 1 && x > 20 && x < w - 20 && y > 20 && y < h - 20;
        return { kind, x, y, show: calm && inside && (kind === "screen" ? this.power : p!.landed) > 0.95 };
      }),
    );
  }

  dispose() {
    this.disposed = true;
    this.stop();
    const c = this.opts.canvas;
    c.removeEventListener("pointerdown", this.onDown);
    c.removeEventListener("pointerleave", this.onLeave);
    c.removeEventListener("click", this.onClick);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    this.ropeMesh?.geometry.dispose();
    this.trash.forEach((t) => t.dispose());
    this.renderer.dispose();
  }
}
