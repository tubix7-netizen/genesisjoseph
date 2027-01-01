/* 약속의 길 — v50 오래 놀아도 닫히지 않게 (js/steady.js) · v59 고쳐 씀
   · 가까이서 자세히 만든 사람 모형과 옷가지(수염·머릿수건·겉옷)는 멀어지고 오래 안 보이면 비워요. 장이 바뀔 때와 화면을 내려놓을 때도 비워요.
   · 저장할 자리가 모자라면 불빛 속 그림 → 지난 장 사본 차례로 줄이고 다시 저장해요. 하던 이야기가 늘 먼저예요. (예전에는 말없이 저장이 안 됐어요)
   · 전화기가 화면을 닫거나 그래픽을 거두어 가면 있던 자리에서 바로 이어져요. 앱이 통째로 닫혔다가 곧 다시 열려도 그래요.
     그때마다 그림을 한 단계 가볍게 하고, 한동안 잘 돌면 도로 또렷하게 해요. 주머니 속에서 꺼진 것은 탈이 난 것으로 치지 않아요. */
'use strict';
(function (G) {
const { Game, R } = G, St = G.Steady = { freed: 0, bytes: 0, gear: 0 };
// ---- people's detailed meshes and garments: the ones not drawn for a while go first, until the rest fit
const cache = Game.meshCache, mb = Game.COARSE;
St.budget = (mb ? 26 : 80) * 1e6; St.cloth = (mb ? 7 : 16) * 1e6;
let wait = 0;
function clear(map, L, sum, lim, idle) { const now = Game.mw.frame; if (sum <= lim) return sum; L.sort((a, b) => (a[1].use || 0) - (b[1].use || 0));
  for (const [k, m] of L) { if (sum <= lim * 0.8 || now - (m.use || 0) < idle) break; delete map[k]; R.free(m); sum -= m.bytes || 0; St.freed++; } return sum; }
St.sweep = function (force) {
  let L = [], sum = 0; for (const k in cache) { const m = cache[k]; if (!m || !m.person) continue; sum += m.bytes || 0; if (m !== Game.P.mesh && k !== Game.P.pend) L.push([k, m]); }
  St.bytes = clear(cache, L, sum, force === undefined ? St.budget : force, 90);
  const W = G.Folk && G.Folk.GEAR; if (!W) return; L = []; sum = 0; for (const k in W) { const m = W[k]; if (m) { sum += m.bytes || 0; L.push([k, m]); } }
  St.gear = clear(W, L, sum, force === undefined ? St.cloth : force, 600);
};
const f0 = Game.frame; Game.frame = function () { if (++wait > 120) { wait = 0; St.sweep(); } return f0.apply(this, arguments); };
const go0 = Game.go; Game.go = function () { const ch = () => { const s = Game.S(), e = Game.EP && Game.EP(), t = s && e && e.steps[s.step]; return t && t.ch; }, a = ch(), r = go0.apply(this, arguments); if (a !== ch()) setTimeout(() => St.sweep(0), 9000); return r; }; // (a new chapter: whoever stayed behind in the last one)

const get = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } }, put = (s, k, v) => { try { v === null ? s.removeItem(k) : s.setItem(k, v); } catch (e) { } };
// ---- room for the save. write() is tried again after each thing that is let go; gentle: only what nobody will miss
St.room = function (write, gentle) {
  const all = []; let sum = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); all.push(k); sum += k.length + (localStorage.getItem(k) || '').length; } } catch (e) { return false; }
  if (sum < 3e5) return false; // it is not full: the browser keeps nothing at all (a private window)
  const ok = () => { try { write(); return true; } catch (e) { return false; } }, cut = (k, f) => { try { const o = JSON.parse(localStorage.getItem(k)); if (!f(o)) return false; localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } };
  const part = re => all.map(k => { const m = re.exec(k); return m && { k, ep: m[1], slot: +m[2], own: +m[2] === Game.slot }; }).filter(Boolean).sort((a, b) => a.own - b.own), pics = part(/^genesisRecall_(.+)_(\d+)$/), chs = part(/^genesisChap_(.+)#(\d+)$/);
  for (const e of pics.concat(chs)) if (!Game.hasSave(e.ep, e.slot) && !e.own) put(localStorage, e.k, null); if (ok()) return true; // of a slot that holds no game any more
  const few = (e, n) => e.own && G.Recall && G.Recall.thin ? G.Recall.thin(n) : cut(e.k, o => { const L = o && o.list; if (!L || L.length <= n) return false; while (L.length > n) L.splice(1 + (L.length >> 1), 1); return true; });
  for (const n of gentle ? [8] : [8, 4, 0]) for (const e of pics) if ((!gentle || !e.own) && few(e, n) && ok()) return true;
  if (!gentle) for (const n of [3, 1]) for (const e of chs) if (cut(e.k, o => { const c = Object.keys(o).sort((a, b) => a - b); if (c.length <= n) return false; for (const x of c.slice(0, c.length - n)) delete o[x]; return true; }) && ok()) return true;
  return false;
};
let told = 0; St.full = function () { if (Date.now() - told < 300000) return; told = Date.now(); G.UI.toast('저장할 자리가 모자라 저장하지 못했어요 · 안 쓰는 슬롯을 지워 주세요'); };

// ---- a lighter picture after the page has died; clearer again when all has gone well for a while
const LV = 'genesisLite', DAY = 864e5, setLite = n => { St.lite = Math.max(0, Math.min(3, n)); put(localStorage, LV, St.lite || null); put(localStorage, LV + 'At', St.lite ? Date.now() : null); };
St.lite = Math.min(3, +get(localStorage, LV) || 0);
if (get(localStorage, LV + 'V') !== '59') { put(localStorage, LV + 'V', '59'); if (St.lite) setLite(0); } // what closed the game at the overseer is mended: everyone starts with the full picture again
else if (St.lite && Date.now() - (+get(localStorage, LV + 'At') || 0) > 3 * DAY) setLite(St.lite - 1);
const aq = Game.applyQuality; Game.applyQuality = function () { aq.apply(this, arguments);
  if (St.lite && Game.COARSE) { const k = St.lite; St.budget = [26, 19, 14, 10][k] * 1e6; St.cloth = [7, 5, 4, 3][k] * 1e6; Game.dpr = Math.max(1, Game.dpr * [1, 0.87, 0.76, 0.66][k]); if (R.post) { R.post.msaa = 0; if (k > 2) { R.post.level = 0; R.post.drop(); } } if (R.grass) R.grass.n = Math.round(R.grass.n * [1, 0.75, 0.5, 0.35][k]); if (k > 1) R.setShadow(k > 2 ? 0 : 1024); G.UI.resize && G.UI.resize(); } };

// ---- did the last page fall? While the story is on the screen a line is written every four seconds; it is taken away when the page is closed or put aside.
//      A line that is still there means that nobody closed it.
const LIVE = 'genesisAlive', ME = Math.random().toString(36).slice(2, 9), rd = s => { try { const o = JSON.parse(get(s, LIVE) || 'null'); return o && o.t && o.ep ? o : null; } catch (e) { return null; } };
const on = () => { const S = Game.S && Game.S(); return Game.mode === 'play' && !Game.preview && S ? S : null; };
const line = S => ({ id: ME, t: Date.now(), ep: S.ep, slot: Game.slot, at: S.step + ' ' + Math.round(Game.P.x) + ',' + Math.round(Game.P.z) }), write = o => { const j = JSON.stringify(o); put(sessionStorage, LIVE, j); put(localStorage, LIVE, j); };
const wipe = () => { put(sessionStorage, LIVE, null); const o = rd(localStorage); if (o && o.id === ME) put(localStorage, LIVE, null); };
let ring = null; try { ring = new BroadcastChannel('genesisAlive'); ring.onmessage = e => { if (e.data === 'who' && on() && !document.hidden) ring.postMessage('me'); }; } catch (e) { } // (the same story open in a second window is no fall)
St.died = St.resume = null; let was = null;
function fell(o, age) { was = o;
  put(sessionStorage, LIVE, null); put(localStorage, LIVE, null); St.died = o.ep;
  if (!o.soft) { setLite(St.lite + 1); St.lighter = true; put(localStorage, 'genesisDied', o.at + (o.gl ? ' · gl' : '') + ' · ' + new Date(o.t).toISOString()); }
  let a = null; try { a = JSON.parse(get(localStorage, 'genesisAgain') || 'null'); } catch (e) { } const n = o.soft ? 0 : (a && Date.now() - a.t < 9e5 ? a.n : 0) + 1; put(localStorage, 'genesisAgain', JSON.stringify({ n, t: Date.now() }));
  if (n <= 2 && age < 6e5 && Game.hasSave(o.ep, o.slot)) { St.resume = o.ep; if (o.slot !== Game.slot) Game.setSlot(o.slot); } /* three times in a row, or long ago: the title, so that a page that cannot live does not go round for ever */
}
St.sure = new Promise(ok => { const o = rd(sessionStorage) || rd(localStorage); if (!o) { ok(); return; } const age = Date.now() - o.t;
  if (o.gl || !ring) { if (o.gl || rd(sessionStorage) || age > 9000) fell(o, age); ok(); return; }
  let other = false; const hear = e => { if (e.data === 'me') other = true; }; ring.addEventListener('message', hear); ring.postMessage('who'); setTimeout(() => { ring.removeEventListener('message', hear); if (!other) fell(o, age); ok(); }, 260); });
let good = 0; setInterval(() => { const S = on(); if (!S || document.hidden || St.lost) return; write(line(S)); put(sessionStorage, 'genesisNoGL', null);
  if (Date.now() - (S.savedAt || 0) > 15000 && !G.UI.busy() && !Game.cineOn && !(G.Cine && G.Cine.on)) Game.save(true); // (never more than a quarter of a minute is lost)
  if (St.lite && (good += 4) > 1500) { good = 0; setLite(St.lite - 1); } }, 4000); // 25 minutes without trouble: the next time the game is opened it is one step clearer
setTimeout(() => put(localStorage, 'genesisAgain', null), 180000);
addEventListener('pagehide', () => { if (!St.lost) wipe(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !St.lost) { wipe(); try { St.sweep(0); } catch (e) { } } }); /* put away by hand, or by the phone while it lay in a pocket: not a fall */
St.back = function () { G.UI.toast(St.lighter ? '있던 자리에서 이어가요 · 화면을 조금 가볍게 했어요' : '있던 자리에서 이어가요'); };
// ---- right after the graphics fell a phone may refuse them for some seconds. Whoever has a saved game can play here: wait and try again, then offer a button (not 「이 기기에서는 … 없어요」)
St.noGL = function (box) { const K = 'genesisNoGL'; let n = 0, kept = !!was; try { for (let i = 0; i < localStorage.length && !kept; i++) kept = /^genesisSave_/.test(localStorage.key(i)); } catch (e) { } if (!kept) return; n = (+get(sessionStorage, K) || 0) + 1; put(sessionStorage, K, n);
  const again = () => { if (was) write(Object.assign({}, was, { t: Date.now(), gl: 1, soft: 1 })); location.reload(); }, go = () => St.sure.then(again);
  if (n <= 4) { box.textContent = '그래픽을 다시 켜고 있어요. 이야기는 저장되어 있으니 잠깐만 기다려 주세요.'; setTimeout(go, [1200, 2500, 5000, 8000][n - 1]); return; }
  put(sessionStorage, K, null); box.textContent = ''; const d = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button'); p.textContent = '아직 그래픽이 켜지지 않아요. 다른 앱을 닫고 다시 열어 주세요. 이야기는 저장되어 있어요.'; b.className = 'btn'; b.textContent = '다시 열기'; b.onclick = go; d.append(p, b); box.append(d); };
// ---- the phone took the graphics away: keep the story and open the page again at the same place
const cv = document.getElementById('view');
if (cv) cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (St.lost) return; St.lost = true; const S = on(), pocket = document.hidden; if (S) { try { Game.save(true); } catch (er) { } }
  const go = () => { if (document.hidden) { setTimeout(go, 500); return; }
    if (S) write(Object.assign(line(S), { gl: 1, soft: pocket ? 1 : 0 })); // (lost while it lay in a pocket: the phone needed the room, the picture stays as it is)
    else { let a = null; try { a = JSON.parse(get(sessionStorage, 'genesisGL') || 'null'); } catch (er) { } a = a && Date.now() - a.t < 60000 ? { n: a.n + 1, t: a.t } : { n: 1, t: Date.now() }; put(sessionStorage, 'genesisGL', JSON.stringify(a)); if (a.n > 3) { G.UI.toast('그래픽을 다시 켜지 못했어요 · 잠시 뒤에 다시 열어 주세요'); return; } }
    location.reload(); }; setTimeout(go, 60); });
})(window.G);
