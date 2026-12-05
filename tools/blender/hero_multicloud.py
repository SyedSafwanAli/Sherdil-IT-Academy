"""OPTIONAL fallback hero loop: abstract "multi-cloud" scene (glass clouds + orbiting provider nodes).

STATUS: NOT RUN YET. Blender is not installed on the dev machine, so this script is untested.
The site currently uses tools/make_loops.py (real Sherdil photos), which we prefer for trust.

Usage (Blender 4.x, headless):
    blender -b -P tools/blender/hero_multicloud.py -- --out assets/video/blender/
Then encode the PNG frames (needs PyAV, see tools/make_loops.py for the same encoder settings):
    python tools/blender/encode_frames.py assets/video/blender/ assets/video/hero-loop-3d
The scene is saved alongside as hero_multicloud.blend.

Loop: 7 s at 30 fps (210 frames), 1920x1080. Every animated value is a whole number of turns over
the clip, so frame 211 == frame 1 (seamless).
"""
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[argv.index('--out') + 1] if '--out' in argv else os.path.join(os.getcwd(), 'assets', 'video', 'blender')
FRAMES, FPS = 210, 30

NAVY = (0.004, 0.009, 0.022, 1)        # #0A1628 (linear)
BLUE = (0.008, 0.205, 0.527, 1)        # #167DC0 (linear)
PROVIDERS = [(1.0, 0.32, 0.0, 1),      # orange  (AWS-ish accent, no logos)
             (0.0, 0.19, 0.66, 1),     # azure blue
             (0.05, 0.42, 0.10, 1),    # green
             (1.0, 0.14, 0.0, 1)]      # alibaba orange

# ---------- reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start, scene.frame_end = 1, FRAMES
scene.render.fps = FPS
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = os.path.join(OUT, 'frame_')
scene.view_settings.view_transform = 'AgX' if 'AgX' in [v.identifier for v in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'

world = bpy.data.worlds.new('World')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = NAVY
world.node_tree.nodes['Background'].inputs[1].default_value = 0.6


def mat(name, color, glass=False, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = 0.08 if glass else 0.45
    if glass:
        bsdf.inputs['Transmission Weight' if 'Transmission Weight' in bsdf.inputs else 'Transmission'].default_value = 1.0
        bsdf.inputs['IOR'].default_value = 1.35
    if emit:
        bsdf.inputs['Emission Color' if 'Emission Color' in bsdf.inputs else 'Emission'].default_value = color
        bsdf.inputs['Emission Strength'].default_value = emit
    return m


def cloud(name, loc, scale, material):
    """A soft cloud = 5 merged metaballs."""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = 0.08
    for x, y, z, r in [(0, 0, 0, 1.0), (-0.9, 0, -0.15, .75), (0.9, 0, -0.15, .8), (-0.35, 0, .45, .7), (0.4, 0, .35, .65)]:
        e = mb.elements.new()
        e.co = (x, y, z)
        e.radius = r
    ob = bpy.data.objects.new(name, mb)
    ob.location, ob.scale = loc, (scale,) * 3
    ob.data.materials.append(material)
    scene.collection.objects.link(ob)
    return ob


glass = mat('Glass', (0.75, 0.88, 1.0, 1), glass=True)
hub_m = mat('Hub', BLUE, emit=0.6)

center = cloud('Cloud_main', (0, 0, 0), 1.4, glass)
side_a = cloud('Cloud_a', (-3.2, 1.2, 0.9), 0.7, glass)
side_b = cloud('Cloud_b', (3.3, 1.5, -0.6), 0.6, glass)

bpy.ops.mesh.primitive_uv_sphere_add(radius=0.35, location=(0, 0, 0))
hub = bpy.context.active_object
hub.data.materials.append(hub_m)

# orbiting provider nodes + thin orbit rings
for i, col in enumerate(PROVIDERS):
    radius, tilt = 2.6 + i * 0.35, math.radians(12 + i * 9)
    bpy.ops.curve.primitive_bezier_circle_add(radius=radius, rotation=(math.pi / 2 - tilt, 0, i * 0.6))
    ring = bpy.context.active_object
    ring.data.bevel_depth = 0.004
    ring.data.materials.append(mat(f'Ring{i}', (0.2, 0.45, 0.75, 1), emit=0.4))

    pivot = bpy.data.objects.new(f'Pivot{i}', None)
    pivot.rotation_euler = (math.pi / 2 - tilt, 0, i * 0.6)
    scene.collection.objects.link(pivot)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.16, location=(radius, 0, 0))
    node = bpy.context.active_object
    node.data.materials.append(mat(f'Node{i}', col, emit=2.0))
    node.parent = pivot
    # whole turns over the clip -> seamless
    turns = 1 if i % 2 == 0 else -1
    pivot.keyframe_insert('rotation_euler', index=1, frame=1)
    pivot.rotation_euler[1] = turns * 2 * math.pi
    pivot.keyframe_insert('rotation_euler', index=1, frame=FRAMES + 1)

# gentle float on clouds (one full sine period)
for ob, amp, ph in [(center, .12, 0), (side_a, .18, 1.3), (side_b, .15, 2.4)]:
    z0 = ob.location.z
    for f in range(1, FRAMES + 2, 15):
        ob.location.z = z0 + amp * math.sin(2 * math.pi * (f - 1) / FRAMES + ph)
        ob.keyframe_insert('location', index=2, frame=f)

for ob in scene.objects:
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = 'LINEAR' if fc.data_path == 'rotation_euler' else 'BEZIER'

# lights + camera
bpy.ops.object.light_add(type='AREA', location=(-4, -5, 6))
bpy.context.active_object.data.energy = 900
bpy.context.active_object.data.size = 6
bpy.ops.object.light_add(type='AREA', location=(5, 3, 2))
bpy.context.active_object.data.energy = 300
bpy.context.active_object.data.color = (0.4, 0.7, 1.0)
bpy.ops.object.camera_add(location=(0, -10.5, 1.6), rotation=(math.radians(84), 0, 0))
scene.camera = bpy.context.active_object
scene.camera.data.lens = 50

os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'hero_multicloud.blend'))
bpy.ops.render.render(animation=True)
