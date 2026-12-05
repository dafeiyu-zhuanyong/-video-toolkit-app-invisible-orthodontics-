#!/usr/bin/env python3
"""Post-render SFX alignment probe (shotcraft sound-design §5b style):
for hero cues, cross-correlate the finished mix against the isolated SFX
clip and report the residual offset between the measured energy peak and
the intended event time. Target: |residual| <= 0.5 frame (16.7 ms)."""
import json, subprocess
from pathlib import Path
import numpy as np

APP = Path.home() / "workspace/video-toolkit/app"
SFX = APP / "public/audio/sfx"
SR = 48000
cues = json.loads((APP / "src/v4/cues.json").read_text())

def decode(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1",
                          "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)

HERO_ROLES = ("seg3 step circle", "seg2 arrival", "seg7 no-quote stamp", "seg8 retainer")
for style, key in (("style01", "ink"), ("style09", "paper")):
    mix = decode(APP / f"out4/mix-{style}.wav")
    print(f"--- {style}")
    for c in cues[key]:
        if not any(c["role"].startswith(r) for r in HERO_ROLES):
            continue
        clip = decode(SFX / c["file"])
        # expected: file starts at t - peak; search lag in +-0.25 s
        exp_start = c["t"] - c["peak"]
        w0 = max(0, int((exp_start - 0.25) * SR))
        w1 = min(len(mix), int((exp_start + 0.9) * SR))
        win = mix[w0:w1]
        # normalized cross-correlation via FFT
        n = 1 << int(np.ceil(np.log2(len(win) + len(clip))))
        corr = np.fft.irfft(np.fft.rfft(win, n) * np.conj(np.fft.rfft(clip, n)), n)
        lag = int(np.argmax(corr[:len(win)]))
        meas_start = (w0 + lag) / SR
        # measured energy peak of the placed clip ~ its own peak offset
        resid_ms = (meas_start + c["peak"] - c["t"]) * 1000
        print(f"  {c['role']:<28} t={c['t']:7.3f}s  residual {resid_ms:+7.1f} ms")
print("probe done")
