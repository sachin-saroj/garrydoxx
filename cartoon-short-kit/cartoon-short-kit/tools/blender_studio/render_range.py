"""Render numbered JPEG checkpoints from a reviewed scene in a dedicated output directory."""
import bpy,sys
from pathlib import Path
dest,first,last=sys.argv[sys.argv.index("--")+1:]
dest=Path(dest).resolve()
dest.mkdir(exist_ok=True,parents=True)
sc=bpy.context.scene
if not sc.frame_start<=int(first)<=int(last)<=sc.frame_end:
    raise ValueError("Outside timeline")
source=Path(bpy.data.filepath)
tag=dest/".scene"
identity=f"{source}|{source.stat().st_mtime_ns}|{sc.render.resolution_x}|{sc.render.resolution_y}"
if not tag.exists():
    if any(dest.iterdir()):
        raise FileExistsError("Use a fresh output folder")
    tag.write_text(identity,encoding="utf8")
elif tag.read_text(encoding="utf8")!=identity:
    raise ValueError("Output belongs to a different scene or version")
sc.render.image_settings.file_format="JPEG"
sc.render.image_settings.quality=96
for f in range(int(first),int(last)+1):
    path=dest/f"{f:04}.jpg"
    if path.exists() and path.read_bytes().endswith(b"\xff\xd9"):
        continue
    sc.frame_set(f)
    sc.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
