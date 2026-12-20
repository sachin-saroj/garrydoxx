"""Generate face decals and 1983 story signboards/textures in system Python (needs Pillow)."""
import sys
from pathlib import Path

SHORT_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = SHORT_DIR.parents[1]
TOOLS_DIR = REPO_ROOT / "cartoon-short-kit" / "cartoon-short-kit" / "tools"
sys.path.insert(0, str(TOOLS_DIR / "blender_studio"))

from face_generator import ensure_faces

# Inline ensure_story_textures call without importing bpy-dependent kirana_sets
import os
from PIL import Image, ImageDraw, ImageFont


def _load_font(size, bold=True):
    for p in (
        ["C:/Windows/Fonts/ariblk.ttf", "C:/Windows/Fonts/arialbd.ttf"]
        if bold else ["C:/Windows/Fonts/arial.ttf"]
    ):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def _centered(draw, y, text, font, fill, cx=512):
    bb = draw.textbbox((0, 0), text, font=font)
    draw.text((cx - (bb[2] - bb[0]) // 2, y), text, font=font, fill=fill)


def build_tex(tex_dir):
    os.makedirs(tex_dir, exist_ok=True)
    ink = (28, 19, 17, 255)

    im = Image.new("RGBA", (1024, 640), (247, 239, 221, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([22, 22, 1002, 618], outline=ink, width=16)
    d.rectangle([60, 60, 964, 580], outline=(196, 36, 36, 255), width=20)
    _centered(d, 118, "CHIK SHAMPOO?", _load_font(62), ink)
    _centered(d, 255, "REJECTED!", _load_font(112), (196, 32, 32, 255))
    _centered(d, 445, "UNKNOWN LOCAL BRAND", _load_font(42), (75, 58, 52, 255))
    im.save(os.path.join(tex_dir, "board_rejected.png"))

    im = Image.new("RGBA", (1024, 640), (255, 226, 76, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 622], outline=ink, width=18)
    d.rectangle([42, 42, 982, 175], fill=(22, 74, 156, 255), outline=ink, width=8)
    _centered(d, 74, "MAHA OFFER! (1983)", _load_font(52), (255, 240, 140, 255))
    _centered(d, 205, "5 KHAALI PACKET LAAO", _load_font(60), ink)
    _centered(d, 298, "(KISI BHI BRAND KE!)", _load_font(42), (178, 30, 26, 255))
    d.rounded_rectangle([90, 385, 934, 575], radius=24, fill=(214, 42, 36, 255), outline=ink, width=12)
    _centered(d, 438, "1 CHIK BILKUL FREE!", _load_font(62), (255, 255, 255, 255))
    im.save(os.path.join(tex_dir, "board_any5.png"))

    im = Image.new("RGBA", (1024, 640), (255, 226, 76, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 622], outline=ink, width=18)
    d.rectangle([42, 42, 982, 175], fill=(192, 28, 28, 255), outline=ink, width=8)
    _centered(d, 72, "NAYA NIYAM!", _load_font(56), (255, 255, 255, 255))
    _centered(d, 210, "5 KHAALI PACKET PAR", _load_font(56), ink)
    d.rounded_rectangle([72, 325, 952, 575], radius=24, fill=(18, 82, 172, 255), outline=(255, 214, 72, 255), width=12)
    _centered(d, 366, "AB SIRF CHIK KE", _load_font(64), (255, 226, 86, 255))
    _centered(d, 464, "1 CHIK BILKUL FREE!", _load_font(58), (255, 255, 255, 255))
    im.save(os.path.join(tex_dir, "board_only_chik.png"))

    im = Image.new("RGBA", (1024, 256), (34, 92, 82, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([10, 10, 1014, 246], outline=(245, 210, 118, 255), width=12)
    _centered(d, 48, "GARRY KIRANA STORE", _load_font(62), (255, 246, 218, 255))
    _centered(d, 142, "THOK VA CHILLAR • EST. 1974", _load_font(38), (245, 210, 118, 255))
    im.save(os.path.join(tex_dir, "shop_sign.png"))

    im = Image.new("RGBA", (1024, 720), (252, 245, 225, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 702], outline=ink, width=14)
    d.rectangle([38, 38, 986, 138], fill=(22, 74, 156, 255))
    _centered(d, 58, "CHIK BIKRI HISAAB", _load_font(54), (255, 242, 160, 255))
    d.text((76, 195), "SHURUAT:", font=_load_font(40), fill=ink)
    d.text((510, 195), "Rs. 35,000 / maah", font=_load_font(38), fill=(180, 42, 32, 255))
    d.text((76, 325), "OFFER KE BAAD:", font=_load_font(40), fill=ink)
    d.text((510, 325), "Rs. 12 LAKH / maah", font=_load_font(38), fill=(26, 122, 54, 255))
    d.line([(72, 440), (952, 440)], fill=ink, width=8)
    _centered(d, 485, "EMPIRE VALUE TODAY", _load_font(44), (92, 72, 58, 255))
    _centered(d, 555, "Rs. 2,000 CRORE+", _load_font(86), (18, 98, 52, 255))
    im.save(os.path.join(tex_dir, "ledger_growth.png"))

    im = Image.new("RGBA", (512, 512), (212, 166, 104, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([16, 16, 496, 496], outline=(110, 74, 38, 255), width=14)
    d.rectangle([40, 120, 472, 390], fill=(20, 84, 176, 255), outline=(255, 224, 92, 255), width=10)
    _centered(d, 155, "CHIK", _load_font(104), (255, 224, 92, 255), cx=256)
    _centered(d, 285, "SHAMPOO • 50p", _load_font(38), (255, 255, 255, 255), cx=256)
    im.save(os.path.join(tex_dir, "carton_chik.png"))

    im = Image.new("RGBA", (1024, 512), (20, 28, 42, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([18, 18, 1006, 494], outline=(245, 198, 66, 255), width=14)
    _centered(d, 72, "RANGANATHAN'S 1983 TRAP", _load_font(46), (160, 212, 255, 255))
    _centered(d, 170, "SWITCHING COST LOCK", _load_font(74), (255, 214, 72, 255))
    _centered(d, 305, "5 KHAALI CHIK = 1 NAYA CHIK FREE", _load_font(44), (255, 255, 255, 255))
    im.save(os.path.join(tex_dir, "concept_lock.png"))


if __name__ == "__main__":
    work = SHORT_DIR / "work"
    ensure_faces(str(work / "faces"))
    build_tex(str(work / "tex"))
    print("Generated faces & textures ->", work)
