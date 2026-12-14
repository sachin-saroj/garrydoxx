"""Master the original mix, checking decoded AAC after every attempt."""
import argparse
from pathlib import Path
import subprocess
import tempfile

from qa_gates import AUDIO, failures, measure_audio_loudness


def master(source, output, ff="ffmpeg"):
    target = -14.5
    initial = measure_audio_loudness(str(source), ff)
    if initial.get("audio_lufs", -70) <= -70:
        raise ValueError("Silent or unreadable source")
    gain = target - initial["audio_lufs"]
    ceiling = -2.4
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        candidate = Path(folder) / "candidate.m4a"
        for attempt in range(5):
            chain = (f"volume={gain:.3f}dB,alimiter=limit={10**(ceiling/20):.5f}:"
                     "attack=3:release=65:level=false:latency=1")
            subprocess.run([ff, "-v", "error", "-xerror", "-y", "-i", str(source),
                            "-map", "0:a:0", "-af", chain, "-ar", "48000",
                            "-c:a", "aac", "-b:a", "192k", str(candidate)], check=True)
            stats = measure_audio_loudness(str(candidate), ff)
            print("AAC attempt", attempt + 1, stats)
            delta = target - stats["audio_lufs"]
            if not failures(stats, AUDIO) and (abs(delta) <= 0.3 or attempt == 4):
                candidate.replace(output)
                return
            gain += delta
            ceiling -= max(0, stats["audio_true_peak_db"] + 1.3)
    raise ValueError("AAC master outside limits. Rebalance the source mix.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.suffix.lower() != ".m4a" or args.source.resolve() == args.output.resolve():
        parser.error("Use a separate .m4a destination")
    master(args.source, args.output)
