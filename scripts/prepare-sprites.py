"""Optional: recreate transparent game sprites from bundled image originals.
Install Pillow first: python -m pip install pillow
Not required for pnpm builds: processed PNGs already ship in public/assets.
"""
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parents[1]
for name in ['background', 'hero0', 'hero1', 'hero2', 'hero3', 'boss']:
    image = Image.open(root / 'assets-originals' / f'{name}.png').convert('RGBA')
    if name == 'background':
        image = image.resize((1280, 720), Image.Resampling.NEAREST)
    else:
        pixels = image.load()
        for y in range(image.height):
            for x in range(image.width):
                red, green, blue, alpha = pixels[x, y]
                if green > 110 and green > red * 1.35 and green > blue * 1.35:
                    pixels[x, y] = (0, 0, 0, 0)
        image = image.crop(image.getbbox())
        image.thumbnail((256, 256) if name == 'boss' else (128, 128), Image.Resampling.NEAREST)
    image.save(root / 'public' / 'assets' / f'{name}.png')
