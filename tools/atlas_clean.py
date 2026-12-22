"""인물 그림(옷 전개도) 다듬기 (v30). joseph.jpg · dinah.jpg · asenath.jpg · folk_mask.png
   전개도가 수백 조각으로 잘려 있어서, 멀리서 보면 조각 사이의 색이 섞여 옷에 붉은 점이 보였다.
   ① 조각 사이 빈틈을 가까운 조각의 색으로 메우고 (조각 안쪽 그림은 그대로 둔다)
   ② 분류표(피부/머리/겉옷/속옷/가죽)에서 둘레와 다른 얼룩을 둘레의 종류로 고친다.
   한 번만 쓰는 도구다(다듬은 그림에 다시 쓰지 말 것).  python3 tools/atlas_clean.py <저장소 폴더>   (numpy, Pillow)"""
import sys, json, numpy as np
from PIL import Image
R = sys.argv[1].rstrip('/') + '/assets/heroes/'
N4 = ((0, 1), (0, -1), (1, 0), (-1, 0)); N8 = N4 + ((1, 1), (1, -1), (-1, 1), (-1, -1))
def model(n):
    m = json.load(open(R + n + '.json')); b = open(R + n + '.bin', 'rb').read(); nv = m['verts']
    f = lambda o, k: np.frombuffer(b, np.float32, k, o)
    return f(0, nv * 3).reshape(-1, 3), f(nv * 24, nv * 2).reshape(-1, 2), np.frombuffer(b, np.uint16, m['tris'] * 3, nv * 40).reshape(-1, 3).astype(int)
def raster(n, W):  # for every texel: which piece it belongs to (0 = none) and where on the body it lies
    pos, uv, T = model(n); par = np.arange(len(pos))
    def root(i):
        while par[i] != i: par[i] = par[par[i]]; i = par[i]
        return i
    for a, b, c in T: par[root(a)] = root(b); par[root(b)] = root(c)
    pid = np.zeros((W, W), np.int32); P = np.zeros((W, W, 3), np.float32); uvp = uv * W - 0.5
    for t in T:
        (ax, ay), (bx, by), (cx, cy) = uvp[t]; D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(D) < 1e-9: continue
        x0, x1, y0, y1 = max(0, int(min(ax, bx, cx))), min(W - 1, int(max(ax, bx, cx)) + 1), max(0, int(min(ay, by, cy))), min(W - 1, int(max(ay, by, cy)) + 1)
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); u = ((X - ax) * (cy - ay) - (cx - ax) * (Y - ay)) / D; v = ((bx - ax) * (Y - ay) - (X - ax) * (by - ay)) / D
        k = (u > -0.01) & (v > -0.01) & (u + v < 1.01); yy, xx = Y[k], X[k]; pid[yy, xx] = root(t[0]) + 1; u, v = u[k][:, None], v[k][:, None]
        P[yy, xx] = pos[t[0]] * (1 - u - v) + pos[t[1]] * u + pos[t[2]] * v
    return pid, P
def grow(a, ok, pid, n):  # spread the good texels outwards, inside their own piece only (pid) or anywhere (None)
    a = a.astype(np.float32).copy(); ok = ok.copy()
    for _ in range(n):
        s = np.zeros_like(a); w = np.zeros(ok.shape, np.float32)
        for d in N8:
            q = np.roll(ok, d, (0, 1)) * (1.0 if 0 in d else 0.6)
            if pid is not None: q = q * (np.roll(pid, d, (0, 1)) == pid)
            s += np.roll(a, d, (0, 1)) * q[..., None]; w += q
        k = ~ok & (w > 0)
        if pid is not None: k &= pid > 0
        if not k.any(): break
        a[k] = s[k] / w[k][:, None]; ok |= k
    return a, ok
def clean(a, pid): return grow(a, pid > 0, None, 48)[0]  # (the pieces themselves are left exactly as painted: repainting their rims broke the stripes of the coat)
u8 = lambda a: np.clip(np.rint(a), 0, 255).astype(np.uint8)
for n in ('joseph', 'dinah', 'asenath'):
    a = np.array(Image.open(R + n + '.jpg').convert('RGB')); pid, _ = raster(n, a.shape[0]); b = clean(a, pid)
    print(n, 'pieces', len(np.unique(pid)) - 1, 'inside untouched', bool((b[pid > 0] == a[pid > 0]).all()), 'gaps changed', (np.abs(b - a).mean(2)[pid == 0] > 25).mean().round(3)); Image.fromarray(u8(b)).save(R + n + '.jpg', quality=94, subsampling=0, optimize=True)
im = Image.open(R + 'folk_mask.png'); m = np.array(im); W = m.shape[1]; L = m.reshape(3, W, W, -1).copy(); pid, P = raster('joseph', W); inside = pid > 0
w = np.concatenate([L[0, :, :, :3], L[1, :, :, :2]], 2).astype(np.float32) / 255; cls = w.argmax(2); own = w.max(2) > 0.4  # 0 skin 1 hair 2 coat 3 cloth 4 leather
C = 0.014; lo = P[inside].min(0) - 0.1; g = ((P - lo) / C).astype(int); H = np.zeros(tuple(((P[inside].max(0) - lo) / C).astype(int) + 9) + (5,), np.float32)
k = inside & own; np.add.at(H, (g[k][:, 0], g[k][:, 1], g[k][:, 2], cls[k]), 1)
for ax in range(3): H = sum(np.roll(H, d, ax) for d in range(-3, 4))
V = H[g[..., 0].clip(0), g[..., 1].clip(0), g[..., 2].clip(0)]; V = V / np.maximum(V.sum(-1, keepdims=True), 1); top = V.argmax(-1); mine = np.take_along_axis(V, cls[..., None], -1)[..., 0]
y, x = P[..., 1], np.abs(P[..., 0]); body = inside & (y < 1.4) & (y > 0.16)
V[..., :2] = 0; V[..., 4] *= 0.7; top = V.argmax(-1)  # nothing on the clothes becomes skin or hair, and hardly anything becomes leather
bad = body & (((mine < 0.4) & (V.max(-1) > 0.45) & (cls > 0)) | (~own & (x < 0.24))) & (top != cls)
bad &= ~((P[..., 2] > 0.02) & (x < 0.15) & (y > 0.5))  # the open front of the coat keeps its own edge
torso = body & (x < 0.17) & (y > 0.45) & (y < 1.3) & (cls < 2)
z = P[..., 2]; torso |= inside & (x < 0.21) & (((z < -0.02) & (y > 0.45) & (y < 1.475) & (cls < 2)) | ((y > 1.13) & (y < 1.475) & (cls == 4)))  # nor on the back, and no leather above the belt (they showed as thin red and brown scratches)
bad |= torso; top = np.where((V.max(-1) < 0.05) | (torso & (top == 4)), 2, top)  # no bare skin and no hair in the middle of the coat
print('mask: put right', bad[inside].mean().round(4), 'from', np.bincount(cls[bad], minlength=5), 'to', np.bincount(top[bad], minlength=5))
for c in range(5): L[0 if c < 3 else 1, :, :, c if c < 3 else c - 3][bad] = np.where(top[bad] == c, 255, 0)
trunk = inside & (y > 0.45) & (((x < 0.17) & (y < 1.3)) | ((x < 0.21) & (z < -0.02) & (y < 1.475)))  # …not even a trace of them: a third of skin in a texel was still a red scratch
lost = np.where(trunk, np.maximum(L[0, :, :, 0], L[0, :, :, 1]), 0); L[0, :, :, 0][trunk] = 0; L[0, :, :, 1][trunk] = 0; L[0, :, :, 2] = np.minimum(255, L[0, :, :, 2].astype(int) + lost).astype(np.uint8); L[2][trunk] = np.where(np.arange(L.shape[-1]) < 3, 0, L[2][trunk])
for i in range(3): L[i] = u8(clean(L[i], pid))
Image.fromarray(L.reshape(m.shape), im.mode).save(R + 'folk_mask.png', optimize=True)
