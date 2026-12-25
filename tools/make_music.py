#!/usr/bin/env python3
"""0 A.D. (Wildfire Games, CC BY-SA 3.0) 음악에서 이 게임에 쓰는 곡을 다듬어 music/ 에 넣어요.
쓰는 법: python3 tools/make_music.py <0ad audio/music 폴더> <내보낼 폴더>
긴 곡은 가장 조용해지는 자리에서 끊어 부드럽게 줄이고, 음량을 장면마다 정한 크기(LUFS)로 맞춰요."""
import subprocess, sys, json, re, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
# 파일: (원곡, 시작 초, 가장 긴 길이, 음량)
T = {
 'j_theme': ('Sunrise', 0, 145, -17), 'j_canaan': ('Land_between_the_two_Seas', 0, 135, -19), 'j_canaan2': ('Mountain_Idyll', 0, 110, -20),
 'j_caravan': ('Sands_of_Time', 0, 130, -18), 'j_egypt': ('Along_the_Nile', 0, 130, -18), 'j_egypt2': ('Mediterranean_Waves', 0, 125, -19),
 'j_house': ('Land_Between_Rivers', 0, 136, -20), 'j_house2': ('From_Every_Corner', 0, 95, -20), 'j_night': ('Cradle_of_Civilization', 0, 130, -24), 'j_night2': ('Elysian_Fields', 0, 100, -23),
 'j_dream': ('Mirage', 0, 105, -21), 'j_dread': ('Point_of_No_Return', 0, 130, -21), 'j_pit': ('Only_300_Stood', 0, 125, -20), 'j_mourn': ('Dried_Tears', 0, 90, -19),
 'j_prison': ('Beyond_The_Indus', 0, 130, -22), 'j_hope': ('Expedition', 0, 105, -19), 'j_famine': ('Harsh_Lands_Rugged_People', 0, 130, -20),
 'j_plenty': ('Harvest_Festival', 0, 125, -18), 'j_court': ('Valley_of_the_Nile', 0, 130, -18), 'j_triumph': ('Ammon-Ra', 0, 120, -17), 'j_finale': ('The_Road_Ahead', 0, 150, -18),
}
SR = 44100
def one(k):
    src, st, mx, lu = T[k]; f = os.path.join(sys.argv[1], src + '.ogg')
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
    h = SR // 10; n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h, 2) ** 2).mean((1, 2))); on = np.where(e > 0.0012)[0]
    a = max(int(st * 10), on[0]) if st == 0 else int(st * 10); z = on[-1] + 1; fade = 0.6
    if z - a > mx * 10:  # 뒤쪽 35초 안에서 가장 잔잔한 3초를 찾아 거기서 끝내요
        w = np.convolve(e, np.ones(30) / 30, 'same'); lo = int(a + (mx - 35) * 10); z = lo + int(np.argmin(w[lo:int(a + mx * 10)])) + 15; fade = 4.5
    x = x[a * h:z * h].copy(); m = min(len(x), int(fade * SR)); x[-m:] *= (np.cos(np.linspace(0, np.pi, m)) * .5 + .5)[:, None]
    raw = x.astype(np.float32).tobytes(); inp = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-']
    r = subprocess.run(['ffmpeg', '-hide_banner', *inp, '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=raw, capture_output=True).stderr.decode()
    L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); out = os.path.join(sys.argv[2], k + '.mp3'); g = lu - L
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false', '-c:a', 'libmp3lame', '-b:a', '112k', '-map_metadata', '-1',
      '-metadata', f"title={src.replace('_', ' ')}", '-metadata', 'artist=Wildfire Games (0 A.D.)', '-metadata', 'copyright=CC BY-SA 3.0', out], input=raw, check=True)
    return k, src, round(len(x) / SR, 2), round(L, 1), round(g, 1), os.path.getsize(out)
if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    with ThreadPoolExecutor(4) as p:
        for r in p.map(one, T): print(*r)
