"""Render illustrated eye lines, asymmetric brows and mouth shapes to the existing UV layout."""
from PIL import Image,ImageDraw
from pathlib import Path

INK=(36,21,27,255)
WHITE=(255,254,247,255)

def expression(folder,name,look=(0,0),mood="focus",open_amount=1,garry=False):
    image=Image.new("RGBA",(1024,1024),(255,255,255,0))
    d=ImageDraw.Draw(image)
    cy=428 if garry else 498
    spacing=155 if garry else 125
    for side in (-1,1):
        x=512+side*spacing
        w=61 if garry else 69
        h=round((46 if garry else 79)*open_amount)
        if h<13 or mood=="laugh":
            d.arc([x-57,cy-30,x+57,cy+52],182,358,fill=INK,width=30)
        else:
            d.ellipse((x-w,cy-h,x+w,cy+h),fill=WHITE,outline=INK,width=13)
            px=x+int(look[0]*(w-34))
            py=cy+int(look[1]*max(h-30,0))
            r=min(h-4,21 if mood=="gasp" else 28)
            d.ellipse((px-r,py-r,px+r,py+r),INK)
            d.ellipse((px-12,py-14,px-1,py-3),WHITE)
        y=cy-(98 if garry else 117)
        if mood=="sly" and side==1:
            y-=30
        angle={"focus":-16,"sly":-9,"gasp":17,"grin":7}.get(mood,3)
        d.line([(x-side*51,y-angle),(x+side*7,y-9),(x+side*54,y+angle)],INK,19,joint="curve")
        if garry:
            d.rounded_rectangle((x-95,cy-63,x+95,cy+65),radius=24,outline=INK,width=21)
        else:
            d.ellipse((x-62,cy+73,x+62,cy+123),(255,124,115,93))
    if garry:
        d.line((447,cy-9,577,cy-9),INK,width=21)
    y=664 if garry else 681
    if mood=="gasp":
        d.ellipse([470,y-42,554,y+46],INK)
        d.ellipse([486,y+5,538,y+30],(247,109,110,255))
        if not garry:
            d.polygon([(751,353),(709,454),(795,454)],fill="#61c6ff",outline=INK,width=9)
            d.pieslice((709,412,795,497),0,180,fill="#61c6ff",outline=INK,width=9)
    elif mood in ("grin","laugh"):
        w=83 if garry else 113
        d.chord((512-w,y-69,512+w,y+70),0,180,fill=INK)
        d.chord((523-w,y-25,501+w,y+31),0,180,fill=WHITE)
        d.ellipse((486,y+39,542,y+60),fill="#fc7571")
    elif mood=="sly":
        d.arc((425,y-54,599,y+30),7,150,INK,width=20)
    else:
        d.rounded_rectangle((460,y-8,564,y+9),radius=8,fill=INK)
    image.save(Path(folder)/(name+".png"))

def build_expressions(folder):
    expression(folder,"coffee_left",(-1,.15),"focus",.82)
    expression(folder,"coffee_jaw",(.88,0),"gasp",1.18)
    for garry in (True,False):
        for key,look,mood,opening in [
            ("check",(.7,.92),"focus",.9),("anticipate",(1,-.32),"sly",.85),
            ("track",(.9,-1),"focus",1),("half",(0,0),"focus",.45),
            ("wow",(.9,-.65),"gasp",1),("pleased",(.72,0),"grin",.86),
            ("laugh",(0,0),"laugh",0),("side",(1,0),"sly",.63)]:
            gaze=(-look[0],look[1]) if garry else look
            expression(folder,("cap_" if garry else "actor_")+key,gaze,mood,opening,garry)
