"""folk_mask.png을 몸 위에서 다시 살핀다: 허리띠 끈의 아랫부분은 가죽, 손목은 소매 끝에서 또렷하게, 겉옷 위의 얼룩은 지운다.
   python3 tools/folkmask_fix.py  (assets/heroes/joseph.{json,bin,jpg}, folk_mask.png → folk_mask.png)
   뼈대 자세의 자리와 그려진 색을 함께 본다. 한 번 돌린 것을 다시 돌려도 같다."""
import json, sys
import numpy as np
from PIL import Image
A = 'assets/heroes/'
m = json.load(open(A + 'joseph.json')); b = open(A + 'joseph.bin', 'rb').read(); n = m['verts']; o = 0
def take(t, c):
    global o
    a = np.frombuffer(b, t, c, o); o += a.nbytes; return a
P = take('f4', n * 3).reshape(-1, 3); take('f4', n * 3); UV = take('f4', n * 2).reshape(-1, 2); BO = take('f4', n); take('f4', n); I = take('u2', m['tris'] * 3).reshape(-1, 3)
M = np.asarray(Image.open(A + 'folk_mask.png').convert('RGB')).copy(); S = M.shape[1]
T = np.asarray(Image.open(A + 'joseph.jpg').convert('RGB').resize((S, S), Image.BOX)).astype(float)
pos = np.full((S, S, 3), np.nan); who = np.full((S, S), -1)
first = BO.astype(int) % 32 # 꼭짓점이 따르는 뼈
for t in I:
    u = UV[t] * S; d = (u[1, 0] - u[0, 0]) * (u[2, 1] - u[0, 1]) - (u[1, 1] - u[0, 1]) * (u[2, 0] - u[0, 0])
    if abs(d) < 1e-9: continue
    a0, a1 = int(max(0, u[:, 0].min() - 1)), int(min(S, u[:, 0].max() + 2)); b0, b1 = int(max(0, u[:, 1].min() - 1)), int(min(S, u[:, 1].max() + 2))
    X, Y = np.meshgrid(np.arange(a0, a1) + .5, np.arange(b0, b1) + .5)
    j = ((X - u[0, 0]) * (u[2, 1] - u[0, 1]) - (Y - u[0, 1]) * (u[2, 0] - u[0, 0])) / d; k = ((u[1, 0] - u[0, 0]) * (Y - u[0, 1]) - (u[1, 1] - u[0, 1]) * (X - u[0, 0])) / d
    e = .12 + 1.2 / np.sqrt(abs(d)); q = (j > -e) & (k > -e) & (j + k < 1 + e); j = np.clip(j, 0, 1); k = np.clip(k, 0, 1)
    c = P[t[0]] * (1 - j - k)[..., None] + P[t[1]] * j[..., None] + P[t[2]] * k[..., None]
    s = pos[b0:b1, a0:a1]; inn = (j > 0) & (k > 0) & (j + k < 1); q &= np.isnan(s[..., 0]) | inn
    s[q] = c[q]; who[b0:b1, a0:a1][q] = first[t[0]]
x, y, z = pos[..., 0], pos[..., 1], pos[..., 2]; ax = abs(x); on = ~np.isnan(x)
r, g, bl = T[..., 0], T[..., 1], T[..., 2]; L = r * .3 + g * .59 + bl * .11; sat = T.max(2) - T.min(2)
a, c = M[:S].astype(int), M[S:2 * S].astype(int)
with np.errstate(invalid='ignore'):
    brown = (r > g + 8) & (g > bl + 2) & (L < 150) & (r - bl < 95) & (r < 175) & (r - g < 62)
    strap = on & brown & (z > .03) & (x > -.005) & (x < .05) & (y > .80) & (y < 1.07)
    belt = on & brown & (y > 1.055) & (y < 1.135) & (ax < .15)
    hands = on & (ax > .165) & (y > .66) & (y < 1.0)
    peach = (L > 158) & (r - bl > 42) & (r - bl < 120) & (r > 195) & (g < 205)
    coat = on & (y > .46) & (y < 1.44) & (z > -.3) & ~hands & ~strap & ~belt & (a[..., 0] < 110) & (a[..., 1] < 110)
    shirt = coat & (ax < .1) & (z > .0) & (L > 205) & (sat < 46)
    bag = on & (x > .07) & (x < .172) & (y > .68) & (y < 1.08) & (z > -.02) # 주머니와 고리는 손대지 않는다 (게임이 납작하게 눌러 천으로 칠한다)
    stripes = coat & ~shirt & ~bag & ((sat > 46) | (ax > .1)) & ~((ax < .075) & (z > .02))
    box = on & (z > .03) & (x > -.012) & (x < .058) & (y > .79) & (y < 1.07)
    for _ in range(1): # 끈의 가장자리 한 칸까지 가죽
        g2 = strap.copy(); g2[1:] |= strap[:-1]; g2[:-1] |= strap[1:]; g2[:, 1:] |= strap[:, :-1]; g2[:, :-1] |= strap[:, 1:]; strap = g2 & box
    flap = bag & (x < .135) & (y > 1.064) & (y < 1.125) & (a[..., 0] < 110)
def put(q, A0, C0): a[q] = A0; c[q] = C0
put(strap | belt | flap, (0, 0, 0), (0, 255, 0)); put(shirt, (0, 0, 0), (255, 0, 0)); put(stripes, (0, 0, 255), (0, 0, 0))
put(hands & (y < .935) & (y > .885) & peach, (255, 0, 0), (0, 0, 0)); put(hands & ~bag & (y >= .935), (0, 0, 255), (0, 0, 0)); put(hands & ~peach & (y > .92) & ~bag, (0, 0, 255), (0, 0, 0))
# 치맛자락(골반과 다리를 따르는 천)에 남은 살색 · 머리색 · 가죽 점: 길게 늘어난 자리라 한 칸이 세로줄로 보인다. 끈과 허리띠와 주머니는 그대로
with np.errstate(invalid='ignore'):
    skirt = on & np.isin(who, (0, 1, 7, 9)) & (y > .46) & (y < 1.05) & ~strap & ~belt & ~box & ~(bag & (y > .94))
    near = skirt.copy()
    for _ in range(2): # 조각 가장자리 밖의 빈 칸까지 (부드럽게 읽을 때 번지지 않게)
        g2 = near.copy(); g2[1:] |= near[:-1]; g2[:-1] |= near[1:]; g2[:, 1:] |= near[:, :-1]; g2[:, :-1] |= near[:, 1:]; near = (g2 & ~on) | skirt
    dots = near & ((a[..., 0] > 20) | (a[..., 1] > 20) | (c[..., 1] > 20))
put(dots, (0, 0, 255), (0, 0, 0))
M[:S], M[S:2 * S] = a, c
Image.fromarray(M).save(sys.argv[1] if len(sys.argv) > 1 else A + 'folk_mask.png', optimize=True)
print('dots', dots.sum(), 'strap', strap.sum(), 'belt', belt.sum(), 'shirt', shirt.sum(), 'stripes', stripes.sum(), 'hands', (hands & peach).sum())
