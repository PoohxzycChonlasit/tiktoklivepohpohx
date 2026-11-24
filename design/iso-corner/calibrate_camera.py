import math
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
cam_data = bpy.data.cameras.new("Iso")
cam = bpy.data.objects.new("Iso", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.type = "ORTHO"

def place(elevation_deg, azimuth_deg=45, distance=20):
    el = math.radians(elevation_deg)
    az = math.radians(azimuth_deg)
    loc = Vector((
        distance * math.cos(el) * math.cos(az),
        distance * math.cos(el) * math.sin(az),
        distance * math.sin(el),
    ))
    cam.location = loc
    direction = -loc.normalized()
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

def projected(point):
    co = cam.matrix_world.inverted() @ Vector(point)
    return co.x, co.y

best = None
for step in range(200, 700):
    elevation = step / 10
    place(elevation)
    bpy.context.view_layer.update()
    x0, y0 = projected((0, 0, 0))
    x1, y1 = projected((1, 0, 0))
    x2, y2 = projected((0, 1, 0))
    dx1, dy1 = x1 - x0, y1 - y0
    dx2, dy2 = x2 - x0, y2 - y0
    if abs(dx1) < 1e-6:
        continue
    slope = abs(dy1 / dx1)
    score = abs(slope - 0.5) + abs(abs(dx1) - abs(dx2)) + abs(abs(dy1) - abs(dy2))
    if dx1 * dx2 > 0 or dy1 * dy2 < 0:
        continue
    if best is None or score < best[0]:
        best = (score, elevation, dx1, dy1, dx2, dy2, slope)

print("BEST", best)
