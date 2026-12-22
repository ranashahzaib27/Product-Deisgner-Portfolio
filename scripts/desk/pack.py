"""
Cleans up the baked light and packs it for the web: four grey maps (night, day, lamp, monitor) side
by side in one picture, two by two. Run after build.py:  python scripts/desk/pack.py
"""
import json
import os
import shutil

import bpy
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "../../public/desk"))
WORK = os.environ.get("DESK_WORK", "/tmp/desk-bake")
LIGHTS = ["night", "day", "lamp", "screen"]
QUALITY = {"desk": 95, "bare": 95, "wall": 99, "small": 90}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def denoise(a):
    """Cycles' own denoiser: film the picture, stuck on a glowing card, with one sample a pixel."""
    h, w = a.shape
    img = bpy.data.images.new("in", w, h, float_buffer=True, is_data=True)
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = a[::-1, :, None]
    img.pixels.foreach_set(px.ravel())
    img.update()
    mt = card.data.materials[0].node_tree
    mt.nodes["pic"].image = img
    card.scale = (w / h, 1, 1)
    cam.data.ortho_scale = max(w / h, 1)
    r = scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.filepath = f"{WORK}/out.exr"
    bpy.ops.render.render(write_still=True)
    res = bpy.data.images.load(r.filepath, check_existing=False)
    res.colorspace_settings.name = "Non-Color"
    b = np.empty(w * h * 4, np.float32)
    res.pixels.foreach_get(b)
    return b.reshape(h, w, 4)[::-1, :, 0]


scene.render.engine = "CYCLES"
scene.cycles.samples = 1
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.cycles.denoising_input_passes = "RGB"
scene.cycles.pixel_filter_type = "BOX"
scene.cycles.filter_width = 0.01
scene.view_settings.view_transform = "Raw"
scene.render.image_settings.file_format = "OPEN_EXR"
scene.render.image_settings.color_depth = "32"
bpy.ops.mesh.primitive_plane_add(size=1)
card = bpy.context.object
mt = bpy.data.materials.new("card")
mt.use_nodes = True
nt = mt.node_tree
nt.nodes.clear()
o, e, p = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeTexImage")
p.name, p.interpolation = "pic", "Closest"
nt.links.new(p.outputs[0], e.inputs[0])
nt.links.new(e.outputs[0], o.inputs[0])
card.data.materials.append(mt)
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
cam.data.type = "ORTHO"
cam.location = (0, 0, 1)
scene.collection.objects.link(cam)
scene.camera = cam

info = json.load(open(f"{WORK}/info.json"))
info["light"] = {}
shutil.copy(f"{WORK}/desk.bin", f"{OUT}/desk.bin")
for t in QUALITY:
    if not os.path.exists(f"{WORK}/screen-{t}.npy"):
        continue
    tiles, scale = [], []
    for li in LIGHTS:
        raw = np.load(f"{WORK}/{li}-{t}.npy")
        top = float(np.percentile(raw, 99.9))
        a = denoise(np.minimum(raw, top * 1.5))
        if t == "bare":
            k = info["light"]["desk"][LIGHTS.index(li)]  # the same scale as the desk it turns into
        else:
            k = round(max(float(np.percentile(a, 99.9)), 1e-4), 5)
        scale.append(k)
        # A square root keeps the dark end smooth in eight bits
        tiles.append(np.sqrt(np.clip(a / k, 0, 1)))
    info["light"][t] = scale
    big = np.vstack([np.hstack(tiles[:2]), np.hstack(tiles[2:])])
    Image.fromarray(np.round(big * 255).astype(np.uint8)).convert("RGB").save(f"{OUT}/light-{t}.webp", quality=QUALITY[t], method=6)
    print(t, scale, os.path.getsize(f"{OUT}/light-{t}.webp") // 1024, "KB")
json.dump(info, open(f"{OUT}/desk.json", "w"), separators=(",", ":"))
