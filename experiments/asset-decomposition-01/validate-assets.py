"""Check basic alpha and registered image dimensions; not a visual acceptance test."""
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).parent
manifest = json.loads((root / 'asset-manifest.json').read_text(encoding='utf-8'))
results = []
for group in ('bar', 'sofa'):
    expected = tuple(manifest[group]['sheetSize'])
    for layer in manifest[group]['layers']:
        image = Image.open(root / layer['file'])
        assert image.mode == 'RGBA', (layer['id'], image.mode)
        if layer['id'] != 'stool':
            assert image.size == expected, (layer['id'], image.size, expected)
        alpha = image.getchannel('A')
        w, h = image.size
        corners = [alpha.getpixel(p) for p in ((0, 0), (w-1, 0), (0, h-1), (w-1, h-1))]
        assert max(corners) == 0, (layer['id'], corners)
        bounds = alpha.point(lambda v: 255 if v >= 32 else 0).getbbox()
        assert bounds and bounds[0] > 0 and bounds[1] > 0 and bounds[2] < w and bounds[3] < h, (layer['id'], bounds)
        results.append({'id': layer['id'], 'size': [w,h], 'corners': corners, 'alpha32Bounds': bounds})
out = root / 'evidence' / 'alpha-report.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(results, indent=2), encoding='utf-8')
print(f'{len(results)} candidate layers: RGBA, transparent corners and alpha>=32 bounds passed; see {out}')
