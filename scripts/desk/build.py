"""
Models the desk and works out its light with Blender's path tracer, then writes what the site loads:

  public/desk/desk.bin     every shape, packed small
  public/desk/desk.json    what is in desk.bin, and where things stand
  public/desk/light-*.webp how bright each spot is under each light on its own

The light is baked once per light (room at night, daylight, lamp, monitor) in grey. The page then
adds the four together, each in whatever colour and strength it has at that moment, so the lamp can
change colour or fade and the shadows and bounced light stay true, for the price of one texture read.

Run:  pip install bpy pillow numpy   (Python 3.13, Blender 5 as a module)
      python scripts/desk/build.py [samples]
"""
import json
import os
import sys
from math import cos, pi, sin

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from keys import PITCH, keys  # noqa: E402
from shapes import arc, bezier, join, lathe, place, slab, tube  # noqa: E402

OUT = os.path.abspath(os.path.join(HERE, "../../public/desk"))
WORK = os.environ.get("DESK_WORK", "/tmp/desk-bake")
SAMPLES = int(sys.argv[1]) if len(sys.argv) > 1 else 512
ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None  # "night/desk" and so on, to bake in parallel
os.makedirs(OUT, exist_ok=True)
os.makedirs(WORK, exist_ok=True)

DESK = dict(x0=-1.12, x1=1.12, z0=-0.53, z1=0.6, r=0.13, h=0.04)
WALL = dict(x0=-3.0, x1=3.0, y0=-1.2, y1=2.4, z=-0.58)
SCREEN = dict(w=1.0, h=0.625, x=0, y=0.565, z=-0.2)

# ---------------------------------------------------------------- the things

parts = []  # name, material, mesh (local), origin, turn about y, prop it moves with


def add(name, mat, mesh, prop=None):
    parts.append(dict(name=name, mat=mat, mesh=mesh, prop=prop))


# Where each movable thing stands: x, y, z, turn
PROPS = {
    "keyboard": (-0.075, 0.0, 0.33, 0.0),
    "mouse": (0.365, 0.0, 0.335, -0.1),
    "mug": (-0.545, 0.0, 0.36, 2.75),
    "calendar": (-0.71, 0.0, -0.12, 0.4),
    "lamp": (0.83, 0.0, -0.25, 0.0),
    "dial": (0.605, 0.0, 0.33, 0.0),
}

# The slab's top is lit from its own map; its edge shares the map of the small things
cx, cz = (DESK["x0"] + DESK["x1"]) / 2, (DESK["z0"] + DESK["z1"]) / 2
v, f = slab(DESK["x1"] - DESK["x0"], DESK["h"], DESK["z1"] - DESK["z0"], DESK["r"], 0.007, 16, 5)
slab_mesh = place((v, f), (cx, -DESK["h"], cz))
top_face = slab_mesh[1][-1]
add("deskedge", "desk", (slab_mesh[0], slab_mesh[1][:-1]))
add("desktop", "desktop", ([slab_mesh[0][i] for i in top_face], [tuple(range(len(top_face)))]))
W = WALL
add("wall", "wall", ([(W["x0"], W["y0"], W["z"]), (W["x1"], W["y0"], W["z"]), (W["x1"], W["y1"], W["z"]), (W["x0"], W["y1"], W["z"])], [(0, 1, 2, 3)]))

# Monitor: a thin aluminium body, black glass, and a stand bent from one plate
S = SCREEN
body = place(slab(1.036, 0.026, 0.661, 0.022, 0.006, 8, 4), (S["x"], S["y"], S["z"] - 0.026), rx=pi / 2)
glass = place(slab(1.026, 0.003, 0.651, 0.018, 0.0012, 8, 2, bottom=False), (S["x"], S["y"], S["z"] - 0.0006), rx=pi / 2)
foot = place(slab(0.34, 0.009, 0.24, 0.022, 0.003, 8, 3), (0, 0, S["z"] - 0.03))
neck = place(slab(0.15, 0.013, 0.46, 0.012, 0.004, 6, 3), (0, 0.232, S["z"] - 0.088), rx=pi / 2 - 0.09)
hinge = place(slab(0.17, 0.05, 0.1, 0.012, 0.004, 6, 3), (0, S["y"] - 0.08, S["z"] - 0.075), rx=pi / 2)
add("body", "alu", body)
add("glass", "glass", glass)
add("stand", "alu", join(foot, neck, hinge))

# Keyboard: aluminium tray, and every cap a key of its own
KW, KD = 15 * PITCH + 0.022, 5 * PITCH + 0.022
add("tray", "alu", slab(KW, 0.013, KD, 0.014, 0.004, 8, 3), "keyboard")
cap_meshes, cap_ids, key_info = [], [], []
for i, (code, label, kx, kz, kw) in enumerate(keys()):
    m = place(slab(kw - 0.0045, 0.0105, PITCH - 0.0045, 0.0055, 0.0018, 4, 2, taper=0.0022, bottom=False), (kx, 0.0125, kz))
    cap_ids += [i] * len(m[0])
    cap_meshes.append(m)
    key_info.append([code, round(kx, 5), round(kz, 5), round(kw, 5)])
add("caps", "caps", join(*cap_meshes), "keyboard")

# Mouse: a low pebble
n_u, n_v = 40, 14
rings = []
for j in range(n_v + 1):
    t = j / n_v
    y = 0.0225 * sin(t * pi / 2)
    k = max(cos(t * pi / 2), 0.0) ** 0.55
    ring = []
    for i in range(n_u):
        a = 2 * pi * i / n_u
        c, s = cos(a), sin(a)
        sup = (abs(c) ** 2.6 + abs(s) ** 2.6) ** (-1 / 2.6)
        ring.append((0.0335 * k * c * sup, y + 0.0015 - 0.0035 * t * k * s * sup, 0.058 * k * s * sup))
    rings.append(ring)
rings[-1] = [(0.0006 * cos(2 * pi * i / n_u), 0.02401, 0.001 * sin(2 * pi * i / n_u)) for i in range(n_u)]
from shapes import rings_to_mesh  # noqa: E402

add("mouse", "soft", rings_to_mesh(rings), "mouse")

# Mug: straight, thick walled, round lipped
R, H, T = 0.047, 0.1, 0.0045
prof = [(0.0, 0.0), (R - 0.008, 0.0)] + arc(R - 0.008, 0.008, 0.008, -pi / 2, 0, 5) + [(R, 0.03), (R, 0.06), (R, H - T / 2)]
prof += arc(R - T / 2, H - T / 2, T / 2, 0, pi, 6)[1:] + [(R - T, 0.06), (R - T, 0.02), (R - T - 0.006, 0.012), (0.0005, 0.011)]
prof[0] = (0.0005, 0.0)
handle = tube(bezier((R - 0.002, 0.082, 0), (R + 0.042, 0.09, 0), (R + 0.042, 0.018, 0), (R - 0.002, 0.026, 0), 22), 0.0058, 12)
add("mug", "ceramic", join(lathe(prof, 64), handle), "mug")
add("coffee", "coffee", place(slab(2 * (R - T) - 0.0004, 0.001, 2 * (R - T) - 0.0004, R, 0.0002, 16, 1, bottom=False), (0, 0.083, 0)), "mug")

# Calendar: a bent stand, a pad of pages and the rings they turn on
CW, CH, LEAN = 0.2, 0.15, 0.3
hang = (0, 0.156, 0.0)
stand_f = place(slab(CW + 0.012, 0.004, 0.162, 0.006, 0.0015, 4, 2), (0, 0.0785, 0.0195), rx=pi / 2 - LEAN)
stand_b = place(slab(CW + 0.012, 0.004, 0.162, 0.006, 0.0015, 4, 2), (0, 0.0785, -0.0265), rx=pi / 2 + LEAN)
add("calstand", "soft", join(stand_f, stand_b), "calendar")
# The page hangs from the hinge, leaning with the stand; the site turns copies of it
ph = lambda d, off: (0, hang[1] - d * cos(LEAN) + off * sin(LEAN), hang[2] + d * sin(LEAN) + off * cos(LEAN))  # noqa: E731
pad = place(slab(CW, 0.005, CH, 0.004, 0.0008, 3, 1), ph(0.008 + CH / 2, 0.0022), rx=pi / 2 - LEAN)
add("calpad", "paper", pad, "calendar")
P0, P1 = ph(0.008, 0.0078), ph(0.008 + CH, 0.0078)
nx, ny = 1, 12
pv, pf, puv = [], [], []
for j in range(ny + 1):
    for i in range(nx + 1):
        a, b = i / nx, j / ny
        pv.append((-CW / 2 + CW * a, P0[1] + (P1[1] - P0[1]) * b, P0[2] + (P1[2] - P0[2]) * b))
        puv.append((a, 1 - b))
for j in range(ny):
    k = j * 2
    pf.append((k, k + 2, k + 3, k + 1))
add("page", "page", (pv, pf), "calendar")
ringsm = []
for k in range(12):
    if k in (5, 6):
        continue
    ringsm.append(place(tube([(0.0, 0.0075 * sin(a), 0.0075 * cos(a)) for a in np.linspace(-0.6, pi + 0.9, 14)], 0.0011, 6), (-CW / 2 + 0.014 + k * (CW - 0.028) / 11, hang[1] - 0.002, hang[2] + 0.0025)))
add("calrings", "alu", join(*ringsm), "calendar")

# Lamp: a heavy round foot, one line of tube, and a dome that hangs over the desk
base = lathe([(0.0005, 0.0)] + [(0.078, 0.0)] + arc(0.078, 0.006, 0.006, -pi / 2, pi / 2, 8) + [(0.02, 0.012), (0.0005, 0.012)], 64)
HX, HY, HZ = -0.135, 0.66, 0.27  # the dome's centre, from the foot
stem = [(0, 0.008, 0), (0, 0.2, 0), (0, 0.42, 0)] + bezier((0, 0.6, 0), (0, 0.86, 0), (HX, 0.9, HZ), (HX, HY + 0.075, HZ), 34)
add("lamppole", "alu", join(base, tube(stem, 0.0065, 14)), "lamp")
RD = 0.105
outer = arc(0, 0, RD, 0.0, pi / 2 - 0.12, 16)
inner = arc(0, 0, RD - 0.004, 0.0, pi / 2 - 0.02, 16)[::-1]
dome_prof = [(r, y * 0.86) for r, y in outer] + [(0.012, RD * 0.86 + 0.004), (0.0005, RD * 0.86 + 0.004)]
dome = place(lathe(dome_prof, 64), (HX, HY, HZ))
lining = place(lathe([(RD, 0.0), (RD - 0.002, -0.0015), (RD - 0.004, 0.0)] + [(max(r, 0.0005), y * 0.86) for r, y in inner[::-1]][1:], 64), (HX, HY, HZ))
add("dome", "dome", dome, "lamp")
add("lining", "lining", lining, "lamp")
bulb = place(lathe([(max(0.027 * sin(a), 0.0004), -0.027 * cos(a)) for a in np.linspace(0, pi, 15)], 28), (HX, HY + 0.03, HZ))
add("bulb", "bulb", bulb, "lamp")

# Dial: a turned knob on a shallow plinth
add("plinth", "soft", lathe([(0.0005, 0), (0.06, 0)] + arc(0.06, 0.004, 0.004, -pi / 2, pi / 2, 6) + [(0.03, 0.008), (0.0005, 0.008)], 64), "dial")
add("knob", "knob", lathe([(0.0005, 0.0085), (0.046, 0.0085), (0.047, 0.0095), (0.047, 0.036)] + arc(0.0435, 0.036, 0.0035, 0, pi / 2, 6)[1:] + [(0.02, 0.0395), (0.0005, 0.0395)], 96), "dial")

# ---------------------------------------------------------------- into Blender

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 5
scene.cycles.sample_clamp_indirect = 4
scene.cycles.use_adaptive_sampling = False
if os.environ.get("DESK_THREADS"):
    scene.render.threads_mode = "FIXED"
    scene.render.threads = int(os.environ["DESK_THREADS"])
to_bl = lambda p: (p[0], -p[2], p[1])  # noqa: E731

GREY = {"desk": 0.12, "desktop": 0.12, "wall": 0.5, "alu": 0.45, "glass": 0.02, "caps": 0.3, "soft": 0.3, "ceramic": 0.7, "coffee": 0.03,
        "paper": 0.75, "page": 0.75, "dome": 0.3, "lining": 0.8, "bulb": 0.8, "knob": 0.4}
BRIGHT = {"desk": 0.55, "desktop": 0.55, "wall": 0.85, "caps": 0.75, "soft": 0.6, "dome": 0.7}
mats = {}
for m, g in GREY.items():
    mt = bpy.data.materials.new(m)
    mt.use_nodes = True
    nt = mt.node_tree
    nt.nodes.clear()
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    d = nt.nodes.new("ShaderNodeBsdfDiffuse")
    d.name = "d"
    nt.links.new(d.outputs[0], o.inputs[0])
    nt.nodes.new("ShaderNodeTexImage").name = "bake"
    mats[m] = mt

# The bulb is only there to be seen: it must not stand in the way of the light inside it
objs = {}
for p in parts:
    v, f = p["mesh"]
    if p["prop"]:
        x, y, z, t = PROPS[p["prop"]]
        v, f = place((v, f), (x, y, z), ry=t)
    me = bpy.data.meshes.new(p["name"])
    me.from_pydata([to_bl(q) for q in v], [], f)
    me.materials.append(mats[p["mat"]])
    for poly in me.polygons:
        poly.use_smooth = True
    me.uv_layers.new(name="light")
    ob = bpy.data.objects.new(p["name"], me)
    scene.collection.objects.link(ob)
    objs[p["name"]] = ob
    # Flat faces stay flat, round edges stay round
    if p["name"] not in ("desktop", "wall", "page"):
        wn = ob.modifiers.new("wn", "WEIGHTED_NORMAL")
        wn.weight = 100
        bpy.context.view_layer.objects.active = ob
        bpy.ops.object.modifier_apply(modifier="wn")
objs["bulb"].visible_shadow = False
objs["bulb"].visible_diffuse = False

# Flat maps for the desk top and the wall, seen straight on
def flat_uv(name, fn):
    me = objs[name].data
    uv = me.uv_layers[0].data
    for l in me.loops:
        X, Y, Z = me.vertices[l.vertex_index].co
        uv[l.index].uv = fn(X, Z, -Y)


flat_uv("desktop", lambda x, y, z: ((x - DESK["x0"]) / (DESK["x1"] - DESK["x0"]), 1 - (z - DESK["z0"]) / (DESK["z1"] - DESK["z0"])))
flat_uv("wall", lambda x, y, z: ((x - W["x0"]) / (W["x1"] - W["x0"]), (y - W["y0"]) / (W["y1"] - W["y0"])))

# Everything else is unwrapped together onto one map
small = [o for n, o in objs.items() if n not in ("desktop", "wall")]
bpy.ops.object.select_all(action="DESELECT")
for o in small:
    o.select_set(True)
bpy.context.view_layer.objects.active = small[0]
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.0035, area_weight=0.0, margin_method="FRACTION")
# Room on the map goes to what the visitor sees up close, not to the back of the monitor
SHARE = {"body": 0.4, "glass": 0.06, "deskedge": 0.55, "stand": 0.6, "tray": 0.8, "calpad": 0.5, "calrings": 0.7, "plinth": 1.2, "knob": 1.5, "mug": 1.4, "dome": 1.2, "lining": 1.1, "mouse": 1.5, "page": 1.0, "caps": 1.25, "bulb": 0.2}
bpy.ops.object.mode_set(mode="OBJECT")
for o in small:
    k = SHARE.get(o.name, 1.0)
    for d in o.data.uv_layers[0].data:
        d.uv = (d.uv[0] * k, d.uv[1] * k)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.uv.select_all(action="SELECT")
bpy.ops.uv.pack_islands(rotate=True, rotate_method="CARDINAL", scale=True, margin_method="FRACTION", margin=0.0025, shape_method="CONCAVE")
bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------- write the shapes

def export():
    blob = bytearray()
    index = []

    def put(arr):
        while len(blob) % 4:
            blob.append(0)
        at = len(blob)
        blob.extend(arr.tobytes())
        return at

    for p in parts:
        me = objs[p["name"]].data
        me.calc_loop_triangles()
        uv = me.uv_layers[0].data
        ox, oy, oz, turn = PROPS[p["prop"]] if p["prop"] else (0, 0, 0, 0)
        c, s = cos(-turn), sin(-turn)
        seen, V, N, U, extra, I = {}, [], [], [], [], []
        corner = me.corner_normals
        for tri in me.loop_triangles:
            for li in tri.loops:
                vi = me.loops[li].vertex_index
                co = me.vertices[vi].co
                nn = corner[li].vector
                key = (vi, round(uv[li].uv[0], 5), round(uv[li].uv[1], 5), round(nn[0], 2), round(nn[1], 2), round(nn[2], 2))
                if key not in seen:
                    seen[key] = len(V)
                    x, y, z = co[0] - ox, co[2] - oy, -co[1] - oz
                    V.append((c * x + s * z, y, -s * x + c * z))
                    nx_, ny_, nz_ = nn[0], nn[2], -nn[1]
                    N.append((c * nx_ + s * nz_, ny_, -s * nx_ + c * nz_))
                    U.append((uv[li].uv[0], uv[li].uv[1]))
                    if p["name"] == "caps":
                        extra.append(cap_ids[vi])
                    elif p["name"] == "page":
                        extra.append(puv[vi])
                I.append(seen[key])
        V, N, U = np.array(V), np.array(N), np.array(U)
        lo, hi = V.min(0), V.max(0)
        span = np.maximum(hi - lo, 1e-6)
        q = np.zeros((len(V), 4), np.uint16)
        q[:, :3] = np.round((V - lo) / span * 65535)
        if p["name"] == "caps":
            q[:, 3] = extra  # which key each point belongs to
        nq = np.zeros((len(V), 4), np.int8)
        nq[:, :3] = np.round(np.clip(N, -1, 1) * 127)
        e = dict(name=p["name"], mat=p["mat"], prop=p["prop"], n=len(V), i=len(I), lo=[round(float(a), 6) for a in lo], span=[round(float(a), 6) for a in span])
        e["pos"], e["nor"], e["uv"] = put(q), put(nq), put(np.round(np.clip(U, 0, 1) * 65535).astype(np.uint16))
        if p["name"] == "page":
            e["uv1"] = put(np.round(np.array(extra) * 65535).astype(np.uint16))
        e["idx"] = put(np.array(I, np.uint16))
        index.append(e)
    open(f"{WORK}/desk.bin", "wb").write(blob)
    info = dict(parts=index, props={k: list(t) for k, t in PROPS.items()}, desk=DESK, wall=WALL, screen=SCREEN, keys=key_info, pitch=PITCH,
                bulb=[HX, HY, HZ], dome=RD, hinge=[0, hang[1], hang[2]], lean=LEAN, page=[CW, CH])
    json.dump(info, open(f"{WORK}/info.json", "w"))
    print("shapes", len(blob) // 1024, "KB,", sum(e["n"] for e in index), "points,", sum(e["i"] for e in index) // 3, "triangles")


# ---------------------------------------------------------------- lights

def area(name, at, to, w, h, power, disk=False):
    li = bpy.data.lights.new(name, "AREA")
    li.shape = "DISK" if disk else "RECTANGLE"
    li.size = w
    if not disk:
        li.size_y = h
    li.energy = power
    ob = bpy.data.objects.new(name, li)
    scene.collection.objects.link(ob)
    from mathutils import Vector

    a, b = Vector(to_bl(at)), Vector(to_bl(to))
    ob.location = a
    ob.rotation_euler = (b - a).to_track_quat("-Z", "Y").to_euler()
    return ob


world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
lx, ly, lz, _ = PROPS["lamp"]
pt = bpy.data.lights.new("bulb", "POINT")
pt.shadow_soft_size = 0.045
pt.energy = 10
pto = bpy.data.objects.new("bulb-light", pt)
pto.location = to_bl((lx + HX, ly + HY + 0.03, lz + HZ))
scene.collection.objects.link(pto)
LIGHTS = {
    "night": [area("strip", (-0.8, 2.6, 0.55), (0, 0, 0.0), 2.4, 0.9, 55), area("rim", (2.6, 1.4, 1.2), (0.2, 0.2, 0), 0.8, 1.4, 9)],
    "day": [area("window", (-2.5, 2.1, 1.3), (0, 0.1, 0), 1.5, 1.5, 120)],
    "lamp": [pto],
    "screen": [area("front", (S["x"], S["y"], S["z"] + 0.004), (S["x"], S["y"], 3), S["w"], S["h"], 10),
               area("halo", (S["x"], S["y"], S["z"] - 0.045), (S["x"], S["y"], -3), 0.8, 0.44, 7)],
}
WORLD = {"night": 0.02, "day": 0.55, "lamp": 0.0, "screen": 0.0}
MAPS = {"desk": (1344, 678), "bare": (672, 339), "wall": (640, 384), "small": (1536, 1536)}
STAYS = {"desktop", "deskedge", "wall", "body", "glass", "stand"}


# One joined copy of the small things bakes far faster than two dozen on their own
def joined():
    bpy.ops.object.select_all(action="DESELECT")
    dup = []
    for o in small:
        if o.name == "bulb":
            continue
        c = o.copy()
        c.data = o.data.copy()
        scene.collection.objects.link(c)
        c.select_set(True)
        dup.append(c)
    bpy.context.view_layer.objects.active = dup[0]
    bpy.ops.object.join()
    dup[0].name = "together"
    return dup[0]


together = None


def bake(light, target):  # noqa: C901
    global together
    for k, ls in LIGHTS.items():
        for l in ls:
            l.hide_render = k != light
    bg.inputs[0].default_value = (1, 1, 1, 1)
    bg.inputs[1].default_value = WORLD[light]
    for m, mt in mats.items():
        g = BRIGHT.get(m, GREY[m]) if light == "day" else GREY[m]
        mt.node_tree.nodes["d"].inputs[0].default_value = (g, g, g, 1)
    # "bare" is the desk before anything is put on it; the mouse moves, so it never leaves a mark
    for n, o in objs.items():
        stays = n in STAYS or (light == "lamp" and n in ("lamppole", "dome", "lining", "bulb"))
        o.hide_render = (target == "bare" and not stays) or (target == "desk" and n == "mouse") or (target == "small" and o in small)
    if target == "small" and not together:
        together = joined()
    if together:
        together.hide_render = target != "small"
    w, h = MAPS[target]
    img = bpy.data.images.new(f"{light}-{target}", w, h, float_buffer=True, is_data=True)
    for mt in mats.values():
        n = mt.node_tree.nodes["bake"]
        n.image = img
        mt.node_tree.nodes.active = n
        n.select = True
    bpy.ops.object.select_all(action="DESELECT")
    picks = {"desk": ["desktop"], "bare": ["desktop"], "wall": ["wall"], "small": []}[target]
    for n in picks:
        objs[n].select_set(True)
    if target == "small":
        together.select_set(True)
    bpy.context.view_layer.objects.active = objs[picks[0]] if picks else together
    scene.cycles.samples = SAMPLES if target != "small" or light == "lamp" else max(32, SAMPLES * 2 // 3)
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=8, margin_type="EXTEND", use_clear=True)
    a = np.array(img.pixels[:], np.float32).reshape(h, w, 4)[::-1, :, 0]
    np.save(f"{WORK}/{light}-{target}.npy", a)
    print("baked", light, target, float(a.mean()), float(np.percentile(a, 99.5)))


if ONLY != ["shapes"]:
    for li in LIGHTS:
        for ta in MAPS:
            if not ONLY or f"{li}/{ta}" in ONLY:
                bake(li, ta)
if not ONLY or ONLY == ["shapes"]:
    export()
