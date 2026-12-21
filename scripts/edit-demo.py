#!/usr/bin/env python3
"""Cut the recorded demo by its phase marks and speed up the model waits.

Usage: python3 scripts/edit-demo.py
Reads /data/tmp/opencode/video/{marks.json,*.webm}, writes demo.mp4 next to them.
"""
import json
import subprocess
from pathlib import Path

VIDEO = Path("/data/tmp/opencode/video")
FFMPEG = "/data/tmp/opencode/ffmpeg-7.0.2-amd64-static/ffmpeg"

data = json.loads((VIDEO / "marks.json").read_text())
src = VIDEO / data["video"]

# Playwright's video starts before the page paints, so the marks (taken from
# script start) run ahead of the video. Calibrated on this take by sampling frames.
VIDEO_OFFSET_MS = 19500

# Speed per phase, keyed by the mark a segment starts at. Only model waits are compressed.
SPEED = {
    "lead": 1,
    "welcome": 1,
    "clicked": 10,
    "screen1": 1,
    "scrolled": 1,
    "typed": 10,
    "screen2": 1,
    "end": 1,
}

marks = [{"name": m["name"], "ms": m["ms"] - VIDEO_OFFSET_MS} for m in data["marks"]]
marks = [m for m in marks if m["ms"] >= 0]
welcome = next(m for m in marks if m["name"] == "welcome")
lead = welcome["ms"] - 1500
marks = [{"name": "lead", "ms": lead}] + [m for m in marks if m["ms"] >= lead]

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
        segments.append({"start": start, "dur": head, "speed": 1, "out": head})
        segments.append({"start": start + dur - tail, "dur": tail, "speed": 1, "out": tail})
    else:
        segments.append({"start": start, "dur": dur, "speed": speed, "out": dur / speed})

filters = []
labels = []
for i, seg in enumerate(segments):
    filters.append(
        f"[0:v]trim=start={seg['start']:.3f}:end={seg['start'] + seg['dur']:.3f},"
        f"setpts=(PTS-STARTPTS)/{seg['speed']},fps=30,scale=1440:900[v{i}]"
    )
    labels.append(f"[v{i}]")
filters.append("".join(labels) + f"concat=n={len(segments)}:v=1:a=0[out]")

cmd = [
    FFMPEG, "-y", "-i", str(src),
    "-filter_complex", ";".join(filters),
    "-map", "[out]", "-an",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    str(VIDEO / "demo.mp4"),
]
subprocess.run(cmd, check=True)
print(f"wrote {VIDEO / 'demo.mp4'} ({sum(s['out'] for s in segments):.1f}s)")
