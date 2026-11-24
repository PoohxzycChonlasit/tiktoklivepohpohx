"""Original lounge-corner renders for the 2:1 isometric proof.

Editable source for the sprites in public/assets/iso/. The Sims reference
is not imported. Kenney models are not imported. No game binary is read.
"""

import array
import json
import math
import os

import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "assets", "iso")
os.makedirs(OUT, exist_ok=True)

RES_X = 1100
RES_Y = 860
UNIT_PX = 32

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.resolution_x = RES_X
scene.render.resolution_y = RES_Y
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = 0.55
for engine in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    try:
        scene.render.engine = engine
        break
    except TypeError:
        continue
if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
    scene.eevee.taa_render_samples = 24

cam_data = bpy.data.cameras.new("Iso")
cam = bpy.data.objects.new("Iso", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.type = "ORTHO"
cam_data.clip_start = 0.01
cam_data.clip_end = 80
cam_data.ortho_scale = RES_Y * 0.3535533905932738 / (UNIT_PX / 2)

def aim(target):
    elevation = math.radians(30)
    azimuth = math.radians(45)
    distance = 28
    offset = Vector((
        distance * math.cos(elevation) * math.cos(azimuth),
        distance * math.cos(elevation) * math.sin(azimuth),
        distance * math.sin(elevation),
    ))
    cam.location = Vector(target) + offset
    direction = (Vector(target) - cam.location).normalized()
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()

def world_to_pixel(point):
    co = cam.matrix_world.inverted() @ Vector(point)
    half_h = cam_data.ortho_scale / 2
    half_w = half_h * (RES_X / RES_Y)
    px = (co.x / half_w + 1) * 0.5 * RES_X
    py = (1 - (co.y / half_h + 1) * 0.5) * RES_Y
    return px, py

aim((0, 0, 0))
origin = world_to_pixel((0, 0, 0))
step = world_to_pixel((0, 1, 0))
if abs((step[0] - origin[0]) - UNIT_PX) > 0.75 or abs((step[1] - origin[1]) - (UNIT_PX / 2)) > 0.75:
    raise SystemExit(f"projection mismatch {origin} -> {step}")

def material(name, color, roughness=0.55, metallic=0, emission=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Roughness"].default_value = roughness
    node.inputs["Metallic"].default_value = metallic
    if emission:
        node.inputs["Emission Color"].default_value = (*color, 1)
        node.inputs["Emission Strength"].default_value = emission
    if "Alpha" in node.inputs:
        node.inputs["Alpha"].default_value = 1
    return mat

def cloth(name, color, accent):
    mat = material(name, color, 0.62)
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    tex = nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 18
    tex.inputs["Detail"].default_value = 8
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*color, 1)
    ramp.color_ramp.elements[1].position = 0.62
    ramp.color_ramp.elements[1].color = (*accent, 1)
    links.new(tex.outputs["Fac"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])
    return mat

def clear_props():
    for obj in list(bpy.data.objects):
        if obj.type not in {"CAMERA", "LIGHT"}:
            bpy.data.objects.remove(obj, do_unlink=True)

def link_new(obj):
    scene.collection.objects.link(obj)
    return obj

def cube(loc, scale, mat, bevel=0.012):
    bpy.ops.mesh.primitive_cube_add(location=loc, scale=scale)
    obj = bpy.context.active_object
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj

def cylinder(loc, radius, depth, mat, verts=16, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.data.materials.append(mat)
    return obj

def shadow(cx, cy, rx, ry):
    bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1, fill_type="NGON", location=(cx, cy, 0.012))
    obj = bpy.context.active_object
    obj.scale = (rx, ry, 1)
    mat = material("shadow", (0.05, 0.04, 0.07), 1)
    node = mat.node_tree.nodes["Principled BSDF"]
    node.inputs["Alpha"].default_value = 0.38
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    if hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "BLENDED"
    obj.data.materials.append(mat)
    return obj

WOOD = (0.42, 0.25, 0.13)
WOOD_DARK = (0.28, 0.16, 0.09)
CLOTH = (0.42, 0.13, 0.24)
CLOTH_LIGHT = (0.62, 0.28, 0.34)
WALL = (0.55, 0.60, 0.66)
WALL_DARK = (0.42, 0.47, 0.54)
FLOOR_A = (0.78, 0.76, 0.70)
FLOOR_B = (0.62, 0.68, 0.72)
GROUT = (0.33, 0.32, 0.30)
RUG = (0.36, 0.16, 0.24)
SKIN = (0.86, 0.66, 0.48)
SHIRT = (0.95, 0.48, 0.18)
PANTS = (0.16, 0.16, 0.24)
HAIR = (0.12, 0.08, 0.08)

def build_plate():
    wood = material("wood", WOOD, 0.42)
    floor_a = material("floor-a", FLOOR_A, 0.72)
    floor_b = material("floor-b", FLOOR_B, 0.72)
    grout = material("grout", GROUT, 0.9)
    wall = material("wall", WALL, 0.8)
    wall_dark = material("wall-dark", WALL_DARK, 0.8)
    rug = cloth("rug", RUG, (0.62, 0.32, 0.28))
    cube((2.5, 3, -0.04), (2.6, 3.1, 0.04), grout, 0)
    for gy in range(5):
        for gx in range(6):
            tone = floor_a if (gx + gy) % 2 == 0 else floor_b
            cube((gy + 0.5, gx + 0.5, 0.02), (0.46, 0.46, 0.02), tone, 0.004)
    cube((2.15, 1.85, 0.045), (1.35, 1.45, 0.012), rug, 0.01)
    cube((4.55, 3.5, 0.05), (0.28, 1.15, 0.018), wood, 0.006)
    for gx in range(6):
        panel = wall if gx % 2 == 0 else wall_dark
        cube((0.08, gx + 0.5, 1.15), (0.08, 0.48, 1.15), panel, 0.008)
    for gy in range(5):
        panel = wall_dark if gy % 2 == 0 else wall
        cube((gy + 0.5, 0.08, 1.15), (0.48, 0.08, 1.15), panel, 0.008)
    cube((0.08, 0.08, 1.15), (0.1, 0.1, 1.15), wood, 0.004)
    cube((0.1, 3.0, 0.16), (0.1, 3.0, 0.16), wood, 0.004)
    cube((2.5, 0.1, 0.16), (2.5, 0.1, 0.16), wood, 0.004)
    cube((0.08, 3.0, 2.28), (0.08, 3.0, 0.05), material("trim", (0.82, 0.74, 0.58), 0.4), 0)
    cube((2.5, 0.08, 2.28), (2.5, 0.08, 0.05), material("trim-b", (0.82, 0.74, 0.58), 0.4), 0)

def build_sofa(part):
    wood = material("sofa-wood", WOOD_DARK, 0.38)
    fabric = cloth("sofa-cloth", CLOTH, CLOTH_LIGHT)
    pip = material("pip", (0.93, 0.84, 0.62), 0.35)
    shadow(1.4, 0.62, 1.45, 0.78)
    if part in {"back", "base"}:
        for y in (0.18, 2.55):
            cylinder((0.16, y, 0.1), 0.055, 0.2, wood)
            cylinder((1.02, y, 0.1), 0.055, 0.2, wood)
    if part == "back":
        cube((0.16, 1.4, 0.72), (0.16, 1.28, 0.48), fabric, 0.02)
        cube((0.18, 1.4, 1.05), (0.08, 1.22, 0.06), pip, 0.004)
        cube((0.34, 0.18, 0.62), (0.28, 0.14, 0.34), fabric, 0.015)
        cube((0.34, 2.62, 0.62), (0.28, 0.14, 0.34), fabric, 0.015)
        for y in (0.5, 1.4, 2.3):
            cube((0.32, y, 0.78), (0.18, 0.34, 0.26), fabric, 0.016)
            cube((0.3, y, 0.78), (0.02, 0.02, 0.02), pip, 0)
    if part == "base":
        cube((0.62, 1.4, 0.28), (0.42, 1.22, 0.08), wood, 0.008)
        for index, y in enumerate((0.48, 1.4, 2.32)):
            cube((0.66, y, 0.46), (0.34, 0.38, 0.1), fabric, 0.018)
            cube((0.66, y, 0.57), (0.3, 0.34, 0.012), pip, 0)
    if part == "front":
        cube((1.02, 1.4, 0.2), (0.08, 1.18, 0.1), wood, 0.006)
        cube((0.96, 1.4, 0.34), (0.06, 1.16, 0.035), pip, 0)

def build_table():
    wood = material("table-wood", WOOD, 0.36)
    top = material("table-top", (0.55, 0.34, 0.18), 0.32)
    shadow(0.7, 0.45, 0.85, 0.55)
    for x, y in ((0.12, 0.12), (0.12, 0.78), (1.18, 0.12), (1.18, 0.78)):
        cylinder((x, y, 0.34), 0.045, 0.68, wood)
    cube((0.65, 0.45, 0.66), (0.48, 0.28, 0.04), wood, 0.006)
    cube((0.65, 0.45, 0.74), (0.58, 0.36, 0.035), top, 0.01)
    lamp = material("lamp", (0.95, 0.78, 0.42), 0.3, emission=2.2)
    cylinder((0.65, 0.45, 0.9), 0.035, 0.22, wood)
    cylinder((0.65, 0.45, 1.08), 0.16, 0.1, lamp, 20)

def build_chair():
    wood = material("chair-wood", WOOD_DARK, 0.4)
    seat = cloth("chair-seat", (0.25, 0.32, 0.42), (0.45, 0.58, 0.62))
    shadow(0.26, 0.26, 0.36, 0.36)
    for x, y in ((0.08, 0.08), (0.08, 0.44), (0.42, 0.08), (0.42, 0.44)):
        cylinder((x, y, 0.24), 0.03, 0.48, wood)
    cube((0.25, 0.26, 0.5), (0.2, 0.2, 0.045), seat, 0.012)
    cube((0.08, 0.26, 0.86), (0.035, 0.18, 0.28), wood, 0.006)
    cube((0.1, 0.26, 1.08), (0.03, 0.2, 0.03), seat, 0.004)

def build_avatar(pose):
    skin = material("skin", SKIN, 0.48)
    shirt = material("shirt", SHIRT, 0.55)
    pants = material("pants", PANTS, 0.6)
    hair = material("hair", HAIR, 0.5)
    shoe = material("shoe", (0.1, 0.1, 0.12), 0.4)
    shadow(0, 0.05, 0.28, 0.2)
    hip = 0.78
    if pose == "sit":
        hip = 0.5
        cylinder((0.22, 0.1, 0.22), 0.07, 0.36, pants, 12, (0, math.radians(90), 0))
        cylinder((-0.22, 0.1, 0.22), 0.07, 0.36, pants, 12, (0, math.radians(90), 0))
        cylinder((0.34, 0.1, 0.08), 0.055, 0.16, shoe)
        cylinder((-0.34, 0.1, 0.08), 0.055, 0.16, shoe)
    else:
        swing = 0.16 if pose == "walk" else 0
        cylinder((0.1, swing, 0.4), 0.07, 0.62, pants)
        cylinder((-0.1, -swing, 0.4), 0.07, 0.62, pants)
        cylinder((0.1, swing, 0.06), 0.055, 0.08, shoe)
        cylinder((-0.1, -swing, 0.06), 0.055, 0.08, shoe)
    cube((0, 0, hip + 0.28), (0.18, 0.22, 0.26), shirt, 0.02)
    cylinder((0, 0, hip + 0.58), 0.06, 0.08, skin, 12)
    cylinder((0, 0, hip + 0.74), 0.15, 0.26, skin, 20)
    cylinder((0, -0.02, hip + 0.86), 0.16, 0.14, hair, 20)
    swing = 0.08 if pose == "walk" else 0
    cylinder((swing, 0.28, hip + 0.16), 0.045, 0.34, shirt, 10)
    cylinder((-swing, -0.28, hip + 0.16), 0.045, 0.34, shirt, 10)
    factor = 0.78
    for obj in list(bpy.data.objects):
        if obj.type != "MESH":
            continue
        obj.location = Vector(obj.location) * factor
        obj.scale = Vector(obj.scale) * factor

BUILDERS = {
    "plate": build_plate,
    "sofa-back": lambda: build_sofa("back"),
    "sofa-base": lambda: build_sofa("base"),
    "sofa-front": lambda: build_sofa("front"),
    "table": build_table,
    "chair": build_chair,
    "avatar-stand": lambda: build_avatar("stand"),
    "avatar-walk": lambda: build_avatar("walk"),
    "avatar-sit": lambda: build_avatar("sit"),
}

TARGETS = {
    "plate": (2.5, 3.0, 1.0),
    "sofa-back": (0.6, 1.4, 0.6),
    "sofa-base": (0.6, 1.4, 0.4),
    "sofa-front": (1.0, 1.4, 0.2),
    "table": (0.7, 0.45, 0.5),
    "chair": (0.26, 0.26, 0.5),
    "avatar-stand": (0, 0, 0.8),
    "avatar-walk": (0, 0, 0.8),
    "avatar-sit": (0, 0, 0.5),
}

def render_asset(name):
    clear_props()
    aim(TARGETS[name])
    bpy.context.view_layer.update()
    anchor_full = world_to_pixel((0, 0, 0))
    BUILDERS[name]()
    bpy.context.view_layer.update()
    full_path = os.path.join(OUT, f".{name}.full.png")
    scene.render.filepath = full_path
    bpy.ops.render.render(write_still=True)
    src = bpy.data.images.load(full_path)
    width, height = src.size
    raw = array.array("f", [0.0]) * (width * height * 4)
    src.pixels.foreach_get(raw)
    # Render Result and loaded PNGs store row 0 at the bottom of the frame.
    min_x, min_y, max_x, max_y = width, height, 0, 0
    found = False
    for y in range(height):
        row = y * width * 4
        for x in range(width):
            if raw[row + x * 4 + 3] > 0.04:
                found = True
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)
    if not found:
        raise SystemExit(f"{name} rendered empty")
    if min_x <= 1 or min_y <= 1 or max_x >= width - 2 or max_y >= height - 2:
        print("CLIP", name, min_x, min_y, max_x, max_y, width, height)
    pad = 2
    min_x = max(0, min_x - pad)
    min_y = max(0, min_y - pad)
    max_x = min(width - 1, max_x + pad)
    max_y = min(height - 1, max_y + pad)
    crop_w = max_x - min_x + 1
    crop_h = max_y - min_y + 1
    out = array.array("f", [0.0]) * (crop_w * crop_h * 4)
    for y in range(crop_h):
        src_row = (min_y + y) * width * 4 + min_x * 4
        dst_row = y * crop_w * 4
        out[dst_row:dst_row + crop_w * 4] = raw[src_row:src_row + crop_w * 4]
    image = bpy.data.images.new(name, crop_w, crop_h, alpha=True)
    image.pixels.foreach_set(out)
    image.filepath_raw = os.path.join(OUT, f"{name}.png")
    image.file_format = "PNG"
    image.save()
    bpy.data.images.remove(image)
    bpy.data.images.remove(src)
    os.remove(full_path)
    # world_to_pixel is top-left. Buffer max_y is the top content row.
    top = (height - 1) - max_y
    print("RENDERED", name, crop_w, crop_h)
    return {
        "id": name,
        "file": f"{name}.png",
        "width": crop_w,
        "height": crop_h,
        "anchorX": round(anchor_full[0] - min_x, 2),
        "anchorY": round(anchor_full[1] - top, 2),
        "unitPx": UNIT_PX,
    }

def add_light(name, kind, energy, color, location, shadow=False, at=None):
    light = bpy.data.lights.new(name, kind)
    light.energy = energy
    light.color = color
    if hasattr(light, "use_shadow"):
        light.use_shadow = shadow
    if kind == "AREA" and hasattr(light, "size"):
        light.size = 6
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = Vector(location)
    if at is not None:
        direction = Vector(at) - obj.location
        obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    return obj

if not any(obj.type == "LIGHT" for obj in bpy.data.objects):
    add_light("Key", "SUN", 2.4, (1, 0.94, 0.82), (8, 8, 10), True, (2.2, 2.2, 0.4))
    add_light("Fill", "AREA", 450, (1, 0.96, 0.9), (5, 5, 7), False, (2, 2, 0))
    add_light("Cool", "AREA", 180, (0.78, 0.84, 1), (7, 0.5, 4), False, (2, 2, 0.6))

manifest = {
    "projection": "2:1",
    "unitPx": UNIT_PX,
    "author": "NO CHILL CLUB original Blender meshes",
    "license": "project original",
    "assets": [render_asset(name) for name in BUILDERS],
}
with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as handle:
    json.dump(manifest, handle, indent=2)
print("MANIFEST", len(manifest["assets"]))
