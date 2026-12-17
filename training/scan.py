"""Measure the shipped JavaScript detector on whole frames with sparse labels."""
import json
from pathlib import Path
import subprocess
import sys
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
mode = "crowd" if "--crowd" in sys.argv else "standard"
args = [s for s in sys.argv[2:] if s not in ("--crowd","--agreement","--species")]
net = Path(args[0]).resolve() if args else root / "public/aimodel.js"
script = """
const fs = require('node:fs');
const coach = Function(fs.readFileSync(process.argv[1], 'utf8') + ';' +
  fs.readFileSync('public/aicoach.js','utf8') + ';return AICoach')();
const frame = fs.readFileSync(0);
console.log(JSON.stringify(coach.detect(frame, frame.length/240, [], process.argv[2] === "crowd")));
"""


def score(name, labels):
    frame = Image.open(Path(sys.argv[1]) / (name + ".png")).convert("L")
    assert frame.width == 240
    hits = json.loads(subprocess.check_output(
        ["node", "-e", script, str(net), mode], input=frame.tobytes(), cwd=root
    ))
    if "--agreement" in sys.argv:
        hits = [h for h in hits if h.get("second") == h["foe"]]
    # Nearest pairs first, without consulting the predicted class.
    pairs = sorted((np.hypot(p["x"]-x, p["y"]-y) / side, i, j)
                   for i, (target, x, y, side) in enumerate(labels) if target
                   for j, p in enumerate(hits))
    used, found = set(), {}
    for dist, i, j in pairs:
        if dist < .42 and i not in found and j not in used:
            found[i] = hits[j]["foe"]
            used.add(j)
    for i, (foe,*_) in enumerate(labels):
        if foe:
            species.setdefault(foe,np.zeros(3,dtype=int))[0 if found.get(i)==foe else 1 if i in found else 2]+=1
    good = sum(labels[i][0] == foe for i, foe in found.items())
    missed = sum(bool(t) for t, *_ in labels) - len(found)
    background = sum(any(np.hypot(p["x"]-x, p["y"]-y) < .42*side for p in hits)
                     for t, x, y, side in labels if not t)
    # Frames are only partially labelled. Unmatched hits need manual review.
    return np.array([good, len(found)-good, missed, background, len(hits)-len(used)])


data = json.loads((root / "training/boxes.json").read_text())
extra = json.loads((root / "training/unseen.json").read_text())
crowd = json.loads((root / "training/crowd.json").read_text())
fresh = json.loads((root / "training/fresh.json").read_text())
species = {}
print("Frame | correct | wrong | missed | background hits | unpaired")
for split, rows in [("validation", data["test"]), ("extra", extra), ("crowd", crowd), ("fresh", fresh)]:
    total = np.zeros(5, dtype=int)
    for name, labels in rows.items():
        scores = score(name, labels)
        print(name, *scores)
        total += scores
    print(split, *total)
if "--species" in sys.argv:
    print("species | correct | wrong | missed")
    for foe,row in sorted(species.items()):
        print(foe,*row)
