"""Animated versions of the Sherdil 3D icon set (looping inner-part animation).

Re-uses the models, materials, lights and camera from icons3d.py, then keyframes the inner parts
(tick pops on the shield, arrow rises out of the cloud, layers separate, chat dots type, clock hands turn ...).
Writes PNG frames to <out>/<name>/0001.png ...; tools/blender/anim_to_webp.py packs them into animated WebP.

Usage:
  "D:/Programs/Blender/blender.exe" -b -P tools/blender/icons3d_anim.py -- --out _backup/icon-frames --variant duo [--only shield,cloud]
"""
import math
import os
import runpy
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
L = runpy.run_path(os.path.join(HERE, 'icons3d.py'), run_name='icons3d_lib')

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[argv.index('--out') + 1] if '--out' in argv else os.path.join(os.getcwd(), '_backup', 'icon-frames')
ONLY = argv[argv.index('--only') + 1].split(',') if '--only' in argv else None
RES = int(argv[argv.index('--res') + 1]) if '--res' in argv else 200
FRAMES = 36            # 2 s loop at 18 fps
R90 = math.pi / 2

# record every mesh in creation order (the icon functions call finish() for each part)
CREATED = []
_finish = L['finish']


def _rec(o, *a, **k):
    CREATED.append(o)
    return _finish(o, *a, **k)


L['finish'] = _rec
for fn in list(L['ICONS'].values()):
    fn.__globals__['finish'] = _rec


# ---------------------------------------------------------------- keyframe helpers
def pivot(objs, loc):
    """Empty at loc (icon space); objs become its children so rotations/scales happen around loc."""
    e = bpy.data.objects.new('pv', None)
    bpy.context.scene.collection.objects.link(e)
    e.location = loc
    for o in objs:
        o.parent = e
        o.location = Vector(o.location) - Vector(loc)
    return e


def keys(obj, path, frames_vals, interp='BEZIER'):
    for f, v in frames_vals:
        setattr(obj, path, v)
        obj.keyframe_insert(data_path=path, frame=f)
    ad = obj.animation_data
    if not (ad and ad.action):
        return
    curves = []
    try:
        curves = list(ad.action.fcurves)
    except AttributeError:          # Blender 4.4+/5 layered actions
        for layer in ad.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    curves += list(bag.fcurves)
    for fc in curves:
        for kp in fc.keyframe_points:
            kp.interpolation = interp


def loc_of(o):
    return tuple(o.location)


def centre(o):
    """World-space bounding-box centre (some helpers bake the location into the mesh)."""
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return tuple(sum(p[i] for p in pts) / 8 for i in range(3))


def S(v):
    return (v, v, v)


F = FRAMES + 1     # last frame == first frame -> seamless loop


# ---------------------------------------------------------------- per-icon animations (indexes = creation order)
def a_tick(parts, body_i=0, tick_i=1):
    tick = pivot([parts[tick_i]], (0, -0.28, 0))
    keys(tick, 'scale', [(1, S(1)), (6, S(0.15)), (12, S(1.25)), (16, S(0.92)), (20, S(1.05)), (24, S(1)), (F, S(1))])
    keys(tick, 'rotation_euler', [(1, (0, 0, 0)), (6, (0, math.radians(-30), 0)), (14, (0, 0, 0)), (F, (0, 0, 0))])
    body = pivot([parts[body_i]], (0, 0, 0))
    keys(body, 'rotation_euler', [(1, (0, 0, 0)), (12, (0, 0, math.radians(-7))), (26, (0, 0, math.radians(5))), (F, (0, 0, 0))])


def a_shield(p):
    a_tick(p)


def a_check(p):
    a_tick(p)


def a_cloud(p):
    arrow = pivot([p[-1]], (0, -0.62, -0.05))
    keys(arrow, 'location', [(1, (0, -0.62, -0.45)), (18, (0, -0.62, 0.2)), (28, (0, -0.62, 0.55)), (F, (0, -0.62, -0.45))])
    keys(arrow, 'scale', [(1, S(0.001)), (6, S(1)), (24, S(1)), (30, S(0.001)), (F, S(0.001))])
    cloud = pivot(p[:-1], (0, 0, 0))
    keys(cloud, 'scale', [(1, S(1)), (18, (1.04, 1, 0.97)), (F, S(1))])


def a_monitor(p):
    tri = pivot([p[2]], (0, -0.17, 0.38))
    keys(tri, 'location', [(1, (0, -0.17, 0.2)), (14, (0, -0.17, 0.55)), (20, (0, -0.17, 0.5)), (F, (0, -0.17, 0.2))])
    keys(tri, 'scale', [(1, S(0.8)), (14, S(1.15)), (F, S(0.8))])


def a_layers(p):
    # box() bakes location/rotation into the mesh, so animate offsets from zero
    for i, o in enumerate(p[:3]):
        spread = (i - 1) * 0.14
        keys(o, 'location', [(1, (0, 0, 0)), (14, (0, 0, spread)), (22, (0, 0, spread)), (F, (0, 0, 0))])
        keys(o, 'rotation_euler', [(1, (0, 0, 0)), (14, (0, 0, math.radians((i - 1) * 5))), (F, (0, 0, 0))])


def a_chat(p):
    for i, d in enumerate(p[-3:]):
        x, y, z = loc_of(d)
        s = 1 + i * 5
        keys(d, 'location', [(1, (x, y, z)), (s, (x, y, z)), (s + 5, (x, y, z + 0.28)), (s + 10, (x, y, z)), (F, (x, y, z))])
    body = pivot(p[:2], (0, 0, 0))
    keys(body, 'scale', [(1, S(1)), (18, (1.03, 1, 1.03)), (F, S(1))])


def a_clock(p):
    hour = pivot([p[3]], (0, -0.22, 0))
    minute = pivot([p[2]], (0, -0.2, 0))
    keys(minute, 'rotation_euler', [(1, (0, 0, 0)), (F, (0, math.radians(360), 0))], 'LINEAR')


def a_medal(p):
    star = pivot([p[-1]], (0, -0.2, -0.35))
    keys(star, 'rotation_euler', [(1, (0, 0, 0)), (F, (0, math.radians(-360), 0))], 'LINEAR')
    disc = pivot([p[2], star], (0, 0, 0.3))
    keys(disc, 'rotation_euler', [(1, (0, math.radians(6), 0)), (18, (0, math.radians(-6), 0)), (F, (0, math.radians(6), 0))])


def a_calendar(p):
    cells = p[-9:]
    for i, c in enumerate(cells):
        x, y, z = centre(c)
        pv = pivot([c], (x, y, z))
        s = 1 + i * 2
        keys(pv, 'scale', [(1, S(1)), (s, S(1)), (s + 4, S(1.3)), (s + 9, S(1)), (F, S(1))])
    top = pivot([p[1], p[2], p[3]], (0, 0, 0.62))
    keys(top, 'rotation_euler', [(1, (0, 0, 0)), (24, (math.radians(-10), 0, 0)), (30, (0, 0, 0)), (F, (0, 0, 0))])


def a_users(p):
    back = pivot(p[:2], (-0.6, 0.45, -0.5))
    front = pivot(p[2:4], (0.4, -0.25, -0.6))
    keys(back, 'location', [(1, (-0.6, 0.45, -0.5)), (10, (-0.6, 0.45, -0.32)), (19, (-0.6, 0.45, -0.5)), (F, (-0.6, 0.45, -0.5))])
    keys(front, 'location', [(1, (0.4, -0.25, -0.6)), (19, (0.4, -0.25, -0.6)), (28, (0.4, -0.25, -0.42)), (F, (0.4, -0.25, -0.6))])


def a_rocket(p):
    flame = pivot([p[-1]], (0, 0, -0.8))
    for f in range(1, F + 1, 3):
        v = 1.0 + 0.35 * math.sin(f * 1.7) * (1 if f % 2 else -1)
        keys(flame, 'scale', [(f, (1, 1, max(0.6, v)))])
    rocket = pivot([o for o in p[:-1]] + [flame], (0, 0, 0))
    keys(rocket, 'location', [(1, (0, 0, 0)), (18, (0, 0, 0.22)), (F, (0, 0, 0))])
    keys(rocket, 'rotation_euler', [(1, (0, math.radians(-3), 0)), (18, (0, math.radians(3), 0)), (F, (0, math.radians(-3), 0))])


def a_cap(p):
    tassel = pivot([p[3], p[4]], (0.95, -0.55, 0.52))
    keys(tassel, 'rotation_euler', [(1, (math.radians(-14), 0, 0)), (18, (math.radians(14), 0, 0)), (F, (math.radians(-14), 0, 0))])
    cap = pivot(p[:3] + [tassel], (0, 0, 0))
    keys(cap, 'location', [(1, (0, 0, 0)), (9, (0, 0, 0.12)), (18, (0, 0, 0)), (F, (0, 0, 0))])


def a_globe(p):
    world = pivot(p[:4], (0, 0, 0))
    keys(world, 'rotation_euler', [(1, (0, 0, 0)), (F, (0, 0, math.radians(90)))], 'LINEAR')
    pin = pivot(p[4:6], (0.62, -0.79, 0.3))
    keys(pin, 'location', [(1, (0.62, -0.79, 0.3)), (9, (0.62, -0.79, 0.5)), (16, (0.62, -0.79, 0.3)), (F, (0.62, -0.79, 0.3))])


def a_building(p):
    wins = p[2:-1]
    for i, w in enumerate(wins):
        x, y, z = centre(w)
        pv = pivot([w], (x, y, z))
        s = 1 + i * 2
        keys(pv, 'scale', [(1, S(1)), (s, S(1)), (s + 4, S(1.5)), (s + 8, S(1)), (F, S(1))])
    door = p[-1]
    x, y, z = centre(door)
    pv = pivot([door], (x, y, z - 0.22))
    keys(pv, 'scale', [(1, S(1)), (26, S(1)), (30, (1, 1, 1.2)), (34, S(1)), (F, S(1))])


def a_play(p):
    tri = pivot([p[1]], (0.05, -0.25, 0))
    keys(tri, 'scale', [(1, S(1)), (9, S(1.3)), (15, S(0.95)), (20, S(1)), (F, S(1))])
    disc = pivot([p[0]], (0, 0, 0))
    keys(disc, 'scale', [(1, S(1)), (9, S(1.05)), (18, S(1)), (F, S(1))])


def a_mail(p):
    flap = pivot([p[1]], (0, -0.2, 0.75))
    keys(flap, 'rotation_euler', [(1, (0, 0, 0)), (12, (math.radians(-150), 0, 0)), (24, (math.radians(-150), 0, 0)), (F, (0, 0, 0))])
    env = pivot([p[0], flap], (0, 0, -0.8))
    keys(env, 'location', [(1, (0, 0, -0.8)), (12, (0, 0, -0.68)), (F, (0, 0, -0.8))])


def a_pin(p):
    pin = pivot(p, (0, 0, -1.1))
    keys(pin, 'location', [(1, (0, 0, -1.1)), (10, (0, 0, -0.75)), (18, (0, 0, -1.1)), (22, (0, 0, -1.02)), (26, (0, 0, -1.1)), (F, (0, 0, -1.1))])
    keys(pin, 'scale', [(1, S(1)), (17, S(1)), (18, (1.12, 1.12, 0.86)), (21, S(1)), (F, S(1))])


def a_phone(p):
    ph = pivot(p, (0, 0, 0))
    seq = [(1, 0)] + [(4 + i * 2, (8 if i % 2 else -8)) for i in range(8)] + [(22, 0), (F, 0)]
    keys(ph, 'rotation_euler', [(f, (0, math.radians(a), 0)) for f, a in seq])


def a_trophy(p):
    tr = pivot(p, (0, 0, -0.9))
    keys(tr, 'location', [(1, (0, 0, -0.9)), (10, (0, 0, -0.68)), (18, (0, 0, -0.9)), (F, (0, 0, -0.9))])
    keys(tr, 'rotation_euler', [(1, (0, 0, 0)), (10, (0, 0, math.radians(-12))), (18, (0, 0, math.radians(12))), (26, (0, 0, 0)), (F, (0, 0, 0))])


ANIMS = {k[2:]: v for k, v in globals().items() if k.startswith('a_') and k not in ('a_tick',)}


def alive(o):
    try:
        o.name
        return o.name in bpy.context.scene.objects
    except ReferenceError:
        return False


def attach_pivots():
    """normalise() only parents meshes; hang the top-level pivots under it too."""
    norm = bpy.data.objects.get('norm')
    for o in bpy.context.scene.objects:
        if o.type == 'EMPTY' and o.name.startswith('pv') and o.parent is None:
            o.parent = norm


def main():
    L['RES'] = RES
    L['scene_setup']()
    sc = bpy.context.scene
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.cycles.samples = 48
    sc.render.fps = 18
    sc.frame_start, sc.frame_end = 1, FRAMES
    for name, fn in L['ICONS'].items():
        if ONLY and name not in ONLY:
            continue
        if name not in ANIMS:
            continue
        L['clear_objects']()
        for a in list(bpy.data.actions):
            bpy.data.actions.remove(a)
        CREATED.clear()
        fn()
        parts = [o for o in CREATED if alive(o)]
        ANIMS[name](parts)
        L['normalise'](name)
        attach_pivots()
        d = os.path.join(OUT, name)
        os.makedirs(d, exist_ok=True)
        sc.render.filepath = os.path.join(d, '####')
        bpy.ops.render.render(animation=True)
        print('animated', name)


main()
