from PIL import Image
im=Image.new("RGB",(1260,960))
for j,f in enumerate([0,39,71,90,110,133,158,181,203,235,266,307,342,356,375,401,433,457,481,515,545]):
 im.paste(Image.open('frames/%03d.jpg'%f).resize((180,320)),(j%7*180,j//7*320))
im.save('board.jpg',quality=95)
from PIL import ImageChops, ImageStat
actual=Image.open('board.jpg').convert('RGB')
reference=Image.open('reference.jpg').convert('RGB')
for i in range(21):
    x,y=i%7*180,i//7*320
    box=(x,y,x+180,y+320)
    delta=ImageStat.Stat(ImageChops.difference(actual.crop(box),reference.crop(box))).mean
    if max(delta)>4:
        raise SystemExit(f'Visual regression in sample {i}: {delta}. Inspect before continuing.')
print('21 reference tiles within tolerance. Inspect hands and acting manually.')
