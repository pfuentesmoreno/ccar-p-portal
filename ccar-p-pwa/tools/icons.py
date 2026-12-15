"""Render the PNG icons from src/icons/icon.svg with Playwright (only needed if the logo changes).
Usage: python tools/icons.py"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ICONS = Path(__file__).resolve().parent.parent / "src" / "icons"
SQUARE = 'rx="112" fill="#11151c"'
# name, size, corner radius of the background, share of the canvas used by the drawing
TARGETS = [("icon-192", 192, True, 1.0), ("icon-512", 512, True, 1.0),
           ("maskable-512", 512, False, 0.78), ("apple-touch", 180, False, 0.9)]


def page_html(svg: str, size: int, rounded: bool, scale: float) -> str:
    drawing = svg if rounded else svg.replace(SQUARE, 'fill="#11151c"')
    side = round(size * scale)
    back = "transparent" if rounded else "#11151c"
    return (f'<body style="margin:0;width:{size}px;height:{size}px;display:grid;place-items:center;background:{back}">'
            f'<div style="width:{side}px;height:{side}px">{drawing}</div></body>')


def main() -> None:
    svg = (ICONS / "icon.svg").read_text("utf-8")
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        for name, size, rounded, scale in TARGETS:
            page = browser.new_page(viewport={"width": size, "height": size})
            page.set_content(page_html(svg, size, rounded, scale))
            page.screenshot(path=str(ICONS / f"{name}.png"), omit_background=rounded)
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
