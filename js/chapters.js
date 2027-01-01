/* 약속의 길 — 장 끝 「생각해 볼 질문」과 「장 다시 하기」 (v18.48)
   1) 다음 장의 첫 장면에 지나온 장의 질문을 함께 얹어요. 조작을 돌려준 뒤에는 다시 띄우지 않아요.
      본 질문은 메뉴 → 발자취 맨 아래 「생각해 볼 질문」에 모여요. (S.flags.reflect)
   2) 새 장에 들어설 때마다 그 순간의 저장을 따로 한 벌 간직해요(localStorage genesisChap_<ep>#<슬롯>).
      메뉴 → 발자취 → 「장 다시 하기」에서 그 장의 첫머리를 다른 슬롯에 꺼내 다시 할 수 있어요.
      지금 하던 진행은 건드리지 않아요(빈 슬롯이 없을 때만, 물어본 뒤 고른 슬롯에 덮어써요).
   3) v54 눈에 보이는 한 장이 안쪽 번호 여럿을 품을 수 있어요(장 표의 same). 그때는 첫머리에서만 카드가 뜨고, 돌아보는 질문은 그 장이 다 끝난 뒤 한 번만 물어요.
      안쪽 장마다의 질문은 발자취에 그 장의 이름 아래 모두 모이고, 「장 다시 하기」도 한 장 안의 대목(바로의 꿈 · 일곱 해 풍년 …)을 골라 꺼내요.
   끄기: ?chap=0 */
'use strict';
(function (G) {
const Game = G.Game; if (!Game || /[?&]chap=0\b/.test(location.search)) return;
const S = () => Game.S(), EPo = () => Game.EP();
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* the question for the chapter just finished (index = chapter number 1…9; the epilogue has none) */
const QS = {
  joseph: [null,
null, /* v46 the prologue asks once, at its end */
    { t: '구덩이 속에서 요셉이 애걸했지만 아무도 대답하지 않았어요. 아무도 내 편이 아닌 것 같았던 때가 있나요? 그때 나는 누구를 불렀나요?', ref: '창세기 37:24 · 42:21' },
    { t: '「여호와께서 요셉과 함께하시므로 그가 형통한 자가 되어」. 종이 된 자리에서도 요셉은 맡은 일에 마음을 다했어요. 아무도 보지 않는 곳에서 옳은 쪽을 고른다는 것은 어떤 일일까요?', ref: '창세기 39:2 · 39:9' },
    { t: '술 맡은 관원장은 요셉을 기억하지 못하고 잊었어요. 그렇게 두 해가 더 흘렀지요. 기다리기만 해야 했던 시간이 있나요? 그 시간은 버려진 시간이었을까요?', ref: '창세기 40:23 · 41:1' },
    { t: '바로 앞에서 요셉은 「이는 내게 있는 것이 아니라 하나님이 바로에게 평안한 대답을 하시리이다」라고 말했어요. 칭찬받는 자리에서 나는 무엇이라고 말하나요?', ref: '창세기 41:16' },
    { t: '요셉은 풍년의 일곱 해 동안 흉년을 준비했고, 두 아들의 이름에 「잊어버리게 하셨다」, 「창성하게 하셨다」는 고백을 담았어요. 넉넉할 때 내가 미리 해 둘 수 있는 일은 무엇일까요?', ref: '창세기 41:48 · 41:51–52' },
    { t: '온 땅에 기근이 들자 요셉은 곳간을 열었고, 각국 백성도 양식을 사려고 애굽으로 왔어요. 내가 맡은 것으로 누군가를 살릴 수 있다면, 그것은 무엇일까요?', ref: '창세기 41:56–57' },
    { t: '「당신들이 나를 이곳에 팔았으므로 근심하지 마소서, 한탄하지 마소서. 하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다.」 용서한다는 것은 잊는다는 것과 같을까요?', ref: '창세기 45:5' },
    { t: '요셉은 수레를 갖추어 고센으로 올라가 아버지를 맞았고, 그 목을 안고 오래 울었어요. 오래 기다린 끝에 다시 만난 사람이 있나요? 아직 기다리는 만남이 있나요?', ref: '창세기 46:29' }]
};
/* one looking-back for a chapter that holds several inner ones (index = its first inner number). The questions above stay whole in 발자취 */
const GQ = {
  joseph: { 5: { t: '요셉은 바로 앞에서 「이는 내게 있는 것이 아니라」고 말했어요. 넉넉한 일곱 해에는 흉년을 준비했고, 사람들이 주릴 때에는 곳간을 열었지요. 일이 잘될 때 나는 무엇이라고 말하나요? 내가 맡은 것으로 누구를 살릴 수 있을까요?', ref: '창세기 41:16 · 41:48 · 41:56' },
    8: { t: '「하나님이 생명을 구원하시려고 나를 당신들 앞서 보내셨나이다.」 요셉은 형들을 안고 울었고, 오래 기다린 아버지의 목을 안고 울었어요. 용서한다는 것은 잊는다는 것과 같을까요? 내게도 기다리는 만남이 있나요?', ref: '창세기 45:5 · 45:15 · 46:29' } }
};
const table = () => { const e = EPo(); return (e && e.chapters) || []; };
const chTitle = ch => { const c = table()[ch - 1]; return c ? c.t : ''; };
const partOf = ch => { const c = table()[ch - 1]; return (c && c.p) || ''; };
/* v54 the first inner number of the chapter that inner number `ch` belongs to, and all inner numbers in it up to `ch` */
const headOf = ch => { const T = table(); while (ch > 1 && T[ch - 1] && T[ch - 1].same) ch--; return ch; };
const upTo = ch => { const a = []; for (let c = headOf(ch); c <= ch; c++) a.push(c); return a; };
const qOf = ch => { const s = S(), L = s && QS[s.ep]; return (L && L[ch]) || null; };
const seen = () => { const s = S(); return (s.flags.reflect = s.flags.reflect || {}); };
/* the chapter that ends with inner number `ch`: its question, if any of it is still unasked. All of its questions go to 발자취 */
function lookBack(ch) {
  const L = upTo(ch).filter(qOf), rec = seen(), open = L.filter(c => !rec[c]); for (const c of L) rec[c] = 1;
  if (!open.length) return null; const g = L.length > 1 && (GQ[S().ep] || {})[headOf(ch)]; return g || qOf(open[open.length - 1]);
}

// ------------------------------------------------------------------ chapter snapshots
const CK = (ep, slot) => 'genesisChap_' + ep + '#' + (slot || Game.slot);
const readSnaps = (ep, slot) => { try { return JSON.parse(localStorage.getItem(CK(ep, slot)) || '{}') || {}; } catch (e) { return {}; } };
function keepSnap(ch) {
  const s = S(); if (!s) return;
  try { const raw = localStorage.getItem(Game.saveKey(s.ep)); if (!raw) return; const j = JSON.parse(raw); if (!j || j.step !== s.step) return; /* only the save made on entering this very step */
    const M = readSnaps(s.ep); M[ch] = raw; const put = () => localStorage.setItem(CK(s.ep), JSON.stringify(M)); try { put(); } catch (e) { G.Steady && G.Steady.room && G.Steady.room(put, true); } } catch (e) { /* no room: the game itself goes on unharmed */ }
}

// ------------------------------------------------------------------ hook: entering a step of a new chapter
const go0 = Game.go;
Game.go = function (id,resume) {
  const s0=S(),e=EPo(),before=s0&&e?.steps[s0.step]?.ch;
  const r=go0.apply(this,arguments);
  try {
    const s=S(),ch=e?.steps[s?.step]?.ch;
    if(!resume && s && s.step===id && ch && ch!==before && Game.mode==='play'){
      if(ch===before+1 && before>=1 && headOf(ch)===ch){ /* (inside one chapter the story runs on: no card, no question) */
        card(ch,lookBack(before));
        Game.save(true);
      }
      keepSnap(ch);
    }
  }catch(err){console.warn('chapters',err);}
  return r;
};
// No timer between the old scene and this overlay. Finish and skip
// take the same path, including if the new step starts another film.
function card(ch,q) {
  const s=S(),e=EPo(),c=e?.chapterCards?.[ch];
  if(!c||!G.Opening?.play)return;
  const f=s.flags.chapCard||(s.flags.chapCard={});
  if(f[ch])return;
  f[ch]=1;
  const atGate=s.ep==='joseph'&&s.step==='c2_arrive';
  const page={who:'',...c};
  if(q){
    page.kick=(chTitle(ch-1).split(' · ')[0]||'지난 장')+'를 돌아보며';
    page.kick=page.kick.replace('장를','장을');
    page.t=q.t;page.ref=q.ref;
  }
  if(atGate)page.art='';
  function show(){
    if(S()!==s||Game.mode!=='play'||e.steps[s.step]?.ch!==ch)return;
    if(G.Opening.on){setTimeout(show,240);return;}
    if(G.Cine)G.Cine.cardHold=true;
    G.Life?.hush();G.UI.clearPlace?.();
    G.Opening.play({pages:[page],chapter:true,ponder:atGate,music:c.music||e.titleMusic||'dream',
      after:()=>{if(G.Cine)G.Cine.cardHold=false;}
    },s,Game);
  }
  show();
}

const Ch = G.Chapters = {}; Ch.card = card; Ch.head = headOf; Ch.lookBack = lookBack; /* (tests) */
Ch.html = function () {
  const s = S(); if (!s) return ''; let h = '';
  const L = QS[s.ep] || [], sn = seen(), got = Object.keys(sn).map(Number).filter(c => L[c]).sort((a, b) => a - b), by = (list, f) => { const o = new Map(); for (const c of list) { const k = headOf(c); if (!o.has(k)) o.set(k, []); o.get(k).push(c); } let r = ''; o.forEach((cs, k) => { r += f(cs, k); }); return r; };
  h += `<div class="trG">생각해 볼 질문 · ${got.length}/${L.filter(Boolean).length}</div>`;
  if (!got.length) h += `<div class="trRow"><div class="trT"><span>한 장을 마칠 때마다 질문이 모여요.</span></div></div>`;
  h += by(got, cs => `<div class="trRow"><div class="trT"><b>${esc(chTitle(cs[0]))}</b>${cs.map((c, i) => `<span${i ? ' style="margin-top:9px"' : ''}>${esc(L[c].t)}</span><span style="color:var(--gold,#e5b552)">${esc(L[c].ref)}</span>`).join('')}</div></div>`);
  const M = readSnaps(s.ep), chs = Object.keys(M).map(Number).sort((a, b) => a - b);
  h += `<div class="trG">장 다시 하기</div>`;
  if (!chs.length) h += `<div class="trRow"><div class="trT"><span>새 장에 들어설 때마다 그 첫머리가 여기에 간직돼요. 지금까지 지나온 장은 간직된 것이 없어요.</span></div></div>`;
  const btn = (c, t) => `<button class="btn sec chRe" data-ch="${c}" style="flex:none;padding:8px 12px;font-size:13px">${t}</button>`;
  h += by(chs, (cs, k) => cs.length === 1 && cs[0] === k ? `<div class="trRow"><div class="trT"><b>${esc(chTitle(k))}</b><span>이 장의 첫머리를 다른 슬롯에 꺼내요</span></div>${btn(k, '꺼내기')}</div>`
    : `<div class="trRow" style="flex-wrap:wrap"><div class="trT"><b>${esc(chTitle(k))}</b><span>${cs[0] === k ? '이 장의 첫머리나 그 안의 한 대목을' : '이 장의 한 대목을'} 다른 슬롯에 꺼내요</span></div><div style="flex:1 0 100%;display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${cs.map(c => btn(c, c === k ? '첫머리' : esc(partOf(c) || '이어지는 대목'))).join('')}</div></div>`);
  return h;
};
Ch.bind = function (body) { body.querySelectorAll('.chRe').forEach(b => { b.onclick = () => Ch.ask(+b.dataset.ch); }); };
Ch.ask = function (ch) {
  const s = S(), raw = readSnaps(s.ep)[ch]; if (!raw) return; const name = `「${chTitle(ch)}」의 ` + (ch === headOf(ch) || !partOf(ch) ? '첫머리' : `「${partOf(ch)}」 대목`);
  const slots = [1, 2, 3], free = slots.find(n => n !== Game.slot && !Game.hasSave(s.ep, n)), others = slots.filter(n => n !== Game.slot);
  const put = n => { try { localStorage.setItem(Game.saveKey(s.ep, n), raw); } catch (e) { G.UI.toast('꺼내지 못했어요 · 저장 공간이 부족해요'); return; }
    G.UI.say([{ n: '', t: `슬롯 ${n}에 ${name}${name.endsWith('목') ? '을' : '를'} 꺼냈어요. 제목 화면 → 이어하기 → 슬롯 ${n}에서 다시 할 수 있어요. 지금 하던 진행(슬롯 ${Game.slot})은 그대로 있어요.` }]); };
  if (G.UI.closePanel) G.UI.closePanel();
  setTimeout(() => {
    if (free) { G.UI.say([{ n: '', t: `${name}${name.endsWith('목') ? '을' : '를'} 빈 슬롯 ${free}에 꺼낼까요?`, choices: [{ t: `슬롯 ${free}에 꺼내기`, then: () => setTimeout(() => put(free), 60) }, { t: '그만두기' }] }]); return; }
    G.UI.say([{ n: '', t: `빈 슬롯이 없어요. 어느 슬롯에 덮어쓸까요? 그 슬롯에 있던 진행은 사라져요. (지금 하고 있는 슬롯은 고를 수 없어요)`, choices: others.map(n => ({ t: `슬롯 ${n}에 덮어쓰기`, then: () => setTimeout(() => put(n), 60) })).concat([{ t: '그만두기' }]) }]);
  }, 80);
};
})(window.G);
