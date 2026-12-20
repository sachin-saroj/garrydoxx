import json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(sys.argv[1])
reference=Path(__file__).resolve().parents[2]/'.agents/skills/garrydoxx-animation-studio/references/ink146'
if reference.resolve()==root.resolve():
    raise ValueError('Output must be independent')
data=json.loads((root/'gallery.json').read_text(encoding='utf8'))['trace']
assert len(data)==146
font=ImageFont.truetype("arial.ttf",17)
for page in range(5):
    w,h=(200,370) if page<4 else (360,640)
    cols=6 if page<4 else 2
    img=Image.new('RGB',(cols*w,6*h if page<4 else h),'#171b33')
    for i,row in enumerate(data[page*36:page*36+36]):
        x,y=i%cols*w,i//cols*h
        pic=Image.open(root/'frames'/('%03d.jpg'%row['f']))
        img.paste(pic.resize((w-4,round((w-4)*5/3)),Image.Resampling.LANCZOS),(x+2,y+2))
        title=row['v6'][0]+'  '+row['name']
        draw=ImageDraw.Draw(img)
        size=17
        while draw.textlength(title,font=font)>w-8:
            size-=1
            font=font.font_variant(size=size)
        draw.text((x+w//2,y+h-22),title,anchor='mm',font=font,fill='white')
        font=font.font_variant(size=17)
    img.save(root/f'cast-{page+1}.jpg',quality=94)
    img.thumbnail((840,1560))
    img.save(root/f'review-{page+1}.jpg',quality=91)
print('Max reach error',max(r['miss'] for r in data))

if '--verify' in sys.argv:
    from PIL import ImageChops,ImageStat
    studio=Path(__file__).resolve().parents[1]
    sys.path.insert(0,str(studio))
    from tools.production_lock import check_trace
    expected=[f'C{i:03d}' for i in range(1,145)]+['GARRY','NANDU']
    if len(data)!=146 or [r['v6'] for r in data]!=[[i] for i in expected] or check_trace(data)!=set(expected):
        raise ValueError('Cast mismatch')
    if any(not 0<=r['miss']<.001 for r in data):
        raise ValueError('Unreachable gallery pose')
    errors={}
    for page in range(5):
        name=f'cast-{page+1}.jpg'
        delta=ImageChops.difference(Image.open(root/name),Image.open(reference/name))
        w,h,cols=(200,370,6) if page<4 else (360,640,2)
        for i,who in enumerate(expected[page*36:page*36+36]):
            x,y=i%cols*w,i//cols*h
            errors[who]=max(ImageStat.Stat(delta.crop((x,y,x+w,y+h-44))).mean)
    print('146 rendered, worst mean channel difference',max(errors.values()))
    bad={k:v for k,v in errors.items() if v>4}
    if bad: raise ValueError(f'Visually inspect cast drift {bad}')
