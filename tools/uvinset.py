"""인물 전개도(UV) 가장자리를 한 칸 안으로 (v61). joseph · joseph_lo · joseph_lo2 · dinah · asenath 의 .bin
   전개도 조각들이 빈틈 없이 붙어 있어서, 조각 가장자리를 읽을 때 옆 조각의 색(머리카락, 신발의 금색, 가죽)이 섞여 들어왔다.
   몸에서는 한 칸이 4 mm나 되고 길게 늘어나기도 해서, 총리의 흰옷 옆선에 어둡고 누런 틈이 세로로 보였다.
   조각마다 가장자리의 점만 안쪽으로 옮긴다(그림은 그대로). 한 번만 쓰는 도구다: 쓴 모델은 json에 "inset"이 적힌다.
   python3 tools/uvinset.py <저장소 폴더> [이름 …]   (numpy, Pillow)"""
import sys, json, numpy as np
from PIL import Image
R = sys.argv[1].rstrip('/') + '/assets/heroes/'; D = 0.95
for name in sys.argv[2:] or ['joseph', 'joseph_lo', 'joseph_lo2', 'dinah', 'asenath']:
    m = json.load(open(R + name + '.json'))
    if m.get('inset'): print(name, '이미 했다'); continue
    b = bytearray(open(R + name + '.bin', 'rb').read()); nv = m['verts']; W = Image.open(R + m.get('tex', name + '.jpg')).size[0]
    pos = np.frombuffer(b, np.float32, nv * 3, 0).reshape(-1, 3); at = nv * 24; uv = np.frombuffer(b, np.float32, nv * 2, at).reshape(-1, 2).astype(np.float64) * W
    T = np.frombuffer(b, np.uint16, m['tris'] * 3, nv * 40).reshape(-1, 3).astype(int)
    key = np.round(uv * 64).astype(int); _, same = np.unique(np.c_[key, np.round(pos * 1e5).astype(int)], axis=0, return_inverse=True); same = same.reshape(-1)  # one point of the body at one place of the picture
    F = same[T]; n = same.max() + 1; q = np.zeros((n, 2)); q[same] = uv
    sgn = np.sign((q[F[:, 1], 0] - q[F[:, 0], 0]) * (q[F[:, 2], 1] - q[F[:, 0], 1]) - (q[F[:, 1], 1] - q[F[:, 0], 1]) * (q[F[:, 2], 0] - q[F[:, 0], 0]))
    E = {}
    for f, t in enumerate(F):
        if sgn[f] == 0: continue
        for k in range(3):
            a, c = t[k], t[(k + 1) % 3]; e = (min(a, c), max(a, c)); E.setdefault(e, []).append((f, a, c, t[(k + 2) % 3]))
    lines = [[] for _ in range(n)]  # the border lines at a point: (a point of the line, the way in)
    for e, fs in E.items():
        if len(fs) != 1: continue
        f, a, c, o = fs[0]; d = q[c] - q[a]; l = np.hypot(*d)
        if l < 1e-9: continue
        w = np.array([-d[1], d[0]]) / l
        if np.dot(q[o] - q[a], w) < 0: w = -w
        lines[a].append((w, l)); lines[c].append((w, l))
    room = np.full(n, 1e9)  # how far a point may go: under half of the smallest height and a third of the longest edge of its faces
    far = np.zeros(n)
    for f, t in enumerate(F):
        p = q[t]; L = [np.hypot(*(p[(k + 1) % 3] - p[k])) for k in range(3)]; area = abs((p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[1, 1] - p[0, 1]) * (p[2, 0] - p[0, 0]))
        for k in range(3): far[t[k]] = max(far[t[k]], min(L[k], L[(k + 2) % 3]))
    mv = np.zeros((n, 2)); cnt = 0
    for i in range(n):
        if not lines[i]: continue
        ws = np.array([w for w, _ in lines[i]]); x = np.zeros(2)
        for _ in range(60):  # as little as will do to be D inside of every line
            g = D - ws @ x
            if g.max() < 1e-3: break
            j = g.argmax(); x = x + ws[j] * g[j]
        l = np.hypot(*x); cap = min(6.0, far[i] * 0.34)
        if l > cap: x *= cap / l
        mv[i] = x; cnt += 1
    new = q + mv
    def area(Q): return (Q[F[:, 1], 0] - Q[F[:, 0], 0]) * (Q[F[:, 2], 1] - Q[F[:, 0], 1]) - (Q[F[:, 1], 1] - Q[F[:, 0], 1]) * (Q[F[:, 2], 0] - Q[F[:, 0], 0])
    A0 = area(q)
    for r in range(12):  # a face must not turn over: its points go back half way until none does
        A1 = area(new); bad = (A1 * sgn < 0.12 * np.abs(A0)) & (sgn != 0)
        if not bad.any(): break
        back = np.unique(F[bad]); mv[back] *= 0.6; new = q + mv
    print(name, 'atlas', W, 'points', n, 'on a border', cnt, 'moved mean', np.hypot(*mv.T)[np.hypot(*mv.T) > 0].mean().round(2), 'max', np.hypot(*mv.T).max().round(2), 'turned over', int((area(new) * sgn < 0).sum()), 'rounds', r)
    b[at:at + nv * 8] = (new[same] / W).astype(np.float32).tobytes(); m['inset'] = D
    open(R + name + '.bin', 'wb').write(b); json.dump(m, open(R + name + '.json', 'w'), ensure_ascii=False, separators=(',', ':'))
