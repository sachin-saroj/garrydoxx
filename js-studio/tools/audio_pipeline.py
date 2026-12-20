"""GarryDoxx JS Studio Audio, SFX, Loudnorm (-14 LUFS / <-1 dBTP) & Caption Sync Pipeline."""
import argparse
import json
import math
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
import numpy as np

JS_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = JS_ROOT.parent
TOOLS_DIR = REPO_ROOT / 'cartoon-short-kit' / 'cartoon-short-kit' / 'tools'
SFX_DIR = JS_ROOT / 'assets' / 'sfx'
MUSIC_DIR = REPO_ROOT / 'cartoon-short-kit' / 'cartoon-short-kit' / 'assets' / 'music'

sys.path.insert(0, str(TOOLS_DIR))
import mix as mix_tool  # noqa: E402

SR = 48000


def load_sfx_index() -> dict:
    man = json.loads((SFX_DIR / 'sfx_manifest.json').read_text(encoding='utf-8'))
    idx = {}
    for item in man:
        idx[item['id'].lower()] = item
        idx[item['name'].lower()] = item
    return idx


def extract_voice_slice(voice_path: Path, start_s: float, end_s: float | None, out_wav: Path) -> float:
    cmd = ['ffmpeg', '-v', 'error', '-y']
    if start_s > 0:
        cmd += ['-ss', f'{start_s:.6f}']
    cmd += ['-i', str(voice_path)]
    if end_s is not None:
        dur = end_s - start_s
        if dur <= 0:
            raise ValueError('end_s must be greater than start_s')
        cmd += ['-t', f'{dur:.6f}']
    cmd += ['-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', str(out_wav)]
    subprocess.run(cmd, check=True)
    with wave.open(str(out_wav), 'rb') as w:
        return w.getnframes() / float(w.getframerate())


def build_sfx_track(cues: list[dict], total_sec: float, out_wav: Path) -> list[dict]:
    sfx_idx = load_sfx_index()
    n = max(1, int(round(total_sec * SR)))
    buf = np.zeros((n, 2), dtype=np.float32)
    used = []
    for cue in cues:
        key = str(cue.get('sfx') or cue.get('id') or '').lower()
        spec = sfx_idx.get(key)
        if not spec:
            raise ValueError(f'Unknown SFX asset: {key}')
        wav_p = SFX_DIR / spec['file']
        with wave.open(str(wav_p), 'rb') as w:
            arr = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        gain = float(cue.get('gain', 0.65))
        pan = max(-1.0, min(1.0, float(cue.get('pan', 0.0))))
        loop = bool(cue.get('loop', False))
        sec = float(cue.get('sec', 0.0))
        if 'dur' in cue and cue['dur'] is not None:
            max_len = max(1, int(float(cue['dur']) * SR))
            if loop and len(arr) > 0:
                reps = math.ceil(max_len / len(arr))
                arr = np.tile(arr, reps)[:max_len]
            else:
                arr = arr[:max_len]
            fade = min(len(arr) // 6, int(0.08 * SR))
            if fade > 0:
                arr = arr.copy()
                arr[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
                arr[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        i0 = max(0, int(round(sec * SR)))
        i1 = min(n, i0 + len(arr))
        if i1 > i0:
            ang = (pan + 1.0) * math.pi / 4.0
            lg, rg = math.cos(ang) * gain, math.sin(ang) * gain
            seg = arr[:i1 - i0]
            buf[i0:i1, 0] += seg * lg
            buf[i0:i1, 1] += seg * rg
            used.append({'id': spec['id'], 'name': spec['name'], 'sec': sec, 'gain': gain, 'pan': pan, 'license': spec['license']})
    buf = np.clip(buf, -0.98, 0.98)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return used


def two_pass_loudnorm(in_wav: Path, out_m4a: Path, target_i: float = -14.0, target_tp: float = -2.6) -> dict:
    # Even out sparse quiet beds vs SFX transients before EBU R128 loudnorm
    pre_filter = 'dynaudnorm=f=120:g=9:p=0.72:m=6:s=4,alimiter=limit=0.70:attack=2:release=40:level=disabled'
    # Pass 1: measure EBU R128 loudness
    p1 = subprocess.run(
        ['ffmpeg', '-v', 'info', '-i', str(in_wav), '-af', f'{pre_filter},loudnorm=I={target_i}:TP={target_tp}:LRA=7:print_format=json', '-f', 'null', '-'],
        capture_output=True, text=True, encoding='utf-8', errors='replace', check=True,
    )
    txt = p1.stderr
    js_start = txt.rfind('{')
    js_end = txt.rfind('}')
    stats = json.loads(txt[js_start:js_end + 1])

    # Pass 2: linear loudness normalization + AAC safety peak limiter
    af = (
        f"{pre_filter},"
        f"loudnorm=I={target_i}:TP={target_tp}:LRA=7:linear=true:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']},"
        f"alimiter=limit=0.70:attack=2:release=40:level=disabled"
    )
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-i', str(in_wav), '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', str(SR), str(out_m4a)],
        check=True,
    )
    # Measure final encoded AAC
    p2 = subprocess.run(
        ['ffmpeg', '-v', 'info', '-i', str(out_m4a), '-af', f'loudnorm=I={target_i}:TP={target_tp}:LRA=7:print_format=json', '-f', 'null', '-'],
        capture_output=True, text=True, encoding='utf-8', errors='replace', check=True,
    )
    t2 = p2.stderr
    final_stats = json.loads(t2[t2.rfind('{'):t2.rfind('}') + 1])
    dur = float(subprocess.check_output(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(out_m4a)],
        text=True,
    ).strip())
    return {
        'integrated_lufs': float(final_stats['input_i']),
        'true_peak_dbtp': float(final_stats['input_tp']),
        'lra': float(final_stats['input_lra']),
        'duration_s': round(dur, 4),
    }


def build_captions_json(words_path: Path, start_s: float, end_s: float | None, fps: int = 30) -> list[dict]:
    raw = json.loads(words_path.read_text(encoding='utf-8-sig'))
    sliced = []
    for w in raw:
        ws, we = float(w['s']), float(w['e'])
        if we <= start_s or (end_s is not None and ws >= end_s):
            continue
        tok = w['w'].strip()
        if not tok or tok in ('—', '-', '...'):
            continue
        sliced.append({'w': tok, 's': max(0.0, ws - start_s), 'e': max(0.02, (min(end_s, we) if end_s else we) - start_s)})

    # Group into 1-2 word punchy cards (<= 13 chars)
    cards = []
    cur = []
    for w in sliced:
        cand = ' '.join([x['w'] for x in cur] + [w['w']])
        if cur and (len(cur) >= 2 or len(cand) > 13 or cur[-1]['w'][-1] in ',.;:!?'):
            cards.append({'f': max(0, int(round(cur[0]['s'] * fps)) - 1), 'text': ' '.join(x['w'] for x in cur).upper(), 's': round(cur[0]['s'], 3), 'e': round(cur[-1]['e'], 3)})
            cur = []
        cur.append(w)
        if len(w['w']) >= 8 or w['w'][-1] in '.!?':
            cards.append({'f': max(0, int(round(cur[0]['s'] * fps)) - 1), 'text': ' '.join(x['w'] for x in cur).upper(), 's': round(cur[0]['s'], 3), 'e': round(cur[-1]['e'], 3)})
            cur = []
    if cur:
        cards.append({'f': max(0, int(round(cur[0]['s'] * fps)) - 1), 'text': ' '.join(x['w'] for x in cur).upper(), 's': round(cur[0]['s'], 3), 'e': round(cur[-1]['e'], 3)})
    return cards


def main():
    ap = argparse.ArgumentParser(description='Build mixed, loudnormed audio & caption timings for js-studio.')
    ap.add_argument('--voice', type=Path, default=None)
    ap.add_argument('--duration', type=float, default=None, help='Silent bed duration when no voice file is supplied')
    ap.add_argument('--start', type=float, default=0.0)
    ap.add_argument('--end', type=float, default=None)
    ap.add_argument('--cues', type=Path, required=True, help='JSON file with {music, music_db, twist_drop, sfx:[...]}')
    ap.add_argument('--words', type=Path, default=None)
    ap.add_argument('--out-dir', type=Path, required=True)
    ap.add_argument('--target-lufs', type=float, default=-14.0)
    args = ap.parse_args()

    args.out_dir.mkdir(parents=True, exist_ok=True)
    cfg = json.loads(args.cues.read_text(encoding='utf-8'))

    with tempfile.TemporaryDirectory(prefix='gd-aud-') as tmp:
        td = Path(tmp)
        voice_wav = td / 'voice.wav'
        sfx_wav = td / 'sfx.wav'
        mix_wav = td / 'mix_raw.wav'
        if args.voice is not None:
            dur = extract_voice_slice(args.voice, args.start, args.end, voice_wav)
        else:
            dur = float(args.duration or 8.0)
            with wave.open(str(voice_wav), 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
                w.writeframes(np.zeros(int(round(dur * SR)), dtype=np.int16).tobytes())
        sfx_used = build_sfx_track(cfg.get('sfx', []), dur, sfx_wav)

        music_name = cfg.get('music')
        music_path = (MUSIC_DIR / music_name) if music_name else None
        attr_out = args.out_dir / 'audio_attribution.txt'
        if music_path and music_path.is_file() and args.voice is not None:
            cmd = [
                sys.executable, str(TOOLS_DIR / 'mix.py'),
                str(voice_wav), str(music_path), str(sfx_wav),
                '--music-db', str(cfg.get('music_db', -14.0)),
                '--out', str(mix_wav), '--attr-out', str(attr_out),
            ]
            if cfg.get('twist_drop'):
                cmd += ['--twist-drop', str(cfg['twist_drop'])]
            subprocess.run(cmd, check=True)
        elif music_path and music_path.is_file():
            # SFX + music bed only (instrumental test)
            m_arr = mix_tool.fit_length(mix_tool.load_stereo(str(music_path)), int(round(dur * SR)), loop=True)
            s_arr = mix_tool.fit_length(mix_tool.load_stereo(str(sfx_wav)), len(m_arr))
            out_sig = np.tanh((m_arr * 0.42 + s_arr * 0.72) * 0.95)
            pcm = (np.clip(out_sig, -0.99, 0.99) * 32767.0).astype(np.int16)
            with wave.open(str(mix_wav), 'wb') as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
            credit = mix_tool.detect_cc_attribution(str(music_path))
            if credit:
                attr_out.write_text(credit + '\n', encoding='utf-8')
        else:
            # Mix voice + SFX cleanly without music
            v_arr = mix_tool.load_stereo(str(voice_wav))
            s_arr = mix_tool.fit_length(mix_tool.load_stereo(str(sfx_wav)), len(v_arr))
            out_sig = np.tanh((v_arr + s_arr * 0.85) * 0.95)
            pcm = (np.clip(out_sig, -0.99, 0.99) * 32767.0).astype(np.int16)
            with wave.open(str(mix_wav), 'wb') as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

        out_m4a = args.out_dir / 'sound.m4a'
        loud = two_pass_loudnorm(mix_wav, out_m4a, target_i=args.target_lufs, target_tp=-2.6)

    captions_out = None
    if args.words and args.words.is_file():
        cards = build_captions_json(args.words, args.start, args.end, fps=30)
        captions_out = args.out_dir / 'captions.json'
        captions_out.write_text(json.dumps(cards, indent=2, ensure_ascii=False), encoding='utf-8')

    report = {
        'voice_source': str(args.voice),
        'slice_start_s': args.start,
        'slice_end_s': args.end,
        'speed_factor': 1.0,
        'music': cfg.get('music'),
        'sfx_count': len(sfx_used),
        'sfx_used': sfx_used,
        'loudness': loud,
        'captions_json': str(captions_out) if captions_out else None,
        'sound_m4a': str(out_m4a),
    }
    (args.out_dir / 'audio_report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print('Audio pipeline OK:', json.dumps(loud))


if __name__ == '__main__':
    main()
