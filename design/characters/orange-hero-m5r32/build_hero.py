"""One orange hero prototype for M5R3.2.

Builds a single connected body with an armature, a white T-shirt material,
Cute Happy eyes, closed mittens, rounded feet, and an external profile image.
Renders neutral and both-arms-raised from one orthographic camera.
"""

import math
import os
import shutil
import sys
import traceback

import bpy
from mathutils import Matrix, Vector

ROOT = r"F:\Projects\tiktoklivepohpohx"
OUT_DIR = os.path.join(ROOT, "design", "characters", "orange-hero-m5r32")
EVIDENCE = os.path.join(ROOT, "evidence", "m5r32")
PROFILE_SRC = os.path.join(
    ROOT, "design", "characters", "orange-hoodie-m5r2", "sample-avatar.png"
)
PROFILE = os.path.join(OUT_DIR, "profile.png")
BLEND = os.path.join(OUT_DIR, "orange-hero.blend")
NEUTRAL_PNG = os.path.join(EVIDENCE, "pose-neutral.png")
RAISED_PNG = os.path.join(EVIDENCE, "pose-arms-up.png")


def log(message):
    print("HERO", message, flush=True)


def purge_scene():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for collection in (
        bpy.data.meshes,
        bpy.data.metaballs,
        bpy.data.materials,
        bpy.data.armatures,
        bpy.data.images,
        bpy.data.lights,
        bpy.data.cameras,
        bpy.data.actions,
    ):
        for block in list(collection):
            if block.users == 0:
                collection.remove(block)


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def set_input(node, name, value):
    socket = node.inputs.get(name)
    if socket is not None:
        socket.default_value = value


def new_material(name, color, roughness, metallic=0.0, coat=0.0, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    set_input(bsdf, "Base Color", (*color, 1.0))
    set_input(bsdf, "Roughness", roughness)
    set_input(bsdf, "Metallic", metallic)
    set_input(bsdf, "Coat Weight", coat)
    set_input(bsdf, "Coat Roughness", 0.18)
    set_input(bsdf, "Specular IOR Level", 0.45)
    if emission > 0:
        set_input(bsdf, "Emission Color", (*color, 1.0))
        set_input(bsdf, "Emission Strength", emission)
    return mat


def image_material(name, image_path):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    tex = nodes.new("ShaderNodeTexImage")
    image = bpy.data.images.load(image_path)
    image.filepath = image_path
    tex.image = image
    mat.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    set_input(bsdf, "Roughness", 0.55)
    set_input(bsdf, "Specular IOR Level", 0.2)
    return mat


def add_ball(metaball, co, radius, stiffness=1.0):
    element = metaball.elements.new()
    element.co = Vector(co)
    element.radius = radius
    element.stiffness = stiffness
    return element


def build_metaball(threshold):
    data = bpy.data.metaballs.new("HeroMB")
    data.resolution = 0.024
    data.render_resolution = 0.018
    data.threshold = threshold
    obj = bpy.data.objects.new("HeroMetaball", data)
    link(obj)

    add_ball(data, (0.0, 0.0, 1.58), 0.74, 0.85)
    add_ball(data, (0.0, 0.02, 1.22), 0.58, 0.8)
    add_ball(data, (0.0, 0.0, 1.02), 0.80, 0.85)
    add_ball(data, (0.0, 0.0, 0.70), 0.58, 0.85)
    add_ball(data, (-0.22, 0.04, 0.40), 0.24, 0.8)
    add_ball(data, (0.22, 0.04, 0.40), 0.24, 0.8)
    add_ball(data, (-0.26, 0.06, 0.18), 0.26, 0.85)
    add_ball(data, (0.26, 0.06, 0.18), 0.26, 0.85)

    for side in (-1, 1):
        points = (
            (-0.28, 0.08, 1.12, 0.30),
            (-0.48, 0.08, 1.02, 0.26),
            (-0.66, 0.08, 0.90, 0.22),
            (-0.78, 0.09, 0.74, 0.18),
            (-0.84, 0.10, 0.58, 0.16),
            (-0.86, 0.16, 0.40, 0.22),
        )
        for x, y, z, radius in points:
            add_ball(data, (side * x, y, z), radius, 0.75)
    return obj


def metaball_to_mesh(source):
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    evaluated = source.evaluated_get(depsgraph)
    mesh = bpy.data.meshes.new_from_object(evaluated, depsgraph=depsgraph)
    body = bpy.data.objects.new("HeroBody", mesh)
    link(body)
    bpy.data.objects.remove(source, do_unlink=True)
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    log("mesh verts=%d faces=%d" % (len(mesh.vertices), len(mesh.polygons)))
    if len(mesh.polygons) < 200:
        raise RuntimeError("metaball mesh is empty or too coarse")
    return body


def is_shirt(co):
    x, y, z = co.x, co.y, co.z
    if z < 0.72 and abs(x) > 0.66:
        return False
    if z < 0.58 or z > 1.30:
        return False
    if z > 1.18 and abs(x) < 0.34 and y > -0.2:
        return False
    if abs(x) < 0.86 and z <= 1.22:
        return True
    if abs(x) >= 0.40 and 0.78 <= z <= 1.20:
        return True
    return False


def island_count(mesh):
    parents = list(range(len(mesh.vertices)))

    def find(index):
        while parents[index] != index:
            parents[index] = parents[parents[index]]
            index = parents[index]
        return index

    for edge in mesh.edges:
        a = find(edge.vertices[0])
        b = find(edge.vertices[1])
        if a != b:
            parents[b] = a
    return len({find(index) for index in range(len(parents))})


def build_connected_body():
    last = None
    for threshold in (0.32, 0.22, 0.14):
        if last is not None:
            mesh = last.data
            bpy.data.objects.remove(last, do_unlink=True)
            if mesh.users == 0:
                bpy.data.meshes.remove(mesh)
        source = build_metaball(threshold)
        last = metaball_to_mesh(source)
        islands = island_count(last.data)
        log("threshold %.2f islands %d" % (threshold, islands))
        if islands == 1:
            return last
    raise RuntimeError("body and arms stayed in separate pieces")


def assign_shirt(body, orange, white):
    mesh = body.data
    body.data.materials.append(orange)
    body.data.materials.append(white)
    for polygon in mesh.polygons:
        white_corners = 0
        for index in polygon.vertices:
            if is_shirt(mesh.vertices[index].co):
                white_corners += 1
        polygon.material_index = 1 if white_corners >= 3 else 0


def new_bone(armature, name, head, tail, parent=None, connect=False):
    bone = armature.edit_bones.new(name)
    bone.head = Vector(head)
    bone.tail = Vector(tail)
    bone.align_roll(Vector((0.0, 1.0, 0.0)))
    if parent is not None:
        bone.parent = parent
        bone.use_connect = connect
    return bone


def build_armature():
    arm = bpy.data.armatures.new("HeroArm")
    arm_obj = bpy.data.objects.new("HeroArm", arm)
    link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    root = new_bone(arm, "root", (0, 0, 0.08), (0, 0, 0.48))
    root.use_deform = False
    spine = new_bone(arm, "spine", (0, 0, 0.48), (0, 0, 1.20), root, False)
    new_bone(arm, "head", (0, 0, 1.20), (0, 0, 2.20), spine, True)
    upper_l = new_bone(arm, "upper.L", (-0.32, 0.08, 1.10), (-0.82, 0.10, 0.62), spine, False)
    new_bone(arm, "lower.L", (-0.82, 0.10, 0.62), (-0.86, 0.16, 0.32), upper_l, True)
    upper_r = new_bone(arm, "upper.R", (0.32, 0.08, 1.10), (0.82, 0.10, 0.62), spine, False)
    new_bone(arm, "lower.R", (0.82, 0.10, 0.62), (0.86, 0.16, 0.32), upper_r, True)
    new_bone(arm, "foot.L", (-0.26, 0.06, 0.08), (-0.26, 0.05, 0.42), root, False)
    new_bone(arm, "foot.R", (0.26, 0.06, 0.08), (0.26, 0.05, 0.42), root, False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def closest_segment(point, head, tail):
    span = tail - head
    length_sq = span.length_squared
    if length_sq <= 1e-8:
        return (point - head).length
    t = max(0.0, min(1.0, (point - head).dot(span) / length_sq))
    closest = head + span * t
    return (point - closest).length


ARM_LINE = (
    Vector((-0.30, 0.08, 1.12)),
    Vector((-0.50, 0.08, 1.00)),
    Vector((-0.68, 0.08, 0.86)),
    Vector((-0.80, 0.10, 0.68)),
    Vector((-0.86, 0.14, 0.48)),
    Vector((-0.86, 0.16, 0.36)),
)


def line_distance(point, line):
    best = 1e9
    for start, end in zip(line, line[1:]):
        best = min(best, closest_segment(point, start, end))
    return best


def region_weights(co):
    x, y, z = co.x, co.y, co.z
    side = "L" if x < 0.0 else "R"
    line = ARM_LINE if side == "L" else tuple(Vector((-p.x, p.y, p.z)) for p in ARM_LINE)
    arm_distance = line_distance(co, line)
    spine_distance = math.sqrt(x * x + y * y)
    if z < 0.46 and arm_distance > 0.22:
        blend = min(1.0, max(0.0, (0.46 - z) / 0.12))
        return {"spine": 1.0 - blend, "foot." + side: blend}
    # The whole limb, including the inner side of the tube, shares one bone.
    if arm_distance < 0.24 and arm_distance + 0.08 < spine_distance:
        return {"upper." + side: 1.0}
    if arm_distance < 0.34 and arm_distance < spine_distance:
        hold = min(1.0, max(0.0, (0.34 - arm_distance) / 0.10))
        return {"spine": 1.0 - hold, "upper." + side: hold}
    if z > 1.36 and abs(x) < 0.9:
        blend = min(1.0, max(0.0, (z - 1.36) / 0.14))
        return {"spine": 1.0 - blend, "head": blend}
    return {"spine": 1.0}


def bind_weights(body, arm_obj):
    mesh = body.data
    bones = [bone.name for bone in arm_obj.data.bones if bone.use_deform]
    groups = {name: body.vertex_groups.new(name=name) for name in bones}
    for vertex in mesh.vertices:
        raw = region_weights(vertex.co)
        total = sum(raw.values())
        for name, weight in raw.items():
            value = weight / total
            if value > 0.02 and name in groups:
                groups[name].add([vertex.index], value, "REPLACE")
    modifier = body.modifiers.new("Armature", "ARMATURE")
    modifier.object = arm_obj
    modifier.use_vertex_groups = True


def make_eye(name, major, width_scale, location):
    mesh = bpy.data.meshes.new(name)
    bm_verts = []
    import bmesh

    bm = bmesh.new()
    segments = 16
    rings = 8
    minor = 0.046
    start = math.radians(35)
    sweep = math.radians(110)
    grid = []
    for i in range(segments + 1):
        t = start + sweep * (i / segments)
        center_x = major * math.cos(t) * width_scale
        center_z = major * math.sin(t) * 0.72
        normal_x = math.cos(t)
        normal_z = math.sin(t)
        ring = []
        for j in range(rings):
            angle = math.tau * j / rings
            offset_x = minor * math.cos(angle) * normal_x
            offset_y = minor * math.sin(angle)
            offset_z = minor * math.cos(angle) * normal_z
            ring.append(bm.verts.new((center_x + offset_x, offset_y, center_z + offset_z)))
        grid.append(ring)
    bm.verts.ensure_lookup_table()
    for i in range(segments):
        for j in range(rings):
            a = grid[i][j]
            b = grid[i][(j + 1) % rings]
            c = grid[i + 1][(j + 1) % rings]
            d = grid[i + 1][j]
            bm.faces.new((a, b, c, d))
    bm.to_mesh(mesh)
    bm.free()
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    link(obj)
    del bm_verts
    return obj


def make_sphere(name, radius, location):
    import bmesh

    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(
        bm, u_segments=12, v_segments=8, radius=radius, matrix=Matrix.Translation(Vector(location))
    )
    bm.to_mesh(mesh)
    bm.free()
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    link(obj)
    return obj


def make_disc(name, radius, location):
    import bmesh

    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    center = bm.verts.new((0.0, 0.0, 0.0))
    ring = []
    segments = 40
    for i in range(segments):
        angle = math.tau * i / segments
        ring.append(bm.verts.new((radius * math.cos(angle), 0.0, radius * math.sin(angle))))
    for i in range(segments):
        bm.faces.new((center, ring[i], ring[(i + 1) % segments]))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        for loop in face.loops:
            x, _y, z = loop.vert.co
            loop[uv_layer].uv = (x / radius * 0.5 + 0.5, z / radius * 0.5 + 0.5)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    link(obj)
    return obj


def parent_keep(obj, arm_obj, bone_name):
    world = obj.matrix_world.copy()
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    bpy.context.view_layer.update()
    obj.matrix_world = world


def aim_bone(pose_bone, target):
    bpy.context.view_layer.update()
    head = pose_bone.head.copy()
    direction = Vector(target) - head
    if direction.length < 1e-6:
        return
    y_axis = direction.normalized()
    current = pose_bone.matrix.to_3x3()
    hint = current.col[0].copy()
    x_axis = hint - y_axis * hint.dot(y_axis)
    if x_axis.length < 1e-6:
        x_axis = y_axis.cross(Vector((0.0, 0.0, 1.0)))
    x_axis.normalize()
    z_axis = x_axis.cross(y_axis).normalized()
    x_axis = y_axis.cross(z_axis).normalized()
    posed = Matrix((x_axis, y_axis, z_axis)).transposed().to_4x4()
    posed.translation = head
    pose_bone.rotation_mode = "QUATERNION"
    pose_bone.matrix = posed
    bpy.context.view_layer.update()


def max_edge_length(obj):
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    evaluated = obj.evaluated_get(depsgraph)
    mesh = evaluated.to_mesh()
    longest = 0.0
    for edge in mesh.edges:
        a = mesh.vertices[edge.vertices[0]].co
        b = mesh.vertices[edge.vertices[1]].co
        longest = max(longest, (a - b).length)
    evaluated.to_mesh_clear()
    return longest


def add_light(name, location, color, energy):
    light = bpy.data.lights.new(name, "POINT")
    light.color = color
    light.energy = energy
    light.shadow_soft_size = 0.4
    obj = bpy.data.objects.new(name, light)
    obj.location = Vector(location)
    link(obj)
    return obj


def configure_render():
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    for candidate in ("CYCLES", "BLENDER_EEVEE"):
        try:
            scene.render.engine = candidate
            break
        except TypeError:
            continue
    if scene.render.engine == "CYCLES":
        scene.cycles.device = "CPU"
        scene.cycles.samples = 32
        scene.cycles.use_denoising = True
        scene.cycles.max_bounces = 4
        scene.cycles.diffuse_bounces = 2
        scene.cycles.glossy_bounces = 2
    scene.render.film_transparent = True
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1440
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "Standard"
    try:
        scene.view_settings.look = "None"
    except TypeError:
        pass
    world = scene.world
    if world is None:
        world = bpy.data.worlds.new("World")
        scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    if background:
        background.inputs[0].default_value = (0, 0, 0, 1)
        background.inputs[1].default_value = 0.0

    camera_data = bpy.data.cameras.new("HeroCamera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 3.7
    camera_data.clip_start = 0.01
    camera_data.clip_end = 50
    camera = bpy.data.objects.new("HeroCamera", camera_data)
    camera.location = (0.0, 6.2, 1.22)
    link(camera)
    target = bpy.data.objects.new("CameraTarget", None)
    target.location = (0.0, 0.0, 1.22)
    link(target)
    track = camera.constraints.new("TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    scene.camera = camera
    bpy.context.view_layer.update()
    log("engine %s" % scene.render.engine)


def snapshot_pose(arm_obj):
    pose = {}
    for pose_bone in arm_obj.pose.bones:
        pose_bone.rotation_mode = "QUATERNION"
        pose[pose_bone.name] = pose_bone.rotation_quaternion.copy()
    return pose


def key_snapshot(arm_obj, pose, frame):
    for name, rotation in pose.items():
        pose_bone = arm_obj.pose.bones[name]
        pose_bone.rotation_mode = "QUATERNION"
        pose_bone.rotation_quaternion = rotation.copy()
        pose_bone.keyframe_insert(data_path="rotation_quaternion", frame=frame)


def apply_raised_pose(arm_obj):
    # One rigid lift per arm. The forearm bone stays attached and unbent.
    targets = {
        "upper.L": (-0.95, 0.28, 1.85),
        "upper.R": (0.95, 0.28, 1.85),
    }
    for name, target in targets.items():
        pose_bone = arm_obj.pose.bones[name]
        head = pose_bone.bone.head_local
        rest_dir = (pose_bone.bone.tail_local - head).normalized()
        new_dir = (Vector(target) - head).normalized()
        world = rest_dir.rotation_difference(new_dir).to_matrix().to_3x3()
        rest = pose_bone.bone.matrix_local.to_3x3()
        local = rest.inverted() @ world @ rest
        pose_bone.rotation_mode = "QUATERNION"
        pose_bone.rotation_quaternion = local.to_quaternion()
    bpy.context.view_layer.update()


def render_frame(frame, path):
    scene = bpy.context.scene
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    log("rendered %s" % path)


def alpha_count(path):
    import array

    image = bpy.data.images.load(path)
    count = image.size[0] * image.size[1] * image.channels
    buffer = array.array("f", [0.0]) * count
    image.pixels.foreach_get(buffer)
    opaque = 0
    channels = image.channels
    for index in range(channels - 1, count, channels * 8):
        if buffer[index] > 0.08:
            opaque += 1
    bpy.data.images.remove(image)
    return opaque


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(EVIDENCE, exist_ok=True)
    if not os.path.isfile(PROFILE_SRC):
        raise RuntimeError("missing profile image")
    shutil.copyfile(PROFILE_SRC, PROFILE)

    purge_scene()
    body = build_connected_body()
    orange = new_material("OrangeSkin", (0.95, 0.30, 0.02), 0.38, coat=0.12)
    white = new_material("WhiteTee", (0.93, 0.94, 0.96), 0.5, coat=0.02)
    assign_shirt(body, orange, white)

    arm_obj = build_armature()
    bind_weights(body, arm_obj)

    eye_black = new_material("EyeBlack", (0.02, 0.02, 0.025), 0.35)
    highlight = new_material("EyeHighlight", (1, 1, 1), 0.25, emission=0.4)
    gold = new_material("GoldRing", (1.0, 0.72, 0.18), 0.28, metallic=1.0)
    photo = image_material("ProfilePhoto", PROFILE)

    eye_l = make_eye("Eye.L", 0.16, 0.68, (-0.22, 0.86, 1.50))
    eye_r = make_eye("Eye.R", 0.19, 1.0, (0.24, 0.86, 1.50))
    eye_l.data.materials.append(eye_black)
    eye_r.data.materials.append(eye_black)
    dot_l = make_sphere("Highlight.L", 0.022, (-0.12, 0.92, 1.58))
    dot_r = make_sphere("Highlight.R", 0.026, (0.38, 0.92, 1.58))
    dot_l.data.materials.append(highlight)
    dot_r.data.materials.append(highlight)

    badge = make_disc("ProfileBadge", 0.16, (0.0, 0.90, 1.02))
    badge.data.materials.append(photo)
    badge["profile_image"] = PROFILE

    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.195,
        minor_radius=0.02,
        major_segments=36,
        minor_segments=12,
        location=(0.0, 0.86, 1.02),
        rotation=(math.radians(90), 0.0, 0.0),
    )
    ring = bpy.context.active_object
    ring.name = "GoldRing"
    ring.data.materials.append(gold)

    add_light("Key", (0.2, 3.2, 2.4), (1.0, 0.97, 0.94), 280)
    add_light("Fill", (-1.4, 2.4, 1.0), (0.85, 0.88, 1.0), 70)
    add_light("RimMagenta", (-1.8, -0.2, 1.4), (1.0, 0.15, 0.55), 140)
    add_light("RimViolet", (1.8, -0.3, 1.6), (0.55, 0.25, 1.0), 90)
    add_light("Top", (0.0, 0.6, 3.2), (1.0, 0.95, 0.9), 80)
    configure_render()

    note = bpy.data.texts.new("README")
    note.write(
        "Orange hero prototype (ไอ้ส้มจี๊ด).\n"
        "One connected mesh, armature poses Neutral (frame 1) and ArmsUp (frame 2).\n"
        "Profile image is external and replaceable:\n%s\n" % PROFILE
    )

    rest_edge = max_edge_length(body)
    neutral_pose = snapshot_pose(arm_obj)
    apply_raised_pose(arm_obj)
    raised_edge = max_edge_length(body)
    raised_pose = snapshot_pose(arm_obj)
    log("edge rest=%.4f raised=%.4f" % (rest_edge, raised_edge))
    key_snapshot(arm_obj, neutral_pose, 1)
    key_snapshot(arm_obj, raised_pose, 2)

    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = 2
    render_frame(1, NEUTRAL_PNG)
    render_frame(2, RAISED_PNG)
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    log("blend %s" % BLEND)
    log("alpha samples neutral=%d raised=%d" % (alpha_count(NEUTRAL_PNG), alpha_count(RAISED_PNG)))
    log("DONE")


if __name__ == "__main__":
    try:
        main()
    except Exception:
        traceback.print_exc()
        sys.exit(1)
