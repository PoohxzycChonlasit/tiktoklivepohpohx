"""Textured isometric samples. Original textures, same 2:1 camera as the corner proof.

Does not rebuild the rejected room. Four samples only: sofa, chair, material swatch, person.
"""

import array
import json
import math
import os

import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__)))
TEX = os.path.join(ROOT, "textures")
OUT = os.path.join(ROOT, "method-b")
os.makedirs(OUT, exist_ok=True)

RES_X = 900
RES_Y = 700
UNIT_PX = 32

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.resolution_x = RES_X
scene.render.resolution_y = RES_Y
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = 0.35
for engine in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
    try:
        scene.render.engine = engine
        break
    except TypeError:
        continue
if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
    scene.eevee.taa_render_samples = 32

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

IMAGES = {}

def load_image(filename):
    if filename not in IMAGES:
        IMAGES[filename] = bpy.data.images.load(os.path.join(TEX, filename))
    return IMAGES[filename]

def image_mat(name, filename, scale=4.0, roughness=0.55, tint=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = load_image(filename)
    tex.interpolation = "Smart"
    if hasattr(tex, "extension"):
        tex.extension = "REPEAT"
    coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (scale, scale, scale)
    links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
    color = tex.outputs["Color"]
    if tint:
        mix = nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs["Fac"].default_value = 1
        mix.inputs["Color2"].default_value = (*tint, 1)
        links.new(color, mix.inputs["Color1"])
        color = mix.outputs["Color"]
    links.new(color, bsdf.inputs["Base Color"])
    return mat

def flat_mat(name, color, roughness=0.5):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Roughness"].default_value = roughness
    return mat

def link_new(obj):
    scene.collection.objects.link(obj)
    return obj

def cube(loc, scale, mat, bevel=0.02):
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

def sphere(loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=1, segments=24, ring_count=16)
    obj = bpy.context.active_object
    obj.scale = scale
    obj.data.materials.append(mat)
    return obj

def shadow(cx, cy, rx, ry):
    bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1, fill_type="NGON", location=(cx, cy, 0.01))
    obj = bpy.context.active_object
    obj.scale = (rx, ry, 1)
    mat = flat_mat(f"shadow-{cx}-{cy}", (0.12, 0.1, 0.12))
    node = mat.node_tree.nodes["Principled BSDF"]
    node.inputs["Alpha"].default_value = 0.28
    if hasattr(mat, "blend_method"):
        mat.blend_method = "BLEND"
    if hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "BLENDED"
    obj.data.materials.append(mat)

def clear_props():
    for obj in list(bpy.data.objects):
        if obj.type not in {"CAMERA", "LIGHT"}:
            bpy.data.objects.remove(obj, do_unlink=True)

def build_sofa():
    cloth = image_mat("sofa-cloth", "cloth.jpg", 5.5, 0.72)
    wood = image_mat("sofa-wood", "wood.jpg", 2.4, 0.4)
    shadow(1.35, 0.7, 1.5, 0.85)
    for y in (0.28, 2.45):
        cylinder((0.22, y, 0.14), 0.055, 0.28, wood)
        cylinder((1.05, y, 0.14), 0.055, 0.28, wood)
    cube((0.64, 1.36, 0.3), (0.46, 1.15, 0.06), wood, 0.008)
    for y in (0.58, 1.36, 2.14):
        cube((0.7, y, 0.5), (0.34, 0.34, 0.1), cloth, 0.02)
        cube((0.3, y, 0.92), (0.16, 0.32, 0.24), cloth, 0.016)
    sphere((0.62, 0.22, 0.62), (0.28, 0.2, 0.24), cloth)
    sphere((0.62, 2.5, 0.62), (0.28, 0.2, 0.24), cloth)
    cube((0.18, 1.36, 0.72), (0.1, 1.05, 0.28), cloth, 0.012)

def build_chair():
    wood = image_mat("chair-wood", "wood.jpg", 3.2, 0.38)
    seat = image_mat("chair-seat", "cloth.jpg", 6.0, 0.7, tint=(0.45, 0.62, 0.78))
    shadow(0.28, 0.28, 0.4, 0.38)
    for x, y in ((0.08, 0.08), (0.08, 0.46), (0.46, 0.08), (0.46, 0.46)):
        cylinder((x, y, 0.24), 0.028, 0.48, wood)
    cube((0.27, 0.27, 0.5), (0.2, 0.2, 0.045), seat, 0.012)
    cube((0.08, 0.27, 0.86), (0.03, 0.16, 0.28), wood, 0.004)
    for y in (0.14, 0.27, 0.4):
        cube((0.1, y, 0.78), (0.02, 0.035, 0.22), wood, 0)
    cube((0.1, 0.27, 1.08), (0.035, 0.2, 0.03), wood, 0.004)

def build_swatch():
    floor = image_mat("floor", "floor.jpg", 1.15, 0.8)
    wall = image_mat("wall", "wall.jpg", 1.4, 0.85)
    wood = image_mat("trim", "wood.jpg", 2.0, 0.4)
    cube((1.35, 1.35, 0.02), (1.15, 1.15, 0.02), floor, 0)
    cube((0.08, 1.35, 0.85), (0.06, 1.15, 0.8), wall, 0.006)
    cube((1.35, 0.08, 0.85), (1.15, 0.06, 0.8), wall, 0.006)
    cube((0.1, 1.35, 0.12), (0.08, 1.15, 0.08), wood, 0.004)
    cube((1.35, 0.1, 0.12), (1.15, 0.08, 0.08), wood, 0.004)

def build_person():
    shirt = image_mat("shirt", "knit.jpg", 7.0, 0.65)
    pants = flat_mat("pants", (0.16, 0.17, 0.22), 0.6)
    skin = flat_mat("skin", (0.86, 0.66, 0.48), 0.45)
    hair = flat_mat("hair", (0.12, 0.08, 0.07), 0.5)
    shoe = flat_mat("shoe", (0.1, 0.08, 0.07), 0.4)
    shadow(0, 0.05, 0.28, 0.18)
    cylinder((0.1, 0, 0.4), 0.07, 0.62, pants)
    cylinder((-0.1, 0, 0.4), 0.07, 0.62, pants)
    cylinder((0.1, 0, 0.06), 0.05, 0.08, shoe)
    cylinder((-0.1, 0, 0.06), 0.05, 0.08, shoe)
    cube((0, 0, 1.05), (0.18, 0.16, 0.26), shirt, 0.03)
    cylinder((0.22, 0, 0.95), 0.045, 0.36, shirt)
    cylinder((-0.22, 0, 0.95), 0.045, 0.36, shirt)
    cylinder((0, 0, 1.4), 0.055, 0.08, skin, 12)
    sphere((0, 0, 1.58), (0.15, 0.16, 0.17), skin)
    sphere((0, -0.02, 1.68), (0.16, 0.17, 0.1), hair)

BUILDERS = {
    "sofa": build_sofa,
    "chair": build_chair,
    "swatch": build_swatch,
    "person": build_person,
}
TARGETS = {
    "sofa": (0.7, 1.35, 0.55),
    "chair": (0.28, 0.28, 0.5),
    "swatch": (1.2, 1.2, 0.5),
    "person": (0, 0, 0.9),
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
    top = (height - 1) - max_y
    print("RENDERED", name, crop_w, crop_h)
    return {
        "id": name,
        "file": f"{name}.png",
        "width": crop_w,
        "height": crop_h,
        "anchorX": round(anchor_full[0] - min_x, 2),
        "anchorY": round(anchor_full[1] - top, 2),
    }

def add_light(name, kind, energy, color, location, shadow, at):
    light = bpy.data.lights.new(name, kind)
    light.energy = energy
    light.color = color
    if hasattr(light, "use_shadow"):
        light.use_shadow = shadow
    if kind == "AREA" and hasattr(light, "size"):
        light.size = 5
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = Vector(location)
    direction = Vector(at) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

add_light("Key", "SUN", 2.2, (1, 0.95, 0.86), (2, -6, 9), True, (0.6, 0.8, 0.4))
add_light("Fill", "AREA", 280, (1, 0.97, 0.92), (4, -2, 6), False, (0.6, 0.8, 0.3))

manifest = {
    "projection": "2:1",
    "unitPx": UNIT_PX,
    "method": "textured-blender-prerender",
    "assets": [render_asset(name) for name in BUILDERS],
}
with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as handle:
    json.dump(manifest, handle, indent=2)
print("MANIFEST", len(manifest["assets"]))
