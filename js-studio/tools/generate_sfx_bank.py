"""Generate 150 deterministic, rights-cleared (CC0/workspace-owned) 48kHz PCM WAV SFX."""
import json
import math
import wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / 'assets' / 'sfx'

SFX_CATS = {
    'steps': [
        'step_stone', 'step_wood', 'step_dirt', 'step_gravel', 'step_puddle',
        'step_tile', 'step_grass', 'step_stairs', 'run_stone', 'run_wood',
        'shoe_scuff', 'tiptoe_soft', 'boot_heavy', 'sandal_clap', 'jump_land',
    ],
    'cloth': [
        'cloth_rustle', 'cloth_flap', 'sleeve_swish', 'sari_drape', 'apron_tie',
        'coat_snap', 'towel_flick', 'bag_zip', 'pocket_pat', 'curtain_pull',
        'banner_wave', 'hat_tip', 'shawl_wrap', 'ribbon_snap', 'blanket_fold',
    ],
    'paper': [
        'wrapper_crinkle', 'sachet_tear', 'page_flip', 'ledger_slam', 'card_slide',
        'poster_unroll', 'ticket_punch', 'envelope_open', 'cash_count', 'crisp_note',
        'newspaper_fold', 'receipt_rip', 'blueprint_spread', 'carton_fold', 'sticker_peel',
    ],
    'shop': [
        'counter_tap', 'scale_clink', 'coin_drop', 'cash_drawer', 'bell_ting',
        'tin_lid', 'jar_pop', 'bottle_clink', 'wooden_knock', 'stamp_thud',
        'chalk_write', 'basket_set', 'sachet_drop', 'broom_sweep', 'shutter_rattle',
    ],
    'street': [
        'auto_horn', 'cycle_bell', 'distant_traffic', 'vendor_bell', 'scooter_putt',
        'train_whistle', 'train_rumble', 'bus_brake', 'manhole_clank', 'wind_alley',
        'dog_bark_far', 'bird_chirp', 'temple_bell_far', 'cooker_whistle', 'tea_pour',
    ],
    'crowd': [
        'crowd_murmur', 'crowd_gasp', 'crowd_chuckle', 'crowd_cheer', 'clap_single',
        'clap_burst', 'crowd_whisper', 'crowd_sigh', 'footstep_rush', 'queue_shuffle',
        'awe_ooh', 'boo_murmur', 'bazaar_chatter', 'whistle_cheer', 'throat_clear',
    ],
    'doors': [
        'door_wood_open', 'door_creak', 'latch_click', 'knock_wood', 'knock_metal',
        'door_slam', 'sliding_gate', 'glass_ding', 'locker_clang', 'curtain_rod',
        'bolt_slide', 'door_bell', 'car_door', 'train_door', 'shutter_up',
    ],
    'transport': [
        'engine_idle', 'gear_shift', 'horn_double', 'brake_squeak', 'wheel_spin',
        'cycle_chain', 'cart_rattle', 'boat_splash', 'luggage_roll', 'airplane_hum',
        'ticket_beep', 'seatbelt_click', 'ignition_start', 'tire_skid', 'horn_train',
    ],
    'impacts': [
        'thud_soft', 'thud_heavy', 'slap_hand', 'pop_ui', 'sub_drop',
        'riser_whoosh', 'rewind_zip', 'glitch_buzz', 'wood_crack', 'metal_clang',
        'glass_tink', 'ceramic_clink', 'plastic_snap', 'box_drop', 'comic_boing',
    ],
    'weather': [
        'breeze_soft', 'wind_gust', 'rain_light', 'rain_heavy', 'thunder_roll',
        'thunder_crack', 'puddle_splash', 'leaf_rustle', 'heat_hum', 'night_crickets',
        'morning_birds', 'water_drip', 'stream_flow', 'hail_tap', 'storm_howl',
    ],
}


def lp_filter(x: np.ndarray, k: int) -> np.ndarray:
    k = max(1, int(k))
    if k == 1:
        return x
    return np.convolve(x, np.ones(k, dtype=np.float32) / k, mode='same').astype(np.float32)


def hp_filter(x: np.ndarray, k: int) -> np.ndarray:
    return (x - lp_filter(x, k)).astype(np.float32)


def synth_sfx(cat: str, name: str, idx: int) -> np.ndarray:
    rng = np.random.default_rng(1000 + idx * 73)
    # Determine natural duration by sound type
    if any(k in name for k in ('ambient', 'traffic', 'murmur', 'chatter', 'rain', 'wind', 'breeze', 'hum', 'stream', 'crickets', 'birds', 'rumble', 'idle')):
        dur = 1.6
    elif any(k in name for k in ('riser', 'thunder', 'pour', 'sweep', 'howl', 'rush', 'shutter')):
        dur = 0.9
    elif any(k in name for k in ('crinkle', 'count', 'shuffle', 'rattle', 'clap_burst', 'whistle', 'boing', 'creak')):
        dur = 0.55
    else:
        dur = 0.32

    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    noise = rng.standard_normal(n).astype(np.float32)
    out = np.zeros(n, dtype=np.float32)

    if cat == 'steps':
        pulses = 2 if 'run' in name or 'stairs' in name else 1
        for p in range(pulses):
            i0 = int((0.02 + p * 0.14) * SR)
            m = min(n - i0, int(0.14 * SR))
            tt = np.arange(m, dtype=np.float32) / SR
            f0 = 110 + (idx % 5) * 28
            thump = np.sin(2 * np.pi * f0 * tt * np.exp(-tt * 8)) * np.exp(-tt * 28)
            grit = hp_filter(noise[i0:i0 + m], 12 if 'gravel' in name or 'dirt' in name else 28) * np.exp(-tt * 34) * 0.55
            if 'puddle' in name:
                grit += hp_filter(noise[i0:i0 + m], 6) * np.exp(-tt * 14) * 0.65
            out[i0:i0 + m] += (thump * 0.7 + grit)
    elif cat == 'cloth':
        bp = hp_filter(lp_filter(noise, 8), 24)
        env = np.sin(np.pi * (t / dur)) ** 1.4
        if 'snap' in name or 'flick' in name:
            env *= np.exp(-t * 10) * 2.2
        out = bp * env * 0.9
    elif cat == 'paper':
        # Crisp multi-transient crinkle or smooth slide
        if 'crinkle' in name or 'tear' in name or 'rip' in name or 'fold' in name:
            cr = hp_filter(noise, 6)
            bursts = np.zeros(n, dtype=np.float32)
            for _ in range(18):
                pos = int(rng.integers(0, max(1, n - 400)))
                bursts[pos:pos + 400] += np.exp(-np.arange(400) / 90.0)
            out = cr * (0.2 + bursts * 0.85) * np.sin(np.pi * t / dur)
        elif 'slam' in name or 'punch' in name:
            out = np.sin(2 * np.pi * 135 * t) * np.exp(-t * 22) * 0.7 + hp_filter(noise, 10) * np.exp(-t * 32) * 0.6
        else:
            out = hp_filter(lp_filter(noise, 5), 18) * np.sin(np.pi * t / dur) * 0.75
    elif cat == 'shop':
        if any(k in name for k in ('bell', 'ting', 'clink', 'coin')):
            base = 1650 + (idx % 7) * 240
            for mult, amp, dec in [(1.0, 0.55, 7.0), (2.41, 0.3, 12.0), (3.85, 0.18, 18.0)]:
                out += np.sin(2 * np.pi * base * mult * t) * np.exp(-t * dec) * amp
        elif 'sweep' in name or 'sachet_drop' in name:
            out = hp_filter(lp_filter(noise, 6), 22) * np.exp(-t * 4.5) * 0.75
        elif 'pop' in name:
            f = 340 + 480 * np.exp(-t * 45)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
        else:
            f = 220 + (idx % 4) * 55
            out = np.sin(2 * np.pi * f * t) * np.exp(-t * 28) * 0.65 + hp_filter(noise, 12) * np.exp(-t * 42) * 0.45
    elif cat == 'street':
        if 'horn' in name:
            f = 390 if 'auto' in name else 440
            out = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.26 * t)) * np.sin(np.pi * t / dur) * 0.55
        elif 'bell' in name or 'whistle' in name:
            f = 1950 if 'bell' in name else 1420 + 90 * np.sin(2 * np.pi * 14 * t)
            out = np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR) * np.exp(-t * 4.5) * 0.6
        elif 'pour' in name:
            f = 520 + 380 * (t / dur)
            out = lp_filter(noise, 10) * 0.35 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
            out *= np.sin(np.pi * t / dur)
        elif 'chirp' in name:
            f = 2600 + 900 * np.sin(2 * np.pi * 16 * t)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.5
        else:
            out = lp_filter(noise, 45) * 0.55 + hp_filter(lp_filter(noise, 14), 45) * 0.25
    elif cat == 'crowd':
        if 'clap' in name:
            hits = 1 if 'single' in name else 7
            for k in range(hits):
                i0 = int((0.02 + k * 0.065) * SR)
                m = min(n - i0, int(0.08 * SR))
                tt = np.arange(m, dtype=np.float32) / SR
                out[i0:i0 + m] += hp_filter(lp_filter(noise[i0:i0 + m], 5), 24) * np.exp(-tt * 38)
        else:
            # Formant-filtered murmur / gasp / ooh
            f = 180 + (idx % 5) * 35
            hum = np.sin(2 * np.pi * f * t) * 0.25 + np.sin(2 * np.pi * (f * 1.52) * t) * 0.2 + lp_filter(noise, 22) * 0.45
            out = hum * np.sin(np.pi * t / dur)
    elif cat == 'doors':
        if 'creak' in name:
            f = 280 + 110 * np.sin(2 * np.pi * 6 * t)
            out = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2.4) * np.sin(np.pi * t / dur) * 0.45
        elif 'ding' in name or 'bell' in name:
            out = (np.sin(2 * np.pi * 1320 * t) + 0.5 * np.sin(2 * np.pi * 1980 * t)) * np.exp(-t * 6) * 0.5
        else:
            f = 120 + (idx % 4) * 30
            out = np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.75 + hp_filter(noise, 10) * np.exp(-t * 32) * 0.45
    elif cat == 'transport':
        if 'beep' in name:
            out = np.sin(2 * np.pi * 2100 * t) * (t < 0.14) * 0.65
        elif 'squeak' in name or 'skid' in name:
            f = 1480 + 180 * np.sin(2 * np.pi * 11 * t)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) * 0.5
        elif 'horn' in name:
            out = (np.sin(2 * np.pi * 340 * t) + 0.7 * np.sin(2 * np.pi * 428 * t)) * np.sin(np.pi * t / dur) * 0.55
        elif 'chain' in name:
            # Periodic metallic bicycle chain ratchet clicks
            clicks = np.zeros(n, dtype=np.float32)
            step = max(1, int(SR / 22))
            for pos in range(400, n - 300, step):
                clicks[pos:pos + 240] += np.exp(-np.arange(240) / 38.0)
            out = hp_filter(noise, 10) * clicks * 0.55 + np.sin(2 * np.pi * 1680 * t) * clicks * 0.35
        else:
            out = lp_filter(noise, 32) * 0.45 + np.sin(2 * np.pi * 78 * t) * 0.35
    elif cat == 'impacts':
        if name == 'sub_drop':
            f = 130 * np.exp(-t * 5.2) + 32
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.8)
        elif name == 'riser_whoosh':
            f = 180 + 1200 * (t / dur) ** 2
            out = (lp_filter(noise, 8) * 0.45 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35) * (t / dur)
        elif name == 'rewind_zip':
            f = 2400 - 1900 * (t / dur)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) * 0.65
        elif name == 'comic_boing':
            f = 260 + 180 * np.sin(2 * np.pi * 18 * t) * np.exp(-t * 4)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * 0.75
        elif name == 'pop_ui':
            f = 520 + 680 * np.exp(-t * 45)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28)
        elif name == 'metal_clang':
            for mult, amp, dec in [(1.0, 0.5, 6.0), (1.73, 0.38, 8.5), (2.91, 0.25, 13.0)]:
                out += np.sin(2 * np.pi * 640 * mult * t) * np.exp(-t * dec) * amp
            out += hp_filter(noise, 10) * np.exp(-t * 45) * 0.35
        elif name in ('glass_tink', 'ceramic_clink'):
            base = 2420 if name == 'glass_tink' else 1880
            for mult, amp, dec in [(1.0, 0.55, 11.0), (2.14, 0.30, 16.0)]:
                out += np.sin(2 * np.pi * base * mult * t) * np.exp(-t * dec) * amp
        else:
            f = 140 if 'thud' in name or 'box' in name else 420
            out = np.sin(2 * np.pi * f * t) * np.exp(-t * 16) * 0.7 + hp_filter(noise, 14) * np.exp(-t * 28) * 0.35
    else:  # weather
        if 'thunder' in name:
            out = lp_filter(noise, 140) * 1.8 * np.exp(-t * 2.2) + hp_filter(noise, 8) * np.exp(-t * 12) * 0.45
        elif 'crickets' in name:
            pulse = (np.sin(2 * np.pi * 12 * t) > 0.2).astype(np.float32)
            out = np.sin(2 * np.pi * 4200 * t) * pulse * 0.32 * np.sin(np.pi * t / dur)
        elif 'birds' in name:
            f = 2400 + 800 * np.sin(2 * np.pi * 9 * t)
            out = np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(np.pi * 4 * t) > 0) * 0.35
        else:
            out = lp_filter(noise, 14 if 'rain' in name else 36) * np.sin(np.pi * t / dur) * 0.55

    # Normalize cleanly to -6 dBFS peak & fade edges
    peak = float(np.max(np.abs(out)))
    if peak > 1e-6:
        out = out / peak * 0.5
    fade = min(n // 8, int(0.015 * SR))
    if fade > 0:
        out[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
        out[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    return out


def classify_sfx_synthesis(cat: str, name: str) -> tuple[str, str | None]:
    """Honestly distinguish distinct synthesis recipes from parametric category variants."""
    unique_bases = {
        'steps': {'step_stone': None, 'run_stone': None, 'step_gravel': None, 'step_puddle': None},
        'cloth': {'cloth_rustle': None, 'coat_snap': None},
        'paper': {'wrapper_crinkle': None, 'ledger_slam': None, 'card_slide': None},
        'shop': {'bell_ting': None, 'sachet_drop': None, 'jar_pop': None, 'counter_tap': None},
        'street': {'auto_horn': None, 'cycle_bell': None, 'cooker_whistle': None, 'tea_pour': None, 'bird_chirp': None, 'distant_traffic': None},
        'crowd': {'clap_single': None, 'clap_burst': None, 'crowd_murmur': None},
        'doors': {'door_creak': None, 'glass_ding': None, 'door_wood_open': None},
        'transport': {'ticket_beep': None, 'brake_squeak': None, 'horn_train': None, 'cycle_chain': None, 'engine_idle': None},
        'impacts': {'sub_drop': None, 'riser_whoosh': None, 'rewind_zip': None, 'comic_boing': None, 'pop_ui': None, 'metal_clang': None, 'glass_tink': None, 'thud_soft': None},
        'weather': {'thunder_roll': None, 'night_crickets': None, 'morning_birds': None, 'rain_light': None, 'breeze_soft': None},
    }
    if name in unique_bases.get(cat, {}):
        return 'unique_synthesis', None
    # Map parametric variants honestly to their underlying shared recipe
    if cat == 'steps':
        base = 'run_stone' if 'stairs' in name or 'run' in name else ('step_gravel' if 'dirt' in name else 'step_stone')
    elif cat == 'cloth':
        base = 'coat_snap' if 'snap' in name or 'flick' in name else 'cloth_rustle'
    elif cat == 'paper':
        base = 'wrapper_crinkle' if any(k in name for k in ('tear', 'rip', 'fold')) else ('ledger_slam' if 'punch' in name else 'card_slide')
    elif cat == 'shop':
        base = 'bell_ting' if any(k in name for k in ('bell', 'ting', 'clink', 'coin')) else ('sachet_drop' if 'sweep' in name else 'counter_tap')
    elif cat == 'street':
        base = 'auto_horn' if 'horn' in name else ('cycle_bell' if 'bell' in name or 'whistle' in name else 'distant_traffic')
    elif cat == 'crowd':
        base = 'crowd_murmur'
    elif cat == 'doors':
        base = 'glass_ding' if 'bell' in name else 'door_wood_open'
    elif cat == 'transport':
        base = 'brake_squeak' if 'skid' in name else ('horn_train' if 'horn' in name else 'engine_idle')
    elif cat == 'impacts':
        base = 'glass_tink' if name == 'ceramic_clink' else 'thud_soft'
    else:
        base = 'thunder_roll' if 'thunder' in name else ('rain_light' if 'rain' in name else 'breeze_soft')
    return 'parametric_variant', base


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = []
    idx = 1
    for cat, names in SFX_CATS.items():
        for name in names:
            sid = f'SFX{idx:03d}'
            fname = f'{sid}_{name}.wav'
            wav_path = OUT_DIR / fname
            arr = synth_sfx(cat, name, idx)
            pcm = np.clip(arr * 32767.0, -32767, 32767).astype(np.int16)
            with wave.open(str(wav_path), 'wb') as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(SR)
                w.writeframes(pcm.tobytes())
            peak_db = round(20 * math.log10(max(1e-6, float(np.max(np.abs(arr))))), 2)
            synth_kind, variant_of = classify_sfx_synthesis(cat, name)
            manifest.append({
                'id': sid,
                'name': name,
                'category': cat,
                'file': fname,
                'sr': SR,
                'duration_s': round(len(arr) / SR, 3),
                'peak_dbfs': peak_db,
                'synthesis_kind': synth_kind,
                'variant_of': variant_of,
                'license': 'CC0-1.0 (Workspace procedural acoustic synthesis)',
            })
            idx += 1

    (OUT_DIR / 'sfx_manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    uniq = sum(1 for m in manifest if m['synthesis_kind'] == 'unique_synthesis')
    print(f'Generated {len(manifest)} SFX WAV files ({uniq} unique_synthesis, {len(manifest) - uniq} parametric_variant) in {OUT_DIR}')


if __name__ == '__main__':
    main()
