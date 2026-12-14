"""Run in background Blender on the packed Market.blend. Raises on regressions."""
from pathlib import Path
import sys
import bpy

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from blender_studio import check_stance, clearance, socket, verify_transfer

def require(condition, message):
    if not condition:
        raise ValueError(message)

def verify(scene):
    objects=scene.objects
    require((scene.frame_start,scene.frame_end,scene.render.fps)==(0,359,30),"Wrong timeline")
    cast=("Courier","Garry","Student","Seller","Porter")
    faces={}
    for name in cast:
        arm=objects[name+"_Rig"]
        limbs=[ob for ob in arm.children if ob.name.startswith((name+"_UArm.",name+"_Thigh."))]
        require(len(limbs)==4 and all(ob.modifiers["Arm"].use_deform_preserve_volume for ob in limbs),
                name+" missing articulated skin")
        faces[name]=[ob for ob in objects if ob.name.startswith(name+"_Face") and ob.type=="MESH"]
        for ob in faces[name]:
            tex=[node.image for node in ob.data.materials[0].node_tree.nodes if node.type=="TEX_IMAGE"]
            require(tex and all(img and img.packed_file for img in tex),"Unpacked "+ob.name)
    for name in ("Courier","Garry"):
        for side in ("L","R"):
            palm=objects[name+"_Rig."+side+" palm"]
            require(len([p for p in palm.children if "proximal" in p.name])==3,"Finger controls missing")
    seen={n:set() for n in cast}
    for f in range(360):
        scene.frame_set(f)
        for name in cast:
            visible=[ob.name for ob in faces[name] if not ob.hide_render]
            require(len(visible)==1,f"{name} has {len(visible)} visible expressions at {f}")
            seen[name].add(visible[0])
    print("Distinct visible face planes", {k:len(v) for k,v in seen.items()})
    require(min(len(seen[n]) for n in ("Courier","Garry"))>=7,"Missing expressive range")
    c,g=({"arm":objects[n+"_Rig"]} for n in ("Courier","Garry"))
    print("Stance errors (m)",check_stance(scene,c,0,75),check_stance(scene,g,299,359))
    fruit=objects["Mandarin"]
    crown=socket(g,"Head",(0,.566,0))
    verify_transfer(scene,fruit,[(0,119,socket(c,"FArm.R",(0,0,.132))),
         (148,208,socket(g,"FArm.L",(0,0,.132))),(233,250,crown)],.109)
    verify_transfer(scene,fruit,[(297,359,crown)],.109)
    distances=clearance(scene,fruit,.108,[objects[n] for n in
        ("Courier_Head","Garry_Nose","Garry_Muzzle","Garry_Head")],0,232)
    for name,(distance,f) in distances.items():
        print(f"{name} min surface clearance {distance*1000:.2f} mm at {f}")
        require(distance>=0,f"Fruit intersects {name} at {f}")
    print("Market scene checks passed")

if __name__=="__main__":
    verify(bpy.context.scene)
