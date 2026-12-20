from PIL import Image
im=Image.new("RGB",(1260,960))
for j,f in enumerate([0,12,35,62,79,92,123,145,157,165,182,201,228,251,269,285,310,345,358,367,393]):
 im.paste(Image.open('frames/%03d.jpg'%f).resize((180,320)),(j%7*180,j//7*320))
im.save('board.jpg',quality=95)
