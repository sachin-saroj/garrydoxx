"""Generate all 17 base Chintu/Garry decals + 3 Dhaba story custom decals (runs with system Python + PIL)."""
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
    CLEAR_WHITE = (252, 250, 245, 0)
    cx, cy = 512, 530
    ex1, ex2 = cx - 120, cx + 120
    ey = cy - 22

    # 1. chintu_angry.png
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 52, ey - 122), (ex1 + 48, ey - 78)], fill=INK, width=28)
    d.line([(ex2 + 52, ey - 122), (ex2 - 48, ey - 78)], fill=INK, width=28)
    for ex in (ex1, ex2):
        d.ellipse([ex - 54, ey - 58, ex + 54, ey + 58], fill=(255, 255, 255, 255), outline=INK, width=18)
        d.ellipse([ex - 19, ey - 16, ex + 19, ey + 22], fill=INK)
    d.ellipse([ex1 - 68, ey + 48, ex1 + 26, ey + 96], fill=(245, 118, 105, 130))
    d.ellipse([ex2 - 26, ey + 48, ex2 + 68, ey + 96], fill=(245, 118, 105, 130))
    d.arc([748, 330, 818, 400], 110, 250, fill=(224, 59, 43, 255), width=16)
    d.arc([785, 365, 855, 435], 200, 340, fill=(224, 59, 43, 255), width=16)
    my = cy + 148
    d.chord([cx - 64, my - 40, cx + 64, my + 60], 180, 360, fill=(158, 34, 34, 255), outline=INK, width=18)
    d.polygon([(cx - 48, my + 12), (cx + 48, my + 12), (cx + 42, my + 32), (cx - 42, my + 32)], fill=(255, 255, 255, 255), outline=INK)
    im.save(os.path.join(FACES_DIR, "chintu_angry.png"))

    # 2. driver_smug.png
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 48, ey - 84), (ex1 + 42, ey - 94)], fill=INK, width=24)
    d.line([(ex2 - 42, ey - 94), (ex2 + 48, ey - 84)], fill=INK, width=24)
    for ex in (ex1, ex2):
        d.ellipse([ex - 36, ey - 32, ex + 36, ey + 34], fill=INK)
        d.rectangle([ex - 46, ey - 50, ex + 46, ey - 10], fill=(252, 250, 245, 255))
        d.line([(ex - 46, ey - 10), (ex + 46, ey - 10)], fill=INK, width=20)
    d.ellipse([ex1 - 68, ey + 48, ex1 + 22, ey + 96], fill=(255, 178, 178, 115))
    d.ellipse([ex2 - 22, ey + 48, ex2 + 68, ey + 96], fill=(255, 178, 178, 115))
    my = cy + 135
    d.chord([cx - 125, my - 56, cx + 6, my + 12], 190, 360, fill=INK)
    d.chord([cx - 6, my - 56, cx + 125, my + 12], 180, 350, fill=INK)
    d.arc([cx - 148, my - 64, cx - 86, my - 10], 70, 260, fill=INK, width=18)
    d.arc([cx + 86, my - 64, cx + 148, my - 10], 280, 110, fill=INK, width=18)
    d.chord([cx - 56, my - 6, cx + 56, my + 58], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(FACES_DIR, "driver_smug.png"))

    # 2b. driver_laugh.png (Same thick handlebar mustache + happy curved laughing eyes & huge grin!)
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 48, ey - 102), (ex1 + 40, ey - 114)], fill=INK, width=22)
    d.line([(ex2 - 40, ey - 114), (ex2 + 48, ey - 102)], fill=INK, width=22)
    for ex in (ex1, ex2):
        d.arc([ex - 42, ey - 28, ex + 42, ey + 28], 185, 355, fill=INK, width=22)
    d.ellipse([ex1 - 68, ey + 48, ex1 + 22, ey + 96], fill=(255, 178, 178, 130))
    d.ellipse([ex2 - 22, ey + 48, ex2 + 68, ey + 96], fill=(255, 178, 178, 130))
    d.chord([cx - 125, my - 58, cx + 6, my + 10], 190, 360, fill=INK)
    d.chord([cx - 6, my - 58, cx + 125, my + 10], 180, 350, fill=INK)
    d.arc([cx - 148, my - 66, cx - 86, my - 12], 70, 260, fill=INK, width=18)
    d.arc([cx + 86, my - 66, cx + 148, my - 12], 280, 110, fill=INK, width=18)
    d.chord([cx - 66, my - 4, cx + 66, my + 74], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(FACES_DIR, "driver_laugh.png"))

    # 3. owner_greedy.png
    im = Image.new("RGBA", (1024, 1024), CLEAR_WHITE)
    d = ImageDraw.Draw(im)
    d.line([(ex1 - 48, ey - 110), (ex1 + 44, ey - 122)], fill=INK, width=24)
    d.line([(ex2 - 44, ey - 122), (ex2 + 48, ey - 110)], fill=INK, width=24)
    for ex in (ex1, ex2):
        d.ellipse([ex - 48, ey - 50, ex + 48, ey + 50], fill=(255, 255, 255, 255), outline=INK, width=18)
        d.ellipse([ex - 18, ey - 18, ex + 18, ey + 18], fill=INK)
    my = cy + 135
    d.chord([cx - 108, my - 50, cx + 4, my + 6], 185, 360, fill=INK)
    d.chord([cx - 4, my - 50, cx + 108, my + 6], 180, 355, fill=INK)
    d.chord([cx - 60, my - 4, cx + 60, my + 64], 0, 180, fill=(255, 255, 255, 255), outline=INK, width=16)
    im.save(os.path.join(FACES_DIR, "owner_greedy.png"))
    print("Generated 20 face decals ->", FACES_DIR)


if __name__ == "__main__":
    main()
