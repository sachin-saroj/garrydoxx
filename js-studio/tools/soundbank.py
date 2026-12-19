"""Pinned audio-only library. No archive code is executed. Cache stays outside Git."""
import argparse, csv, hashlib, json, random, re, subprocess, urllib.request, urllib.parse, zipfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

ROOT=Path(__file__).resolve().parents[1]
CACHE=ROOT/'runs'/'soundbank'
SFX='Robj1925/free-sfx-library/813cc8a0956de622a273504a2d173e1462894e3b'
MUSIC='SoundSafari/CC0-1.0-Music/655388f987eacf6d08d73080fcc3e727f267bfde'
EXT={'.wav','.ogg','.mp3','.flac','.m4a','.aiff'}

def catalogue():
    with (ROOT/'catalogue'/'audio.csv').open(encoding='utf8') as f:
        return list(csv.DictReader(f))

def file(a):
    ext=Path(a['path']).suffix.lower()
    if ext not in EXT or not re.fullmatch('[0-9a-f]{40}|[0-9a-f]{64}',a['hash']):
        raise ValueError('Invalid asset')
    return CACHE/(a['hash']+ext)

def verified(a,b):
    if len(a['hash'])==64:
        return hashlib.sha256(b).hexdigest()==a['hash']
    return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==a['hash']

def install(a,data):
    if not verified(a,data): raise ValueError('Mismatch '+a['path'])
    p=file(a)
    tmp=p.with_suffix('.part')
    tmp.write_bytes(data)
    tmp.replace(p)

def fetch(a):
    p=file(a)
    if p.exists() and verified(a,p.read_bytes()):return True
    url='https://raw.githubusercontent.com/'+(MUSIC if a['source']=='freepd' else SFX)+'/'+urllib.parse.quote(a['path'])
    try:
        with urllib.request.urlopen(url,timeout=65) as f:install(a,f.read(100_000_000))
        return True
    except Exception as e:
        print('Unavailable',a['path'],e,flush=True)
        return False

def unpack(path,items):
    with zipfile.ZipFile(path) as z:
        names={i.filename.partition('/')[2]:i for i in z.infolist() if i.file_size<100_000_000}
        for a in items:
            if a['source']=='freepd':continue
            install(a,z.read(names[a['path']]))

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('mode',choices=['list','fetch','check','unpack','pick','record'])
    ap.add_argument('--seed-bank',action='store_true')
    ap.add_argument('--kind',choices=['music','fx','ambience'])
    ap.add_argument('--query',default='')
    ap.add_argument('--archive',type=Path)
    ap.add_argument('--limit',type=int)
    ap.add_argument('--cues',type=Path)
    ap.add_argument('--history',type=Path,default=CACHE/'history.json',help='JSON list of used asset hashes, most recent last')
    args=ap.parse_args()
    CACHE.mkdir(parents=True,exist_ok=True)
    items=[a for a in catalogue() if (not args.kind or args.kind==a['kind']) and any(q.lower() in a['path'].lower() for q in args.query.split('|'))]
    items=list({a['hash']:a for a in items}.values())
    if args.seed_bank:
        selected=set(json.loads((ROOT/'catalogue'/'studio-bank.json').read_text())['assets'])
        items=[a for a in items if a['hash'] in selected]
    if args.mode=='record':
        if not args.cues:ap.error('Supply the actual final cue sheet with --cues')
        keys=list(dict.fromkeys(x['hash'] for x in json.loads(args.cues.read_text(encoding='utf8'))))
        selected=[a for a in items if a['hash'] in keys]
        if not keys or {a['hash'] for a in selected}!=set(keys) or not all(verified(a,file(a).read_bytes()) for a in selected):
            raise ValueError('Missing asset or failed integrity check')
        recent=json.loads(args.history.read_text()) if args.history.exists() else []
        if recent[-len(keys):]!=keys:args.history.write_text(json.dumps(recent+keys))
        print('Logged',len(keys),'distinct assets')
        return
    if args.mode=='pick':
        if not args.query or not args.history:ap.error('Specify story terms and usage history')
        recent=json.loads(args.history.read_text()) if args.history.exists() else []
        valid=set(json.loads((CACHE/'verified.json').read_text())['assets'])
        items=[a for a in items if a['hash'] in valid and a['hash'] not in recent[-60:] and file(a).exists()]
        random.SystemRandom().shuffle(items)
        if not items:raise SystemExit('No unused match. Change terms or use silence.')
    items=items[:args.limit]
    if args.mode=='unpack':unpack(args.archive,items)
    elif args.mode=='fetch':
        with ThreadPoolExecutor(5) as pool:
            ok=sum(pool.map(fetch,items))
        print('Verified',ok,'of',len(items))
        if ok!=len(items):raise SystemExit(1)
    elif args.mode=='check':
        good=sum(file(a).exists() and verified(a,file(a).read_bytes()) for a in items)
        print('Verified',good,'of',len(items))
        if good!=len(items):raise SystemExit(1)
    else:
        for a in items[:args.limit or 12]:print(a['path'],file(a))
if __name__=='__main__':main()
