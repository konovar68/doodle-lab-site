"""Run the frozen classifier on manually selected crops from separate video IDs."""
import json
from pathlib import Path
import sys
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
net = json.loads((root / "public/aimodel.js").read_text().split("CoachModel=")[1].strip().rstrip(";"))
ids = net["ids"]
rows = json.loads((root / "training/unseen.json").read_text())
known = json.loads((root / "training/boxes.json").read_text())
assert not set(rows).intersection(k.split("-")[0] for split in known.values() for k in split)
table = np.zeros((len(ids), len(ids)), dtype=int)
for video, boxes in rows.items():
    img = np.asarray(Image.open(Path(sys.argv[1]) / (video+".png")).convert("L"), float)
    assert img.shape[1] == 240
    for target, x, y, d in boxes:
        axis = (np.arange(12)-5.5)*d/12
        z = sum(img[np.ix_(np.floor(y+axis+i).astype(int), np.floor(x+axis+j).astype(int).clip(0,239))]
                for i in [-.5,.5] for j in [-.5,.5])/4
        v = (z.ravel()-z.mean())/48
        (a,b),(c,e) = net["layers"]
        scores = c @ np.maximum(a @ v + b, 0) + e
        win = scores.argmax()
        confidence = 1/np.exp(scores-scores[win]).sum()
        table[ids.index(target),win if confidence >= .95 else 0] += 1
print(ids, table, sep="\n")
