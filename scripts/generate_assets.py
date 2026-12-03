"""生成 Capacitor Android 应用图标与启动屏资源。

运行：python scripts/generate_assets.py
依赖：Pillow
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"

MINT = (79, 179, 164, 255)
MINT_DARK = (62, 158, 144, 255)
BLUE = (127, 169, 224, 255)
PAGE = (238, 248, 244, 255)
WHITE = (255, 255, 255, 255)
PALE = (214, 240, 235, 255)


def gradient_tile(size: int, top: tuple, bottom: tuple) -> Image.Image:
    """生成薄荷绿到蓝的垂直渐变图。"""
    image = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(image)
    for y in range(size):
        t = y / max(1, size - 1)
        color = tuple(int(top[i] * (1 - t) + bottom[i] * t) for i in range(4))
        draw.line([(0, y), (size, y)], fill=color)
    return image


def draw_calculator(draw: ImageDraw.ImageDraw, cx: int, cy: int, size: int) -> None:
    """在 (cx, cy) 处绘制白色计算器，size 为宽度。"""
    w = size
    h = int(size * 1.24)
    x0 = cx - w // 2
    y0 = cy - h // 2
    radius = max(2, int(w * 0.13))

    draw.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=radius, fill=WHITE)
    inset = max(1, int(w * 0.13))
    screen_h = max(1, int(h * 0.2))
    draw.rounded_rectangle(
        [x0 + inset, y0 + inset, x0 + w - inset, y0 + inset + screen_h],
        radius=max(1, radius // 2),
        fill=BLUE,
    )

    gap = max(1, int(w * 0.07))
    key_area_top = y0 + inset + screen_h + gap
    key_w = max(1, int((w - 2 * inset - 2 * gap) / 3))
    key_h = max(1, int((y0 + h - inset - key_area_top - 2 * gap) / 3))
    for row in range(3):
        for col in range(3):
            kx = x0 + inset + col * (key_w + gap)
            ky = key_area_top + row * (key_h + gap)
            color = PALE if row == 0 else BLUE
            draw.rounded_rectangle(
                [kx, ky, kx + key_w, ky + key_h],
                radius=max(1, key_w // 4),
                fill=color,
            )


def make_launcher(size: int, shape: str) -> Image.Image:
    grad = gradient_tile(size, MINT, BLUE)
    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    pad = max(1, int(size * 0.04))
    box = [pad, pad, size - pad, size - pad]
    if shape == "round":
        mask_draw.ellipse(box, fill=255)
    else:
        mask_draw.rounded_rectangle(box, radius=int(size * 0.22), fill=255)
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    image.paste(grad, (0, 0), mask)
    draw = ImageDraw.Draw(image)
    draw_calculator(draw, size // 2, size // 2, int(size * 0.52))
    return image


def make_foreground(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw_calculator(draw, size // 2, size // 2, int(size * 0.46))
    return image


def make_splash(width: int, height: int) -> Image.Image:
    image = Image.new("RGBA", (width, height), PAGE)
    draw = ImageDraw.Draw(image)
    icon_size = min(width, height) // 3
    x0 = (width - icon_size) // 2
    y0 = (height - icon_size) // 2 - icon_size // 8
    grad = gradient_tile(icon_size, MINT, BLUE)
    mask = Image.new("L", (icon_size, icon_size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, icon_size, icon_size], radius=int(icon_size * 0.22), fill=255
    )
    image.paste(grad, (x0, y0), mask)
    draw_calculator(draw, width // 2, y0 + icon_size // 2, int(icon_size * 0.52))
    return image


def main() -> None:
    launcher_sizes = {
        "mdpi": 48,
        "hdpi": 72,
        "xhdpi": 96,
        "xxhdpi": 144,
        "xxxhdpi": 192,
    }
    for density, size in launcher_sizes.items():
        folder = RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        make_launcher(size, "square").save(folder / "ic_launcher.png")
        make_launcher(size, "round").save(folder / "ic_launcher_round.png")
        make_foreground(int(size * 2.25)).save(folder / "ic_launcher_foreground.png")

    splash_sizes = {
        "mdpi": (320, 480, 480, 320),
        "hdpi": (480, 800, 800, 480),
        "xhdpi": (720, 1280, 1280, 720),
        "xxhdpi": (960, 1600, 1600, 960),
        "xxxhdpi": (1280, 1920, 1920, 1280),
    }
    for density, (pw, ph, lw, lh) in splash_sizes.items():
        port = RES / f"drawable-port-{density}"
        land = RES / f"drawable-land-{density}"
        port.mkdir(parents=True, exist_ok=True)
        land.mkdir(parents=True, exist_ok=True)
        make_splash(pw, ph).save(port / "splash.png")
        make_splash(lw, lh).save(land / "splash.png")
    make_splash(480, 800).save(RES / "drawable" / "splash.png")

    background = RES / "values" / "ic_launcher_background.xml"
    background.write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="ic_launcher_background">#4FB3A4</color>\n'
        "</resources>\n",
        encoding="utf-8",
    )
    print("Generated launcher icons and splash screens.")


if __name__ == "__main__":
    main()
