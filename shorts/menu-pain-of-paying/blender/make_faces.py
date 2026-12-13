"""Generate all base Chintu/Garry decals + 2 Menu-story custom decals (waiter_sly, guest_chill) with PIL."""
import os
import subprocess
import sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SHORT_DIR = os.path.dirname(HERE)
REPO_ROOT = os.path.abspath(os.path.join(SHORT_DIR, "..", ".."))
FACE_GEN = os.path.join(REPO_ROOT, "cartoon-short-kit", "cartoon-short-kit", "tools", "blender_studio", "face_generator.py")
FACES_DIR = os.path.join(SHORT_DIR, "work", "faces")


def main():
    os.makedirs(FACES_DIR, exist_ok=True)
    subprocess.run([sys.executable, FACE_GEN, FACES_DIR], check=True)
    INK = (40, 24, 20, 255)
    CLEAR = (252, 250, 245, 0)
    cx, cy = 512, 530
    ex1, ex2 = cx - 120, cx + 120
    ey = cy - 22
    my = cy + 140

    # 1. waiter_sly.png
    im = Image.new("RGBA", (1024, 1024), CLEAR)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 46, ey - 84), (ex1 + 42, ey - 98)], fill=INK, width=22)
    d.line([(ex2 - 42, ey - 108), (ex2 + 48, ey - 84)], fill=INK, width=22)
    for ex in (ex1, ex2):
        d.ellipse([ex - 42, ey - 40, ex + 42, ey + 40], fill=(255, 255, 255, 255), outline=INK, width=16)
        d.ellipse([ex - 16, ey - 14, ex + 16, ey + 18], fill=INK)
        d.rectangle([ex - 48, ey - 52, ex + 48, ey - 12], fill=(252, 250, 245, 255))
        d.line([(ex - 48, ey - 12), (ex + 48, ey - 12)], fill=INK, width=18)
    d.chord([cx - 105, my - 46, cx + 4, my + 8], 185, 360, fill=INK)
    d.chord([cx - 4, my - 46, cx + 105, my + 8], 180, 355, fill=INK)
    d.arc([cx - 64, my - 10, cx + 68, my + 58], 10, 165, fill=INK, width=18)
    im.save(os.path.join(FACES_DIR, "waiter_sly.png"))

    # 2. guest_chill.png
    im = Image.new("RGBA", (1024, 1024), CLEAR)
    d = ImageDraw.Draw(im)
    d.arc([ex1 - 44, ey - 104, ex1 + 44, ey - 60], 185, 355, fill=INK, width=22)
    d.arc([ex2 - 44, ey - 104, ex2 + 44, ey - 60], 185, 355, fill=INK, width=22)
    for ex in (ex1, ex2):
        d.arc([ex - 42, ey - 28, ex + 42, ey + 28], 185, 355, fill=INK, width=22)
    d.ellipse([ex1 - 68, ey + 44, ex1 + 22, ey + 92], fill=(255, 172, 165, 130))
    d.ellipse([ex2 - 22, ey + 44, ex2 + 68, ey + 92], fill=(255, 172, 165, 130))
    d.chord([cx - 62, my - 6, cx + 62, my + 66], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(FACES_DIR, "guest_chill.png"))
    print("Faces generated cleanly:", FACES_DIR)


if __name__ == "__main__":
    main()
