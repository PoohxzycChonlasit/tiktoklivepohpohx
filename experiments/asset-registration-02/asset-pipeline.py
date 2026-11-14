"""Calibrate and audit reusable bar and sofa layers from authorized PNGs."""
from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).parent
REPO = ROOT.parents[1]
OUT = ROOT / "assets"
EVIDENCE = ROOT / "evidence"
SOURCE_BAR = REPO / "experiments/full-environment-asset-rebuild-01/assets/continuous-bar.png"
SOURCE_VIP = REPO / "experiments/full-environment-asset-rebuild-01/assets/vip-layer.png"
DECOMPOSED = REPO / "experiments/asset-decomposition-01/assets"

REFERENCE_SIZE = (941, 1672)
TARGET_SIZE = (1080, 1920)
BAR_RECT_REF = (664, 510, 440, 334)
VIP_CROP = (0, 510, 300, 740)
BAR_STOOL_FEET_SOURCE = [
    [159, 535], [241, 592], [338, 646], [438, 700], [540, 755],
    [647, 810], [756, 865], [869, 920], [991, 976], [1127, 1035],
]
STOOL_SOURCE_SIZE = (80, 158)
BAR_APPROACH_WORLD = (12, 3)
BAR_SERVICE_WORLD = (12.5, 0.5)
SOFA_SEAT_WORLD = (0, 8)
SOFA_APPROACH_WORLD = (3, 7)


def clean_alpha(image: Image.Image, minimum: int = 2) -> Image.Image:
    image = image.convert("RGBA")
    alpha = image.getchannel("A").point(lambda value: value if value >= minimum else 0)
    image.putalpha(alpha)
    return image


def project(x: float, y: float) -> tuple[float, float]:
    return 540 + (x - y) * 47, 640 + (x + y) * 23.5


def unproject(px: float, py: float) -> list[float]:
    a, b = (px - 540) / 47, (py - 640) / 23.5
    return [round((a + b) / 2, 4), round((b - a) / 2, 4)]


def point_segment_distance(p: tuple[float, float], a: tuple[float, float], b: tuple[float, float]) -> float:
    dx, dy = b[0] - a[0], b[1] - a[1]
    length_sq = dx * dx + dy * dy
    if not length_sq:
        return math.dist(p, a)
    t = max(0.0, min(1.0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length_sq))
    return math.dist(p, (a[0] + t * dx, a[1] + t * dy))


def save_png(image: Image.Image, name: str) -> None:
    image.save(OUT / name, optimize=True)


def checker(size: tuple[int, int]) -> Image.Image:
    bg = Image.new("RGBA", size, (25, 13, 37, 255))
    draw = ImageDraw.Draw(bg)
    step = 24
    for y in range(0, size[1], step):
        for x in range(0, size[0], step):
            if ((x // step) + (y // step)) % 2:
                draw.rectangle((x, y, x + step - 1, y + step - 1), fill=(37, 20, 50, 255))
    return bg


def make_assets() -> dict:
    OUT.mkdir(parents=True, exist_ok=True)
    EVIDENCE.mkdir(parents=True, exist_ok=True)

    candidate_layers = {}
    for source_name, output_name in (
        ("bar-shelves.png", "bar-shelves.png"),
        ("bar-counter-top.png", "bar-counter-top.png"),
        ("bar-fascia.png", "bar-fascia.png"),
    ):
        image = clean_alpha(Image.open(DECOMPOSED / source_name))
        candidate_layers[output_name] = image

    stool_candidate = clean_alpha(Image.open(DECOMPOSED / "bar-stool.png"))
    stool_bounds = stool_candidate.getchannel("A").getbbox()
    assert stool_bounds is not None
    stool_candidate = stool_candidate.crop(stool_bounds)
    original_bar = clean_alpha(Image.open(SOURCE_BAR))

    # The old candidate layers visibly drifted from one another. Retain their
    # alpha silhouettes as semantic masks, but source all layer color from the
    # canonical transparent bar. Priority masks partition pixels rather than
    # flattening/cropping the object: reusable stools, fascia, surface, then
    # remaining shelf/back pixels.
    source_alpha = original_bar.getchannel("A")
    assigned = Image.new("L", original_bar.size, 0)
    stool_source_rects = []
    stool_masks = []
    stool_template = stool_candidate.getchannel("A").resize(STOOL_SOURCE_SIZE, Image.Resampling.LANCZOS)
    stool_template = stool_template.point(lambda value: 255 if value >= 2 else 0).filter(ImageFilter.MaxFilter(3))
    for index, (fx, fy) in enumerate(BAR_STOOL_FEET_SOURCE, start=1):
        x0, y0 = fx - STOOL_SOURCE_SIZE[0] // 2, fy - STOOL_SOURCE_SIZE[1]
        rect = (x0, y0, x0 + STOOL_SOURCE_SIZE[0], y0 + STOOL_SOURCE_SIZE[1])
        mask = Image.new("L", original_bar.size, 0)
        mask.paste(stool_template, (x0, y0))
        mask = ImageChops.subtract(mask, assigned)
        assigned = ImageChops.lighter(assigned, mask)
        crop = original_bar.crop(rect)
        crop_mask = mask.crop(rect)
        crop.putalpha(ImageChops.multiply(crop.getchannel("A"), crop_mask))
        name = f"bar-stool-{index:02d}.png"
        save_png(crop, name)
        stool_source_rects.append({"file": f"assets/{name}", "rectSourcePx": list(rect), "footSourcePx": [fx, fy]})
        stool_masks.append(mask)

    def candidate_mask(name: str, radius: int) -> Image.Image:
        alpha = candidate_layers[name].getchannel("A")
        size = radius * 2 + 1
        return alpha.filter(ImageFilter.MaxFilter(size)).point(lambda value: 255 if value >= 2 else 0)

    fascia_mask = ImageChops.subtract(candidate_mask("bar-fascia.png", 9), assigned)
    assigned = ImageChops.lighter(assigned, fascia_mask)
    top_mask = ImageChops.subtract(candidate_mask("bar-counter-top.png", 9), assigned)
    assigned = ImageChops.lighter(assigned, top_mask)
    back_mask = ImageChops.invert(assigned)

    def source_layer(mask: Image.Image) -> Image.Image:
        layer = original_bar.copy()
        layer.putalpha(ImageChops.multiply(source_alpha, mask))
        return layer

    bar_layers = {
        "bar-shelves.png": source_layer(back_mask),
        "bar-counter-top.png": source_layer(top_mask),
        "bar-fascia.png": source_layer(fascia_mask),
    }
    for name, image in bar_layers.items():
        save_png(image, name)

    vip = clean_alpha(Image.open(SOURCE_VIP))
    vip_base = vip.copy()
    vip_base.paste((0, 0, 0, 0), VIP_CROP)
    save_png(vip_base, "vip-layer-registered-base.png")
    lounge = clean_alpha(vip.crop(VIP_CROP))

    foreground_mask = Image.new("L", lounge.size, 0)
    draw = ImageDraw.Draw(foreground_mask)
    draw.polygon(
        [(27, 146), (47, 151), (65, 167), (81, 180), (104, 189),
         (130, 194), (151, 190), (168, 198), (165, 214), (145, 226),
         (108, 229), (73, 224), (49, 214), (34, 198), (27, 179)],
        fill=255,
    )
    draw.polygon(
        [(116, 143), (126, 137), (139, 135), (154, 137), (170, 142),
         (184, 147), (195, 153), (192, 162), (180, 169), (163, 174),
         (144, 171), (128, 166), (117, 158)],
        fill=255,
    )
    draw.polygon([(151, 161), (169, 161), (173, 199), (155, 201)], fill=255)
    alpha = lounge.getchannel("A")
    foreground_alpha = Image.new("L", lounge.size, 0)
    foreground_alpha.paste(alpha, (0, 0), foreground_mask)
    back_alpha = alpha.copy()
    back_alpha.paste(0, (0, 0, *lounge.size), foreground_mask)
    back, front = lounge.copy(), lounge.copy()
    back.putalpha(back_alpha)
    front.putalpha(foreground_alpha)
    save_png(back, "vip-sofa-back-seat.png")
    save_png(front, "vip-sofa-foreground-occluder.png")

    reconstructed = Image.alpha_composite(back, front)
    sofa_pixel_delta = sum(a != b for a, b in zip(lounge.tobytes(), reconstructed.tobytes()))
    if sofa_pixel_delta:
        raise AssertionError(f"depth partition changed {sofa_pixel_delta} source channel bytes")

    assembled = Image.new("RGBA", original_bar.size, (0, 0, 0, 0))
    for layer in (bar_layers["bar-shelves.png"], bar_layers["bar-counter-top.png"], bar_layers["bar-fascia.png"]):
        assembled.alpha_composite(layer)
    for item in stool_source_rects:
        sprite = Image.open(OUT / Path(item["file"]).name).convert("RGBA")
        assembled.alpha_composite(sprite, tuple(item["rectSourcePx"][:2]))

    # Quantify rather than conceal differences from the original grouped bar.
    left, right = checker(original_bar.size), checker(original_bar.size)
    left.alpha_composite(original_bar)
    right.alpha_composite(assembled)
    visual_diff = ImageChops.difference(left.convert("RGB"), right.convert("RGB"))
    visual_diff_bytes = visual_diff.tobytes()
    visible_diff_pixels = sum(
        any(visual_diff_bytes[index:index + 3])
        for index in range(0, len(visual_diff_bytes), 3)
    )
    alpha_diff = ImageChops.difference(original_bar.getchannel("A"), assembled.getchannel("A"))
    alpha_diff_pixels = sum(alpha_diff.histogram()[1:])
    if visible_diff_pixels or alpha_diff_pixels:
        raise AssertionError(f"registered bar split differs from source: visible={visible_diff_pixels}, alpha={alpha_diff_pixels}")
    view = Image.new("RGBA", (original_bar.width * 2, original_bar.height + 48), (16, 8, 25, 255))
    view.alpha_composite(left, (0, 48))
    view.alpha_composite(right, (original_bar.width, 48))
    label = ImageDraw.Draw(view)
    label.text((12, 14), "Original grouped bar source", fill="white")
    label.text((original_bar.width + 12, 14), "Registered layers + independent stools", fill="white")
    view.convert("RGB").resize((view.width * 2, view.height * 2), Image.Resampling.LANCZOS).save(
        EVIDENCE / "bar-seams-registered-2x-review.jpg", quality=94
    )

    # The floor-facing fascia edge calibrates the registered bar's collision line.
    fascia = bar_layers["bar-fascia.png"]
    fascia_alpha = fascia.getchannel("A")
    band_count = 24
    band_width = math.ceil(fascia.width / band_count)
    ref_sx = TARGET_SIZE[0] / REFERENCE_SIZE[0]
    ref_sy = TARGET_SIZE[1] / REFERENCE_SIZE[1]
    rect_x, rect_y, rect_w, rect_h = BAR_RECT_REF
    bar_x = rect_x * ref_sx
    bar_y = rect_y * ref_sy
    scale_x = rect_w * ref_sx / fascia.width
    scale_y = rect_h * ref_sy / fascia.height
    def depth_bands(layer: Image.Image) -> tuple[list[dict], list[list[float]]]:
        alpha = layer.getchannel("A")
        bands, edge_points = [], []
        for index in range(band_count):
            x0 = index * band_width
            x1 = min(layer.width, x0 + band_width)
            box = alpha.crop((x0, 0, x1, layer.height)).getbbox()
            if not box:
                continue
            y_bottom = box[3] - 1
            center_x = (x0 + x1 - 1) / 2
            edge_points.append([round(center_x, 1), y_bottom])
            bands.append({
                "id": index,
                "sourceX": [x0, x1],
                "depthScreenY": round(bar_y + y_bottom * scale_y, 3),
                "edgeSourcePx": [round(center_x, 1), y_bottom],
            })
        return bands, edge_points

    bands, ground_edge_source = depth_bands(fascia)
    top_bands, _ = depth_bands(bar_layers["bar-counter-top.png"])
    ground_edge_world = [unproject(bar_x + px * scale_x, bar_y + py * scale_y) for px, py in ground_edge_source]
    half_width = 0.48
    bar_blocked = []
    for x in range(16):
        for y in range(16):
            p = (x, y)
            if any(point_segment_distance(p, a, b) <= half_width for a, b in zip(ground_edge_world, ground_edge_world[1:])):
                bar_blocked.append({"x": x, "y": y})
    approach_distance = min(
        point_segment_distance(BAR_APPROACH_WORLD, a, b)
        for a, b in zip(ground_edge_world, ground_edge_world[1:])
    )
    if any(p["x"] == BAR_APPROACH_WORLD[0] and p["y"] == BAR_APPROACH_WORLD[1] for p in bar_blocked):
        raise AssertionError("selected bar approach lies inside the registered collision footprint")

    bar_anchor_source = [150, 550]
    bar_anchor_screen = [bar_x + bar_anchor_source[0] * scale_x, bar_y + bar_anchor_source[1] * scale_y]
    service_screen = project(*BAR_SERVICE_WORLD)
    service_source = [(service_screen[0] - bar_x) / scale_x, (service_screen[1] - bar_y) / scale_y]
    stool_anchors = []
    for index, (fx, fy) in enumerate(BAR_STOOL_FEET_SOURCE):
        screen = [bar_x + fx * scale_x, bar_y + fy * scale_y]
        rect = stool_source_rects[index]["rectSourcePx"]
        stool_anchors.append({"id": f"stool-{index + 1}", "file": f"assets/bar-stool-{index + 1:02d}.png", "sourceRectPx": rect[:2], "sourceFootPx": [fx, fy], "world": unproject(*screen), "screenPx": [round(screen[0], 2), round(screen[1], 2)]})

    sofa_origin_screen = [0, 510 * ref_sy]
    sofa_seat_source = [143, 211]
    sofa_seat_screen = [sofa_seat_source[0] * ref_sx, sofa_origin_screen[1] + sofa_seat_source[1] * ref_sy]
    sofa_collision_local = [
        [20, 134], [28, 122], [47, 112], [82, 109], [117, 113], [148, 122],
        [172, 138], [184, 159], [184, 187], [169, 207], [148, 221], [122, 230],
        [88, 230], [58, 221], [37, 205], [25, 185], [19, 163],
    ]
    sofa_collision_world = [
        unproject(x * ref_sx, sofa_origin_screen[1] + y * ref_sy)
        for x, y in sofa_collision_local
    ]
    sofa_approach_screen = project(*SOFA_APPROACH_WORLD)
    sofa_seat_screen_from_world = project(*SOFA_SEAT_WORLD)

    def alpha_audit(name: str) -> dict:
        image = Image.open(OUT / name).convert("RGBA")
        alpha = image.getchannel("A")
        histogram = alpha.histogram()
        return {
            "size": list(image.size),
            "alphaZeroPixels": histogram[0],
            "alphaOnePixels": histogram[1],
            "alphaTwoTo254Pixels": sum(histogram[2:255]),
            "opaquePixels": histogram[255],
            "nonzeroBounds": list(alpha.getbbox()) if alpha.getbbox() else None,
        }

    manifest = {
        "mission": "ASSET-REGISTRATION-02",
        "status": "registered preview proof; not production approved",
        "reference": "Owner-approved 01_FULL_CLUB_VISUAL_MASTER.png; the existing empty environment remains the scene master.",
        "coordinateSystem": {
            "canvasPx": list(TARGET_SIZE),
            "world": "The existing director preview's 16x16 cell grid; no new navigation simulation.",
            "projectionSource": "experiments/full-2d-isometric-club-01/scene-geometry.mjs#project",
            "projection": {"x": "540 + (worldX - worldY) * 47", "y": "640 + (worldX + worldY) * 23.5"},
            "basisPx": {"worldX": [47, 23.5], "worldY": [-47, 23.5]},
            "pixelDensity": "Existing scene asset transforms are preserved; object anchors are inverse-projected into the same director grid.",
        },
        "objects": {
            "bar": {
                "sourceSizePx": list(fascia.size),
                "render": {
                    "referenceRect": list(BAR_RECT_REF),
                    "originScreenPx": [round(bar_x, 3), round(bar_y, 3)],
                    "sourceScale": [round(scale_x, 6), round(scale_y, 6)],
                    "groundAnchorSourcePx": bar_anchor_source,
                    "groundAnchorWorld": unproject(*bar_anchor_screen),
                    "groundAnchorScreenPx": [round(v, 3) for v in bar_anchor_screen],
                },
                "subLayers": [
                    {"id": "shelves-back", "file": "assets/bar-shelves.png", "depth": "behind actors"},
                    {"id": "counter-surface", "file": "assets/bar-counter-top.png", "depth": "behind actors"},
                    {"id": "counter-front", "file": "assets/bar-fascia.png", "depth": "24 screen-x clips sorted by the fascia foot edge"},
                    {"id": "independent-stools", "filePattern": "assets/bar-stool-NN.png", "depth": "per-stool foot sorted", "sourceSizePx": list(STOOL_SOURCE_SIZE), "instances": stool_anchors},
                ],
                "interactionAnchor": {"purpose": "service edge", "world": list(BAR_SERVICE_WORLD), "sourcePx": [round(v, 2) for v in service_source], "screenPx": [round(v, 2) for v in service_screen]},
                "approach": {"world": list(BAR_APPROACH_WORLD), "screenPx": [round(v, 2) for v in project(*BAR_APPROACH_WORLD)], "distanceToFootprintWorldUnits": round(approach_distance, 4)},
                "collision": {"type": "registered fascia-foot centerline with 0.48-world-unit half-width", "centerlineWorld": ground_edge_world, "directorBlockedCells": bar_blocked},
                "directorLayout": {"width": 16, "height": 16, "approach": {"x": BAR_APPROACH_WORLD[0], "y": BAR_APPROACH_WORLD[1]}, "blocked": bar_blocked, "speed": 3, "interactionSeconds": 2},
                "fasciaDepthBands": bands,
                "counterSurfaceDepthBands": top_bands,
            },
            "vipSofa": {
                "sourceSizePx": list(lounge.size),
                "sourceCropInVipLayerPx": list(VIP_CROP),
                "renderOriginReferencePx": [0, 510],
                "seatAnchor": {"world": list(SOFA_SEAT_WORLD), "sourceLocalPx": sofa_seat_source, "screenPx": [round(v, 2) for v in sofa_seat_screen_from_world]},
                "approach": {"world": list(SOFA_APPROACH_WORLD), "screenPx": [round(v, 2) for v in sofa_approach_screen]},
                "collision": {"type": "hand-traced seat-body footprint from the original isolated lounge silhouette", "polygonLocalSourcePx": sofa_collision_local, "polygonWorld": sofa_collision_world},
                "subLayers": [
                    {"id": "sofa-seat-back", "file": "assets/vip-sofa-back-seat.png", "depth": "behind seated pose"},
                    {"id": "sofa-foreground-occluder", "file": "assets/vip-sofa-foreground-occluder.png", "depth": "over seated pose"},
                ],
                "poseFixture": {"source": "existing body-sheet-bar-v2.png seated frame", "mode": "read-only render fixture; no VIP gameplay or director state"},
            },
        },
        "alphaAudit": {name: alpha_audit(name) for name in sorted(p.name for p in OUT.glob("*.png"))},
        "sourceComparisons": {"barGroupedVsSeparated": {"changedVisiblePixels": visible_diff_pixels, "changedAlphaPixels": alpha_diff_pixels, "transparentRgbOnlyBytes": sum(value != 0 for value in ImageChops.difference(original_bar, assembled).tobytes()), "sofaDepthSplitChangedChannelBytes": sofa_pixel_delta}},
        "knownLimits": [
            "The source bar is partitioned with semantic alpha masks from the prior separated layers; each masked layer retains original source pixels and still requires owner visual approval.",
            "The sofa collision outline is a hand-traced footprint around a raster object, not per-pixel dynamic physics.",
            "The sofa pose is an explicitly read-only rendering fixture; VIP seat reservation/gameplay is not implemented.",
            "Owner approval of the actual browser render is still required before production use.",
        ],
    }
    (ROOT / "asset-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    result = {
        "barSourceSize": list(original_bar.size),
        "barRectRef": list(BAR_RECT_REF),
        "barScale": [scale_x, scale_y],
        "stoolSourceBounds": list(stool_bounds),
        "stoolSize": list(STOOL_SOURCE_SIZE),
        "stoolFeet": len(stool_anchors),
        "barApproach": {"world": BAR_APPROACH_WORLD, "screen": project(*BAR_APPROACH_WORLD), "blockedCells": len(bar_blocked)},
        "sofaSeat": {"world": SOFA_SEAT_WORLD, "screen": sofa_seat_screen_from_world},
        "sofaApproach": {"world": SOFA_APPROACH_WORLD, "screen": sofa_approach_screen},
        "sofaPartitionChangedBytes": sofa_pixel_delta,
        "barDifference": {"changedVisiblePixels": visible_diff_pixels, "changedAlphaPixels": alpha_diff_pixels},
        "alphaOnePixelTotal": sum(x["alphaOnePixels"] for x in manifest["alphaAudit"].values()),
        "manifest": str(ROOT / "asset-manifest.json"),
    }
    return result


if __name__ == "__main__":
    print(json.dumps(make_assets(), indent=2))
