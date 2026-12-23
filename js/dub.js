/* 약속의 길 — v32 한국어 더빙 (dub.js)
   연기가 담긴 녹음 파일만 틀어요 (기계가 읽어 주는 소리는 쓰지 않아요). 녹음이 하나도 없으면 아무 일도 하지 않고 설정에도 나오지 않아요.
   · 녹음 넣는 법: assets/dub/ 에 파일을 두고 index.json 에 { "키": "파일이름" } 을 적어요. 키는 docs/더빙대본.md 에 대사마다 있어요 (G.Dub.key(이름, 말)).
   · 말이 끝나기 전에는 자막이 넘어가지 않고, 말하는 동안 음악이 조금 작아져요. */
'use strict';
(function (G) {
const Game = G.Game, UI = G.UI, Cine = G.Cine, D = G.Dub = { speaking: false, last: null, ready: false }; if (!Game || !UI) return;
const SET = () => Game.SET, on = D.on = () => D.ready && SET().dub !== 'off' && !document.hidden;
D.key = (n, t) => { let h = 2166136261; for (const c of (n || '') + '|' + t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
let map = {}, tok = 0, au = null, guard = 0; D.set = m => { map = m || {}; D.ready = Object.keys(map).length > 0; }; fetch('assets/dub/index.json').then(r => r.ok ? r.json() : {}).then(D.set).catch(() => { });
const duck = v => { if (G.Audio && G.Audio.duck && !(Cine && Cine.on)) G.Audio.duck(v); };
const end = k => { if (k !== tok || !D.speaking) return; clearTimeout(guard); D.speaking = false; duck(false); };
D.stop = () => { tok++; clearTimeout(guard); if (au) { au.pause(); au = null; } if (D.speaking) { D.speaking = false; duck(false); } };
D.time = () => au && au.duration > 0 && isFinite(au.duration) ? au.currentTime / au.duration : null; /* how far the recording is, 0…1 (the lips follow it) */
D.line = function (n, t) { if (!D.ready) return; D.stop(); if (!on() || !t) return; n = n || ''; const f = map[D.key(n, t)]; if (!f) return; const k = ++tok; D.last = { n, t, file: f };
  au = new Audio('assets/dub/' + f); au.volume = Math.min(1, SET().sfx === undefined ? 0.95 : SET().sfx * 1.15); au.onended = au.onerror = () => end(k); D.speaking = true; duck(true); guard = setTimeout(() => { if (k === tok) D.stop(); }, 45000); au.play().catch(() => end(k)); };
/* 대화 · 컷신 · 길동무 */
const o0 = UI.onLine; UI.onLine = function (L) { if (L && L.along) { if (o0) o0.apply(this, arguments); return; } if (!(L && L._p)) D.line(L && L.n, L && (L._full || (UI.txt ? UI.txt(L.t || '') : L.t))); if (o0) return o0.apply(this, arguments); };
if (G.Film && G.Film.sub) { const s0 = G.Film.sub; G.Film.sub = function (n, t, sec) { const r = s0.apply(this, arguments); D.line(n, t); return r; }; }
let was = false; setInterval(() => { const live = (UI.inDialog && UI.inDialog()) || (Cine && Cine.on) || (G.Film && G.Film.saying && G.Film.saying()); if (was && !live && D.speaking) D.stop(); was = live; if (D.speaking && !on()) D.stop(); }, 200); addEventListener('pagehide', D.stop);
})(window.G);
