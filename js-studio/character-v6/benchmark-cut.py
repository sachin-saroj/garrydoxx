"""Encode the 15s CHIK review from the existing mix. No upload or release receipt."""
import sys,subprocess as sp,json
from pathlib import Path
out=Path(sys.argv[1]).resolve()
audio=Path(sys.argv[2]).resolve()
cuts=[(0,127),(137,245),(250,465)]
words=[(17.8,'Kisi bhi'),(18.72,'brand ke'),(19.2,'5 khaali'),(19.86,'packet laao'),(20.38,'Ek CHIK'),(21.18,'bilkul'),(21.72,'FREE!'),(22.78,'Dukaandaar'),(23.48,'hanse'),(24.35,'Kachra'),(24.7,'khareed ke'),(25.24,'ye'),(25.5,'doobega!'),(26.02,'Par'),(26.5,'woh nuksaan'),(27.04,'nahi'),(27.39,'gali ke'),(28.23,'khaali packet'),(29.01,'gin rahe'),(29.41,'the'),(30.07,'Bheed'),(30.43,'har gali'),(30.99,'se kachra'),(31.41,'uthaakar'),(31.85,'CHIK'),(32.37,'do!'),(32.67,'chillaane'),(33.05,'lagi')]
def stamp(x):
 n=round(100*sum(max(0,min(30*(x-17.8),b)-a) for a,b in cuts)/30)
 return '0:00:%02d.%02d'%(n//100,n%100)
ass="""[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Main,Arial Black,58,&H00FFFFFF,&H000000FF,&H00190D18,&H60000000,-1,0,0,0,100,100,0,0,1,5,3,2,20,20,271,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
for (t,w),(end,_) in zip(words,words[1:]+[(33.3,'')]):
 ass+=f'Dialogue: 0,{stamp(t)},{stamp(end)},Main,,0,0,0,,{{\\fscx94\\fscy94\\t(0,65,\\fscx100\\fscy100)}}{w}\n'
(out/'words.ass').write_text(ass,encoding='utf8')
sound=';'.join(f'[1:a]atrim=start_sample={a*1600}:end_sample={b*1600},asetpts=PTS-STARTPTS,afade=in:d=0.004,afade=out:st={(b-a)/30-.005}:d=0.005[x{i}]' for i,(a,b) in enumerate(cuts))+';[x0][x1][x2]concat=n=3:v=0:a=1,loudnorm=I=-14:TP=-1.6:LRA=8[a]'
assert all((out/f'frames/{f:03}.jpg').is_file() for f in range(450))
sp.run(['ffmpeg','-loglevel','error','-y','-framerate','30','-i','frames/%03d.jpg','-i',audio,'-filter_complex',sound,'-map','0:v','-map','[a]','-vf','ass=words.ass','-threads','4','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart','CHIK-Cinema.mp4'],cwd=out,check=True)
