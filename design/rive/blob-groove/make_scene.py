"""Write scene.rml for the NO CHILL CLUB blob groove proof.

Edit palettes, portrait timing, or the groove, then run this file.
The Rive CLI compiles scene.rml. This script is not part of the .riv.
"""

import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "scene.rml"

# 120 BPM, four beats, four seconds. The demo reel is three cycles.
FPS = 60
CYCLE = 4 * FPS  # 240
DURATION = 3 * CYCLE  # 720
STEP = 4

# Screen-left arm rest is outward. Positive radians turn clockwise, y down.
# Positive rotation swings the left arm outward. Measured from a render:
# a negative rest angle pointed the limb back across the chest.
LEFT_REST = 0.78
RIGHT_REST = -0.78
SWAY_DEG = 8.0
LEAD_DEG = 22.0
PUMP_DEG = 8.0
SQUASH = 0.05
STRETCH = 0.034


def rad(deg):
    return deg * math.pi / 180.0


def groove(frame):
    u = (frame % CYCLE) / CYCLE
    sway = math.sin(2 * math.pi * u) * rad(SWAY_DEG)
    bob = math.cos(2 * math.pi * 4 * u) ** 2
    scale_x = 1 + STRETCH * bob
    scale_y = 1 - SQUASH * bob
    swing = math.sin(2 * math.pi * u)
    pump = math.sin(2 * math.pi * 4 * u)
    left = LEFT_REST + rad(LEAD_DEG) * swing + rad(PUMP_DEG) * pump
    right = RIGHT_REST + rad(LEAD_DEG) * swing - rad(PUMP_DEG) * pump
    return sway, scale_x, scale_y, left, right


# body light/mid/dark, shirt light/shade, sleeve light/shade, arm light/dark, foot light/mid/dark
PALETTES = {
    0: (
        "FFFFC56A", "FFFF7A1A", "FFE14E00",
        "FFFFFFFF", "FFE6E9F1",
        "FFFFFFFF", "FFE2E6EF",
        "FFFFB85C", "FFFF6810",
        "FFFFC56A", "FFFF7A1A", "FFE14E00",
    ),
    240: (
        "FFB8FFE4", "FF2AD48A", "FF0C8A55",
        "FF1C2436", "FF121826",
        "FF2A3548", "FF1A2230",
        "FF8AF0C4", "FF14B070",
        "FFB8FFE4", "FF2AD48A", "FF0C8A55",
    ),
    480: (
        "FFD5C8FF", "FF7A5CFF", "FF3A22A8",
        "FFFFF3B0", "FFFFD24A",
        "FFFFF6C6", "FFFFDE7A",
        "FFC6B2FF", "FF6844EE",
        "FFD5C8FF", "FF7A5CFF", "FF3A22A8",
    ),
    720: (
        "FFFFC56A", "FFFF7A1A", "FFE14E00",
        "FFFFFFFF", "FFE6E9F1",
        "FFFFFFFF", "FFE2E6EF",
        "FFFFB85C", "FFFF6810",
        "FFFFC56A", "FFFF7A1A", "FFE14E00",
    ),
}

# GradientStop ids, in palette order, each listed twice when left and right match.
COLOR_IDS = [
    "0:50", "0:51", "0:52",  # body
    "0:53", "0:54",  # shirt
    "0:55", "0:56",  # sleeve left
    "0:57", "0:58",  # sleeve right, same colors as sleeve left
    "0:80", "0:81",  # arm left
    "0:82", "0:83",  # arm right, same colors as arm left
    "0:60", "0:61", "0:62",  # foot left
    "0:63", "0:64", "0:65",  # foot right, same colors as foot left
]

PORTRAITS = {0: "0:15", 240: "0:16", 480: "0:17", 720: "0:15"}


def fnum(value):
    return f"{value:.6f}".rstrip("0").rstrip(".")


def keys_double(frames, values):
    lines = []
    for index, (frame, value) in enumerate(zip(frames, values)):
        kind = "linear" if index < len(frames) - 1 else "linear"
        lines.append(
            f'                    <KeyFrameDouble value="{fnum(value)}" frame="{frame}" interpolationType="{kind}"/>'
        )
    return "\n".join(lines)


def keyed_double(object_id, prop, frames, values):
    return f"""            <KeyedObject objectId="{object_id}">
                <KeyedProperty property="{prop}">
{keys_double(frames, values)}
                </KeyedProperty>
            </KeyedObject>"""


def keyed_colors():
    blocks = []
    frames = list(PALETTES)
    # Palette slots expand to the stop list: sleeve, arm, and foot colors are shared left/right.
    slot_for_stop = [0, 1, 2, 3, 4, 5, 6, 5, 6, 7, 8, 7, 8, 9, 10, 11, 9, 10, 11]
    for stop_id, slot in zip(COLOR_IDS, slot_for_stop):
        lines = []
        for frame in frames:
            color = PALETTES[frame][slot]
            lines.append(
                f'                    <KeyFrameColor value="{color}" frame="{frame}" interpolationType="hold"/>'
            )
        blocks.append(
            f"""            <KeyedObject objectId="{stop_id}">
                <KeyedProperty property="colorValue">
{chr(10).join(lines)}
                </KeyedProperty>
            </KeyedObject>"""
        )
    return "\n".join(blocks)


def keyed_portraits():
    lines = []
    for frame, image_id in PORTRAITS.items():
        lines.append(
            f'                    <KeyFrameId value="{image_id}" frame="{frame}" interpolationType="hold"/>'
        )
    return f"""            <KeyedObject objectId="0:14">
                <KeyedProperty property="activeComponentId">
{chr(10).join(lines)}
                </KeyedProperty>
            </KeyedObject>"""


def gradient(stops, start_x, start_y, end_x, end_y, radial):
    tag = "RadialGradient" if radial else "LinearGradient"
    body = "\n".join(
        f'                <GradientStop colorValue="{color}" position="{pos}" name="{name}" id="{sid}"/>'
        for color, pos, name, sid in stops
    )
    return f"""            <{tag} startX="{start_x}" startY="{start_y}" endX="{end_x}" endY="{end_y}" name="Shade">
{body}
            </{tag}>"""


def scene():
    frames = list(range(0, DURATION + 1, STEP))
    samples = [groove(frame) for frame in frames]
    sway = [s[0] for s in samples]
    scale_x = [s[1] for s in samples]
    scale_y = [s[2] for s in samples]
    left = [s[3] for s in samples]
    right = [s[4] for s in samples]

    motion = "\n".join(
        [
            keyed_double("0:11", "rotation", frames, sway),
            keyed_double("0:11", "scaleX", frames, scale_x),
            keyed_double("0:11", "scaleY", frames, scale_y),
            keyed_double("0:12", "rotation", frames, left),
            keyed_double("0:13", "rotation", frames, right),
            keyed_colors(),
            keyed_portraits(),
        ]
    )

    rest = groove(0)
    return f"""<Rive version="1" kind="fragment">
    <Artboard defaultStateMachineId="0:2" styleId="0:9" width="720" height="1100" name="Blob" id="0:1">
        <LayoutComponentStyle name="Artboard Style" id="0:9"/>
        <Fill name="Background">
            <SolidColor colorValue="FF140818" name="Color"/>
        </Fill>

        <Node name="Character" id="0:10" x="360" y="760">
            <Shape name="FootLeft" id="0:40" x="-72" y="-16">
                <Ellipse width="108" height="58" originX="0.5" originY="0.5" name="Path"/>
                <Fill name="Fill">
{gradient([
    ("FFFFC56A", "0", "Lit", "0:60"),
    ("FFFF7A1A", "0.62", "Mid", "0:61"),
    ("FFE14E00", "1", "Shade", "0:62"),
], -16, -10, 36, 18, True)}
                </Fill>
            </Shape>
            <Shape name="FootRight" id="0:41" x="72" y="-16">
                <Ellipse width="108" height="58" originX="0.5" originY="0.5" name="Path"/>
                <Fill name="Fill">
{gradient([
    ("FFFFC56A", "0", "Lit", "0:63"),
    ("FFFF7A1A", "0.62", "Mid", "0:64"),
    ("FFE14E00", "1", "Shade", "0:65"),
], -16, -10, 36, 18, True)}
                </Fill>
            </Shape>

            <Node name="BodyRig" id="0:11" x="0" y="0" rotation="{fnum(rest[0])}" scaleX="{fnum(rest[1])}" scaleY="{fnum(rest[2])}">
                <Shape name="Ring" id="0:20" x="0" y="-148">
                    <Ellipse width="142" height="142" originX="0.5" originY="0.5" name="Path"/>
                    <Stroke thickness="7" cap="round" join="round" name="Gold">
                        <SolidColor colorValue="FFF0C14A" name="Color"/>
                    </Stroke>
                </Shape>

                <Node name="Badge" id="0:19" x="0" y="-148">
                    <ClippingShape sourceId="0:18" name="Clip"/>
                    <Solo name="Portraits" id="0:14" activeComponentId="0:15">
                        <Image name="PortraitA" id="0:15" assetId="0:70" x="0" y="8" scaleX="0.5" scaleY="0.5"/>
                        <Image name="PortraitB" id="0:16" assetId="0:71" x="0" y="8" scaleX="0.5" scaleY="0.5"/>
                        <Image name="PortraitC" id="0:17" assetId="0:72" x="0" y="8" scaleX="0.5" scaleY="0.5"/>
                    </Solo>
                </Node>
                <Shape name="PortraitMask" id="0:18" x="0" y="-148">
                    <Ellipse width="116" height="116" originX="0.5" originY="0.5" name="Path"/>
                </Shape>

                <Shape name="CatchLeft" id="0:25" x="-58" y="-338">
                    <Ellipse width="8" height="8" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill"><SolidColor colorValue="FFFFFFFF" name="Color"/></Fill>
                </Shape>
                <Shape name="CatchRight" id="0:26" x="34" y="-338">
                    <Ellipse width="8" height="8" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill"><SolidColor colorValue="FFFFFFFF" name="Color"/></Fill>
                </Shape>
                <Shape name="PupilLeft" id="0:23" x="-48" y="-328" rotation="-0.4">
                    <Ellipse width="22" height="24" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill"><SolidColor colorValue="FF1A1024" name="Color"/></Fill>
                </Shape>
                <Shape name="PupilRight" id="0:24" x="48" y="-328" rotation="0.4">
                    <Ellipse width="22" height="24" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill"><SolidColor colorValue="FF1A1024" name="Color"/></Fill>
                </Shape>
                <Shape name="EyeLeft" id="0:21" x="-46" y="-324" rotation="-0.5">
                    <Ellipse width="64" height="32" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill"><SolidColor colorValue="FFFFF8F2" name="Color"/></Fill>
                </Shape>
                <Shape name="EyeRight" id="0:22" x="46" y="-324" rotation="0.5">
                    <Ellipse width="64" height="32" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill"><SolidColor colorValue="FFFFF8F2" name="Color"/></Fill>
                </Shape>

                <Node name="ArmLeft" id="0:12" x="-158" y="-214" rotation="{fnum(rest[3])}">
                    <Shape name="SleeveLeft" id="0:43" x="0" y="2">
                        <Rectangle width="84" height="50" originX="0.5" originY="0" cornerRadiusTL="25" name="Path"/>
                        <Fill name="Fill">
{gradient([
    ("FFFFFFFF", "0", "Lit", "0:55"),
    ("FFE2E6EF", "1", "Shade", "0:56"),
], 0, -20, 0, 36, False)}
                        </Fill>
                    </Shape>
                    <Shape name="ArmLeftShape" id="0:45" x="0" y="0">
                        <Rectangle width="70" height="132" originX="0.5" originY="0" cornerRadiusTL="35" name="Path"/>
                        <Fill name="Fill">
{gradient([
    ("FFFFB85C", "0", "Lit", "0:80"),
    ("FFFF6810", "1", "Shade", "0:81"),
], -10, 10, 16, 80, False)}
                        </Fill>
                    </Shape>
                </Node>
                <Node name="ArmRight" id="0:13" x="158" y="-214" rotation="{fnum(rest[4])}">
                    <Shape name="SleeveRight" id="0:44" x="0" y="2">
                        <Rectangle width="84" height="50" originX="0.5" originY="0" cornerRadiusTL="25" name="Path"/>
                        <Fill name="Fill">
{gradient([
    ("FFFFFFFF", "0", "Lit", "0:57"),
    ("FFE2E6EF", "1", "Shade", "0:58"),
], 0, -20, 0, 36, False)}
                        </Fill>
                    </Shape>
                    <Shape name="ArmRightShape" id="0:46" x="0" y="0">
                        <Rectangle width="70" height="132" originX="0.5" originY="0" cornerRadiusTL="35" name="Path"/>
                        <Fill name="Fill">
{gradient([
    ("FFFFB85C", "0", "Lit", "0:82"),
    ("FFFF6810", "1", "Shade", "0:83"),
], -10, 10, 16, 80, False)}
                        </Fill>
                    </Shape>
                </Node>

                <Shape name="Shirt" id="0:27" x="0" y="-132">
                    <Rectangle width="228" height="196" originX="0.5" originY="0.5" cornerRadiusTL="70" name="Path"/>
                    <Fill name="Fill">
{gradient([
    ("FFFFFFFF", "0", "Lit", "0:53"),
    ("FFE6E9F1", "1", "Shade", "0:54"),
], -20, -90, 16, 100, False)}
                    </Fill>
                </Shape>

                <Shape name="Specular" id="0:28" x="-58" y="-352">
                    <Ellipse width="138" height="88" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill">
                        <RadialGradient startX="0" startY="0" endX="78" endY="10" name="Gloss">
                            <GradientStop colorValue="CCFFFFFF" position="0" name="Hot"/>
                            <GradientStop colorValue="00FFFFFF" position="1" name="Fade"/>
                        </RadialGradient>
                    </Fill>
                </Shape>

                <Shape name="Body" id="0:29" x="0" y="-228">
                    <Ellipse width="340" height="412" originX="0.5" originY="0.5" name="Path"/>
                    <Fill name="Fill">
{gradient([
    ("FFFFC56A", "0", "Lit", "0:50"),
    ("FFFF7A1A", "0.58", "Mid", "0:51"),
    ("FFE14E00", "1", "Shade", "0:52"),
], -70, -90, 150, 120, True)}
                    </Fill>
                </Shape>
            </Node>
        </Node>

        <Shape name="Shadow" id="0:42" x="360" y="768">
            <Ellipse width="250" height="28" originX="0.5" originY="0.5" name="Path"/>
            <Fill fillRule="clockwise" name="Fill">
                <SolidColor colorValue="88000000" name="Color"/>
                <Feather strength="16" name="Feather"/>
            </Fill>
        </Shape>
        <Shape name="Floor" id="0:47" x="360" y="820">
            <Ellipse width="620" height="70" originX="0.5" originY="0.5" name="Path"/>
            <Fill fillRule="clockwise" name="Fill">
                <RadialGradient startX="0" startY="0" endX="340" endY="0" name="Glow">
                    <GradientStop colorValue="66B14BFF" position="0" name="Hot"/>
                    <GradientStop colorValue="00B14BFF" position="1" name="Fade"/>
                </RadialGradient>
            </Fill>
        </Shape>

        <StateMachine name="State Machine 1" id="0:2">
            <StateMachineLayer name="Layer 1" id="0:3">
                <AnyState/>
                <ExitState/>
                <EntryState>
                    <StateTransition stateToId="0:4"/>
                </EntryState>
                <AnimationState animationId="0:5" id="0:4"/>
            </StateMachineLayer>
        </StateMachine>

        <LinearAnimation loopValue="loop" fps="60" duration="{DURATION}" name="Demo" id="0:5">
{motion}
        </LinearAnimation>
    </Artboard>

    <ImageAsset file="portrait-a.jpg" name="portrait-a" id="0:70"/>
    <ImageAsset file="portrait-b.jpg" name="portrait-b" id="0:71"/>
    <ImageAsset file="portrait-c.jpg" name="portrait-c" id="0:72"/>
</Rive>
"""


def main():
    text = scene()
    # Palette expansion must stay aligned with COLOR_IDS.
    if len(COLOR_IDS) != 19:
        raise SystemExit(f"expected 19 color ids, got {len(COLOR_IDS)}")
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
