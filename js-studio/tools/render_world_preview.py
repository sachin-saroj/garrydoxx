"""Silent look development only. No approval, episode, or release manifest."""
from pathlib import Path
from datetime import datetime
import argparse, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from tools.visual_gate import grade,verify_world
from tools.production_lock import read,check_trace

def main():
    p=argparse.ArgumentParser()
    p.add_argument('slug',choices='mango jamalpur shanti-kirana dew avalanche'.split())
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    path=ROOT/'episodes'/args.slug/'plan.json'
    plan=read(path)
    if plan.get('visual_rehearsal') is not True or plan.get('slug')!=args.slug:
        raise SystemExit('Only world studies allowed')
    result=grade(plan)
    if result['errors']:raise SystemExit(result)
    out=(args.out or ROOT/'runs'/(args.slug+'-world-'+datetime.now().strftime('%Y%m%d-%H%M%S'))).resolve()
    out.mkdir(parents=True,exist_ok=False)
    print(out,flush=True)
    subprocess.run(['node','bell-test.cjs',out,'world',path],cwd=ROOT/'character-v6',check=True)
    trace=read(out/'world.json')['trace']
    if [r['f'] for r in trace]!=list(range(225)):raise ValueError('Missing frames')
    check_trace(trace)
    verify_world(plan['shots'],trace)
    video=out/'preview.mp4'
    subprocess.run(['ffmpeg','-v','error','-n','-framerate','30','-i',out/'frames'/'%03d.jpg',
        '-frames:v','225','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',video],check=True)
    qa=subprocess.run([sys.executable,ROOT/'tools/preview_hook_qa.py',args.slug,'--rehearsal','--video',video])
    if qa.returncode!=2 or not (out/'world_qa/contact_sheet.jpg').exists():raise SystemExit('Incomplete QA')
    return 2

if __name__=='__main__':sys.exit(main())
