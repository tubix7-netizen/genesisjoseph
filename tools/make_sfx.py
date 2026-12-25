#!/usr/bin/env python3
"""효과음 묶음 만들기: python3 -I tools/make_sfx.py <game-sound-effects 패키지의 public/sounds> <@fastmotion/sfx 패키지의 sounds>
   sfx/bank.mp3 (짧은 소리들을 한 줄로) + sfx/loop_*.mp3 (이어지는 소리) + js/realsfx_bank.js (자리표)
   모든 녹음은 CC0 1.0 (sfx/CREDITS.md). 아기 울음은 여기서 셈으로 만들어요."""
import subprocess, sys, os, json
import numpy as np
A, B = sys.argv[1], sys.argv[2]; SR = 44100; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
og, im, rp, fs = A + '/opengameart/', A + '/impact-sounds/', A + '/rpg-audio/', A + '/freesound/'
def load(p, ss=0, t=None):
    c = ['ffmpeg', '-v', 'error', '-i', p, '-ss', str(ss)] + (['-t', str(t)] if t else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, dtype=np.float32).copy()
def tidy(x, mx=2.5):
    pk = np.abs(x).max() + 1e-9; on = np.where(np.abs(x) > pk * 0.012)[0]; x = x[max(0, on[0] - 90):on[-1] + 400][:int(mx * SR)]
    n = min(len(x) // 3, int(0.06 * SR)); x[-n:] *= np.linspace(1, 0, n) ** 1.5; x[:60] *= np.linspace(0, 1, 60)
    w = int(0.05 * SR); e = np.sqrt(np.convolve(x * x, np.ones(w) / w, 'same').max()); g = min(0.2 / e, 0.92 / np.abs(x).max()); return x * g
def lp(x, f):
    X = np.fft.rfft(x); k = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (k / f) ** 4), len(x)).astype(np.float32)
def shift(x, r): i = np.arange(0, len(x) - 1, r); return np.interp(i, np.arange(len(x)), x).astype(np.float32)
# ---- 아기 울음: 목청 떨림(400~520Hz) + 아기 입안 울림 + 숨
rng = np.random.default_rng(7)
def voice(d, f0, form, br=0.05, rough=0.01, att=0.06, rel=0.16):
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; f = np.interp(u, np.linspace(0, 1, len(f0)), f0); j = np.convolve(rng.standard_normal(n + 800), np.ones(800) / 800, 'same')[:n] * 28 * rough
    ph = 2 * np.pi * np.cumsum(f * (1 + j + 0.012 * np.sin(2 * np.pi * 6.3 * t))) / SR; o = np.zeros(n)
    for h in range(1, 22):
        fh = f * h; a = sum(g / (1 + ((fh - F) / bw) ** 2) for F, bw, g in form) * h ** -0.55; o += np.where(fh < 11000, a, 0) * np.sin(ph * h + h)
    nz = rng.standard_normal(n); N = np.fft.rfft(nz); k = np.fft.rfftfreq(n, 1 / SR); N *= sum(g / (1 + ((k - F) / (bw * 1.6)) ** 2) for F, bw, g in form); nz = np.fft.irfft(N, n); o = o / np.abs(o).max() + br * nz / np.abs(nz).max()
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel); return o * e ** 0.8 * (1 + 0.1 * np.sin(2 * np.pi * 23 * t) * (u > 0.5))
WA = [(1050, 230, 1), (1750, 260, .5), (3600, 420, .55), (5600, 700, .22)]
def cry():
    out = np.zeros(int(4.6 * SR)); t = 0.02
    for d, a, k in [(0.62, .7, 1), (0.95, 1, 1.06), (0.82, .92, 1.02), (0.7, .6, .95)]:
        v = voice(d, [360 * k, 470 * k, 500 * k, 480 * k, 440 * k, 350 * k], WA) * a; s = int(t * SR); out[s:s + len(v)] += v; t += d + 0.04
        b = rng.standard_normal(int(0.2 * SR)); X = np.fft.rfft(b); kf = np.fft.rfftfreq(len(b), 1 / SR); b = np.fft.irfft(X / (1 + ((kf - 2300) / 700) ** 2), len(b)); b *= np.hanning(len(b)) / np.abs(b).max() * 0.1; s = int(t * SR); out[s:s + len(b)] += b; t += 0.25
    return out.astype(np.float32)
def coo():
    a = voice(0.5, [300, 345, 330, 290], [(520, 160, 1), (1500, 260, .22), (3300, 500, .06)], 0.05, 0.006, 0.12, 0.22); b = voice(0.42, [280, 300, 262, 240], [(480, 150, 1), (1400, 260, .16)], 0.06, 0.006, 0.12, 0.24) * 0.6
    return np.concatenate([a, np.zeros(int(0.16 * SR)), b]).astype(np.float32)
R = lambda p, n, k0=0: [p % i for i in range(k0, k0 + n)]
P = {
 'step_grass': R(im + 'footstep_grass_%03d.mp3', 5), 'step_stone': R(im + 'footstep_concrete_%03d.mp3', 5), 'step_wood': R(im + 'footstep_wood_%03d.mp3', 5), 'step_sand': R(im + 'footstep_carpet_%03d.mp3', 5),
 'thud': R(im + 'impactSoft_heavy_%03d.mp3', 3), 'stamp': R(im + 'impactSoft_medium_%03d.mp3', 3), 'hammer': [og + 'hammer-%d.mp3' % i for i in (1, 2, 3, 5)], 'wood': R(im + 'impactWood_medium_%03d.mp3', 3), 'chop': [og + 'wood_chop-%d.mp3' % i for i in (2, 3, 4)],
 'mine': R(im + 'impactMining_%03d.mp3', 4), 'dig': [og + 'dig-1.mp3'], 'leaf': [og + 'leaves-%d.mp3' % i for i in (1, 3, 5)], 'twig': [og + 'twig_snap-1.mp3', og + 'twig_snap-2.mp3'],
 'pour': [og + 'pour-1.mp3'], 'splash': [og + 'splash-1.mp3', og + 'splash-2.mp3', og + 'splash-5.mp3'], 'bubble': [og + 'bubbles-2.mp3', og + 'bubbles-3.mp3'],
 'bag': [rp + 'handleSmallLeather.mp3', rp + 'handleSmallLeather2.mp3'], 'cloth': [rp + 'cloth%d.mp3' % i for i in (1, 2, 3, 4)], 'coins': [rp + 'handleCoins.mp3', rp + 'handleCoins2.mp3'], 'page': [og + 'page_turn-%d.mp3' % i for i in (1, 2, 4)],
 'air': [B + '/whooshes/whoosh-fast-soft.flac', B + '/whooshes/whoosh-fast-medium.flac'], 'whoosh': [B + '/whooshes/whoosh-medium-soft.flac'], 'hit': R(im + 'impactPunch_medium_%03d.mp3', 3), 'crit': R(im + 'impactPunch_heavy_%03d.mp3', 2), 'arrow': R(im + 'impactPlank_medium_%03d.mp3', 2),
 'eat': [og + 'eat-%d.mp3' % i for i in (1, 2, 4, 5)], 'gulp': [og + 'drink-%d.mp3' % i for i in (2, 3, 4)], 'door': [rp + 'doorOpen_1.mp3', rp + 'doorOpen_2.mp3'], 'creak': [rp + 'creak1.mp3', rp + 'creak2.mp3'], 'chain': [og + 'chain-%d.mp3' % i for i in (2, 3, 4)],
 'scratch': [B + '/writing-and-drawing/writing-chalk-write.flac'], 'thunder': [og + 'thunder-1.mp3'], 'clap': [og + 'clap-%d.mp3' % i for i in (1, 2, 3)], 'flap': [og + 'wing_flap-2.mp3', og + 'wing_flap-1.mp3'], 'heart': [og + 'heartbeat-1.mp3'],
 'sheep': [og + 'sheep-%d.mp3' % i for i in (1, 2, 3)], 'cow': [og + 'cow-1.mp3'], 'horse': [og + 'horse-1.mp3'], 'crow': [og + 'crow-1.mp3'], 'bird': [og + 'bird-5.mp3'],
 'knife': [rp + 'knifeSlice.mp3', rp + 'knifeSlice2.mp3'], 'cut': [og + 'chop_food-1.mp3', og + 'chop_food-3.mp3'], 'squish': [og + 'squish-%d.mp3' % i for i in (1, 3, 4, 5)], 'clay': [fs + 'porcelain-1.mp3', fs + 'porcelain-5.mp3'], 'crash': [im + 'impactPlate_heavy_000.mp3', im + 'impactPlate_heavy_002.mp3'],
}
out = [np.zeros(int(0.1 * SR), np.float32)]; click = np.zeros(int(0.1 * SR), np.float32); click[0:4] = [0.9, -0.9, 0.9, -0.9]; out.append(click); pos = sum(map(len, out)); IDX = {}
def put(k, x):
    global pos
    IDX.setdefault(k, []).append([round(pos / SR - 0.1, 4), round(len(x) / SR, 3)]); out.append(x.astype(np.float32)); g = np.zeros(int(0.07 * SR), np.float32); out.append(g); pos += len(x) + len(g)
for k, L in P.items():
    for f in L:
        x = load(f)
        if k == 'step_sand': x = lp(shift(x, 0.86), 3200)
        put(k, tidy(x, 4.2 if k == 'thunder' else 2.4))
put('cry', tidy(cry(), 5)); put('coo', tidy(coo(), 2))
def enc(x, f, br): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', br, f], input=x.astype(np.float32).tobytes(), check=True)
allx = np.concatenate(out); enc(allx, ROOT + '/sfx/bank.mp3', '64k')
for n, f, r in [('birds', og + 'forest-1.mp3', .05), ('night', og + 'crickets-2.mp3', .045), ('wind', og + 'wind-4.mp3', .08), ('water', og + 'water_flow-2.mp3', .08), ('rain', og + 'rain-2.mp3', .1), ('fire', og + 'campfire-1.mp3', .08), ('fry', fs + 'frying_sizzle-1.mp3', .1)]:
    x = load(f); x = x * (r / np.sqrt((x * x).mean())); x = np.tanh(x * 1.1) / 1.1; enc(x, ROOT + '/sfx/loop_%s.mp3' % n, '56k')
open(ROOT + '/js/realsfx_bank.js', 'w').write('/* 효과음 자리표 (tools/make_sfx.py가 만들어요: 시작 초, 길이) */\n(window.G = window.G || {}).SFX_BANK = ' + json.dumps(IDX, separators=(',', ':')) + ';\n'); print(len(allx) / SR, 's', sum(len(v) for v in IDX.values()), 'sounds')
