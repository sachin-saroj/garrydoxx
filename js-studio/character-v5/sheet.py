from PIL import Image
im=Image.new("RGB",(1260,960))
for j,f in enumerate([0,39,71,90,110,133,158,181,203,235,266,307,342,356,375,401,433,457,481,515,545]):
 im.paste(Image.open('frames/%03d.jpg'%f).resize((180,320)),(j%7*180,j//7*320))
im.save('board.jpg',quality=95)

