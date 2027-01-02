"""인물 전개도(UV) 가장자리를 한 칸 안으로 (v61). joseph · joseph_lo · joseph_lo2 · dinah · asenath 의 .bin
   전개도 조각들이 빈틈 없이 붙어 있어서, 조각 가장자리를 읽을 때 옆 조각의 색(머리카락, 신발의 금색, 가죽)이 섞여 들어왔다.
   몸에서는 한 칸이 4 mm나 되고 길게 늘어나기도 해서, 총리의 흰옷 옆선에 어둡고 누런 틈이 세로로 보였다.
   조각마다 가장자리의 점이 안쪽으로 얼마나 갈지를 파일 끝에 덧붙인다(원래 좌표는 그대로 두고, 그릴 때만 더한다: js/heroasset.js). 줄무늬를 가로질러서는 2 mm까지만(채색옷의 줄이 솔기에서 끊기지 않게). 한 번만 쓰는 도구다: 쓴 모델은 json에 "inset"이 적힌다.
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
    # which way the stripes run: down the body and round the arms. Across them a point may hardly move, or the stripes would break at every seam
    bone = np.frombuffer(b, np.float32, nv, nv * 32); bn = np.zeros(n, int); bn[same] = bone.astype(int) % 32; P3 = np.zeros((n, 3)); P3[same] = pos; names = [d[0] for d in m['def']]; at3 = {d[0]: np.array(d[2:5], float) for d in m['def']}
    best = np.zeros(n); J = np.zeros((n, 3, 2)); Nm = np.zeros((n, 3))
    for f, t in enumerate(F):
        e = np.array([q[t[1]] - q[t[0]], q[t[2]] - q[t[0]]]); dt = np.linalg.det(e)
        if abs(dt) < 0.3: continue
        d3 = np.array([P3[t[1]] - P3[t[0]], P3[t[2]] - P3[t[0]]]); j = np.linalg.solve(e, d3).T; nn = np.cross(d3[0], d3[1]); nn /= np.linalg.norm(nn) + 1e-12
        for i in t:
            if abs(dt) > best[i]: best[i] = abs(dt); J[i] = j; Nm[i] = nn
    def across(i):
        nm = names[bn[i]] if bn[i] < len(names) else ''
        if nm in ('uArmL', 'uArmR', 'fArmL', 'fArmR'):
            s_ = nm[-1]; a = at3['hand' + s_] - at3['uArm' + s_]; return a / np.linalg.norm(a), 0.0022
        if nm in ('pelvis', 'chest') or nm.startswith('thigh') or nm.startswith('shin') or nm.startswith('cape') or nm.startswith('skirt'):
            a = np.cross([0, 1, 0], Nm[i]); l = np.linalg.norm(a); return (a / l if l > 0.05 else np.array([1.0, 0, 0])), 0.0022
        return None, 0.0
    mv = np.zeros((n, 2)); cnt = 0; got = []
    def fit(ws, g, lim, cap, t):  # the smallest step that lies t inside of every border line, goes no further than lim across the stripes, and no further than cap
        x = np.zeros(2)
        for _ in range(70):
            far_ = t - ws @ x; k = far_.argmax(); ok = far_[k] < 0.02
            if not ok: x = x + ws[k] * far_[k]
            if g is not None:
                c = g @ x
                if abs(c) > lim: x = x - g * (c - np.sign(c) * lim) / (g @ g); ok = False
            l = np.hypot(*x)
            if l > cap: x = x * cap / l; ok = False
            if ok: return x
        return None
    for i in range(n):
        if not lines[i]: continue
        ws = np.array([w for w, _ in lines[i]]); ax, lim = across(i); g = None if ax is None else J[i].T @ ax
        if g is not None and g @ g < 1e-14: g = None
        cap = 0.8 if ax is None else min(6.0, far[i] * 0.34)
        for t in (D, 0.75, 0.55, 0.4, 0.25, 0.12):
            x = fit(ws, g, lim, cap, t)
            if x is not None: mv[i] = x; cnt += 1; got.append(t); break
        else: got.append(0)
    new = q + mv
    def area(Q): return (Q[F[:, 1], 0] - Q[F[:, 0], 0]) * (Q[F[:, 2], 1] - Q[F[:, 0], 1]) - (Q[F[:, 1], 1] - Q[F[:, 0], 1]) * (Q[F[:, 2], 0] - Q[F[:, 0], 0])
    A0 = area(q)
    for r in range(12):  # a face must not turn over: its points go back half way until none does
        A1 = area(new); bad = (A1 * sgn < 0.12 * np.abs(A0)) & (sgn != 0)
        if not bad.any(): break
        back = np.unique(F[bad]); mv[back] *= 0.6; new = q + mv
    print(name, 'atlas', W, 'points', n, 'on a border', cnt, 'moved mean', np.hypot(*mv.T)[np.hypot(*mv.T) > 0].mean().round(2), 'max', np.hypot(*mv.T).max().round(2), 'turned over', int((area(new) * sgn < 0).sum()), 'rounds', r, 'how far inside', {t: got.count(t) for t in sorted(set(got), reverse=True)})
    d8 = np.clip(np.rint(mv[same] * 20), -127, 127).astype(np.int8); m['inset'] = 20  # twentieths of a point of the picture, written behind everything else in the file
    open(R + name + '.bin', 'wb').write(bytes(b) + d8.tobytes()); j0 = open(R + name + '.json', encoding='utf-8').read().rstrip(); assert j0.endswith('}'); open(R + name + '.json', 'w', encoding='utf-8').write(j0[:-1].rstrip() + ',\n "inset": 20\n}\n')
