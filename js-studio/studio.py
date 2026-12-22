"""GarryDoxx JS launcher. One renderer, no fallback. Never publishes."""
from pathlib import Path
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile
from PIL import Image

ROOT = Path(__file__).resolve().parent
ENGINE = 'garrydoxx-js-webgl-1'
ALLOWED_LIB_EXTS = {'.js', '.mjs', '.json', '.png', '.jpg', '.jpeg', '.svg', '.woff2', '.glb'}


def need(ok, msg):
    if not ok:
        raise SystemExit('BLOCKED: ' + msg)


def sha(p):
    h = hashlib.sha256()
    with Path(p).open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
        return h.hexdigest()


def dir_hashes(base: Path, exts=ALLOWED_LIB_EXTS):
    out = {}
    if not base.is_dir():
        return out
    for p in sorted(base.rglob('*')):
        if p.is_file() and p.suffix.lower() in exts:
            rel = p.relative_to(base).as_posix()
            out[rel] = sha(p)
    return out


def validate():
    m = json.loads((ROOT / 'baseline.json').read_text(encoding='utf-8'))
    need(m['engine'] == ENGINE, 'unknown engine')
    for k, h in m['source'].items():
        f = (ROOT / 'pilot' / k).resolve()
        need(f.is_relative_to(ROOT / 'pilot') and f.is_file() and sha(f) == h, 'missing or altered pilot ' + k)
    need(shutil.which('node') and shutil.which('ffmpeg') and shutil.which('ffprobe'), 'missing Node, FFmpeg, or ffprobe')
    need(Path(os.environ.get('CHROME', 'C:/Program Files/Google/Chrome/Application/chrome.exe')).is_file(),
         'set CHROME to your installed Chrome')
    return m


def safe_rmtree(path: Path, retries: int = 8, delay: float = 0.25):
    import time
    for attempt in range(retries):
        if not path.exists():
            return
        try:
            shutil.rmtree(path)
            return
        except PermissionError:
            if attempt == retries - 1:
                raise
            time.sleep(delay)


def safe_replace_dir(stage_dir: Path, cp_dir: Path):
    import time
    old_dir = cp_dir.parent / f'.old_{cp_dir.name}_{os.getpid()}'
    if old_dir.exists():
        safe_rmtree(old_dir)
    if cp_dir.exists():
        for attempt in range(8):
            try:
                cp_dir.rename(old_dir)
                break
            except PermissionError:
                if attempt == 7:
                    safe_rmtree(cp_dir)
                else:
                    time.sleep(0.25)
    for attempt in range(10):
        try:
            stage_dir.rename(cp_dir)
            break
        except PermissionError:
            if attempt == 9:
                # OneDrive lock fallback: copy validated stage into cp_dir
                shutil.copytree(stage_dir, cp_dir, dirs_exist_ok=True)
                try:
                    safe_rmtree(stage_dir)
                except PermissionError:
                    pass
            else:
                time.sleep(0.35)
    if old_dir.exists():
        try:
            safe_rmtree(old_dir)
        except PermissionError:
            pass


def verify_jpeg(path: Path, expected_size: tuple[int, int]) -> bool:
    if not path.is_file():
        return False
    try:
        data = path.read_bytes()
        if len(data) < 256 or not data.startswith(b'\xff\xd8') or not data.endswith(b'\xff\xd9'):
            return False
        with Image.open(path) as im:
            im.verify()
        with Image.open(path) as im:
            return im.size == expected_size
    except Exception:
        return False


def adapt_runtime(folder: Path, start_frame: int, end_frame: int, total_frames: int,
                  width: int, height: int, extra_files: list[str], episode_mode: bool):
    """Operate only on the temporary validated copy. Leave pilot hashes unchanged."""
    def change(name, old, new):
        file = folder / name
        src = file.read_text(encoding='utf8')
        need(src.count(old) == 1, 'runtime incompatibility ' + name)
        file.write_text(src.replace(old, new), encoding='utf8')

    shot_len = end_frame - start_frame + 1
    change('render.mjs', '[0-9]{3}', '[0-9]{3,}')
    change('render.mjs', '240000', str(max(240000, 1500 * shot_len)))
    extra_list = ','.join(json.dumps(x) for x in ['film.js', 'capture.js'] + extra_files)
    change('render.mjs', "'film.js',", extra_list + ',')
    if extra_files:
        # Add mime types for textures/json/svg/woff2 if served via lib/ or assets/
        change(
            'render.mjs',
            "const types={html:'text/html',js:'text/javascript',m4a:'audio/mp4'}",
            "const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',json:'application/json',"
            "png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',glb:'model/gltf-binary',m4a:'audio/mp4'}"
        )
    if width != 810 or height != 1440:
        change('index.html', 'width=810 height=1440', f'width={width} height={height}')
        scale = width / 540
        cast = folder / 'cast.js'
        cast_src = cast.read_text(encoding='utf8')
        if 'c.scale(1.5,1.5)' in cast_src:
            cast.write_text(cast_src.replace('c.scale(1.5,1.5)', f'c.scale({scale},{scale})'), encoding='utf8')
    change('index.html', "import('./film.js')", "import('./capture.js')")
    capture = (ROOT / 'capture.js').read_text(encoding='utf8')
    capture = (
        capture.replace('START_FRAME', str(start_frame))
        .replace('END_FRAME', str(end_frame))
        .replace('TOTAL_FRAMES', str(total_frames))
        .replace('CAPTURE_WIDTH', str(width))
        .replace('CAPTURE_HEIGHT', str(height))
    )
    (folder / 'capture.js').write_text(capture, encoding='utf8')


def resolve_shots(config: dict, count: int, chunk_size: int) -> list[dict]:
    raw = config.get('shots')
    if raw is None:
        shots = []
        idx = 0
        for s in range(0, count, chunk_size):
            e = min(count - 1, s + chunk_size - 1)
            shots.append({'id': f'shot_{idx:03d}', 'start': s, 'end': e})
            idx += 1
        return shots
    need(isinstance(raw, list) and len(raw) > 0, 'shots must be a non-empty list')
    shots = []
    seen_ids = set()
    cursor = 0
    for item in raw:
        sid = str(item.get('id', ''))
        need(re.fullmatch(r'[a-zA-Z0-9_-]{1,40}', sid) and sid not in seen_ids, f'invalid or duplicate shot id {sid}')
        seen_ids.add(sid)
        s = item.get('start')
        e = item.get('end')
        need(type(s) is int and type(e) is int and s == cursor and s <= e < count, f'non-contiguous shot range {sid}')
        shots.append({'id': sid, 'start': s, 'end': e})
        cursor = e + 1
    need(cursor == count, f'shots end at {cursor - 1}, expected {count - 1}')
    return shots


def episode_source_hashes(source: Path, m_source: dict) -> dict:
    ep_hashes = {f: sha(source / f) for f in m_source}
    for sub in ('assets', 'modules'):
        sdir = source / sub
        if sdir.is_dir():
            for p in sorted(sdir.rglob('*')):
                if p.is_file() and p.suffix.lower() in ALLOWED_LIB_EXTS:
                    ep_hashes[p.relative_to(source).as_posix()] = sha(p)
    return ep_hashes


def v6_files():
    base=ROOT/'character-v6'
    return [p.relative_to(base).as_posix() for p in sorted((base/'cast').glob('*.js'))]+[
        'physical.mjs','lived.mjs','acting.mjs','roles.mjs','actor.mjs','nandu.mjs','contact.mjs','cinema.mjs','stage.mjs','dimension.mjs','wardrobe.mjs','art.mjs','world.mjs','direct.mjs','direction.mjs','blocking.mjs','shop.mjs']


def copy_episode_tree(source: Path, dest: Path, m_source: dict) -> list[str]:
    extra_files = []
    for f in m_source:
        (dest / f).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source / f, dest / f)
    for sub in ('assets', 'modules'):
        sdir = source / sub
        if sdir.is_dir():
            for p in sorted(sdir.rglob('*')):
                if p.is_file() and p.suffix.lower() in ALLOWED_LIB_EXTS:
                    rel = p.relative_to(source).as_posix()
                    target = dest / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(p, target)
                    extra_files.append(rel)
    lib_dir = ROOT / 'lib'
    for rel in dir_hashes(lib_dir):
        target = dest / 'lib' / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(lib_dir / rel, target)
        extra_files.append('lib/' + rel)
    for rel in v6_files():
        target=dest/'lib/v6'/rel
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes((ROOT/'character-v6'/rel).read_bytes().replace(b"'./three.module.js'",b"'../../vendor/three.module.js'"))
        extra_files.append('lib/v6/'+rel)
    tex_dir = ROOT / 'assets' / 'textures'
    for rel in dir_hashes(tex_dir):
        target = dest / 'assets' / 'textures' / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(tex_dir / rel, target)
        extra_files.append('assets/textures/' + rel)
    return extra_files


def checkpoint_valid(cp_dir: Path, key: str, start: int, end: int, expected_size: tuple[int, int]) -> bool:
    manifest_p = cp_dir / 'manifest.json'
    audit_p = cp_dir / 'audit.json'
    frames_dir = cp_dir / 'frames'
    if not (manifest_p.is_file() and audit_p.is_file() and frames_dir.is_dir()):
        return False
    try:
        man = json.loads(manifest_p.read_text(encoding='utf-8'))
        if man.get('key') != key:
            return False
        audit = json.loads(audit_p.read_text(encoding='utf-8'))
        samples = audit.get('samples', [])
        if [s.get('f') for s in samples] != list(range(start, end + 1)):
            return False
        for f in range(start, end + 1):
            fp = frames_dir / f'{f:03d}.jpg'
            if not verify_jpeg(fp, expected_size):
                return False
        return True
    except Exception:
        return False


def render_shot(source: Path, m_source: dict, audio_path: Path | None, shot: dict, count: int,
                width: int, height: int, episode_mode: bool, out_frames: Path) -> dict:
    start, end = shot['start'], shot['end']
    shot_len = end - start + 1
    with tempfile.TemporaryDirectory(prefix=f'gd-js-{shot["id"]}-') as tmp:
        project = Path(tmp)
        extra_files = copy_episode_tree(source, project, m_source)
        if audio_path:
            shutil.copyfile(audio_path, project / 'sound.m4a')
        else:
            (project / 'sound.m4a').touch()
        adapt_runtime(project, start, end, count, width, height, extra_files, episode_mode)
        subprocess.run(
            ['node', 'render.mjs', 'movie', 'frames'],
            cwd=project,
            check=True,
            timeout=max(260, shot_len * 3 + 60),
        )
        frames = project / 'frames'
        expect = [f'{i:03d}.jpg' for i in range(start, end + 1)]
        names = sorted((p.name for p in frames.glob('*.jpg')), key=lambda x: int(x[:-4]))
        need(names == expect, f'incomplete frame sequence in {shot["id"]}')
        for n in names:
            need(verify_jpeg(frames / n, (width, height)), f'corrupt JPEG {n} in {shot["id"]}')
        audit = json.loads((frames / 'audit.json').read_text(encoding='utf-8'))
        need([s['f'] for s in audit['samples']] == list(range(start, end + 1)),
             f'incomplete renderer trace in {shot["id"]}')
        out_frames.mkdir(parents=True, exist_ok=True)
        for n in names:
            shutil.copyfile(frames / n, out_frames / n)
        return audit


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('mode', choices=['check', 'proof', 'pilot', 'new', 'preview', 'episode'])
    cli.add_argument('--episode')
    cli.add_argument('--audio', type=Path)
    cli.add_argument('--out', type=Path)
    cli.add_argument('--resume', action='store_true', help='Resume interrupted episode/preview render from checkpoints')
    cli.add_argument('--chunk-size', type=int, default=150, help='Default frames per shot checkpoint when episode.json omits shots')
    cli.add_argument('--no-checkpoints', action='store_true', help='Disable shot checkpoint reuse')
    a = cli.parse_args()
    m = validate()
    if a.mode in ('check','new','preview','episode'):
        from tools.studio_revision import verify
        try:
            print(verify(ROOT, ENGINE, v6_files()))
        except (ValueError, OSError) as error:
            raise SystemExit('BLOCKED: '+str(error)) from None
    print('Renderer:', ENGINE, flush=True)
    if a.mode == 'check':
        return

    source = ROOT / 'pilot'
    episode = a.mode == 'episode'
    preview = a.mode == 'preview'
    count = 225
    seed = 164
    config = {}

    if a.mode in ['new', 'preview', 'episode']:
        need(re.fullmatch('[a-z0-9][a-z0-9-]{1,55}', a.episode or ''), 'supply a fresh episode slug')
        ep = ROOT / 'episodes' / a.episode
        need(ep.resolve() == ep, 'episode path redirected')
        if a.mode == 'new':
            need(not ep.exists() or all(x.name in {'plan.json','RESEARCH_EVIDENCE.md','preview_qa','assets'} for x in ep.iterdir()), 'Refusing to replace existing episode')
            ep.mkdir(parents=True, exist_ok=True)
            for f in m['source']:
                if f in ['film.js', 'market.js']:
                    continue
                dest = ep / f
                dest.parent.mkdir(exist_ok=True)
                if f == 'cast.js':
                    dest.write_text("// world-review-v1\nexport {cast,signature,stride,handoff} from './lib/v6/acting.mjs'\nexport {createGrip,challengeOffset,shoulderFromCard} from './lib/grip3d.js'\nexport {targets} from './lib/v6/contact.mjs'\nexport {world,lightShot,scatter} from './lib/v6/world.mjs'\nexport {artDepartment} from './lib/v6/art.mjs'\nexport {perform,grasp,choreography,performance,sequence,extras,atmosphere,blendTarget,plantStep,flight,impact} from './lib/v6/direct.mjs'\nexport {inkVolume} from './lib/v6/dimension.mjs'\nexport {lightStage,cameraRail} from './lib/v6/stage.mjs'\nexport {follow,rim,optics} from './lib/v6/cinema.mjs'\n", encoding='utf8')
                else:
                    shutil.copyfile(source / f, dest)
            (ep / 'episode.json').write_text(
                json.dumps(dict(engine=ENGINE, direction_version=2, slug=a.episode, frames=225, fps=30, seed=164, worlds={}, opening={}, performance={}, grips=[], spatialGrips=[]), indent=2),
                encoding='utf-8',
            )
            print('Use inkVolume for every actor. Read character-v6/bell.mjs and PERFORMANCE.md. Declare opening, performance per shot and runtime performanceTrace before episode rendering.')
            print('Before rendering, declare grips in episode.json as [actor, firstFrame, lastFrame] entries. Use [] for scenes without grips. See ENSEMBLE.md.')
            print('Plan worlds and return camera focus evidence per WORLD.md before episode encoding.')
            print('Created', ep, 'Author film.js and market.js for this story before preview.')
            return
        source = ep
        from tools.production_lock import before,check_trace,key
        try:
            creative=before(ep,episode)
        except (ValueError,OSError,KeyError,TypeError) as e:
            raise SystemExit(f'BLOCKED: {e}') from None
        need(all((ep/name).is_file() for name in ('film.js','market.js','cast.js')),
             'Author film.js and market.js with the V6 cast.js before preview')
        config = json.loads((ep / 'episode.json').read_text(encoding='utf-8'))
        from tools.world_review import validate as validate_world
        from tools.world_review import LEGACY
        from tools.delivery_guard import preflight
        if config.get('slug') not in LEGACY:
            preflight(ep)
        validate_world(config)
        count = config.get('frames')
        seed = config.get('seed', 164)
        need(
            config.get('engine') == ENGINE
            and config.get('slug') == a.episode
            and config.get('fps') == 30
            and type(count) is int
            and count > 0
            and type(seed) is int,
            'invalid episode configuration',
        )
        need(episode or count == 225, 'use episode for variable lengths')
        for f in m['source']:
            obj = ep / f
            need(obj.resolve() == obj and obj.is_file(), 'missing or redirected ' + f)
            if f in ['market.js', 'film.js']:
                need(sha(obj) != m['source'][f], 'replace pilot choreography and set')
            elif f != 'cast.js':
                need(sha(obj) == m['source'][f], 'unverified runtime ' + f)
        need(a.audio, 'supply a duration-matched AAC mix')

    if a.audio:
        need(a.audio.is_file() and a.audio.suffix.lower() == '.m4a', 'supply an m4a file')
        if a.mode not in ('preview', 'episode'):
            need(sha(a.audio) == m['audio'], 'different pilot audio')
        meta = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(a.audio)]))['streams']
        need(len(meta) == 1 and meta[0]['codec_name'] == 'aac' and abs(float(meta[0]['duration']) - count / 30) < 1 / 30, 'audio mismatch')

    need(a.out is not None, 'use --out with an output directory')
    out = a.out.resolve()
    if (episode or preview) and 'final' in {part.lower() for part in out.parts}:
        raise SystemExit('Render a review candidate outside final. Use tools/delivery_guard.py after inspection.')
    if a.resume and (episode or preview):
        out.mkdir(parents=True, exist_ok=True)
    else:
        need(not out.exists(), 'use --out with a fresh directory (or pass --resume for episode/preview)')
        out.mkdir(parents=True)

    # Immutable proof / pilot path
    if not (episode or preview):
        with tempfile.TemporaryDirectory(prefix='gd-js-') as tmp:
            project = Path(tmp)
            for f in m['source']:
                (project / f).parent.mkdir(exist_ok=True)
                shutil.copyfile(source / f, project / f)
            if a.audio:
                shutil.copyfile(a.audio, project / 'sound.m4a')
            else:
                (project / 'sound.m4a').touch()
            subprocess.run(['node', 'render.mjs', 'proof' if a.mode == 'proof' else 'movie', 'frames'],
                           cwd=project, check=True, timeout=max(260, count + 40))
            frames = project / 'frames'
            names = sorted((p.name for p in frames.glob('*.jpg')), key=lambda x: int(x[:-4]))
            expect = [f'{i:03d}.jpg' for i in [0, 32, 56, 77, 103, 130, 156, 192, 220]] if a.mode == 'proof' else [f'{i:03d}.jpg' for i in range(count)]
            need(names == expect, 'incomplete frame sequence')
            diff = [f for f in names if sha(frames / f) != m['hashes'][f]]
            audit = json.loads((frames / 'audit.json').read_text(encoding='utf-8'))
            need([s['f'] for s in audit['samples']] == [int(f[:-4]) for f in expect], 'incomplete renderer trace')
            shutil.copyfile(frames / 'audit.json', out / 'audit.json')
            for n in names:
                if int(n[:-4]) in (count - 1, count // 2) or int(n[:-4]) in (0, 32, 56, 77, 103, 130, 156, 192, 220):
                    shutil.copyfile(frames / n, out / n)
            report = dict(engine=ENGINE, renderer=audit['renderer'], frames=len(names),
                          audio=bool(a.audio), artistic='REVIEW', mode=a.mode, changed_pilot_frames=diff)
            if a.mode != 'proof':
                args = ['ffmpeg', '-v', 'error', '-xerror', '-n', '-framerate', '30', '-i', str(frames / '%03d.jpg')]
                if a.audio:
                    args += ['-i', str(project / 'sound.m4a'), '-c:a', 'copy']
                movie = out / 'preview.mp4'
                subprocess.run(args + ['-t', str(count / 30), '-pix_fmt', 'yuv420p', '-c:v', 'libx264',
                                       '-crf', '15', '-threads', '6', '-preset', 'fast', '-movflags', '+faststart', str(movie)],
                               check=True)
                subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(movie), '-f', 'null', '-'], check=True)
                report['movie_sha256'] = sha(movie)
            (out / 'run.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
            print(report['renderer'], len(names), 'frames')
            need(not diff, 'pixel regression or machine variation. Inspect output before adoption.')
        return

    # Episode & Preview shot-wise checkpointed pipeline
    width, height = (1080, 1920) if episode else (810, 1440)
    need(isinstance(config.get('grips'),list), 'Declare grips before rendering. See ENSEMBLE.md for the required trace format.')
    if config.get('direction_version') in (1,2):
        directed=json.loads((ep/'plan.json').read_text(encoding='utf-8-sig'))['shots']
        # Convert exclusive authoring ends to inclusive capture bounds, including a partial preview.
        config['shots']=[dict(id=s.get('id',f'beat_{j:03d}'),start=s['at'],end=min(count,s['end'])-1)
                         for j,s in enumerate(directed) if s['at']<count]
    shots = resolve_shots(config, count, max(30, a.chunk_size))
    if episode and config.get('slug') not in LEGACY:
        note = ROOT / (a.episode.split('-')[0].upper()+'-REVIEW.md')
        if note.is_file():
            print('Read current shot corrections:',note,flush=True)
        plan = config.get('performance')
        need(isinstance(plan,dict) and plan and config.get('opening',{}).get('mode') in ('original','pinned'),
             'Before episode rendering declare opening and performance in episode.json. See PERFORMANCE.md. Preview remains available.')
        for sh in config.get('shots',[]):
            spec=plan.get(sh['id'],{})
            need(spec.get('type') in ('acting','prop','transfer','hold') and type(spec.get('peak')) is int
                 and sh['start']<=spec['peak']<=sh['end'], 'Plan action and peak for '+sh['id']+' in PERFORMANCE.md')
    audio_hash = sha(a.audio)
    from itertools import groupby
    from tools.performance import fingerprint, digest, action
    from tools.shot_scan import inspect as inspect_motion
    src_digest = fingerprint(source)
    ep_hashes = episode_source_hashes(source, m['source'])
    if not config.get('performance'):
        print('REVIEW ONLY: missing performance plan. See PERFORMANCE.md. Delivery disabled.', flush=True)

    def diagnose(rows):
        from tools.shot_life import inspect_shot
        for name, group in groupby(rows, key=lambda row: row['shot']):
            seq=list(group)
            authored=next(s for s in directed if s['at']<=seq[0]['f']<s['end'])
            inspect_shot(authored,seq)
        summary = inspect_motion(rows)
        print('Shot evidence', rows[0]['shot'], summary, flush=True)
        if config.get('performance') and episode:
            for name, block in groupby(rows, key=lambda row: row['shot']):
                seq=list(block)
                if any(s['id']==name and s['start']==seq[0]['f'] and s['end']==seq[-1]['f'] for s in shots):
                    action({**config, 'performance':{name:config['performance'][name]}, 'frames':len(seq)}, seq, start=seq[0]['f'])
    lib_hashes = dir_hashes(ROOT / 'lib')
    lib_hashes.update({'v6/'+rel:sha(ROOT/'character-v6'/rel) for rel in v6_files()})
    lib_hashes['capture']=sha(ROOT/'capture.js')
    tex_hashes = dir_hashes(ROOT / 'assets' / 'textures')
    for k, v in tex_hashes.items():
        lib_hashes['textures/' + k] = v

    cp_root = out / 'checkpoints'
    cp_root.mkdir(parents=True, exist_ok=True)
    all_samples = []
    reused_shots = 0
    rendered_shots = 0
    gpu_renderer = 'unknown'

    with tempfile.TemporaryDirectory(prefix='gd-ep-assemble-') as assemble_tmp:
        assembled = Path(assemble_tmp) / 'frames'
        assembled.mkdir(parents=True)

        for shot in shots:
            sid, start, end = shot['id'], shot['start'], shot['end']
            cp_payload = json.dumps({
                'engine': ENGINE,
                'slug': a.episode,
                'fps': 30,
                'seed': seed,
                'width': width,
                'height': height,
                'shot': sid,
                'start': start,
                'end': end,
                'episode_hashes': ep_hashes,
                'lib_hashes': lib_hashes,
                'audio_sha256': audio_hash,
            }, sort_keys=True)
            cp_key = hashlib.sha256(cp_payload.encode('utf-8')).hexdigest()
            cp_dir = cp_root / sid

            if not a.no_checkpoints and checkpoint_valid(cp_dir, cp_key, start, end, (width, height)):
                audit = json.loads((cp_dir / 'audit.json').read_text(encoding='utf-8'))
                validate_world(config, audit['samples'])
                diagnose(audit['samples'])
                gpu_renderer = audit.get('renderer', gpu_renderer)
                for f in range(start, end + 1):
                    fname = f'{f:03d}.jpg'
                    shutil.copyfile(cp_dir / 'frames' / fname, assembled / fname)
                all_samples.extend(audit['samples'])
                reused_shots += 1
                print(f'Checkpoint HIT {sid} [{start}-{end}] ({cp_key[:10]})', flush=True)
                continue

            # Render shot to staging, validate, then promote atomically
            stage_dir = cp_root / f'.tmp_{sid}_{os.getpid()}'
            if stage_dir.exists():
                safe_rmtree(stage_dir)
            stage_dir.mkdir(parents=True)
            audit = render_shot(source, m['source'], a.audio, shot, count, width, height, episode, stage_dir / 'frames')
            validate_world(config, audit['samples'])
            diagnose(audit['samples'])
            gpu_renderer = audit.get('renderer', gpu_renderer)
            (stage_dir / 'audit.json').write_text(json.dumps(audit), encoding='utf-8')
            (stage_dir / 'manifest.json').write_text(json.dumps({
                'key': cp_key, 'shot': sid, 'start': start, 'end': end,
                'width': width, 'height': height, 'seed': seed
            }, indent=2), encoding='utf-8')
            safe_replace_dir(stage_dir, cp_dir)
            for f in range(start, end + 1):
                fname = f'{f:03d}.jpg'
                shutil.copyfile(cp_dir / 'frames' / fname, assembled / fname)
            all_samples.extend(audit['samples'])
            rendered_shots += 1
            print(f'Checkpoint SAVED {sid} [{start}-{end}] ({cp_key[:10]})', flush=True)

        # Verify contiguous boundaries, first/last frames, and full trace before encoding
        expect = [f'{i:03d}.jpg' for i in range(count)]
        names = sorted((p.name for p in assembled.glob('*.jpg')), key=lambda x: int(x[:-4]))
        need(names == expect, 'assembled frame sequence mismatch')
        need(verify_jpeg(assembled / expect[0], (width, height)), 'first frame corrupt')
        need(verify_jpeg(assembled / expect[-1], (width, height)), 'last frame corrupt')
        need([s['f'] for s in all_samples] == list(range(count)), 'incomplete assembled renderer trace')

        need(src_digest==fingerprint(source) and sha(a.audio)==audio_hash, 'Inputs changed during render. Resume with stable sources.')
        if episode and config.get('performance'):
            action(config, all_samples)
        from tools.visual_gate import assess
        (out/'direction-review.json').write_text(json.dumps(assess(all_samples),indent=2))
        check_trace(all_samples)
        from tools.visual_gate import verify_world
        verify_world(directed,all_samples)
        from tools.shot_life import verify as verify_life
        verify_life(directed,all_samples)
        need(key(ep)==creative,'Creative inputs changed while rendering')
        # Copy representative stills & audit.json
        (out / 'audit.json').write_text(json.dumps({'renderer': gpu_renderer, 'samples': all_samples}), encoding='utf-8')
        from tools.world_review import verify as verify_world
        verify_world(config, all_samples, assembled, out)
        from tools.verify_cast import verify
        result = verify(out / 'audit.json', ep / 'episode.json')
        (out / 'cast-review.json').write_text(json.dumps(result, indent=2), encoding='utf8')
        key_indices = {0, count - 1, count // 2, 32, 56, 77, 103, 130, 156, 192, 220}
        for sh in shots:
            key_indices.add(sh['start'])
            key_indices.add(sh['end'])
        key_indices.update(s['peak'] for s in config.get('performance',{}).values())
        key_indices.update(i for i,row in enumerate(all_samples) if i and row.get('shot')!=all_samples[i-1].get('shot'))
        for idx in sorted(i for i in key_indices if 0 <= i < count):
            fname = f'{idx:03d}.jpg'
            shutil.copyfile(assembled / fname, out / fname)

        # Atomic encode to temporary movie, verify full decode & stream counts, then promote
        movie_name = 'candidate.mp4' if episode else 'preview.mp4'
        movie_tmp = out / f'.{movie_name}.tmp.mp4'
        movie_final = out / movie_name
        if movie_tmp.exists():
            movie_tmp.unlink()
        args = ['ffmpeg', '-v', 'error', '-xerror', '-y', '-framerate', '30', '-i', str(assembled / '%03d.jpg'),
                '-i', str(a.audio), '-c:a', 'copy',
                '-t', str(count / 30), '-pix_fmt', 'yuv420p', '-c:v', 'libx264',
                '-crf', '15', '-threads', '6', '-preset', 'fast', '-movflags', '+faststart', str(movie_tmp)]
        subprocess.run(args, check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', str(movie_tmp), '-f', 'null', '-'], check=True)

        streams = json.loads(subprocess.check_output(
            ['ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-of', 'json', str(movie_tmp)]
        ))['streams']
        v = next(x for x in streams if x['codec_type'] == 'video')
        track = next(x for x in streams if x['codec_type'] == 'audio')
        need((v['width'], v['height'], v['r_frame_rate'], int(v['nb_read_frames'])) == (width, height, '30/1', count),
             'invalid output frames')
        need(abs(float(track['duration']) - count / 30) < 1 / 30, 'encoded audio duration mismatch')

        from tools.film_review import screen_movie
        screen_movie(movie_tmp,out/'motion-review.json')
        os.replace(movie_tmp, movie_final)

        report = {
            'engine': ENGINE,
            'renderer': gpu_renderer,
            'frames': count,
            'fps': 30,
            'width': width,
            'height': height,
            'seed': seed,
            'audio': True,
            'audio_sha256': audio_hash,
            'movie_sha256': sha(movie_final),
            'creative_sha256': creative,
            'source_sha256': src_digest,
            'audit_sha256': digest(out/'audit.json'),
            'slug': a.episode,
            'artistic': 'REVIEW',
            'mode': a.mode,
            'shots': len(shots),
            'reused_shots': reused_shots,
            'rendered_shots': rendered_shots,
        }
        (out / 'run.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
        print(f'{gpu_renderer} {count} frames ({rendered_shots} rendered, {reused_shots} reused)')


if __name__ == '__main__':
    main()
