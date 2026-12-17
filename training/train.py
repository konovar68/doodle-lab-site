"""Fit the 12x12 patch classifier. Run from repository root with a local frames directory."""
import json
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import confusion_matrix
from anchors import write_model

verify = "--verifier" in sys.argv
rng = np.random.default_rng(104 if verify else 42)
data = json.loads(Path("training/boxes.json").read_text())
train_ids = {k.split("-")[0] for k in data["train"]}
assert not (train_ids & {k.split("-")[0] for k in data["test"]})
for test_set in ["unseen", "crowd", "fresh"]:
    ids = json.loads(Path(f"training/{test_set}.json").read_text())
    assert not train_ids.intersection(name.split("-")[0] for name in ids)


def image(name):
    result = np.asarray(Image.open(Path(sys.argv[1])/(name+".png")).convert("L"),float)
    assert result.shape[1] == 240
    return result


def patches(im, x, y, side):
    mid = (np.arange(12)-5.5) * np.asarray(side).reshape(-1,1) / 12
    xx = np.floor(np.asarray(x).reshape(-1,1)+mid-.5).astype(int).clip(0,238)
    yy = np.floor(np.asarray(y).reshape(-1,1)+mid-.5).astype(int).clip(0,len(im)-2)
    raw = sum(im[yy[:,:,None]+i, xx[:,None,:]+j] for i in [0,1] for j in [0,1])/4
    return (raw-raw.mean((1,2),keepdims=True))/48


def augment(im, boxes):
    for label, x, y, side in boxes:
        n = 220 if label != 10 else 330
        scale = rng.uniform(.89,1.12,n)
        offset = rng.uniform(-.09,.09,(2,n))*side
        v = patches(im, x+offset[0], y+offset[1], side*scale)
        v[::2] = v[::2,:,::-1]
        v[::3] = gaussian_filter(v[::3],(0,.52,.52))
        v *= rng.uniform(.68,1.55,(n,1,1))
        v += rng.normal(0,.05,v.shape)
        yield v.reshape(n,-1), np.full(n,label)


def negatives(im, boxes, name):
    n = 1450
    side = rng.choice([24,36],n)
    x,y = rng.integers([18,60],[223,int(len(im)*.79)],(n,2)).T
    keep = np.ones(n, dtype=bool)
    for _,u,v,_ in boxes:
        keep &= (x-u)**2 + (y-v)**2 >= 21**2
    if name.startswith('1bcox0t'):
        keep &= (y>145) & ((x>49) | (y>292)) & (x<180)
    if name.startswith('198xbc0'):
        keep &= y>219
    if name.startswith('199iu0r'):
        keep &= y<110
    if name == '1bwx25m':
        keep &= y>168
    v = patches(im,x[keep],y[keep],side[keep])
    v *= rng.uniform(.8,1.35,(len(v),1,1))
    return v.reshape(len(v),-1), np.zeros(len(v),int)


X,Y = [],[]
for name, boxes in data['train'].items():
    im = image(name)

    for inputs,labels in [*augment(im,boxes),negatives(im,boxes,name)]:
        X.append(inputs)
        Y.append(labels)
X = np.concatenate(X)
Y = np.concatenate(Y)
model = MLPClassifier(hidden_layer_sizes=(32 if verify else 64,), max_iter=125, alpha=.19,random_state=104 if verify else 42, batch_size=384)
model.fit(X,Y)
# Find plausible false matches on recordings marked as background, then refit.
hard = []
for k, boxes in data['train'].items():
    if boxes: continue
    im=image(k)
    for side in [24,36]:
        xx,yy = np.meshgrid(np.arange(side//2,241-side//2,3), np.arange(int(.14*len(im)),int(.77*len(im)),3))
        v = patches(im,xx.ravel(),yy.ravel(),side).reshape(-1,144)
        scores = model.predict_proba(v)
        hits = v[(scores[:,0]<.85)]
        if len(hits):
            hard.append(hits)
hard=np.concatenate(hard)
print("Hard negatives", len(hard))
extra=np.concatenate([hard, hard.reshape(-1,12,12)[:,:,::-1].reshape(-1,144)])
model.fit(np.concatenate([X,extra]),np.concatenate([Y,np.zeros(len(extra),int)]))
target, pred = [], []
for k, boxes in data["test"].items():
    im = image(k)
    for label,x,y,side in boxes:
        p = model.predict_proba(patches(im,x,y,side).reshape(1,-1))[0]
        target.append(label)
        pred.append(model.classes_[p.argmax()] if p.max()>=.95 else 0)
print("Train samples",len(Y)+len(extra),"Test crops",len(target))
print(model.classes_,confusion_matrix(target,pred,labels=model.classes_))
net = {"ids":model.classes_.tolist(),
       "layers":[[w.T.round(6).tolist(), b.round(6).tolist()]
                 for w,b in zip(model.coefs_,model.intercepts_)]}
if verify:
    path = Path("public/aimodel.js")
    header,raw = path.read_text().split("CoachModel=")
    model = json.loads(raw.strip().rstrip(";"))
    assert net["ids"] == model["ids"]
    model["verifier"] = net["layers"]
    path.write_text(header + "CoachModel=" + json.dumps(model,separators=(",",":")) + ";\n")
else:
    write_model(net, Path(sys.argv[1]), data["train"])
