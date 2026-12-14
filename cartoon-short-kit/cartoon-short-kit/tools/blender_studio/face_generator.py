"""High-contrast 1024px RGBA comic-ink face decal generator for Chintu v2 & Garry Capybara."""
import os
from PIL import Image, ImageDraw

INK = (40, 24, 20, 255)
CLEAR = (252, 250, 245, 0)

def _save_chintu_face(out_dir, name, expr="calm", blink=False, look_x=0.0, look_y=0.0, talk=0):
    im = Image.new("RGBA", (1024, 1024), CLEAR)
    d = ImageDraw.Draw(im)
    cx, cy = 512, 530
    lx = int(look_x * 42)
    ly = int(look_y * 28)
    ex1, ex2 = cx - 120 + lx, cx + 120 + lx
    ey = cy - 22 + ly

    if expr == "skeptical":
        d.line([(ex1 - 48, ey - 76), (ex1 + 40, ey - 64)], fill=INK, width=24)
        d.line([(ex2 - 40, ey - 96), (ex2 + 48, ey - 114)], fill=INK, width=24)
    elif expr == "happy":
        d.line([(ex1 - 48, ey - 104), (ex1 + 40, ey - 114)], fill=INK, width=22)
        d.line([(ex2 - 40, ey - 114), (ex2 + 48, ey - 104)], fill=INK, width=22)
    elif expr in ("wide_shock", "sweat_panic"):
        d.line([(ex1 - 50, ey - 102), (ex1 + 40, ey - 130)], fill=INK, width=24)
        d.line([(ex2 - 40, ey - 130), (ex2 + 50, ey - 102)], fill=INK, width=24)
    elif expr == "hypnotized":
        d.line([(ex1 - 46, ey - 112), (ex1 + 38, ey - 124)], fill=INK, width=22)
        d.line([(ex2 - 38, ey - 124), (ex2 + 46, ey - 112)], fill=INK, width=22)
    else:
        d.line([(ex1 - 48, ey - 92), (ex1 + 40, ey - 92)], fill=INK, width=22)
        d.line([(ex2 - 40, ey - 92), (ex2 + 48, ey - 92)], fill=INK, width=22)

    if blink:
        for ex in (ex1, ex2):
            d.arc([ex - 42, ey - 24, ex + 42, ey + 24], 10, 170, fill=INK, width=22)
    elif expr in ("wide_shock", "sweat_panic", "hypnotized"):
        ry = 66 if expr == "hypnotized" else 62
        rx = 58
        for ex in (ex1, ex2):
            d.ellipse([ex - rx, ey - ry, ex + rx, ey + ry], fill=(255, 255, 255, 255), outline=INK, width=18)
            if expr == "hypnotized":
                px, py = ex + int(look_x * 16), ey + int(look_y * 12)
                d.arc([px - 36, py - 36, px + 36, py + 36], 15, 295, fill=INK, width=13)
                d.arc([px - 18, py - 18, px + 18, py + 18], 70, 345, fill=INK, width=11)
            else:
                px, py = ex + int(look_x * 20), ey + int(look_y * 14)
                d.ellipse([px - 18, py - 18, px + 18, py + 18], fill=INK)
    else:
        for ex in (ex1, ex2):
            d.ellipse([ex - 34, ey - 44, ex + 34, ey + 44], fill=INK)
            if expr == "skeptical":
                d.rectangle([ex - 44, ey - 56, ex + 44, ey - 12], fill=(252, 250, 245, 255))
                d.line([(ex - 42, ey - 12), (ex + 42, ey - 12)], fill=INK, width=18)

    if expr == "sweat_panic":
        d.polygon([(765, 435), (805, 515), (725, 515)], fill=(122, 212, 255, 255), outline=INK, width=10)
        d.ellipse([725, 492, 805, 558], fill=(122, 212, 255, 255), outline=INK, width=10)

    my = cy + 140
    mx = cx + int(look_x * 18)
    # Soft warm cheek blush (RicksClips character polish)
    d.ellipse([ex1 - 68, ey + 48, ex1 + 22, ey + 96], fill=(255, 178, 178, 115))
    d.ellipse([ex2 - 22, ey + 48, ex2 + 68, ey + 96], fill=(255, 178, 178, 115))
    if talk == 1:
        d.ellipse([mx - 34, my - 22, mx + 34, my + 38], fill=(56, 21, 21, 255), outline=INK, width=16)
    elif talk == 2:
        d.ellipse([mx - 46, my - 18, mx + 46, my + 30], fill=(56, 21, 21, 255), outline=INK, width=16)
    elif expr == "wide_shock":
        d.ellipse([mx - 38, my - 32, mx + 38, my + 52], fill=INK)
    elif expr == "sweat_panic":
        d.arc([mx - 58, my - 4, mx + 58, my + 74], 200, 340, fill=INK, width=20)
    elif expr == "hypnotized":
        d.arc([mx - 38, my - 26, mx + 38, my + 24], 15, 165, fill=INK, width=18)
    elif expr == "skeptical":
        d.line([(mx - 46, my + 12), (mx + 46, my + 2)], fill=INK, width=20)
    elif expr == "happy":
        d.chord([mx - 58, my - 26, mx + 58, my + 48], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=18)
    else:
        d.arc([mx - 46, my - 32, mx + 46, my + 26], 15, 165, fill=INK, width=20)

    im.save(os.path.join(out_dir, f"{name}.png"))

def _save_garry_face(out_dir, name, state="deadpan", glasses=True, talk=0):
    """Bold deadpan Capybara face decal (`+35% larger glasses, crisp nostrils & whisker curve`)."""
    im = Image.new("RGBA", (1024, 1024), (156, 107, 73, 0))
    d = ImageDraw.Draw(im)
    cx, cy = 512, 470
    ex1, ex2 = cx - 155, cx + 155
    ey = cy - 42

    # Warm tan snout patch subtly framing nose & mouth
    d.ellipse([cx - 190, cy + 12, cx + 190, cy + 250], fill=(176, 126, 88, 255))

    if state == "smirk":
        d.line([(ex1 - 54, ey - 72), (ex1 + 48, ey - 60)], fill=INK, width=26)
        d.line([(ex2 - 48, ey - 84), (ex2 + 54, ey - 102)], fill=INK, width=26)
    else:
        d.line([(ex1 - 54, ey - 76), (ex1 + 54, ey - 76)], fill=INK, width=26)
        d.line([(ex2 - 54, ey - 76), (ex2 + 54, ey - 76)], fill=INK, width=26)

    if state == "blink":
        for ex in (ex1, ex2):
            d.line([(ex - 46, ey), (ex + 46, ey)], fill=INK, width=24)
    elif state == "shock":
        for ex in (ex1, ex2):
            d.ellipse([ex - 54, ey - 54, ex + 54, ey + 54], fill=(255, 255, 255, 255), outline=INK, width=18)
            d.ellipse([ex - 16, ey - 16, ex + 16, ey + 16], fill=INK)
    else:
        for ex in (ex1, ex2):
            d.ellipse([ex - 38, ey - 28, ex + 38, ey + 34], fill=INK)
            d.line([(ex - 54, ey - 14), (ex + 54, ey - 14)], fill=INK, width=24)

    if glasses:
        for ex in (ex1, ex2):
            d.rounded_rectangle([ex - 94, ey - 64, ex + 94, ey + 64], radius=26, outline=(28, 22, 20, 255), width=24)
        d.line([(ex1 + 94, ey - 8), (ex2 - 94, ey - 8)], fill=(28, 22, 20, 255), width=22)

    ny = cy + 98
    d.rounded_rectangle([cx - 56, ny - 34, cx + 56, ny + 34], radius=22, fill=(46, 28, 20, 255))
    d.line([(cx, ny + 34), (cx, ny + 76)], fill=INK, width=18)
    if talk == 1:
        d.ellipse([cx - 42, ny + 68, cx + 42, ny + 122], fill=(56, 21, 21, 255), outline=INK, width=16)
    elif talk == 2:
        d.ellipse([cx - 54, ny + 70, cx + 54, ny + 120], fill=(56, 21, 21, 255), outline=INK, width=16)
    elif state == "shock":
        d.ellipse([cx - 42, ny + 56, cx + 42, ny + 132], fill=(56, 21, 21, 255), outline=INK, width=16)
    elif state == "smirk":
        d.arc([cx - 64, ny + 44, cx + 66, ny + 106], 10, 155, fill=INK, width=20)
    else:
        d.arc([cx - 48, ny + 62, cx + 2, ny + 96], 10, 170, fill=INK, width=18)
        d.arc([cx - 2, ny + 62, cx + 48, ny + 96], 10, 170, fill=INK, width=18)

    im.save(os.path.join(out_dir, f"{name}.png"))

def ensure_faces(out_dir):
    """Generate both Chintu v2 and Garry Capybara 1024px expression packs idempotently."""
    os.makedirs(out_dir, exist_ok=True)
    _save_chintu_face(out_dir, "skeptical_closed", "skeptical", False, 0.0, 0.0, 0)
    _save_chintu_face(out_dir, "skeptical_talk1",  "skeptical", False, 0.0, 0.0, 1)
    _save_chintu_face(out_dir, "skeptical_talk2",  "skeptical", False, 0.0, 0.0, 2)
    _save_chintu_face(out_dir, "curious_gaze",     "wide_shock", False, 0.42, -0.1, 0)
    _save_chintu_face(out_dir, "blink",            "calm",      True,  0.2, 0.0, 0)
    _save_chintu_face(out_dir, "shock",            "wide_shock", False, 0.25, -0.05, 0)
    _save_chintu_face(out_dir, "hypnotized",       "hypnotized", False, 0.30, -0.08, 0)
    _save_chintu_face(out_dir, "hypnotized_talk",  "hypnotized", False, 0.25, -0.05, 1)
    _save_chintu_face(out_dir, "sweat_panic",      "sweat_panic", False, 0.0, 0.12, 0)
    _save_chintu_face(out_dir, "sweat_talk1",      "sweat_panic", False, 0.0, 0.12, 1)
    _save_chintu_face(out_dir, "sweat_talk2",      "sweat_panic", False, 0.0, 0.12, 2)
    _save_chintu_face(out_dir, "bg_calm",          "calm",      False, 0.0, 0.0, 0)
    _save_chintu_face(out_dir, "bg_happy",         "happy",     False, 0.0, -0.05, 0)
    _save_chintu_face(out_dir, "happy_talk1",      "happy",     False, 0.0, -0.05, 1)

    _save_garry_face(out_dir, "garry_deadpan", "deadpan", True, 0)
    _save_garry_face(out_dir, "garry_smirk",   "smirk",   True, 0)
    _save_garry_face(out_dir, "garry_talk1",   "deadpan", True, 1)
    _save_garry_face(out_dir, "garry_talk2",   "smirk",   True, 2)
    _save_garry_face(out_dir, "garry_blink",   "blink",   True, 0)
    _save_garry_face(out_dir, "garry_shock",   "shock",   True, 0)
    if __package__:
        from .expression_pack import build_expressions
    else:
        from expression_pack import build_expressions
    build_expressions(out_dir)
    return out_dir

if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.getcwd(), "faces")
    ensure_faces(out)
    print("Generated high-contrast 1024px face decals ->", out)
