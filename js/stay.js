/* 약속의 길 — v59 해 놓은 일은 세상에 남는다 (stay.js)
   일하는 장면이 끝나면 그 결과가 지도에 그대로 남아야 한다. 결과를 걸음(step) 이름으로 짐작해서 그리지 말고, 저장에 적어 두고 그 기록으로 그린다.
   G.Stay.done(key, val)  이 일을 여기서 했다 (S.q.stay[key] = { d: 날, v: val }). 저장에 들어가고, 이어하기에서 그대로 돌아온다.
   G.Stay.of(key)         그 기록 (없으면 null). age(key) = 그 뒤로 지난 날 수 (안 했으면 -1).
   G.Stay.draw(key, fn)   fn(list, rec, S, Game) 이 매 그림마다 불린다. rec 이 null 이면 하기 전 모습, 있으면 한 뒤 모습을 list 에 넣는다.
   G.Stay.old(key, fn)    그 일을 이미 지난 옛 저장: fn(S) 가 참이면 한 것으로 친다 (값은 그 참값).
   쓰는 곳: 남쪽 마을 물길(e_plenty.js S.q.chan5), 곳간 자루(e_ch2.js c.sk), 거둔 밭(S.plots s:3) 은 이 파일보다 먼저 같은 방식으로 따로 적혀 있다. 새로 남길 일은 여기로. */
'use strict';
(function (G) {
const Game = G.Game; if (!Game) return;
const K = G.Stay = { D: {}, O: {} }, box = S => S && S.q ? (S.q.stay || (S.q.stay = {})) : null;
K.done = (key, val) => { const S = Game.S(), b = box(S); if (!b) return null; return b[key] = { d: S.day | 0, v: val === undefined ? 1 : val }; };
K.of = key => { const S = Game.S(); if (!S || !S.q) return null; const r = S.q.stay && S.q.stay[key]; if (r) return r; const f = K.O[key]; if (f) { try { const v = f(S); if (v) return { d: -999, v }; } catch (e) { } } return null; };
K.age = key => { const r = K.of(key), S = Game.S(); return r ? Math.max(0, (S.day | 0) - r.d) : -1; };
K.undo = key => { const b = box(Game.S()); if (b) delete b[key]; };
K.draw = (key, fn) => { K.D[key] = fn; };
K.old = (key, fn) => { K.O[key] = fn; };
const hook = EP => { if (!EP || EP.stayHook) return; EP.stayHook = 1; const d0 = EP.dyn; EP.dyn = function (list, S) { if (d0) d0.apply(this, arguments); for (const k in K.D) { try { K.D[k](list, K.of(k), S, Game); } catch (e) { if (!K.err) { K.err = 1; console.error('stay', k, e); } } } }; };
if (G.EP) for (const k in G.EP) hook(G.EP[k]);
})(window.G);
