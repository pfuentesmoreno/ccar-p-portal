"""Build the app icons from branding/logo.png (only needed if the logo changes). Needs Pillow.
Usage: python tools/icons.py

The logo is a transparent PNG with near-white lettering. The lettering is recoloured to black, and:
  icon-*       transparent, full logo
  maskable     white plate: Android crops it and does not support transparency
  apple-touch  white plate: iOS paints transparent areas black, which would hide the lettering
  star         the star alone, for the top bar and the browser tab (readable on light and dark)"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "src" / "icons"
BLACK = (17, 17, 17)
WHITE = (255, 255, 255, 255)
CLEAR = (0, 0, 0, 0)
MAX_GREY_SPREAD = 45  # lettering pixels have almost no colour; the orange star has a lot
MIN_ALPHA = 10
# name, size, share of the canvas used by the drawing, background
TARGETS = [("icon-192", 192, 0.84, CLEAR), ("icon-512", 512, 0.84, CLEAR),
           ("maskable-512", 512, 0.56, WHITE), ("apple-touch", 180, 0.80, WHITE)]


def is_lettering(pixel: tuple) -> bool:
    return max(pixel[:3]) - min(pixel[:3]) < MAX_GREY_SPREAD


def trim(image: Image.Image) -> Image.Image:
    return image.crop(image.getchannel("A").point(lambda a: 255 if a > MIN_ALPHA else 0).getbbox())


def split_logo() -> tuple[Image.Image, Image.Image]:
    """Returns the logo with black lettering and the star alone."""
    logo = Image.open(ROOT / "branding" / "logo.png").convert("RGBA")
    star = logo.copy()
    for y in range(logo.height):
        for x in range(logo.width):
            pixel = logo.getpixel((x, y))
            if pixel[3] and is_lettering(pixel):
                logo.putpixel((x, y), (*BLACK, pixel[3]))
                star.putpixel((x, y), CLEAR)
    return trim(logo), trim(star)


def place(drawing: Image.Image, size: int, share: float, background: tuple) -> Image.Image:
    scale = size * share / max(drawing.size)
    small = drawing.resize((round(drawing.width * scale), round(drawing.height * scale)), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), background)
    canvas.alpha_composite(small, ((size - small.width) // 2, (size - small.height) // 2))
    return canvas


def main() -> None:
    logo, star = split_logo()
    for name, size, share, background in TARGETS:
        place(logo, size, share, background).save(ICONS / f"{name}.png", optimize=True)
    place(star, 96, 1.0, CLEAR).save(ICONS / "star.png", optimize=True)


if __name__ == "__main__":
    main()
