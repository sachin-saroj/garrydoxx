"""Mix approved cue selections to a new AAC, with measured speech-driven ducking."""
import argparse,json,math,subprocess as sp,re
from pathlib import Path
from soundbank import CACHE,catalogue,file,verified

def seconds(path):
    value=float(sp.check_output(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=duration','-of','csv=p=0',path]))
    if not math.isfinite(value) or value<=0: raise ValueError('Unknown audio duration')
    return value

def run(voice,cues,out):
    if out.exists() or out.suffix!='.m4a':raise ValueError('Choose a fresh .m4a path')
    duration=seconds(voice)
    lengths={}
    beds,events=[],[]
    tracks=json.loads(cues.read_text(encoding='utf8'))
    if not isinstance(tracks,list) or not tracks:raise ValueError('Supply selected cues')
    bank={a['hash']:a for a in catalogue()}
    recent=json.loads((CACHE/'history.json').read_text())[-60:] if (CACHE/'history.json').exists() else []
    valid=set(json.loads((CACHE/'verified.json').read_text())['assets'])
    inputs=['-i',str(voice)]
    filters=['[0:a:0]aresample=48000,aformat=channel_layouts=stereo,asplit=2[narr][control]']
    for i,c in enumerate(tracks,1):
        key=c['hash'];a=bank[key];path=file(a)
        if key in recent or key not in valid or not verified(a,path.read_bytes()):raise ValueError('Recent or unverified asset '+key)
        if not all(c.get(k,'').strip() for k in ['licence','attribution','reason']):raise ValueError('Missing rights or cue reason')
        frame=c['frame'];gain=c['gain'];length=c['seconds'];seek=c.get('seek',0)
        if not (type(frame)==int and 0<=frame<duration*30 and -60<=gain<=-3 and 0<length<=duration+.04 and math.isfinite(seek) and seek>=0):raise ValueError('Invalid cue')
        if key not in lengths: lengths[key]=seconds(path)
        if seek+length>lengths[key]+1e-6 or frame/30+length>duration+1e-6:
            raise ValueError('Cue exceeds source or narration duration: '+key)
        (events if a['kind']=='fx' else beds).append(f'[c{i}]')
        inputs+=['-ss',str(seek),'-t',str(length),'-i',str(path)]
        delay=round(frame*1000/30)
        fade=min(length*.24,.32)
        filters.append(f'[{i}:a:0]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,afade=t=out:st={length-fade}:d={fade},volume={gain}dB,adelay={delay}:all=1[c{i}]')
    def bus(parts,name):
        filters.append(''.join(parts)+f'amix=inputs={len(parts)}:normalize=0,apad=whole_dur={duration}[{name}]')
    mix=['[narr]']
    if beds:
        bus(beds,'score')
        filters.append('[score][control]sidechaincompress=threshold=0.038:ratio=5:attack=10:release=240[duck]')
        mix.append('[duck]')
    else:
        filters.append('[control]anullsink')
    if events:
        bus(events,'events')
        mix.append('[events]')
    filters.append(''.join(mix)+f'amix=inputs={len(mix)}:duration=first:normalize=0,loudnorm=I=-14:TP=-2:LRA=9')
    cmd=['ffmpeg','-nostdin','-hide_banner',*inputs,'-filter_complex',';'.join(filters)]
    first=sp.run(cmd[:-1]+[cmd[-1]+':print_format=json','-f','null','-'],capture_output=True,check=True)
    m=json.loads(re.findall(r'\{[^{}]+\}',first.stderr.decode(errors='replace'))[-1])
    cmd[-1]+=':measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**m)
    sp.run(cmd+['-loglevel','error','-ar','48000','-t',str(duration),'-c:a','aac','-b:a','192k','-n',str(out)],check=True)
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    for name in ['voice','cues','out']:ap.add_argument(name,type=Path)
    a=ap.parse_args()
    run(a.voice,a.cues,a.out)
