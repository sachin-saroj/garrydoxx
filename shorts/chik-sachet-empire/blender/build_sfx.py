"""Layer exact frame-synced CC0 Foley SFX for Chik Shampoo 1.1x (45.57s / 1367f @ 30fps, 48kHz stereo)."""
from pathlib import Path
import wave
import numpy as np

SR = 48000
DUR = 45.569813
N = int(round(DUR * SR))
REPO = Path(__file__).resolve().parents[3]
SFX_DIR = REPO / "cartoon-short-kit" / "cartoon-short-kit" / "assets" / "sfx"


def load_wav(name):
    p = SFX_DIR / name
    with wave.open(str(p), "rb") as w:
        ch = w.getnchannels()
        sw = w.getsampwidth()
        r = w.getframerate()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if ch == 1:
        arr = np.column_stack([raw, raw])
    else:
        arr = raw.reshape(-1, ch)[:, :2].copy()
    if r != SR:
        # simple linear resample if ever needed
        t_old = np.linspace(0, 1, len(arr))
        t_new = np.linspace(0, 1, int(len(arr) * SR / r))
        arr = np.column_stack([np.interp(t_new, t_old, arr[:, 0]), np.interp(t_new, t_old, arr[:, 1])]).astype(np.float32)
    return arr


def place(buf, clip, sec, gain=0.6, pan=0.0):
    i = max(0, int(round(sec * SR)))
    m = min(len(clip), len(buf) - i)
    if m <= 0:
        return
    lg = gain * (1.0 - max(0.0, pan))
    rg = gain * (1.0 + min(0.0, pan))
    buf[i:i + m, 0] += clip[:m, 0] * lg
    buf[i:i + m, 1] += clip[:m, 1] * rg


def main(out_path):
    buf = np.zeros((N, 2), dtype=np.float32)
    cache = {}
    for k in ["snap_remove.wav", "impact_heavy.wav", "whoosh_jump.wav", "pop_place.wav",
              "footsteps.wav", "ting_coin.wav", "thud_land.wav", "city_ambience.wav"]:
        cache[k] = load_wav(k)

    # Subtle 1983 street ambience bed
    amb = cache["city_ambience.wav"]
    pos = 0
    while pos < N:
        take = min(len(amb), N - pos)
        buf[pos:pos + take] += amb[:take] * 0.14
        pos += take

    # Exact frame-synced SFX events (30 fps on 1367-frame 1.1x timeline)
    events = [
        ("snap_remove.wav", 0.04, 0.55, 0.0),      # Opening pattern transient!
        ("impact_heavy.wav", 18 / 30, 0.72, 0.15), # Garry slams REJECTED stamp onto carton
        ("whoosh_jump.wav", 40 / 30, 0.55, -0.2),  # Hero tosses REJECTED sign upward
        ("pop_place.wav", 50 / 30, 0.62, 0.0),     # MAHA OFFER board drops cleanly on counter
        ("whoosh_jump.wav", 66 / 30, 0.45, 0.1),   # Free Chik toss arc
        ("pop_place.wav", 88 / 30, 0.58, 0.25),    # Villager catches Free Chik cleanly
        ("ting_coin.wav", 123 / 30, 0.65, 0.0),    # ₹2,000 CRORE ledger reveal chime
        ("ting_coin.wav", 150 / 30, 0.45, 0.0),
        ("thud_land.wav", 302 / 30, 0.48, 0.0),    # Hard Cut #1 -> Gali street
        ("pop_place.wav", 473 / 30, 0.62, -0.2),   # Hero mounts Gali street pole board
        ("thud_land.wav", 821 / 30, 0.50, 0.0),    # Hard Cut #2 -> Plaza Boom rush
        ("impact_heavy.wav", 1086 / 30, 0.82, 0.0),# Twist Drop: AB SIRF CHIK KE 5 PACKET slam!
        ("ting_coin.wav", 1223 / 30, 0.72, 0.0),   # Final growth tally + empire lock chime
    ]
    for f in [11, 22, 33, 44, 55, 314, 325, 336, 347, 832, 843, 854, 865, 876]:
        events.append(("footsteps.wav", f / 30, 0.28, 0.15 if f < 90 else -0.1))

    for name, sec, g, p in events:
        place(buf, cache[name], sec, g, p)

    peak = float(np.max(np.abs(buf)))
    if peak > 0.92:
        buf *= 0.92 / peak
    pcm = (np.clip(buf, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(str(out_path), "wb") as w:
        w.setparams((2, 2, SR, 0, "NONE", "NONE"))
        w.writeframes(pcm.tobytes())
    print("SFX WAV written ->", out_path)


if __name__ == "__main__":
    main(Path(__file__).resolve().parents[1] / "work" / "sfx.wav")
