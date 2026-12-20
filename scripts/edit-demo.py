#!/usr/bin/env python3
"""Cut the recorded demo by its phase marks, speed up model waits, add captions.

Usage: python3 scripts/edit-demo.py
Reads /data/tmp/opencode/video/{marks.json,*.webm}, writes demo.mp4 next to them.
"""
import json
import subprocess
from pathlib import Path

VIDEO = Path("/data/tmp/opencode/video")
FFMPEG = "/data/tmp/opencode/ffmpeg-7.0.2-amd64-static/ffmpeg"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

data = json.loads((VIDEO / "marks.json").read_text())
marks = data["marks"]
# Drop the page load before the welcome screen shows.
trim = max(0, next(m["ms"] for m in marks if m["name"] == "welcome") - 1500)
marks = [{"name": "start", "ms": 0}] + [{**m, "ms": m["ms"] - trim} for m in marks if m["ms"] > trim]
src = VIDEO / data["video"]

# Speed per phase: only the model waits are compressed.
SPEED = {
    "start": 1,
    "welcome": 1,
    "clicked": 1,
    "screen1": 10,   # waiting for the first generated screen
    "scrolled": 1,
    "typed": 1,
    "screen2": 10,   # waiting for the counter screen
    "slider": 1,
    "end": 1,
}

segments = []
for a, b in zip(marks, marks[1:]):
    start = a["ms"] / 1000
    dur = (b["ms"] - a["ms"]) / 1000
    speed = SPEED.get(a["name"], 1)
    if dur <= 0.05:
        continue
    segments.append({"name": a["name"], "start": start, "dur": dur, "speed": speed, "out": dur / speed})

filters = []
labels = []
for i, seg in enumerate(segments):
    filters.append(
        f"[0:v]trim=start={seg['start']:.3f}:end={seg['start'] + seg['dur']:.3f},"
        f"setpts=(PTS-STARTPTS)/{seg['speed']},fps=30,scale=1440:900[v{i}]"
    )
    labels.append(f"[v{i}]")
filters.append("".join(labels) + f"concat=n={len(segments)}:v=1:a=0[base]")

# Caption timeline on the edited video.
captions = [
    ("welcome", "Paste an offer. Get the room, not a paragraph."),
    ("screen1", "Market position you can point at."),
    ("scrolled", "Every number traceable to its source."),
    ("typed", "Ask for the counter."),
    ("screen2", "Sliders move the package. The draft follows."),
    ("slider", "OfferRoom - Burn the Chat"),
]
starts, t = [], 0.0
for seg in segments:
    starts.append((seg["name"], t))
    t += seg["out"]
start_of = dict(starts)
total = t

draw = []
for name, text in captions:
    if name not in start_of:
        continue
    begin = start_of[name] + 0.4
    end = min(total - 0.2, begin + 4.2)
    esc = text.replace(":", "\\:").replace("'", "\u2019")
    draw.append(
        f"drawtext=fontfile={FONT_BOLD}:text='{esc}':fontsize=30:fontcolor=#17140F:"
        f"box=1:boxcolor=#F6F2EA@0.92:boxborderw=14:x=60:y=h-110:"
        f"enable='between(t,{begin:.2f},{end:.2f})'"
    )

filters.append(f"[base]{','.join(draw) if draw else 'null'}[out]")

cmd = [
    FFMPEG, "-y", "-i", str(src),
    "-filter_complex", ";".join(filters),
    "-map", "[out]", "-an",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    str(VIDEO / "demo.mp4"),
]
print(" ".join(cmd)[:400], "...")
subprocess.run(cmd, check=True)
print(f"wrote {VIDEO / 'demo.mp4'}  ({total:.1f}s)")
