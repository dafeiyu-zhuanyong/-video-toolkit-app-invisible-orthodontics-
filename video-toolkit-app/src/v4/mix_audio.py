#!/usr/bin/env python3
"""v4 post mixer — narration is the master clock.

- Narration: the 8 existing AI-voice MP3s placed at the exact segment
  starts from data.ts (nothing re-generated, nothing re-timed).
- SFX: placed from cues.json with energy-peak-lag compensation
  (file_start = event_t - peak_offset), gains per cue role
  (hero accents ~ voice level, background low) — shotcraft §4.1/§4.6.
- BGM: style01 = synthesized Karplus-Strong pizzicato bed on a known
  92 BPM grid; style09 = shotcraft's tonight-hiphop (103 BPM) looped
  with a 4 s crossfade + CC0 vinyl crackle. Both beds are scaled to
  narration RMS - 20 dB (Casey's rule). Beat grids are documented in
  the build notes; the narration timeline always wins over the grid.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

APP = Path.home() / "workspace/video-toolkit/app"
PROJ = Path.home() / "workspace/video-toolkit/projects/invisible-orthodontics"
SFX = APP / "public/audio/sfx"
OUT = APP / "out4"
SR = 48000
TOTAL = 173.4  # 5183 frames + tail

cues = json.loads((APP / "src/v4/cues.json").read_text())
segs = cues["segments"]

def decode(path, sr=SR):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(sr),
         "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def place(tl, clip, t0, gain_db=0.0):
    i0 = int(round(t0 * SR))
    g = 10 ** (gain_db / 20)
    if i0 < 0:
        clip = clip[-i0:]
        i0 = 0
    i1 = min(len(tl), i0 + len(clip))
    if i1 > i0:
        tl[i0:i1] += clip[:i1 - i0] * g

def rms(x):
    return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0

N = int(TOTAL * SR)

# --- narration timeline ------------------------------------------------------
narr = np.zeros((N, 2))
for s in segs:
    clip = decode(PROJ / "audio" / s["audio"])
    place(narr, clip, s["start"] / 30)
narr_rms = rms(narr[narr != 0])
print(f"narration RMS {narr_rms:.4f} ({20*np.log10(narr_rms):.1f} dBFS)")

# --- style01 BGM: Karplus-Strong pizzicato, 92 BPM ---------------------------
def ks_pluck(freq, dur, bright=0.996):
    n = int(SR / freq)
    buf = np.random.default_rng(int(freq * 10)).uniform(-1, 1, n)
    out = np.zeros(int(dur * SR))
    idx = 0
    for i in range(len(out)):
        cur = buf[idx]
        nxt = buf[(idx + 1) % n]
        val = bright * 0.5 * (cur + nxt)
        buf[idx] = val
        out[i] = cur
        idx = (idx + 1) % n
    env = np.exp(-np.linspace(0, 3.2, len(out)))
    return out * env

def bgm_ink():
    bpm = 92.0
    beat = 60 / bpm
    eighth = beat / 2
    # Am - F - C - G, one bar each, looping; frequencies in Hz
    chords = [
        [220.00, 261.63, 329.63],   # Am
        [174.61, 220.00, 261.63],   # F
        [196.00, 261.63, 329.63],   # C (G in bass)
        [196.00, 246.94, 293.66],   # G
    ]
    bed = np.zeros(N)
    rng = np.random.default_rng(20261203)
    t = 0.0
    bar = 0
    while t < TOTAL:
        ch = chords[bar % 4]
        for step in range(8):
            if step % 2 == 1 and rng.random() < 0.35:
                continue  # breathing rests — grid known, pattern human
            f = ch[step % 3] * (2 if step in (5, 6) else 1)
            note = ks_pluck(f, 0.9)
            i0 = int((t + step * eighth) * SR)
            i1 = min(N, i0 + len(note))
            if i1 > i0:
                bed[i0:i1] += note[:i1 - i0] * 0.5
        # soft root pad per bar
        f0 = ch[0] / 2
        tt = np.arange(int(4 * beat * SR)) / SR
        pad = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / (4 * beat)) * 0.12
        i0 = int(t * SR); i1 = min(N, i0 + len(pad))
        bed[i0:i1] += pad[:i1 - i0]
        t += 4 * beat
        bar += 1
    return np.stack([bed, bed], axis=1)

# --- style09 BGM: hiphop loop + vinyl crackle --------------------------------
def loop_xfade(clip, total, xfade_s=4.0):
    total_n = int(total * SR)
    xf = min(int(xfade_s * SR), len(clip) // 2)
    out = np.zeros((total_n, 2))
    pos = 0
    while pos < total_n:
        end = min(total_n, pos + len(clip))
        chunk = clip[:end - pos]
        if pos == 0:
            out[pos:end] += chunk
        else:
            n = end - pos
            if n >= xf:
                ramp = np.linspace(0, 1, xf)[:, None]
                out[pos:pos + xf] = out[pos:pos + xf] * (1 - ramp) + chunk[:xf] * ramp
                out[pos + xf:end] += chunk[xf:]
            else:
                out[pos:end] += chunk
        if end >= total_n:
            break
        pos += len(clip) - xf
    return out

def bgm_paper():
    hip = decode(Path.home() / "workspace/custom-skills/video-shotcraft/assets/audio/bgm/tonight-hiphop.mp3")
    bed = loop_xfade(hip, TOTAL)
    crack = decode(SFX / "fs-531437.mp3")
    crack_loop = loop_xfade(crack, TOTAL, xfade_s=2.0)
    cr = rms(crack_loop)
    if cr > 0:
        crack_loop *= (rms(bed) * 0.32) / cr  # crackle sits ~10 dB under the beat
    return bed + crack_loop

def write_wav(path, x):
    x = np.tanh(x * 1.05)
    peak = np.max(np.abs(x))
    if peak > 0.89:
        x *= 0.89 / peak
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR),
                    "-ac", "2", "-i", "-", str(path)],
                   input=pcm.tobytes(), check=True)
    print(f"wrote {path.name}: peak {np.max(np.abs(x)):.3f} rms {rms(x):.4f}")

for style, bgm_fn, cue_key in (("style01", bgm_ink, "ink"), ("style09", bgm_paper, "paper")):
    tl = narr.copy()
    bed = bgm_fn()
    target = narr_rms * 10 ** (-20 / 20)
    bed *= target / rms(bed)
    print(f"{style} bgm RMS -> {rms(bed):.4f} (target {target:.4f})")
    tl += bed
    for c in cues[cue_key]:
        clip = decode(SFX / c["file"])
        place(tl, clip, c["t"] - c["peak"], c["gain_db"])
    write_wav(OUT / f"mix-{style}.wav", tl)
print("done")
