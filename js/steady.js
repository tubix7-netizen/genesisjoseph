/* 약속의 길 — v50 오래 놀아도 닫히지 않게 (js/steady.js)
   · 가까이서 자세히 만든 사람 모형은 멀어지고 오래 안 보이면 비워요 (예전에는 한 번 만든 모형을 끝까지 쥐고 있어서, 오래 놀수록 쌓이기만 했어요).
   · 전화기가 그래픽을 거두어 가거나 화면이 저절로 닫히면, 저장된 자리에서 바로 이어지고 그림을 한 단계 가볍게 해요. */
'use strict';
(function (G) {
const { Game, R } = G, St = G.Steady = { freed: 0, bytes: 0 };
// ---- people's detailed meshes: the ones not drawn for a while go first, until the rest fit
const cache = Game.meshCache, mb = Game.COARSE;
St.budget = (mb ? 26 : 80) * 1e6;
let wait = 0;
St.sweep = function (force) {
  const now = Game.mw.frame, L = []; let sum = 0;
  for (const k in cache) { const m = cache[k]; if (!m || !m.person) continue; sum += m.bytes || 0; if (m !== Game.P.mesh && k !== Game.P.pend) L.push([k, m]); }
  St.bytes = sum; const lim = force === undefined ? St.budget : force; if (sum <= lim) return;
  L.sort((a, b) => (a[1].use || 0) - (b[1].use || 0));
  for (const [k, m] of L) { if (sum <= lim * 0.8) break; if (now - (m.use || 0) < 90) break; delete cache[k]; R.free(m); sum -= m.bytes || 0; St.freed++; }
  St.bytes = sum;
};
const f0 = Game.frame; Game.frame = function () { if (++wait > 120) { wait = 0; St.sweep(); } return f0.apply(this, arguments); };

// ---- a lighter picture after the page has died once
const get = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } }, put = (s, k, v) => { try { v === null ? s.removeItem(k) : s.setItem(k, v); } catch (e) { } };
St.lite = Math.min(2, +get(localStorage, 'genesisLite') || 0);
const live = +get(sessionStorage, 'genesisLive') || 0, ep = get(sessionStorage, 'genesisLiveEp'), again = +get(sessionStorage, 'genesisAgain') || 0;
St.died = live && Date.now() - live < 90000 && ep ? ep : null; put(sessionStorage, 'genesisLive', null);
if (St.died) { St.lite = Math.min(2, St.lite + 1); put(localStorage, 'genesisLite', St.lite); put(localStorage, 'genesisDied', (get(sessionStorage, 'genesisWhere') || '') + ' · ' + new Date().toISOString()); }
St.resume = St.died && again < 2 ? St.died : null; /* twice in a row: the title, so that a page that cannot live does not go round for ever */
put(sessionStorage, 'genesisAgain', St.died ? again + 1 : null);
const aq = Game.applyQuality; Game.applyQuality = function () { aq.apply(this, arguments);
  if (St.lite && Game.COARSE) { St.budget = (St.lite > 1 ? 14 : 19) * 1e6; Game.dpr = Math.max(1, Game.dpr * (St.lite > 1 ? 0.76 : 0.87)); if (R.post) R.post.msaa = 0; if (R.grass) R.grass.n = Math.round(R.grass.n * (St.lite > 1 ? 0.5 : 0.75)); G.UI.resize && G.UI.resize(); } };
setInterval(() => { const S = Game.S && Game.S(); if (Game.mode !== 'play' || Game.preview || !S || document.hidden) return; put(sessionStorage, 'genesisLive', Date.now()); put(sessionStorage, 'genesisLiveEp', S.ep); put(sessionStorage, 'genesisWhere', S.step + ' ' + Math.round(Game.P.x) + ',' + Math.round(Game.P.z)); }, 4000);
setTimeout(() => put(sessionStorage, 'genesisAgain', null), 180000);
addEventListener('pagehide', () => { if (!St.lost) put(sessionStorage, 'genesisLive', null); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !St.lost) put(sessionStorage, 'genesisLive', null); }); /* put away by hand, or by the phone while it lay in a pocket: not a fall */
St.back = function () { G.UI.toast(St.lite ? '있던 자리에서 이어가요 · 화면을 조금 가볍게 했어요' : '있던 자리에서 이어가요'); };
// ---- the phone took the graphics away: keep the story and open the page again at the same place
const cv = document.getElementById('view');
if (cv) cv.addEventListener('webglcontextlost', e => { e.preventDefault(); const S = Game.S && Game.S(), on = Game.mode === 'play' && !Game.preview && S; if (on) { try { Game.save(true); } catch (er) { } }
  St.lost = true; const go = () => { if (document.hidden) { setTimeout(go, 500); return; } if (on) { put(sessionStorage, 'genesisLive', Date.now()); put(sessionStorage, 'genesisLiveEp', S.ep); } location.reload(); }; setTimeout(go, 60); });
})(window.G);
