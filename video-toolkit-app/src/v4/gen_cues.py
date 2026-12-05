#!/usr/bin/env python3
"""v4 cue-table generator.

Mirrors src/captions.tsx sentenceStartFrames() exactly (char-proportional
sentence timing) and the choreography anchors in src/v4/segments4.tsx, so
every SFX lands on the same frame the picture pops — talkcraft anchoring:
the voice timeline is the only clock. Each cue stores the SFX file's
measured energy-peak offset so the mixer can compensate peak lag
(shotcraft sound-design §4.6): file_start = event_time - peak_offset.
"""
import json, math, re, struct, wave
from pathlib import Path

APP = Path.home() / "workspace/video-toolkit/app"
PROJ = Path.home() / "workspace/video-toolkit/projects/invisible-orthodontics"
SFX = APP / "public/audio/sfx"
FPS = 30

# --- parse SEGMENTS from data.ts (STARTS_SEC cumulative layout) --------------
data_ts = (APP / "src/data.ts").read_text()
starts_sec = [float(x) for x in re.search(r"STARTS_SEC = \[([^\]]*)\]", data_ts).group(1).split(",")]
audios = re.findall(r"'(seg\d-[^']+\.mp3)'", data_ts)
segs = []
for i in range(8):
    start = round(starts_sec[i] * FPS)
    segs.append({"id": f"Seg{i+1}", "audio": audios[i], "start": start,
                 "dur": round(starts_sec[i + 1] * FPS) - start})
assert len(segs) == 8 and len(audios) == 8, (segs, audios)

# --- parse CAPTIONS from captions.tsx ---------------------------------------
cap_ts = (APP / "src/captions.tsx").read_text()
cap_block = cap_ts.split("export const CAPTIONS")[1].split("];")[0]
captions = []
for arr in re.finditer(r"\[([^\]]*)\]", cap_block):
    sents = re.findall(r"'([^']*)'", arr.group(1))
    if sents:
        captions.append(sents)
assert len(captions) == 8, [len(c) for c in captions]

def sentence_starts(sents, dur):
    total = sum(len(s) for s in sents)
    out, acc = [], 0
    for s in sents:
        out.append(dur * acc / total)
        acc += len(s)
    return out

# --- measure energy peaks of every SFX file (ffmpeg decode, 10 ms hop) ------
import subprocess
import numpy as np

def energy_peak(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "44100",
         "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    vals = np.frombuffer(raw, dtype=np.float32)
    win, hop = 512, 441
    if len(vals) <= win:
        return 0.0
    n = (len(vals) - win) // hop
    idx = np.arange(n)[:, None] * hop + np.arange(win)[None, :]
    energy = (vals[idx].astype(np.float64) ** 2).sum(axis=1)
    return round(float(np.argmax(energy) * hop) / 44100, 3)

manifest = json.loads((SFX / "audio-manifest.json").read_text())
peaks = {}
for e in manifest["assets"]:
    p = SFX / e["file"]
    if p.exists():
        peaks[e["file"]] = energy_peak(p)
print("energy peaks:", peaks)

# --- cue rules (local frames, mirroring segments4.tsx) -----------------------
POP_BIG = ("fs-669918.mp3", 0.0)      # bubble pop — hero accents, voice-level
POP_SOFT = ("fs-776443.mp3", 10.0)    # mouth pop is quiet: +10 dB
POP_UI = ("fs-878245.mp3", 2.0)
WHOOSH = ("fs-449645.mp3", -4.0)
SWISH = ("fs-878248.mp3", 0.0)
DING = ("fs-876010.mp3", -2.0)
CHIME = ("fs-879801.mp3", -4.0)
PAPER = ("fs-464302.mp3", 0.0)
PAPER2 = ("fs-470189.mp3", 6.0)       # quiet file, boosted
STAMP = ("fs-470710.mp3", 0.0)
THUMP = ("fs-683031.mp3", -2.0)
SNIP = ("fs-704261.mp3", -2.0)

def build(style):
    """style: 'ink' | 'paper' — same times, different surface sounds."""
    cues = []
    def add(seg_i, local_frame, sfx, role):
        f, g = sfx
        t = (segs[seg_i]["start"] + local_frame) / FPS
        cues.append({
            "t": round(t, 3), "file": f, "gain_db": g, "role": role,
            "peak": peaks.get(f, 0.0), "seg": seg_i + 1,
        })
    paper = style == "paper"
    slide = PAPER if paper else SWISH

    for i in range(8):
        s = sentence_starts(captions[i], segs[i]["dur"])
        S = lambda k: s[k]
        if i == 0:
            add(0, 3, POP_SOFT, "seg1 pop1 teeth")
            add(0, S(0) + 5 / 16 * (S(1) - S(0)), POP_SOFT, "seg1 pop2 braces")
            add(0, S(1), POP_UI, "seg1 pop3 aligner")
            add(0, S(2), CHIME, "seg1 title")
            add(0, S(1) + 9 / 17 * (S(2) - S(1)), DING, "seg1 question")
        elif i == 1:
            steps_at = S(2) + 22 / 41 * (S(3) - S(2))
            add(1, S(1), WHOOSH, "seg2 scanner sweep")
            add(1, S(2), slide, "seg2 sim in")
            for k in range(4):
                add(1, steps_at + k * 16, POP_UI, f"seg2 aligner step {k+1}")
            add(1, S(3), SWISH, "seg2 gap zoom")
            add(1, S(4), POP_SOFT, "seg2 gentle force")
            add(1, S(5) + 14, POP_BIG, "seg2 arrival check")
        elif i == 2:
            step_at = [S(1), S(2), S(3), S(4), S(5)]
            for k in range(5):
                add(2, step_at[k] + (2 if k == 0 else 12), POP_BIG, f"seg3 step circle {k+1}")
                if k > 0:
                    add(2, step_at[k], slide, f"seg3 stage change {k+1}")
        elif i == 3:
            s2 = S(3) - S(2)
            add(3, S(1), DING, "seg4 20-22h number")
            for fr, role in [(0.12, "eat"), (0.27, "brush"), (0.87, "sleep")]:
                add(3, S(2) + fr * s2, POP_UI, f"seg4 icon {role}")
            add(3, S(3), THUMP, "seg4 ache")
            add(3, S(4), POP_UI, "seg4 attachment")
        elif i == 4:
            for k in range(6):
                add(4, S(k), POP_UI if k % 2 == 0 else POP_SOFT, f"seg5 item {k+1}")
        elif i == 5:
            add(5, S(1), PAPER2 if paper else SWISH, "seg6 panel suits")
            add(5, S(2), PAPER2 if paper else SWISH, "seg6 panel wait")
            for k in range(3):
                add(5, S(1) + 20 + k * 16, POP_UI, f"seg6 suit item {k+1}")
                add(5, S(2) + 20 + k * 16, POP_UI, f"seg6 wait item {k+1}")
        elif i == 6:
            s2 = S(3) - S(2)
            add(6, S(0), DING, "seg7 1-2.5y number")
            for fr in (0.0, 0.12, 0.5):
                add(6, S(2) + fr * s2, POP_UI, "seg7 fee chip")
            add(6, S(2) + 0.74 * s2, STAMP, "seg7 no-quote stamp")
            dur_left = segs[6]["dur"] - S(3)
            for fr in (0.3, 0.52, 0.74):
                add(6, S(3) + fr * dur_left, POP_SOFT, "seg7 question line")
        elif i == 7:
            add(7, S(2) + 10, POP_BIG, "seg8 retainer check")
            add(7, S(3), CHIME, "seg8 end card")
    if paper:
        for c in cues:
            if c["file"] in ("fs-878248.mp3",):
                c["file"] = "fs-464302.mp3"  # swish -> paper slide on collage skin
            if "pop" in c["role"] or "step" in c["role"] or "icon" in c["role"]:
                pass
        # scissor snips on stage changes
        extra = [dict(c) for c in cues if c["role"].startswith("seg3 stage change")]
        for c in extra:
            c["file"], c["gain_db"], c["role"] = "fs-704261.mp3", -2.0, c["role"] + " snip"
        cues.extend(extra)
    cues.sort(key=lambda c: c["t"])
    return cues

out = {"ink": build("ink"), "paper": build("paper"), "peaks": peaks,
       "segments": segs, "sentence_starts": [sentence_starts(captions[i], segs[i]["dur"]) for i in range(8)]}
(APP / "src/v4/cues.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print("cues ink:", len(out["ink"]), "paper:", len(out["paper"]))

# --- SRT sidecars (sentence-level, long sentences split at punctuation) -----
def srt_time(t):
    h = int(t // 3600); m = int(t % 3600 // 60); sec = t % 60
    return f"{h:02d}:{m:02d}:{sec:06.3f}".replace(".", ",")

def split_sentence(sent):
    if len(sent) <= 22:
        return [sent]
    parts, cur = [], ""
    for ch in sent:
        cur += ch
        if ch in "，、；：" and len(cur) >= 10:
            parts.append(cur); cur = ""
    if cur:
        parts.append(cur)
    # merge tiny tails
    merged = []
    for p in parts:
        if merged and len(p) < 6:
            merged[-1] += p
        else:
            merged.append(p)
    return merged

for style_name in ("style01", "style09"):
    lines, idx = [], 1
    for i in range(8):
        s = sentence_starts(captions[i], segs[i]["dur"])
        base = segs[i]["start"] / FPS
        for j, sent in enumerate(captions[i]):
            t0 = base + s[j] / FPS
            t1 = base + (s[j + 1] if j + 1 < len(s) else segs[i]["dur"]) / FPS
            chunks = split_sentence(sent)
            total = sum(len(c) for c in chunks)
            acc = 0
            for c in chunks:
                c0 = t0 + (t1 - t0) * acc / total
                acc += len(c)
                c1 = t0 + (t1 - t0) * acc / total
                lines.append(f"{idx}\n{srt_time(c0)} --> {srt_time(c1)}\n{c}\n")
                idx += 1
    name = "final-v4-style01-handdrawn" if style_name == "style01" else "final-v4-style09-collage"
    (PROJ / f"{name}.srt").write_text("\n".join(lines), encoding="utf-8")
    print("wrote", name + ".srt", idx - 1, "cues")
