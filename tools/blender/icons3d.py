"""Sherdil design-v13 — 3D icon set, modelled procedurally and rendered in Blender.

Style: glossy Sherdil-blue "mirror" material (clear-coat, low roughness), white + amber accents,
soft studio lighting, 3/4 isometric camera, transparent background (PNG 512x512).

Usage (headless):
  "D:/Programs/Blender/blender.exe" -b -P tools/blender/icons3d.py -- --out assets/v13/icons3d [--only cap,cloud]
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[argv.index('--out') + 1] if '--out' in argv else os.path.join(os.getcwd(), 'assets', 'v13', 'icons3d')
ONLY = argv[argv.index('--only') + 1].split(',') if '--only' in argv else None
RES = 512


# ---------------------------------------------------------------- colours / materials
def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


PALETTE = {                       # hex, metallic, roughness  — soft "clay" finish (3dicons-style)
    'blue': ('#2f8fdc', 0.0, 0.42),
    'sky': ('#8fcbf5', 0.0, 0.45),
    'navy': ('#1d4f86', 0.0, 0.42),
    'white': ('#ffffff', 0.0, 0.5),
    'amber': ('#ffbf3c', 0.0, 0.42),
    'green': ('#34c47c', 0.0, 0.42),
    'red': ('#f2564b', 0.0, 0.42),
    'glass': ('#cfeafc', 0.0, 0.3),
}
# Colour variants:  --variant blue  (monochrome Sherdil blue)  |  --variant black (graphite + blue accents)
VARIANTS = {
    'blue': {'blue': '#1f7fd1', 'sky': '#7cc0f2', 'navy': '#0f3f73', 'white': '#eaf4fd', 'amber': '#4fb3f0',
             'green': '#2f8fdc', 'red': '#1f7fd1', 'glass': '#cfe6fb'},
    # duo: Sherdil blue main surfaces + black/graphite structure (black & blue together)
    'duo': {'blue': '#1f7fd1', 'sky': '#6fb9f0', 'navy': '#15181f', 'white': '#eef3f9', 'amber': '#4fb3f0',
            'green': '#1f7fd1', 'red': '#1f7fd1', 'glass': '#cfe6fb'},
    'black': {'blue': '#1c2028', 'sky': '#3a4150', 'navy': '#0c0e13', 'white': '#eef2f7', 'amber': '#3aa7f0',
              'green': '#3aa7f0', 'red': '#2f8fdc', 'glass': '#2a3140'},
}
VARIANT = argv[argv.index('--variant') + 1] if '--variant' in argv else None
if VARIANT:
    for k, hexc in VARIANTS[VARIANT].items():
        _, metal, rough = PALETTE[k]
        PALETTE[k] = (hexc, 0.15 if VARIANT == 'black' else metal, 0.35 if VARIANT == 'black' else rough)

_mats = {}


def mat(name):
    if name in _mats:
        return _mats[name]
    hexc, metal, rough = PALETTE[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = srgb(hexc)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    for key in ('Coat Weight', 'Clearcoat'):        # mirror-like clear coat (name differs by version)
        if key in b.inputs:
            b.inputs[key].default_value = 0.25          # satin sheen, not a mirror
    for key in ('Coat Roughness', 'Clearcoat Roughness'):
        if key in b.inputs:
            b.inputs[key].default_value = 0.25
    if name == 'glass':
        for key in ('Transmission Weight', 'Transmission'):
            if key in b.inputs:
                b.inputs[key].default_value = 0.6
    _mats[name] = m
    return m


# ---------------------------------------------------------------- primitive helpers
def finish(o, material, bevel=0.06, smooth=True):
    o.data.materials.append(mat(material))
    if bevel:
        md = o.modifiers.new('bevel', 'BEVEL')
        md.width = bevel * 1.6
        md.segments = 8
        md.limit_method = 'ANGLE'
        md.harden_normals = False
    # smooth shading everywhere + weighted normals keeps flat faces flat and rounded edges soft
    for p in o.data.polygons:
        p.use_smooth = True
    o.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def box(size, loc=(0, 0, 0), rot=(0, 0, 0), m='blue', bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, m, bevel, smooth=False)


def cyl(r, depth, loc=(0, 0, 0), rot=(0, 0, 0), m='blue', verts=64, bevel=0.05):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    finish(o, m, bevel, smooth=False)
    o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
    return o


def sph(r, loc=(0, 0, 0), m='blue', scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=32)
    o = bpy.context.active_object
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, m, 0)


def torus(R, r, loc=(0, 0, 0), rot=(0, 0, 0), m='white'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=24)
    return finish(bpy.context.active_object, m, 0)


def cone(r1, r2, depth, loc=(0, 0, 0), rot=(0, 0, 0), m='blue', verts=64):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    finish(o, m, 0.03, smooth=False)
    return o


def prism(points, depth, loc=(0, 0, 0), rot=(0, 0, 0), m='blue', bevel=0.06):
    """Extrude a 2D outline (x, z) along Y (towards / away from camera)."""
    me = bpy.data.meshes.new('prism')
    bm = bmesh.new()
    vs = [bm.verts.new((x, -depth / 2, z)) for x, z in points]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y += depth
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('prism', me)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    bpy.context.view_layer.objects.active = o
    return finish(o, m, bevel, smooth=False)


def rounded_rect(w, h, r, n=8):
    pts = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts


R90 = math.pi / 2


# ---------------------------------------------------------------- icons (front faces -Y, up is +Z)
def ic_cap():
    box((2.4, 2.4, 0.16), (0, 0, 0.45), (0, 0, math.radians(45)), 'navy', 0.05)
    cyl(0.85, 0.7, (0, 0, 0.0), m='blue', bevel=0.06)
    sph(0.14, (0, 0, 0.58), 'amber')
    cyl(0.04, 0.95, (0.95, -0.55, 0.05), m='amber', verts=16, bevel=0)
    sph(0.16, (0.95, -0.55, -0.45), 'amber', (1, 1, 1.4))


def ic_cloud():
    for (x, z, r) in ((-0.75, -0.15, 0.62), (0.05, 0.25, 0.88), (0.85, -0.1, 0.62), (0.0, -0.35, 0.6), (-0.35, -0.35, 0.55), (0.45, -0.35, 0.55)):
        sph(r, (x, 0, z), 'sky', (1, 0.75, 1))
    cone(0.0, 0.0, 0.01)  # placeholder keeps API warm
    bpy.ops.object.delete()
    prism([(-0.16, -0.25), (0.16, -0.25), (0.16, 0.2), (0.38, 0.2), (0, 0.6), (-0.38, 0.2), (-0.16, 0.2)], 0.25, (0, -0.62, -0.05), m='white', bevel=0.04)


def ic_medal():
    prism([(-0.55, 1.3), (-0.15, 1.3), (0.15, 0.3), (-0.25, 0.3)], 0.12, (0, 0.05, 0), m='blue', bevel=0.02)
    prism([(0.55, 1.3), (0.15, 1.3), (-0.15, 0.3), (0.25, 0.3)], 0.12, (0, 0.1, 0), m='sky', bevel=0.02)
    cyl(0.85, 0.28, (0, 0, -0.35), (R90, 0, 0), 'amber', bevel=0.08)
    pts = []
    for i in range(10):
        a = math.radians(90 + i * 36)
        rr = 0.45 if i % 2 == 0 else 0.19
        pts.append((rr * math.cos(a), rr * math.sin(a)))
    prism(pts, 0.14, (0, -0.2, -0.35), m='white', bevel=0.02)


def ic_calendar():
    prism(rounded_rect(2.2, 2.0, 0.3), 0.5, (0, 0, -0.1), m='white', bevel=0.05)
    prism(rounded_rect(2.2, 0.62, 0.28), 0.56, (0, 0, 0.62), m='blue', bevel=0.05)
    for x in (-0.55, 0.55):
        cyl(0.11, 0.6, (x, 0, 1.0), m='navy', verts=24, bevel=0.03)
    for r, z in enumerate((0.05, -0.4, -0.85)):
        for c, x in enumerate((-0.6, 0.0, 0.6)):
            col = 'amber' if (r, c) == (1, 1) else 'sky'
            box((0.32, 0.12, 0.28), (x, -0.27, z), m=col, bevel=0.04)


def ic_monitor():
    prism(rounded_rect(2.6, 1.7, 0.18), 0.22, (0, 0, 0.35), m='navy', bevel=0.04)
    prism(rounded_rect(2.3, 1.42, 0.1), 0.06, (0, -0.12, 0.38), m='sky', bevel=0.01)
    prism([(-0.35, -0.2), (0.35, -0.2), (0, 0.25)], 0.06, (0, -0.17, 0.38), (0, 0, 0), 'white', 0.02)
    box((0.3, 0.25, 0.6), (0, 0.05, -0.75), m='blue', bevel=0.05)
    box((1.3, 0.6, 0.12), (0, 0.05, -1.08), m='blue', bevel=0.05)


def ic_shield():
    right = [(0.95, 0.82), (0.95, 0.05)]
    for i in range(1, 12):
        t = i / 12
        right.append((0.95 * (1 - t) ** 1.15, 0.05 - 1.25 * t))
    left = [(-x, z) for x, z in reversed(right)]
    pts = [(0, 1.12)] + right + [(0, -1.22)] + left
    prism(pts, 0.45, m='blue', bevel=0.07)
    prism([(-0.4, 0.05), (-0.12, -0.25), (0.42, 0.35), (0.3, 0.47), (-0.12, 0.0), (-0.28, 0.18)], 0.2, (0, -0.28, 0), m='white', bevel=0.03)


def ic_globe():
    sph(1.05, m='blue')
    torus(1.12, 0.045, rot=(R90, 0, 0), m='white')
    torus(1.12, 0.045, rot=(R90, 0, R90), m='white')
    torus(1.12, 0.045, m='white')
    sph(0.18, (0.62, -0.78, 0.45), 'amber')
    cone(0.13, 0, 0.32, (0.62, -0.8, 0.22), (math.pi, 0, 0), 'amber')


def person(x, y, scale, m):
    sph(0.38 * scale, (x, y, 0.5 * scale), m)
    sph(0.68 * scale, (x, y, -0.55 * scale), m, (1, 0.8, 0.72))


def ic_users():
    person(-0.6, 0.45, 0.85, 'sky')
    person(0.4, -0.25, 1.0, 'blue')


def ic_rocket():
    cyl(0.42, 1.5, (0, 0, 0), m='white', bevel=0.04)
    cone(0.42, 0.0, 0.8, (0, 0, 1.15), m='blue')
    torus(0.2, 0.05, (0, -0.42, 0.25), (R90, 0, 0), 'navy')
    sph(0.17, (0, -0.37, 0.25), 'sky', (1, 0.5, 1))
    for a in (0, 120, 240):
        r = math.radians(a)
        prism([(0.0, 0.2), (0.75, -0.45), (0.75, -1.0), (0.0, -0.6)], 0.1, (0.3 * math.sin(r), -0.3 * math.cos(r), -0.35), (0, 0, r + R90), 'blue', 0.02)
    cone(0.3, 0.12, 0.45, (0, 0, -1.0), (math.pi, 0, 0), 'amber')


def ic_chat():
    prism(rounded_rect(2.3, 1.6, 0.55), 0.45, (0, 0, 0.2), m='blue', bevel=0.06)
    prism([(-0.6, -0.55), (-0.1, -0.55), (-0.85, -1.15)], 0.45, (0, 0, 0), m='blue', bevel=0.05)
    for x in (-0.55, 0, 0.55):
        sph(0.16, (x, -0.3, 0.2), 'white')


def ic_building():
    box((1.3, 1.0, 2.4), (-0.25, 0, 0), m='blue', bevel=0.06)
    box((0.9, 0.9, 1.5), (0.85, 0.1, -0.45), m='sky', bevel=0.06)
    for z in (0.75, 0.3, -0.15, -0.6):
        for x in (-0.55, 0.05):
            box((0.28, 0.06, 0.25), (x, -0.52, z), m='white', bevel=0.02)
    for z in (-0.15, -0.6):
        box((0.3, 0.06, 0.22), (0.85, -0.37, z), m='white', bevel=0.02)
    box((0.35, 0.06, 0.45), (-0.25, -0.52, -0.98), m='amber', bevel=0.02)


def ic_clock():
    cyl(1.1, 0.35, rot=(R90, 0, 0), m='white', bevel=0.08)
    torus(1.12, 0.12, rot=(R90, 0, 0), m='blue')
    box((0.12, 0.08, 0.7), (0, -0.2, 0.28), m='navy', bevel=0.03)
    box((0.55, 0.08, 0.12), (0.25, -0.22, 0), m='amber', bevel=0.03)
    cyl(0.1, 0.12, (0, -0.24, 0), (R90, 0, 0), 'navy', verts=24, bevel=0.02)


def ic_layers():
    for z, m in ((-0.55, 'navy'), (0.0, 'blue'), (0.55, 'sky')):
        box((1.9, 1.9, 0.26), (0, 0, z), (0, 0, math.radians(45)), m, 0.12)


def ic_check():
    cyl(1.1, 0.4, rot=(R90, 0, 0), m='green', bevel=0.1)
    prism([(-0.55, 0.05), (-0.18, -0.35), (0.55, 0.42), (0.38, 0.6), (-0.18, 0.02), (-0.38, 0.22)], 0.22, (0, -0.25, 0), m='white', bevel=0.03)


def ic_play():
    cyl(1.1, 0.4, rot=(R90, 0, 0), m='blue', bevel=0.1)
    prism([(-0.3, -0.5), (0.55, 0.0), (-0.3, 0.5)], 0.22, (0.05, -0.25, 0), m='white', bevel=0.05)


def ic_mail():
    prism(rounded_rect(2.4, 1.6, 0.18), 0.35, m='white', bevel=0.05)
    prism([(-1.15, 0.75), (1.15, 0.75), (0, -0.15)], 0.08, (0, -0.2, 0), m='blue', bevel=0.03)


def ic_pin():
    sph(0.85, (0, 0, 0.35), 'red')
    cone(0.72, 0.0, 1.15, (0, 0, -0.55), (math.pi, 0, 0), 'red')
    sph(0.34, (0, -0.55, 0.38), 'white', (1, 0.5, 1))


def ic_phone():
    prism(rounded_rect(1.25, 2.3, 0.22), 0.22, m='navy', bevel=0.04)
    prism(rounded_rect(1.05, 1.9, 0.12), 0.05, (0, -0.12, 0.05), m='sky', bevel=0.01)
    box((0.35, 0.05, 0.08), (0, -0.12, 1.02), m='navy', bevel=0.02)


def ic_trophy():
    cyl(0.75, 1.0, (0, 0, 0.45), m='amber', bevel=0.06)
    for x in (-0.85, 0.85):
        torus(0.28, 0.07, (x, 0, 0.55), (R90, 0, 0), 'amber')
    cyl(0.12, 0.5, (0, 0, -0.35), m='amber', verts=24)
    box((1.0, 0.7, 0.3), (0, 0, -0.72), m='navy', bevel=0.06)


FACE_CAMERA = {'shield', 'check', 'play', 'clock', 'medal', 'chat', 'mail', 'monitor', 'phone', 'calendar', 'users', 'trophy'}


def turn_to_camera():
    import mathutils
    cam = bpy.context.scene.camera.location
    yaw = math.atan2(cam.x, -cam.y)          # rotate the icon about Z so its front (-Y) faces the camera
    piv = bpy.data.objects.new('piv', None)
    bpy.context.scene.collection.objects.link(piv)
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH']:
        o.parent = piv
    piv.rotation_euler = (0, 0, yaw)


ICONS = {
    'cap': ic_cap, 'cloud': ic_cloud, 'medal': ic_medal, 'calendar': ic_calendar, 'monitor': ic_monitor,
    'shield': ic_shield, 'globe': ic_globe, 'users': ic_users, 'rocket': ic_rocket, 'chat': ic_chat,
    'building': ic_building, 'clock': ic_clock, 'layers': ic_layers, 'check': ic_check, 'play': ic_play,
    'mail': ic_mail, 'pin': ic_pin, 'phone': ic_phone, 'trophy': ic_trophy,
}


# ---------------------------------------------------------------- scene / camera / lights
def scene_setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 128
    sc.cycles.use_denoising = True
    try:
        sc.cycles.device = 'GPU'
    except Exception:
        pass
    sc.render.resolution_x = sc.render.resolution_y = RES
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0

    # soft, even "overcast studio" world: bright from above, cool blue bounce from below
    world = bpy.data.worlds.new('w')
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get('Background')
    grad = nt.nodes.new('ShaderNodeTexGradient')
    mapn = nt.nodes.new('ShaderNodeMapping')
    coord = nt.nodes.new('ShaderNodeTexCoord')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    mapn.inputs['Rotation'].default_value = (0, math.radians(90), 0)
    nt.links.new(coord.outputs['Generated'], mapn.inputs['Vector'])
    nt.links.new(mapn.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].color = srgb('#cfe4f7')
    ramp.color_ramp.elements[1].color = srgb('#ffffff')
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.85

    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = 3.3
    co = bpy.data.objects.new('cam', cam)
    sc.collection.objects.link(co)
    co.location = (2.3, -8.8, 3.1)                 # one angle for every icon: slight front-right, ~19° above
    co.rotation_euler = (Vector((0, 0, 0)) - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = co

    def area(name, loc, energy, size, color='#ffffff'):
        l = bpy.data.lights.new(name, 'AREA')
        l.energy, l.size = energy, size
        l.color = srgb(color)[:3]
        o = bpy.data.objects.new(name, l)
        sc.collection.objects.link(o)
        o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

    area('key', (-3.5, -6, 6.5), 380, 7)            # big soft key from top-left
    area('fill', (6, -4, 1.5), 140, 7, '#e6f2ff')
    area('rim', (2, 6, 4), 260, 5, '#bfe1ff')


SCALE = {'cap': 1.3, 'layers': 1.1, 'users': 1.1, 'rocket': 1.3, 'globe': 0.95, 'medal': 1.15}


def normalise(name=''):
    """Centre the icon and scale it so every icon fills the frame the same way."""
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    centre, size = (lo + hi) / 2, max(hi - lo)
    piv = bpy.data.objects.new('norm', None)
    bpy.context.scene.collection.objects.link(piv)
    for o in objs:
        if o.parent is None:
            o.parent = piv
    k = 2.3 / size * SCALE.get(name, 1.0)
    piv.location = -centre * k
    piv.scale = (k,) * 3


def add_shadow_floor(z):
    """Invisible floor that only receives the icon's soft shadow (stays transparent in the PNG)."""
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, z - 0.02))
    floor = bpy.context.active_object
    floor.name = 'shadow_floor'
    floor.is_shadow_catcher = True
    floor.visible_glossy = False


def clear_objects():
    for o in [o for o in bpy.context.scene.objects if o.type in ('MESH', 'EMPTY')]:
        bpy.data.objects.remove(o, do_unlink=True)


def render(name):
    path = os.path.join(OUT, f'{name}.png')
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('rendered', path)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    scene_setup()
    for name, fn in ICONS.items():
        if ONLY and name not in ONLY:
            continue
        clear_objects()
        fn()
        normalise(name)
        render(name)
