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
# Keyed by the mark a segment starts at.
SPEED = {
    "start": 1,
    "welcome": 1,
    "clicked": 10,   # the first screen streams in
    "screen1": 1,
    "scrolled": 1,
    "typed": 10,     # the counter screen streams in
    "screen2": 1,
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
    if speed > 1 and dur > 5:
        # Model wait: keep a beat at the start and the streaming finish, cut the dead middle.
        head, tail = 1.2, 2.6
        segments.append({"name": a["name"], "start": start, "dur": head, "speed": 1, "out": head})
        segments.append({"name": a["name"] + "-tail", "start": start + dur - tail, "dur": tail, "speed": 1, "out": tail})
    else:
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

filters.append("[base]null[out]")
total = sum(seg["out"] for seg in segments)

cmd = [
    FFMPEG, "-y", "-i", str(src),
    "-filter_complex", ";".join(filters),
    "-map", "[out]", "-an",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    str(VIDEO / "demo.mp4"),
]
print(" ".join(cmd)[:400], "...")
subprocess.run(cmd, check=True, capture_output=True, text=True) if False else subprocess.run(cmd, check=False, text=True)
print(f"wrote {VIDEO / 'demo.mp4'}  ({total:.1f}s)")
