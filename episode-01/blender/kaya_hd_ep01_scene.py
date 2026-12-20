"""
KAYA HD — Episode 1 "Hello, World" — Blender 3D scene builder.

Builds the whole 3D set procedurally and keys the main story beats so the
same shot list can be blocked in 3D (camera moves match ../SCRIPT.md).

Run headless (no UI):
  "/Applications/Blender 2.app/Contents/MacOS/Blender" -b -P kaya_hd_ep01_scene.py -- --render-stills
Or inside Blender: Scripting tab > Open > this file > Run Script.
Or through the mcp-for-blender add-on: ask Claude to "run kaya_hd_ep01_scene.py".

Output (next to this file):
  kaya_hd_ep01.blend          the scene, 1800 frames @ 30 fps
  stills/blender_fXXXX.png    storyboard stills (with --render-stills)
"""
import bpy
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
END = 1800

# ------------------------------------------------------------------ helpers
def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, rgb, emission=0.0, rough=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = rough
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*rgb, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    m.diffuse_color = (*rgb, 1)  # used by Workbench
    return m


def link(obj, coll):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    coll.objects.link(obj)


def new_coll(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def key(obj, frame, loc=None, rot=None, scale=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert("location", frame=frame)
    if rot is not None:
        obj.rotation_euler = [math.radians(a) for a in rot]
        obj.keyframe_insert("rotation_euler", frame=frame)
    if scale is not None:
        obj.scale = (scale, scale, scale) if isinstance(scale, (int, float)) else scale
        obj.keyframe_insert("scale", frame=frame)


def cyl_between(name, p1, p2, r, material, coll, parent=None):
    """Cylinder from p1 to p2 (a limb segment)."""
    dx, dy, dz = (p2[i] - p1[i] for i in range(3))
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=length, vertices=16,
                                        location=[(p1[i] + p2[i]) / 2 for i in range(3)])
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = (0, math.acos(dz / length) if length else 0, math.atan2(dy, dx))
    o.data.materials.append(material)
    link(o, coll)
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


def sphere(name, loc, r, material, coll, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=12)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth()
    link(o, coll)
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


# ------------------------------------------------------------------ build
clear_scene()
scn = bpy.context.scene
scn.render.fps = FPS
scn.frame_start = 1
scn.frame_end = END
scn.render.resolution_x = 1920
scn.render.resolution_y = 1080

M = {
    "ink": mat("Ink", (0.012, 0.012, 0.016), rough=0.8),
    "hoodie": mat("Hoodie_Red", (0.80, 0.03, 0.04), rough=0.7),
    "hoodie_dark": mat("Hoodie_Red_Dark", (0.45, 0.01, 0.02)),
    "white": mat("Eye_White", (0.95, 0.95, 0.92), emission=0.6),
    "mesh": mat("Default_Grey", (0.45, 0.45, 0.48), rough=0.5),
    "cursor": mat("Cursor_White", (0.97, 0.97, 0.97), emission=0.3),
    "floor": mat("Viewport_Floor", (0.08, 0.08, 0.09), rough=0.9),
    "grid": mat("Grid_Line", (0.17, 0.17, 0.19), emission=0.4),
    "axis_x": mat("Axis_X", (0.75, 0.09, 0.12), emission=1.5),
    "axis_y": mat("Axis_Y", (0.30, 0.62, 0.10), emission=1.5),
    "select": mat("Select_Orange", (1.0, 0.45, 0.02), emission=3.0),
}

# --- environment: endless grey grid "viewport" ---
env = new_coll("ENV_Viewport")
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
floor = bpy.context.active_object
floor.name = "Floor"
floor.data.materials.append(M["floor"])
link(floor, env)
for i in range(-20, 21):
    for axis in ("x", "y"):
        bpy.ops.mesh.primitive_cube_add(size=1)
        g = bpy.context.active_object
        g.name = f"Grid_{axis}{i}"
        g.scale = (40, 0.006, 0.002) if axis == "x" else (0.006, 40, 0.002)
        g.location = (0, i, 0.002) if axis == "x" else (i, 0, 0.002)
        mt = M["grid"]
        if i == 0:
            mt = M["axis_x"] if axis == "x" else M["axis_y"]
        g.data.materials.append(mt)
        link(g, env)

world = bpy.data.worlds.new("World")
scn.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.14, 0.14, 0.16, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6

# --- props ---
props = new_coll("PROPS")
bpy.ops.mesh.primitive_cube_add(size=1.0, location=(2.2, 0.0, 0.5))
cube = bpy.context.active_object
cube.name = "Cube"
cube.data.materials.append(M["mesh"])
link(cube, props)

bpy.ops.mesh.primitive_uv_sphere_add(radius=0.4, location=(0.8, 0.3, 8.0))
ball = bpy.context.active_object
ball.name = "Sphere_Rain"
ball.data.materials.append(M["mesh"])
bpy.ops.object.shade_smooth()
link(ball, props)

bpy.ops.mesh.primitive_cone_add(radius1=0.42, depth=1.1, location=(-0.4, 0.3, 9.0))
cone = bpy.context.active_object
cone.name = "Cone_Bat"
cone.data.materials.append(M["mesh"])
link(cone, props)

# --- KAYA HD (original character) ---
hero = new_coll("CHAR_KAYA_HD")
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
rig = bpy.context.active_object
rig.name = "KAYA_HD_root"
link(rig, hero)

HIP = 0.80
SH = HIP + 0.66
HEAD = SH + 0.31
# hoodie torso (capsule-ish)
torso = cyl_between("KAYA_HD_hoodie_body", (0, 0, HIP - 0.05), (0, 0, SH), 0.16, M["hoodie"], hero, rig)
sphere("KAYA_HD_hoodie_top", (0, 0, SH), 0.16, M["hoodie"], hero, rig)
sphere("KAYA_HD_hoodie_bottom", (0, 0, HIP - 0.05), 0.16, M["hoodie"], hero, rig)
# hood behind head + head + eyes
sphere("KAYA_HD_hood", (-0.09, 0, HEAD + 0.03), 0.28, M["hoodie"], hero, rig)
sphere("KAYA_HD_head", (0.06, 0, HEAD), 0.23, M["ink"], hero, rig)
for side, y in (("L", 0.07), ("R", -0.07)):
    sphere(f"KAYA_HD_eye_{side}", (0.27, y, HEAD + 0.02), 0.05, M["white"], hero, rig, scale=(0.5, 0.8, 1.25))
    cyl_between(f"KAYA_HD_hood_string_{side}", (0.15, y * 0.7, SH + 0.02), (0.17, y * 0.7, SH - 0.22), 0.012, M["white"], hero, rig)
# arms: red sleeve (upper) + black forearm + fist
for side, y in (("L", 0.2), ("R", -0.2)):
    elbow = (0.05, y * 1.15, SH - 0.33)
    hand = (0.12, y * 1.2, SH - 0.64)
    cyl_between(f"KAYA_HD_sleeve_{side}", (0, y, SH - 0.02), elbow, 0.07, M["hoodie"], hero, rig)
    cyl_between(f"KAYA_HD_forearm_{side}", elbow, hand, 0.04, M["ink"], hero, rig)
    sphere(f"KAYA_HD_fist_{side}", hand, 0.065, M["ink"], hero, rig)
# legs
for side, y in (("L", 0.09), ("R", -0.09)):
    knee = (0, y, HIP - 0.40)
    foot = (0, y, 0.04)
    cyl_between(f"KAYA_HD_thigh_{side}", (0, y, HIP - 0.08), knee, 0.045, M["ink"], hero, rig)
    cyl_between(f"KAYA_HD_shin_{side}", knee, foot, 0.045, M["ink"], hero, rig)
    cyl_between(f"KAYA_HD_foot_{side}", foot, (0.12, y, 0.04), 0.04, M["ink"], hero, rig)

# --- The Cursor (arrow, extruded) ---
co = new_coll("CHAR_Cursor")
verts2d = [(0, 0), (0, -0.46), (0.11, -0.35), (0.19, -0.53), (0.27, -0.49), (0.19, -0.32), (0.34, -0.32)]
mesh = bpy.data.meshes.new("CursorMesh")
vs = [(x, 0.0, y) for x, y in verts2d] + [(x, 0.06, y) for x, y in verts2d]
n = len(verts2d)
faces = [list(range(n))[::-1], list(range(n, 2 * n))]
faces += [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
mesh.from_pydata(vs, [], faces)
cursor = bpy.data.objects.new("Cursor", mesh)
cursor.data.materials.append(M["cursor"])
co.objects.link(cursor)
cursor.scale = (1.6, 1.6, 1.6)

# selection outline helper (shown when the Cursor selects KAYA HD)
bpy.ops.mesh.primitive_torus_add(major_radius=0.55, minor_radius=0.025, location=(0, 0, 0.02))
ring = bpy.context.active_object
ring.name = "KAYA_HD_select_ring"
ring.data.materials.append(M["select"])
link(ring, hero)
ring.parent = rig

# --- lights ---
lc = new_coll("LIGHTS")
bpy.ops.object.light_add(type="AREA", location=(-3, -4, 6))
key_l = bpy.context.active_object
key_l.data.energy = 900
key_l.data.size = 5
key_l.rotation_euler = (math.radians(45), 0, math.radians(-35))
link(key_l, lc)
bpy.ops.object.light_add(type="AREA", location=(4, 3, 3))
rim = bpy.context.active_object
rim.data.energy = 400
rim.data.color = (1.0, 0.55, 0.35)
link(rim, lc)

# --- camera ---
cc = new_coll("CAMERA")
bpy.ops.object.camera_add(location=(0, -6, 1.2))
cam = bpy.context.active_object
cam.name = "CAM_Main"
cam.data.lens = 35
link(cam, cc)
scn.camera = cam
bpy.ops.object.empty_add(type="SPHERE", location=(0, 0, 0.8))
aim = bpy.context.active_object
aim.name = "CAM_Target"
link(aim, cc)
tc = cam.constraints.new("TRACK_TO")
tc.target = aim
tc.track_axis = "TRACK_NEGATIVE_Z"
tc.up_axis = "UP_Y"

# ------------------------------------------------------------------ animation (story beats)
# KAYA HD (frames match the Remotion cut; world units: 1 m ~ 1 hip-height)
X0 = -1.4
key(rig, 1, loc=(X0, 0, 0.12), rot=(0, -90, 0))           # asleep on the grid
key(rig, 150, loc=(X0, 0, 0.12), rot=(0, -90, 0))
key(rig, 190, loc=(X0, 0, 0.0), rot=(0, -20, 0))          # sits up
key(rig, 222, loc=(X0, 0, 0.0), rot=(0, 0, 0))            # stands
key(rig, 300, loc=(X0, 0, 0.0))
key(rig, 340, loc=(1.45, 0, 0.0))                         # walks to the cube
key(rig, 373, loc=(1.1, 0, 0.6))                          # startled hop
key(rig, 384, loc=(0.9, 0, 0.0))
key(rig, 584, loc=(0.9, 0, 0.0), scale=1.0)               # dragged by the gizmo
key(rig, 640, loc=(-1.0, 0, 0.0))
key(rig, 700, scale=0.35)                                 # shrink
key(rig, 740, scale=1.7)                                  # balloon
key(rig, 760, scale=1.0)
key(rig, 800, loc=(-0.3, 0, 1.2), rot=(0, 0, 0))          # leap punch
key(rig, 820, loc=(0.2, 0, 0.12), rot=(0, 90, 0))         # faceplant
key(rig, 862, loc=(0.2, 0, 0.0), rot=(0, 0, 0))
key(rig, 975, loc=(-0.2, 0, 0.0))                         # CRACK! bat swing
key(rig, 1036, loc=(0.0, 0, 1.4))                         # rodeo
key(rig, 1055, loc=(-2.0, 0, 2.2))
key(rig, 1075, loc=(1.5, 0, 2.6))
key(rig, 1092, loc=(0.0, -1.5, 0.12), rot=(0, -90, 0))    # crash
key(rig, 1188, rot=(0, -20, 0))
key(rig, 1234, loc=(0.0, -1.5, 0.0), rot=(0, 0, 0))
key(rig, 1254, loc=(0.4, -1.5, 0.0))                      # kneels by the broken Cursor
key(rig, 1409, loc=(0.0, 0, 0.9))                         # hops back
key(rig, 1415, loc=(-0.3, 0, 0.0))
for i, f in enumerate(range(1420, 1612, 15)):              # dance on the beat (120 BPM)
    key(rig, f, loc=(-0.3, 0, 0.18 if i % 2 else 0.0), rot=(0, 0, 25 if i % 2 else -25))
key(rig, 1620, loc=(-0.3, 0, 0.0), rot=(0, 0, 0))
key(rig, 1664, loc=(-0.3, 0, 0.12), rot=(0, -90, 0))      # sleeps on the Cursor pillow

ring.hide_render = True
ring.keyframe_insert("hide_render", frame=1)
ring.hide_render = False
ring.keyframe_insert("hide_render", frame=540)            # CLICK: selected
ring.hide_render = True
ring.keyframe_insert("hide_render", frame=770)

# Cursor
key(cursor, 1, loc=(4, 0.2, 4), rot=(0, 0, 0))
key(cursor, 510, loc=(4, 0.2, 4))
key(cursor, 540, loc=(1.4, -0.2, 2.0))                    # click
key(cursor, 640, loc=(-0.5, -0.2, 0.9))
key(cursor, 802, loc=(0.2, -0.2, 2.6))                    # dodge
key(cursor, 832, loc=(1.0, -0.2, 2.0))                    # right-click: Add Mesh
key(cursor, 990, loc=(1.0, -0.2, 2.2), rot=(0, 0, 0))     # BONK
key(cursor, 1005, loc=(2.2, -0.2, 2.8), rot=(0, 720, 0))
key(cursor, 1036, loc=(0.0, -0.2, 3.2))                   # rodeo path
key(cursor, 1055, loc=(-2.0, -0.2, 4.0))
key(cursor, 1075, loc=(1.5, -0.2, 4.4))
key(cursor, 1092, loc=(0.9, -1.5, 0.05), rot=(0, 820, 90))  # crash, bent
key(cursor, 1310, loc=(0.9, -1.5, 0.05), rot=(0, 820, 90))
key(cursor, 1330, loc=(0.9, -1.5, 1.0), rot=(0, 720, 0))  # revived
key(cursor, 1475, loc=(-0.1, -0.2, 1.9))                  # HIGH FIVE
key(cursor, 1664, loc=(-1.4, 0, 0.06), rot=(0, 720, 90))  # pillow

# Shapes rain (Add Mesh)
key(ball, 1, loc=(0.8, 0.3, 8.0))
key(ball, 870, loc=(0.8, 0.3, 8.0))
key(ball, 885, loc=(0.8, 0.3, 0.4))
key(ball, 975, loc=(-0.1, 0.0, 1.1))
key(ball, 990, loc=(1.0, -0.2, 2.2))
key(ball, 1012, loc=(1.6, 0.3, 0.4))
key(cone, 1, loc=(-0.4, 0.3, 9.0))
key(cone, 886, loc=(-0.4, 0.3, 9.0))
key(cone, 900, loc=(-0.4, 0.3, 0.55))
# cube wobble when poked
key(cube, 344, rot=(0, 0, 0))
key(cube, 350, rot=(0, 8, 0))
key(cube, 358, rot=(0, -5, 0))
key(cube, 370, rot=(0, 0, 0))

# Camera moves (same plan as the 2D cut: drift, follow, REVEAL, whips, push-in)
def cam_key(f, loc, target):
    key(cam, f, loc=loc)
    key(aim, f, loc=target)

cam_key(1, (X0 + 0.8, -2.0, 0.6), (X0, 0, 0.3))           # close on sleeping KAYA HD
cam_key(150, (X0 + 0.7, -1.8, 0.7), (X0, 0, 0.3))         # slow drift
cam_key(340, (0.6, -4.2, 1.5), (1.6, 0, 0.9))             # tracking follow
cam_key(384, (0.5, -4.2, 1.5), (1.3, 0, 0.9))
cam_key(452, (0.4, -9.0, 4.5), (0.4, 0, 1.0))             # SIGNATURE reveal: pull way back
cam_key(760, (-0.6, -4.5, 1.8), (-0.8, 0, 1.0))
cam_key(975, (-0.2, -4.0, 1.6), (-0.2, 0, 1.0))
cam_key(1045, (1.5, -7.0, 3.0), (0.5, 0, 2.5))            # whip pans
cam_key(1055, (-2.0, -7.0, 3.5), (-1.5, 0, 2.8))
cam_key(1092, (0.5, -5.5, 1.5), (0.3, -1.5, 0.3))
cam_key(1292, (0.9, -3.0, 0.6), (0.6, -1.5, 0.2))         # held-breath push-in
cam_key(1418, (0.0, -5.0, 1.6), (-0.2, 0, 1.0))
cam_key(1690, (-1.0, -2.6, 0.9), (-1.2, 0, 0.3))          # goodnight

# smooth everything
for ob in bpy.data.objects:
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.easing = "AUTO"

# ------------------------------------------------------------------ render look
# cartoon outline (Freestyle) for the stick-figure ink look
scn.render.engine = "BLENDER_EEVEE"
scn.render.use_freestyle = True
scn.render.line_thickness = 2.0
fs = scn.view_layers[0].freestyle_settings
ls = fs.linesets[0] if fs.linesets else fs.linesets.new("Outline")
if ls.linestyle is None:
    ls.linestyle = bpy.data.linestyles.new("KAYA_HD_Ink")
ls.linestyle.color = (0.01, 0.01, 0.012)
ls.linestyle.thickness = 2.5
scn.view_settings.view_transform = "Standard"
scn.render.image_settings.file_format = "PNG"
scn.render.filepath = os.path.join(HERE, "render", "kaya_hd_ep01_")

scn.frame_set(1)
blend_path = os.path.join(HERE, "kaya_hd_ep01.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path)
print("Saved", blend_path)

# ------------------------------------------------------------------ storyboard stills
if "--render-stills" in sys.argv:
    out = os.path.join(HERE, "stills")
    os.makedirs(out, exist_ok=True)
    scn.render.resolution_percentage = 50
    for f in (100, 340, 452, 640, 975, 1092, 1292, 1475, 1690):
        scn.frame_set(f)
        scn.render.filepath = os.path.join(out, f"blender_f{f:04d}.png")
        bpy.ops.render.render(write_still=True)
        print("still", f)
    scn.render.resolution_percentage = 100
