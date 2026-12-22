"""Plain mesh builders for the desk, in the site's own axes: x right, y up, z towards the visitor.

Each returns (verts, faces). Edges are rounded, because real things have no sharp edges and the
rounded edge is what catches the light.
"""
from math import cos, pi, sin

import numpy as np


def outline(w, d, r, seg):
    """A rounded rectangle on x and z, going round so that faces built from it point outwards."""
    r = min(r, w / 2 - 1e-4, d / 2 - 1e-4)
    pts = []
    for cx, cz, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, pi / 2), (-w / 2 + r, -d / 2 + r, pi), (w / 2 - r, -d / 2 + r, 1.5 * pi)):
        for k in range(seg + 1):
            a = a0 + (pi / 2) * k / seg
            pts.append((cx + r * cos(a), cz + r * sin(a)))
    return pts


def rings_to_mesh(rings, cap_bottom=True, cap_top=True):
    n = len(rings[0])
    verts = [p for ring in rings for p in ring]
    faces = []
    for i in range(len(rings) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, a + n, b + n, b))
    if cap_bottom:
        faces.append(tuple(range(n)))
    if cap_top:
        faces.append(tuple(reversed(range((len(rings) - 1) * n, len(rings) * n))))
    return verts, faces


def slab(w, h, d, r=0.01, bevel=0.003, seg=6, bseg=3, taper=0.0, top=True, bottom=True):
    """A flat box standing on y = 0 with round corners and round edges; taper pulls the top in."""
    bevel = min(bevel, h / 2 - 1e-5)
    prof = [(bevel - bevel * sin(pi / 2 * k / bseg), bevel - bevel * cos(pi / 2 * k / bseg)) for k in range(bseg + 1)]
    prof += [(bevel - bevel * cos(pi / 2 * k / bseg), h - bevel + bevel * sin(pi / 2 * k / bseg)) for k in range(bseg + 1)]
    rings = []
    for inset, y in prof:
        t = inset + taper * (y / h)
        rings.append([(x, y, z) for x, z in outline(w - 2 * t, d - 2 * t, max(r - t, 1e-4), seg)])
    return rings_to_mesh(rings, bottom, top)


def lathe(profile, n=56, cap_start=False, cap_end=False):
    """Spin (radius, y) points round the y axis. Points run from the foot up the outside, then back down the inside."""
    rings = [[(r * cos(2 * pi * k / n), y, r * sin(2 * pi * k / n)) for k in range(n)] for r, y in profile]
    return rings_to_mesh(rings, cap_start, cap_end)


def arc(cx, cy, r, a0, a1, n):
    return [(cx + r * cos(a0 + (a1 - a0) * k / n), cy + r * sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)]


def tube(path, radius, n=14, caps=True):
    """Sweep a circle along a path, without twisting."""
    p = np.array(path, float)
    tang = np.gradient(p, axis=0)
    tang /= np.linalg.norm(tang, axis=1)[:, None]
    up = np.array([0, 0, 1.0]) if abs(tang[0][2]) < 0.9 else np.array([1.0, 0, 0])
    nrm = np.cross(tang[0], up)
    nrm /= np.linalg.norm(nrm)
    rings = []
    for i in range(len(p)):
        nrm = nrm - tang[i] * nrm.dot(tang[i])
        nrm /= np.linalg.norm(nrm)
        bi = np.cross(tang[i], nrm)
        rad = radius[i] if hasattr(radius, "__len__") else radius
        rings.append([tuple(p[i] + rad * (cos(2 * pi * k / n) * nrm + sin(2 * pi * k / n) * bi)) for k in range(n)])
    # The circle runs the other way round from outline(), so the walls are flipped to face out
    v, f = rings_to_mesh(rings, caps, caps)
    return v, [tuple(reversed(x)) for x in f]


def bezier(a, b, c, d, n):
    a, b, c, d = (np.array(x, float) for x in (a, b, c, d))
    out = []
    for k in range(n + 1):
        t = k / n
        out.append(tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t**3 * d))
    return out


def place(mesh, at=(0, 0, 0), rx=0.0, ry=0.0, rz=0.0, scale=(1, 1, 1)):
    """Scale, turn (x, then y, then z) and move a mesh."""
    v, f = mesh
    v = np.array(v, float) * np.array(scale)
    cx, sx, cy, sy, cz, sz = cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return [tuple(p) for p in v @ (Z @ Y @ X).T + np.array(at)], f


def join(*meshes):
    verts, faces = [], []
    for v, f in meshes:
        o = len(verts)
        verts += list(v)
        faces += [tuple(i + o for i in face) for face in f]
    return verts, faces
