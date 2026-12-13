#!/usr/bin/env python3
"""Generate anti-aliased Android mipmap launcher icons for Player & Waiter APKs."""
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DENSITIES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def draw_roulette_icon(kind: str, round_mask: bool) -> Image.Image:
    # Draw at 512x512 then downsample with LANCZOS for crisp anti-aliasing
    S = 512
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img, "RGBA")

    # Background shape
    pad = 20
    if round_mask:
        bg_box = [pad, pad, S - pad, S - pad]
        if kind == "player":
            draw.ellipse(bg_box, fill=(8, 92, 65, 255))
        else:
            draw.ellipse(bg_box, fill=(78, 18, 16, 255))
    else:
        r = 104
        bg_box = [pad, pad, S - pad, S - pad]
        if kind == "player":
            draw.rounded_rectangle(bg_box, radius=r, fill=(8, 92, 65, 255))
        else:
            draw.rounded_rectangle(bg_box, radius=r, fill=(78, 18, 16, 255))

    cx, cy = S // 2, S // 2

    # Crisp dark bevel behind outer gold rim
    draw.ellipse([cx - 214, cy - 214, cx + 214, cy + 214], fill=(0, 0, 0, 255))

    # Outer brushed gold rim
    r_gold_out = 204
    r_gold_in = 186
    draw.ellipse([cx - r_gold_out, cy - r_gold_out, cx + r_gold_out, cy + r_gold_out], fill=(232, 188, 82, 255))
    draw.ellipse([cx - r_gold_in, cy - r_gold_in, cx + r_gold_in, cy + r_gold_in], fill=(20, 22, 26, 255))

    # 12 alternating roulette wheel segments (with green zero at top!)
    r_seg = 180
    n_seg = 12
    for i in range(n_seg):
        a0 = -90 - 15 + i * (360 / n_seg)
        a1 = a0 + (360 / n_seg)
        if i == 0:
            fill = (16, 152, 102, 255)  # Green 0
        elif i % 2 == 1:
            fill = (212, 28, 28, 255)   # Crimson Red
        else:
            fill = (20, 24, 30, 255)    # Obsidian Black
        draw.pieslice([cx - r_seg, cy - r_seg, cx + r_seg, cy + r_seg], start=a0, end=a1, fill=fill)

    # Gold spokes separating segments
    for i in range(n_seg):
        ang = math.radians(-90 - 15 + i * (360 / n_seg))
        x2 = cx + r_seg * math.cos(ang)
        y2 = cy + r_seg * math.sin(ang)
        draw.line([(cx, cy), (x2, y2)], fill=(242, 204, 102, 255), width=4)

    # Inner gold ring & medallion
    r_mid_ring = 114
    r_inner = 100
    draw.ellipse([cx - r_mid_ring, cy - r_mid_ring, cx + r_mid_ring, cy + r_mid_ring], fill=(242, 204, 102, 255))

    if kind == "player":
        # Crisp bright casino chip medallion (lime-emerald & cream white)
        draw.ellipse([cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner], fill=(10, 114, 79, 255))
        # White striped chip rim inside
        for i in range(8):
            a0 = i * 45 + 10
            draw.pieslice([cx - 88, cy - 88, cx + 88, cy + 88], start=a0, end=a0 + 22, fill=(248, 250, 242, 255))
        draw.ellipse([cx - 64, cy - 64, cx + 64, cy + 64], fill=(252, 250, 240, 255))
        # Bold red diamond emblem in center (roulette table signature)
        d_pts = [(cx, cy - 40), (cx + 32, cy), (cx, cy + 40), (cx - 32, cy)]
        draw.polygon(d_pts, fill=(214, 24, 24, 255))
    else:
        # Royal dark obsidian medallion with bold gold crown (Waiter Controller)
        draw.ellipse([cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner], fill=(22, 24, 30, 255))
        # Gold crown polygon
        crown = [
            (cx - 56, cy + 32),
            (cx - 64, cy - 22),
            (cx - 26, cy + 4),
            (cx, cy - 44),
            (cx + 26, cy + 4),
            (cx + 64, cy - 22),
            (cx + 56, cy + 32),
        ]
        draw.polygon(crown, fill=(248, 206, 84, 255))
        # Crown base bar
        draw.rounded_rectangle([cx - 58, cy + 36, cx + 58, cy + 52], radius=6, fill=(220, 168, 42, 255))
        # Ruby jewel on crown center
        draw.ellipse([cx - 10, cy + 8, cx + 10, cy + 28], fill=(220, 32, 32, 255))

    return img


def main():
    for kind in ("player", "waiter"):
        base_res = os.path.join(ROOT, "android", kind, "res")
        sq_src = draw_roulette_icon(kind, round_mask=False)
        rd_src = draw_roulette_icon(kind, round_mask=True)
        for folder, px in DENSITIES.items():
            out_dir = os.path.join(base_res, folder)
            os.makedirs(out_dir, exist_ok=True)
            sq_src.resize((px, px), Image.Resampling.LANCZOS).save(os.path.join(out_dir, "ic_launcher.png"))
            rd_src.resize((px, px), Image.Resampling.LANCZOS).save(os.path.join(out_dir, "ic_launcher_round.png"))
    print("Generated all mipmap launcher icons for player & waiter APKs.")


if __name__ == "__main__":
    main()
