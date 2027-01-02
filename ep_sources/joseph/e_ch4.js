// =================================================================== v18.71 4장 다시 짜기 · 「바로의 꿈」 (e_ch4.js · 설계표_4장_v18_71.md)
/* 창 41:14–46. 메인 이야기에는 성경에 없는 일 · 만남 · 대사를 넣지 않아요. 성경에 적힌 일을 손으로 해 보는 것만 더해요.
   ① 급히(41:14): 부름 · 씻고 수염 깎기(조심조심) · 옷 갈아입기 · 사자를 따라 바로에게(말 없음)
   ② 바로 앞에서(41:15–16 · 지금) ③ 꿈(41:17–24 · 지금, 요셉의 속말 기도는 뺌) ④ 해석(41:25–32 · 지금)
   ⑤ 계획(41:33–36): 오분의 일 셈 · 지도에 표시된 세 성읍 짚기(자리는 정해져 있어요 · 5장 곳간)
   ⑥ 결정(41:37–41) · 반지와 세마포 옷과 금사슬을 하나씩 받기(41:42) · 버금 수레(41:43 · 장면) · 41:44 · 새 이름과 아스낫(41:45)
   ⑦ 혼인 잔치 · 잔치 튜토리얼(잔치 자리 · 음식 먹기 · 함께 춤추기 · 잔치 알림과 초대 편지) → 삼십 세(41:46) → 5장 */
const C4 = S => S.q.c4 || (S.q.c4 = {});
const MSG_PATH = [[-30, 16.6], [-12, 16.4], [-11, -14], [-23, -20], [-22, -60], [-24, -100], [-28, -124], [-30, -137]];
const WED = { x: -30, z: -151 };
const CITIES4 = [{ id: 'A', n: '성읍', x: SPOTS.granaryA[0], z: SPOTS.granaryA[1] }, { id: 'B', n: '서쪽 마을', x: SPOTS.granaryB[0], z: SPOTS.granaryB[1] }, { id: 'C', n: '남쪽 마을', x: SPOTS.granaryC[0], z: SPOTS.granaryC[1] }];
const WED_GUESTS = [['wg0', '궁의 신하', LOOK.official, 'sit'], ['wg1', '궁의 신하', LOOK.official, 'clap'], ['wg2', '온의 제사장', LOOK.priest, 'sit'], ['wg3', '궁의 여인', LOOK.woman, 'clap'], ['wg4', '궁의 여종', LOOK.maid, 'dance'], ['wg5', '궁의 어른', LOOK.elder, 'sit'], ['wg6', '궁의 여인', LOOK.woman, 'cheer'], ['wg7', '궁의 신하', LOOK.official, 'clap']];

// ------------------------------------------------------------------ ① in haste (41:14)
{ const sp = specials.find(q => q.id === 'shave'); if (sp) {
  sp.label = '바로 앞에 나아갈 채비하기';
  sp.on = S => S.step === 'c4_shave' && !C4(S).dressed;
  sp.use = (S, G) => {
    const [x, z] = SPOTS.basin, h = hAt(x, z);
    G.teleport(x + 1.72, z, -1.57); /* v50 he stood inside the well's stone ring */
    cine([
      { fn: () => { cpose('shave', 0, true); G.P.holdProp = 'knife'; /* the bronze razor */ }, keepFrame: true, cam: [x + 0.3, h + 1.52, z - 0.95], cam2: [x + 0.42, h + 1.5, z - 0.8], look: [x + 1.68, h + 1.38, z - 0.02], dur: 4.5, fov: 0.66,
        t: '요셉이 곧 수염을 깎고', ref: '창세기 41:14' },
      { fn: () => { cpose(null); if (G.P.holdProp === 'knife') G.P.holdProp = null; G.setOutfit('josephShaved'); G.sfx('whoosh'); }, cam: [x - 0.7, h + 1.5, z + 2.0], look: [x + 1.72, h + 1.1, z],
        dur: 4, t: '그 옷을 갈아입고', ref: '창세기 41:14' }
    ], () => { if (G.P.holdProp === 'knife') G.P.holdProp = null; C4(S).dressed = 1; G.checkStep(); });
  };
} }
Object.assign(steps.c4_shave, {
  obj: '옥 마당 대야에서 바로 앞에 갈 채비하기', list: () => [],
  enter(S, G) { stage(S, G); },
  check: S => !!C4(S).dressed, next: 'c4_go'
});
{ const m = npcs.find(n => n.id === 'messenger'); if (m) m.show = S => S.step === 'c4_shave' || S.step === 'c4_go' || S.step === 'c4_court'; }

// ------------------------------------------------------------------ ⑤ the plan: one fifth, and the cities (41:34–35)
function oneFifth(S, G, then) { say([J('바로께서는 또 이같이 행하사 국중에 여러 관리를 두어, 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되,', '창세기 41:34'),
    { n: '오분의 일', t: '밭에서 곡식 쉰 자루를 거두면, 다섯에 하나는 몇 자루일까요? (애굽 숫자로)', choices: [{ t: '뒤꿈치뼈 하나 · 열 자루', ok: true }, { t: '막대 다섯 · 다섯 자루', ok: false, fb: '쉰을 다섯 몫으로 나누면 한 몫은…?' }, { t: '뒤꿈치뼈 다섯 · 쉰 자루', ok: false, fb: '그건 전부예요. 다섯에 하나만 거둬요.' }] },
    { n: '오분의 일', t: '곡식 백 자루라면?', choices: [{ t: '뒤꿈치뼈 둘 · 스무 자루', ok: true }, { t: '감긴 밧줄 하나 · 백 자루', ok: false, fb: '감긴 밧줄은 백, 전부예요.' }, { t: '뒤꿈치뼈 하나 · 열 자루', ok: false, fb: '백의 다섯에 하나는 열이 아니라…' }] }], then); }
/* v50 the land as a scribe would draw it on papyrus: the black soil along the river, the red desert on both sides, the towns and their fields. Touching a town raises its granary and the grain of its fields goes in (41:35, 41:48) */
{ const css = document.createElement('style'); css.textContent = `#c4map{position:fixed;inset:0;z-index:235;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(20,12,4,.35),rgba(8,5,2,.82));touch-action:none;opacity:0;transition:opacity .7s}#c4map.in{opacity:1}
#c4map .box{position:relative;width:min(400px,94vw,58vh);transform:translateY(14px) scale(.97);transition:transform .9s cubic-bezier(.2,.8,.3,1);filter:drop-shadow(0 14px 26px rgba(0,0,0,.6));color:#3a2412;text-align:center}#c4map.in .box{transform:none}
#c4map svg{width:100%;height:auto;display:block}#c4map .mk{cursor:pointer}#c4map .gr{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform .9s cubic-bezier(.25,1.3,.5,1)}#c4map .on .gr{transform:none}
#c4map .ring{filter:drop-shadow(0 0 1.2px #5a2e0c) drop-shadow(0 0 5px #ffd257)}#c4map .on .ring{display:none}
#c4map .gn{opacity:0}#c4map .on .gn{animation:c4g 1.1s ease-in forwards}@keyframes c4g{0%{opacity:1;transform:translate(var(--dx),var(--dy))}85%{opacity:1}100%{opacity:0;transform:none}}
#c4map .fl{opacity:.35;transition:opacity 1.2s}#c4map .on .fl{opacity:1}#c4map .cap{font:700 14.5px/1.45 var(--serif,serif);fill:#3a2412}`; document.head.appendChild(css); }
function cityMap(then) { const X = x => 52 + (x + 178) / 216 * 214, Y = z => 76 + (z + 212) / 378 * 290; GG.UI.setBusy('c4map', true);
  let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, ink = '#4a2c16', line = (o, w) => { let d = '', e = ''; for (let z = -232; z <= 232; z += 12) { const y = Y(z).toFixed(1), x = X(nileX(z)); d += (d ? 'L' : 'M') + (x - w - (o ? 5 * Math.sin(z * 0.05) + rn() * 3 : 0)).toFixed(1) + ' ' + y; e = 'L' + (x + w + (o ? 5 * Math.cos(z * 0.043) + rn() * 3 : 0)).toFixed(1) + ' ' + y + e; } return d + e + 'Z'; };
  const river = line(0, 8), soil = line(1, 30); let waves = '', dots = '', palms = ''; for (let z = -222; z < 224; z += 13) waves += `<path d="M${(X(nileX(z)) - 5).toFixed(1)} ${Y(z).toFixed(1)}q2.5-3 5 0t5 0"/>`;
  for (let i = 0; i < 150; i++) { const x = 30 + rn() * 260, y = 66 + rn() * 340, z = (y - 76) / 290 * 378 - 212; if (Math.abs(x - X(nileX(z))) < 42) continue; dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + rn() * 0.8).toFixed(1)}"/>`; }
  const palm = (x, y, k) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})" stroke="${ink}" stroke-width="1.1" fill="none"><path d="M0 0Q1.5-7 .4-13" stroke-width="2" stroke="#7d5530"/><path d="M.4-13q-8-3-10 4M.4-13q8-3 10 4M.4-13q-5-7-10-4M.4-13q5-7 10-4M.4-13q0-7 0-8" stroke="#4d7a3a" stroke-width="1.8"/></g>`;
  for (let i = 0; i < 19; i++) { const z = -206 + i * 23 + rn() * 8, sg = i % 2 ? 1 : -1; palms += palm(X(nileX(z)) + sg * (15 + rn() * 9), Y(z), 0.62 + rn() * 0.2); }
  const hills = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0q8-17 17-9 6-14 17-5 9-9 18 14" fill="#cf9a62" stroke="${ink}" stroke-width="1.1"/>`;
  const pyr = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"><path d="M0 0L15-24 30 0z" fill="#efd295"/><path d="M15-24L20 0H30z" fill="#c99a58"/></g>`;
  const house = (x, y, w, h, c) => `<path d="M${x} ${y}v${-h}h${w}v${h}z" fill="${c || '#e8cc9a'}" stroke="${ink}" stroke-width="1.1"/><path d="M${x + w * 0.38} ${y}v${-h * 0.55}h${w * 0.24}v${h * 0.55}z" fill="${ink}"/>`;
  const pal = (() => { const x = X(-30), y = Y(-170); return `<g stroke="${ink}" stroke-width="1.2"><path d="M${x - 24} ${y + 12}v-23h48v23z" fill="#f0dcae"/><path d="M${x - 29} ${y + 12}l4-31h10l3 31zM${x + 17} ${y + 12}l3-31h10l4 31z" fill="#e2be7e"/><path d="M${x - 5} ${y + 12}v-15h10v15z" fill="#2c4f86"/><path d="M${x - 22} ${y - 19}v-13l7 3-7 3M${x + 24} ${y - 19}v-13l7 3-7 3" fill="#a8402c"/><path d="M${x - 12} ${y - 6}h24" stroke="#a8402c" stroke-width="2.4"/></g><text x="${x}" y="${y + 27}" class="cap" text-anchor="middle" font-size="12.5">바로의 궁</text>`; })();
  const city = (c, i) => { const x = X(c.x), y = Y(c.z), L = x < 160 ? 1 : 1, fx = [[-30, 15], [-27, 26], [20, 26], [31, 15]]; return `<g class="mk" data-id="${c.id}"><circle cx="${x}" cy="${y}" r="36" fill="transparent"/><circle class="ring" cx="${x}" cy="${y - 2}" r="27" fill="rgba(255,210,87,.22)" stroke="#ffc933" stroke-width="3.6"/>
    <g class="fl">${fx.map(([a, b2]) => `<g transform="translate(${x + a - 7} ${y + b2 - 6})"><rect width="16" height="9" rx="1" fill="#e0b544" stroke="${ink}" stroke-width=".9"/><path d="M3 8V2M6 8V2M9 8V2M12 8V2" stroke="#8a6420" stroke-width="1"/></g>`).join('')}</g>
    ${house(x - 27, y + 8, 14, 11)}${house(x - 15, y + 10, 11, 15, '#dcb981')}${house(x + 14, y + 9, 13, 12)}
    <g class="gr"><path d="M${x - 11} ${y + 12}v-15q0-15 11-19q11 4 11 19v15z" fill="#fbf0d2" stroke="${ink}" stroke-width="1.4"/><path d="M${x - 11} ${y + 2}h22" stroke="#2c5aa0" stroke-width="3"/><path d="M${x - 3} ${y - 9}h6v5h-6z" fill="${ink}"/><path d="M${x + 13} ${y + 12}l-1-14" stroke="#7d5530" stroke-width="2"/></g>
    ${fx.map(([a, b2], k) => `<g class="gn" style="--dx:${a}px;--dy:${b2 + 16}px;animation-delay:${0.75 + k * 0.22}s"><ellipse cx="${x}" cy="${y - 12}" rx="4.6" ry="5.4" fill="#e6bd55" stroke="${ink}" stroke-width="1"/></g>`).join('')}
    <text x="${x}" y="${y + 47}" class="cap" text-anchor="middle" font-size="13">${c.n}</text></g>`; };
  const lotus = Array.from({ length: 11 }, (_, i) => `<g transform="translate(${34 + i * 25.2} 0)"><path d="M0 0q-7-5-7-12 5 1 7 5 2-4 7-5 0 7-7 12zM0 0q-2-8 0-13 2 5 0 13" fill="${i % 2 ? '#2c5aa0' : '#a8402c'}" stroke="${ink}" stroke-width=".8"/></g>`).join('');
  const edge = 'M10 14L40 9 90 13 150 8 210 12 270 8 311 13 314 60 309 120 315 190 310 260 314 330 309 400 313 462 280 467 220 462 160 468 100 463 50 468 8 463 11 400 6 330 11 260 6 180 10 110 6 60Z';
  const el = document.createElement('div'); el.id = 'c4map';
  el.innerHTML = `<div class="box"><svg viewBox="0 0 320 476"><defs><linearGradient id="c4p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f1dcae"/><stop offset=".5" stop-color="#e6ca92"/><stop offset="1" stop-color="#cfa968"/></linearGradient><pattern id="c4f" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 1h7M0 4h7" stroke="#a57c42" stroke-width=".5" opacity=".35"/><path d="M2 0v6" stroke="#a57c42" stroke-width=".5" opacity=".2"/></pattern><radialGradient id="c4v" r=".75"><stop offset=".6" stop-color="#6b3f14" stop-opacity="0"/><stop offset="1" stop-color="#5a3210" stop-opacity=".5"/></radialGradient><clipPath id="c4c"><path d="M22 62H298V412H22Z"/></clipPath></defs>
    <path d="${edge}" fill="url(#c4p)"/><path d="${edge}" fill="url(#c4f)"/>
    <text x="160" y="35" text-anchor="middle" class="cap" style="font-size:18px">각 성에 적치하게 하소서</text><text x="160" y="52" text-anchor="middle" font-size="11.5" fill="#6b4a28">창세기 41:35</text>
    <g clip-path="url(#c4c)"><rect x="22" y="62" width="276" height="350" fill="#e3b577" opacity=".55"/><g fill="#9a6434" opacity=".6">${dots}</g><path d="${soil}" fill="#7f8f48" opacity=".85"/><path d="${soil}" fill="none" stroke="#4d5a26" stroke-width="1" stroke-dasharray="5 3"/><path d="${river}" fill="#4f8fae" stroke="#2f5f7d" stroke-width="1.4"/><g fill="none" stroke="#dcefe8" stroke-width="1.2" opacity=".85">${waves}</g>
    ${hills(240, 120, 1)}${hills(28, 128, 0.9)}${hills(250, 330, 0.95)}${hills(236, 398, 1.1)}${hills(30, 398, 0.8)}${pyr(30, 100, 0.95)}${pyr(52, 106, 0.7)}${palms}
    <g transform="translate(${X(nileX(60))} ${Y(60)}) rotate(-8)" stroke="${ink}" stroke-width="1"><path d="M-9 0q9 6 18 0l-2 4h-14z" fill="#b97b3e"/><path d="M0 0v-13l7 9z" fill="#fbf0d2"/></g></g>
    <rect x="22" y="62" width="276" height="350" fill="none" stroke="${ink}" stroke-width="1.6"/><rect x="25" y="65" width="270" height="344" fill="none" stroke="#2c5aa0" stroke-width="1.2"/>${pal}${CITIES4.map(city).join('')}
    <g transform="translate(0 434)">${lotus}</g><text x="160" y="455" text-anchor="middle" class="cap st">성읍을 짚어 곳간을 세워요</text><path d="${edge}" fill="url(#c4v)" pointer-events="none"/></svg></div>`;
  document.body.appendChild(el); void el.offsetWidth; el.classList.add('in'); GG.Audio && GG.Audio.sfx('page', { vol: 0.6 }); const got = {};
  el.querySelectorAll('.mk').forEach(g => { const hit = e => { e && e.preventDefault && e.preventDefault(); const id = g.dataset.id; if (got[id]) return; got[id] = 1; g.classList.add('on'); const sf = (k, o, ms) => setTimeout(() => GG.Audio && GG.Audio.sfx(k, o), ms); sf('hammer', { vol: 0.5 }, 60); sf('hammer', { vol: 0.4, pitch: 1.1 }, 420); sf('pour', { vol: 0.5 }, 900);
      const n = Object.keys(got).length; el.querySelector('.st').textContent = n >= 3 ? '그 곡물을 각 성에 적치하게 하소서' : ['', '한 성읍에 곳간이 섰어요', '두 성읍에 곳간이 섰어요'][n]; if (n >= 3) setTimeout(() => { el.classList.remove('in'); setTimeout(() => { el.remove(); GG.UI.setBusy('c4map', false); then && then(); }, 650); }, 2100); };
    g.addEventListener('pointerdown', hit); g._hit = hit; }); }

// ------------------------------------------------------------------ ②–⑥ the court: the old answer scene, kept to the words of Scripture
/* v50 the dream as a wall painter would draw it */
const PZART = (() => { const wrap = b => `<svg viewBox="0 0 320 130">${b}</svg>`, ink = '#4a2c16', water = '<path d="M0 112q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V130H0z" fill="#4f93a8"/><path d="M0 120q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#dcefe8" stroke-width="1.6"/>';
  const fat = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"><path d="M10 40v17h5V44M18 44v13h5V43M44 43v14h5V44M52 40v17h5V38" fill="${c}"/><path d="M6 22Q8 12 24 14T50 13Q61 14 62 27T54 42Q32 51 14 43 5 36 6 22z" fill="${c}"/><path d="M54 18q6-10 15-9 9 2 10 9-1 7-10 8-9 4-13-2z" fill="${c}"/><path d="M66 9q-3-10 5-12M73 10q6-7 4-13" fill="none" stroke-width="2.4"/><path d="M7 20Q0 27 3 42" fill="none" stroke-width="2"/><circle cx="71" cy="14" r="1.6" fill="${ink}"/><path d="M22 18q8 9 3 17M38 17q-6 8 3 14" fill="none" stroke="#fff6de" stroke-width="3" opacity=".6"/></g>`;
  const thin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"><path d="M10 30l-1 28h3l2-26M18 31v27h3V30M46 30l1 28h3l-1-29M54 27l3 31h3l-2-33" fill="#8d8072"/><path d="M6 20l8-5 8 3 12-2 16-3 10 7-3 9-18 3-19 1-12-4z" fill="#9b8d7d"/><path d="M57 18l8-10 10 2 5 8-8 4-9-1-5 4z" fill="#9b8d7d"/><path d="M66 8q-4-9 2-13M73 9q6-6 3-12" fill="none" stroke-width="2"/><path d="M6 20Q1 27 4 46" fill="none"/><path d="M20 19q3 5 1 10M26 18q3 6 1 11M32 18q3 6 1 11M38 17q3 6 1 10" fill="none" stroke="#5d5148"/><circle cx="72" cy="13" r="1.4" fill="${ink}"/></g>`;
  const row = f => wrap(water + [[2, 6, 0.86], [80, 2, 0.86], [158, 6, 0.86], [236, 2, 0.86], [38, 54, 0.92], [122, 58, 0.92], [206, 54, 0.92]].map(a => f(...a)).join(''));
  const ear = (x, good, i) => { const top = good ? 30 : 44, L = good ? 0 : 10; let o = `<path d="M160 128Q${160 + (x - 160) * 0.35} 88 ${x} ${top + 34}" fill="none" stroke="${good ? '#7c8f35' : '#8f7d54'}" stroke-width="3"/>`; for (let k = 0; k < 6; k++) for (const s of [-1, 1]) o += `<ellipse cx="${x + s * (good ? 5 : 3) + L * (1 - k / 6)}" cy="${top + 32 - k * (good ? 6.5 : 5)}" rx="${good ? 4.6 : 2.1}" ry="${good ? 6.6 : 5}" transform="rotate(${s * 24} ${x + s * 4} ${top + 32 - k * 6})" fill="${good ? (k % 2 ? '#f0c04a' : '#dfa52f') : '#8d7750'}" stroke="${ink}" stroke-width=".9"/>`; return o + `<path d="M${x} ${top - 2}l${L - 3} -14M${x} ${top - 2}l${L + 3} -13M${x} ${top - 2}l${L} -16" stroke="${good ? '#c99328' : '#7d6a45'}" stroke-width="1"/>`; };
  const ears = good => wrap([40, 80, 120, 160, 200, 240, 280].map((x, i) => ear(x, good, i)).join('') + (good ? '' : '<path d="M4 24q40-14 80 0t70-4M20 62q30-10 60 0M210 20q40-12 90 2" fill="none" stroke="#b98a4a" stroke-width="2" opacity=".7"/>'));
  const moon = x => `<circle cx="${x}" cy="46" r="24" fill="#f2d68a"/><circle cx="${x + 11}" cy="40" r="21" fill="#2d3b66"/>`;
  return { fat: row((x, y, s) => fat(x, y, s, (x + y) % 3 ? '#c98a4e' : '#e6cfa4')), thin: row(thin), good: ears(true), blight: ears(false), twice: wrap(`<rect x="8" y="6" width="146" height="116" rx="8" fill="#2d3b66"/><rect x="166" y="6" width="146" height="116" rx="8" fill="#2d3b66"/>${moon(58)}${moon(216)}<g fill="#fff2c4"><circle cx="110" cy="26" r="2"/><circle cx="128" cy="52" r="1.6"/><circle cx="268" cy="26" r="2"/><circle cx="286" cy="52" r="1.6"/><circle cx="24" cy="90" r="1.6"/><circle cx="182" cy="90" r="1.6"/></g>${fat(70, 72, 0.7, '#c98a4e')}<g transform="translate(214 62) scale(.5)">${ear(60, true, 0).replace('M160 128', 'M60 128')}</g>`) }; })();
function answerScene(S, G) {
  stage(S, G); G.P.face = Math.PI;
  say([N('pharaoh', '내가 그 꿈을 술객에게 말하였으나 그것을 내게 보이는 자가 없느니라.', '창세기 41:24'), J('바로의 꿈은 하나이라. 하나님이 그 하실 일을 바로에게 보이심이니이다.', '창세기 41:25', 'solemn')], () =>
  GG.UI.puzzle({ title: '바로의 꿈 해석', hint1: '이 그림은 무엇을 보이신 것일까요?', hint: '꿈속 장면(왼쪽)을 고르고, 하나님이 보이신 뜻(오른쪽)을 찾아 짝지으세요',
    syms: [{ id: 'fat', art: PZART.fat, t: '일곱 살진 암소', m: 'y7', h: '살지고 좋은 것은 좋은 해를 뜻해요. 일곱은…?' }, { id: 'good', art: PZART.good, t: '충실한 일곱 이삭', m: 'y7', h: '무성한 이삭은 풍성한 해예요.' },
      { id: 'thin', art: PZART.thin, t: '파리하고 흉한 일곱 암소', m: 'f7', h: '살진 소를 먹고도 여전히 흉한 소… 무엇이 풍년을 삼킬까요?' }, { id: 'blight', art: PZART.blight, t: '동풍에 마른 일곱 이삭', m: 'f7', h: '마른 이삭은 굶주림의 해예요.' },
      { id: 'twice', art: PZART.twice, t: '꿈을 두 번 겹쳐 꾸심', m: 'sure', h: '같은 뜻을 두 번 보이신 것은…' }],
    means: [{ id: 'y7', t: '온 애굽 땅에 일곱 해 큰 풍년' }, { id: 'f7', t: '뒤이어 일곱 해 흉년' }, { id: 'sure', t: '하나님이 이 일을 정하셨고 속히 행하시리라' }] }, () => say([
    J('일곱 좋은 암소는 일곱해요, 일곱 좋은 이삭도 일곱해니, 그 꿈은 하나이라.', '창세기 41:26'),
    J('온 애굽 땅에 일곱해 큰 풍년이 있겠고, 후에 일곱해 흉년이 들므로 애굽 땅에 있던 풍년을 다 잊어버리게 되고, 이 땅이 기근으로 멸망되리니', '창세기 41:29–30', 'solemn'),
    J('바로께서 꿈을 두번 겹쳐 꾸신 것은, 하나님이 이 일을 정하셨음이라. 속히 행하시리니', '창세기 41:32', 'solemn'),
    { n: '', t: '그렇다면 바로께 무엇을 아뢸까요?', choices: [
      { t: '"명철하고 지혜 있는 사람을 택하여 애굽 땅을 치리하게 하시고, … 국중에 여러 관리를 두어 그 일곱 해 풍년에 애굽 땅의 오분의 일을 거두되…"', ok: true, ref: '창세기 41:33–36' },
      { t: '"지금 실컷 먹고 즐기소서. 흉년은 그때 가서 걱정하면 됩니다."', ok: false, fb: '하나님이 미리 보이신 것은 준비하라는 뜻이었어요.' },
      { t: '"신들께 제물을 더 바치소서."', ok: false, fb: '요셉은 하나님이 보이신 길을 그대로 전했습니다. 거두고, 쌓고, 나누는 길을.' }] },
    J('이제 바로께서는 명철하고 지혜 있는 사람을 택하여 애굽 땅을 치리하게 하시고,', '창세기 41:33')],
  () => oneFifth(S, G, () => say([J('그 관리로 장차 올 풍년의 모든 곡물을 거두고 그 곡물을 바로의 손에 돌려 양식을 위하여 각 성에 적치하게 하소서.', '창세기 41:35')], () => cityMap(() => say([
    J('이와 같이 그 곡물을 이 땅에 저장하여 애굽 땅에 임할 일곱해 흉년을 예비하시면, 땅이 이 흉년을 인하여 멸망치 아니하리이다.', '창세기 41:36'),
    T('바로와 그 모든 신하가 이 일을 좋게 여긴지라.', '창세기 41:37'),
    N('pharaoh', '이와 같이 하나님의 신에 감동한 사람을 우리가 어찌 얻을 수 있으리요.', '창세기 41:38', 'awe'),
    N('pharaoh', '하나님이 이 모든 것을 네게 보이셨으니 너와 같이 명철하고 지혜 있는 자가 없도다. 너는 내 집을 치리하라. 내 백성이 다 네 명을 복종하리니, 나는 너보다 높음이 보좌 뿐이니라.', '창세기 41:39–40', 'solemn')],
    () => G.go('c4_robe'))))))));
}

// ------------------------------------------------------------------ ⑥ the ring, the linen, the gold chain (41:42) · the second chariot (41:43)
const ROBE4 = [['ring', '손을 내밀어 인장 반지 받기', '바로가 자기의 인장 반지를 빼어 요셉의 손에 끼우고'], ['linen', '세마포 옷 받아 입기', '그에게 세마포 옷을 입히고'], ['chain', '고개 숙여 금사슬 받기', '금 사슬을 목에 걸고']];
/* 41:42 says Pharaoh put the ring on Joseph's hand: he used to stay on his throne eleven metres away while Joseph received everything alone in a close-up.
   Now he comes down from the throne, stands before Joseph and stays there for the linen and the chain (pharSeat() puts him back for the procession). */
function pharSeat(on) { const n = Gm().npc('pharaoh'); if (!n || !n.d) return; if (n.d._dyT === undefined) { n.d._dyT = n.d._dy0 !== undefined ? n.d._dy0 : n.d.dy || 0; n.d._sit0 = n.d.sit; } n._court = !on; /* js/palace.js leaves his height alone while this is set */ n.d.dy = on ? n.d._dyT : 0; n.d.sit = on ? n.d._sit0 : false; if (!on) { n.sit = false; n.seatY = 0; } }
function robe4(S, G, k) { const c = C4(S), P = G.P, h = hAt(P.x, P.z), f = P.face, [, , text] = ROBE4.find(r => r[0] === k), n = G.npc('pharaoh'), C = GG.Cine;
  const at = (fw, rt, y) => [P.x + Math.sin(f) * fw + Math.cos(f) * rt, h + y, P.z + Math.cos(f) * fw - Math.sin(f) * rt], F = at(1.05, 0, 0), near = n && Math.hypot(n.x - F[0], n.z - F[2]) < 0.7;
  let sd = 1; try { if (!C.clearAt(at(0.5, 3.4, 1.35), at(0.5, 0, 1.2)) || (C.blocked && C.blocked(at(0.5, 3.4, 1.35), at(0.5, 0, 1.2)))) sd = -1; } catch (e) { }
  const come = n && !near ? [{ cut: true, fn: () => { pharSeat(false); const a = at(5.4, 0, 0); place('pharaoh', a[0], a[2], f + Math.PI, { sit: false, vis: true }); walkTo('pharaoh', F[0], F[2], 1.5, () => face('pharaoh', P.x, P.z)); },
    cam: at(-2.3, .5 * sd, 1.8), cam2: at(-2, 1.15 * sd, 1.72), look: at(3.4, -.1 * sd, 1.1), look2: at(1.1, .1 * sd, 1.15), fov: 0.84, dur: 3.3 }] : []; /* over Joseph's shoulder: he comes down the blue carpet to him */
  const stand = (d, give, take, dur) => { if (n) { pharSeat(false); const q = at(d, 0, 0); if (Math.hypot(n.x - q[0], n.z - q[2]) > .04) place('pharaoh', q[0], q[2], f + Math.PI, { sit: false, vis: true }); else face('pharaoh', P.x, P.z); n.emote = null; n.act = give; n.atWork = !!give; } P.emote = null; cpose(take, dur, true); RT.gift4 = [k, dur, 0, sd]; },
    chime = p => GG.Audio && GG.Audio.sfx('insight', { pitch: p, vol: 0.6 }), free = () => { RT.gift4 = null; cpose(null); if (n) { n.act = null; n.atWork = false; } }, V = { t: text, ref: '창세기 41:42' };
  const two = (y, D) => ({ cam: at(D, 3.3 * sd, 1.42), cam2: at(D, 2.95 * sd, 1.38), look: at(D, 0, y), fov: .72 });
  const SH = { /* his own hands do it: the ring off his finger onto Joseph's, the linen from his arms into Joseph's, the chain over the bowed head */
    ring: [{ cut: true, fn: () => stand(1.05, 'ringGive', 'ringTake', 9), ...two(1.12, .52), dur: 3.5 },
      { keepFrame: true, cam: at(.5, 1.12 * sd, 1.42), cam2: at(.5, 1.05 * sd, 1.4), look: at(.5, 0, 1.06), look2: at(.3, 0, 1.12), fov: .7, dur: 5.6, each: t => { if (t > 2.4 && RT.gift4 && !RT.gift4[2]) { RT.gift4[2] = 1; chime(.84); } }, ...V }],
    linen: [{ cut: true, fn: () => { stand(1.05, 'giveCoat', 'takeCoat', 6.6); G.sfx('cloth', { vol: .4 }); }, ...two(1.12, .52), dur: 5.2, ...V },
      { cut: true, fn: () => { RT.gift4 = null; if (n) { n.act = null; n.atWork = false; } G.setOutfit('josephVizier'); cpose('wearCoat', 3.7, false); G.sfx('cloth', { vol: .4 }); chime(1); }, keepFrame: true, cam: at(1.9, 1.3 * sd, 1.5), cam2: at(1.75, 1.1 * sd, 1.48), look: at(.05, 0, 1.12), fov: .74, dur: 3.9 }],
    chain: [{ cut: true, fn: () => stand(.84, 'chainGive', 'chainTake', 6.4), ...two(1.3, .42), dur: 4.6, ...V },
      { keepFrame: true, cam: at(1.55, .95 * sd, 1.5), cam2: at(1.4, .8 * sd, 1.5), look: at(.05, 0, 1.33), fov: .62, dur: 3.2, fn: () => { chime(1.25); if (n) place('pharaoh', at(1.35, 0, 0)[0], at(1.35, 0, 0)[2], f + Math.PI, { sit: false, vis: true }); if (n) { n.act = null; n.atWork = false; } } }] }[k];
  cine(come.concat(SH), () => { free(); if (k !== 'ring') G.setOutfit('josephVizier'); c[k] = 1; GG.UI.quest(); G.checkStep(); }); }
/* the clock of the three hand-overs is Joseph's (P.cpose), so a cut in the middle does not break the movement */
const u4 = () => clamp((P_().cpose ? P_().cpose.t : 0) / ((RT.gift4 && RT.gift4[1]) || 6.4), 0, 1);
addPose('ringGive', true, (r, p, t) => { const u = u4(), off = sst(.06, .2, u), draw = sst(.2, .34, u), out = sst(.34, .52, u), back = sst(.74, .92, u), br = .005 * Math.sin(t * 1.7);
  bset(r, B.chest, .04 + .12 * out * (1 - back) + br); bset(r, B.head, .2 * off * (1 - back) + .04);
  const L = .07 + .1 * out, R = lerp(-.01, -.075, draw); handIK(r, 'L', lerp(L, .2, back), 1.1 - .12 * out - .1 * back, .31 - .05 * out, off * (1 - back));
  handIK(r, 'R', lerp(R, .0, out), lerp(1.13 + .03 * draw, 1.1, out) + br, lerp(.3, .47, out), off * (1 - back)); });
addPose('ringTake', true, (r, p, t) => { const u = u4(), out = sst(.24, .46, u), home = sst(.76, .96, u), br = .005 * Math.sin(t * 1.77);
  bset(r, B.chest, .05 + .07 * out + br); bset(r, B.head, .1 + .16 * out); /* then he looks at it, held before his breast */
  handIK(r, 'R', lerp(-.03, -.1, home), lerp(1.05, 1.12, home) + br, lerp(.4, .27, home), out); handIK(r, 'L', .12, 1.02, .24, home); });
addPose('chainGive', true, (r, p, t) => { const u = u4(), up = sst(.1, .36, u), over = sst(.38, .54, u), down = sst(.54, .7, u), back = sst(.74, .95, u), br = .005 * Math.sin(t * 1.7), k = sst(0, .08, u) * (1 - back);
  bset(r, B.chest, .04 + .2 * over * (1 - back) + br); bset(r, B.head, .1 + .1 * down * (1 - back));
  for (const s of ['L', 'R']) handIK(r, s, (s === 'L' ? 1 : -1) * lerp(.15, .2, up), lerp(lerp(1.12, 1.6, up), 1.38, down) + br, lerp(lerp(.34, .4, up), .56, over), k); });
addPose('chainTake', true, (r, p, t) => { const u = u4(), bow = sst(.16, .38, u) * (1 - sst(.72, .9, u)), br = .005 * Math.sin(t * 1.77); bset(r, B.chest, .04 + .3 * bow + br); bset(r, B.head, .04 + .42 * bow); });
const ringW = (w, i) => w[12 + i] - w[4 + i] * .1; /* between the fingers */
function ch4Dyn(list, S) { const g = RT.gift4, P = P_(), A = P.rig && P.rig.world; if (!A) return; const st = S.step, c = C4(S), film = g && GG.Cine.on, n = film && Gm().npc('pharaoh'), D = n && n.rig && n.rig.world;
  const worn = (film && g[0] === 'chain' ? u4() > .72 : S.outfit === 'josephVizier' && (st !== 'c4_robe' || c.chain) && idx(S) >= ORDER.indexOf('c4_robe')), chain = () => mk('chain4', g => { CHAIN4.forEach(([x, y, z], i) => { for (const d of i % 17 ? [1, -1] : [1]) g.sph(.0135, 6, 5, { at: [x * d, y - .27, z - .01], s: [1.25, .9, 1.25], c: i % 2 ? 0xe2b23c : 0xc8922a, j: 0 }); }); g.cyl(.036, .036, .012, 14, { at: [0, -.145, .143], rx: Math.PI / 2, c: 0xe2b23c, j: 0 }); g.sph(.02, 8, 6, { at: [0, -.145, .15], s: [1, 1, .5], c: 0x2f5fa0, j: 0 }); });
  const neck = RT.ch4N || (RT.ch4N = GG.m4()); GG.m4mul(neck, A[B.chest], m4trs(RT.ch4L || (RT.ch4L = GG.m4()), 0, NECK4[0], NECK4[1], 0, NECK4[2], 0, 1, 1, 1));
  if (worn) list.push({ mesh: chain(), m: neck, outline: true });
  if (!film || !D) return; const u = u4(), mid = (w, i) => (w[B.handL][i] + w[B.handR][i]) / 2;
  if (g[0] === 'chain' && !worn) { const e = sst(.58, .71, u), tilt = lerp(1.25, .1, sst(.14, .4, u)), x = mid(D, 12), y = mid(D, 13) + .02 - .12 * Math.sin(tilt), z = mid(D, 14); list.push({ mesh: chain(), m: mat('chain4', lerp(x, neck[12], e), lerp(y, neck[13], e), lerp(z, neck[14], e), P.face, tilt), outline: true }); }
  if (g[0] === 'ring') { const R = D[B.handR], L = D[B.handL], J = A[B.handR], a = sst(.16, .24, u), e = sst(.58, .7, u), q = [0, 1, 2].map(i => lerp(lerp(ringW(L, i), R[12 + i] + [-.15 * Math.sin(P.face) + .04 * g[3] * Math.cos(P.face), -.085, -.15 * Math.cos(P.face) - .04 * g[3] * Math.sin(P.face)][i], a), ringW(J, i), e)); list.push({ mesh: mk('ring4', g => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.sph(.0065, 5, 4, { at: [Math.cos(a) * .0165, Math.sin(a) * .0165, 0], c: 0xe8b840, j: 0 }); } g.box(.02, .012, .016, { at: [0, .022, 0], c: 0x2f5fa0, j: 0 }); }), m: mat('ring4', q[0], q[1], q[2], P.face), outline: false }); }
  if (g[0] === 'linen') { const v = clamp(P.cpose ? P.cpose.t / 6.6 : 0, 0, 1), e = sst(.47, .6, v), q = [12, 13, 14].map(i => lerp(mid(D, i), mid(A, i), e)); list.push({ mesh: mk('linen4', g => { for (let i = 0; i < 3; i++) { g.box(.37 - i * .008, .036, .26 - i * .006, { at: [0, .03 + i * .04, 0], c: [0xe9e0c8, 0xf6f1e2, 0xefe6d0][i], j: .02 }); } g.box(.045, .125, .266, { at: [.1, .068, 0], c: 0xd0a040 }); }), m: mat('linen4', q[0], q[1] + .03, q[2], P.face), outline: true }); } }
const NECK4 = [.27, .01, 0];
/* half of the chain from the breast over the shoulder to the nape, measured on his own body (from the chest bone): it lies on him all the way round */
const CHAIN4 = [[0, .165, .142], [.022, .169, .142], [.047, .18, .142], [.071, .202, .136], [.092, .229, .12], [.111, .259, .1], [.128, .287, .076], [.138, .308, .047], [.145, .32, .018], [.152, .329, -.01], [.153, .329, -.036], [.147, .324, -.059], [.131, .314, -.08], [.11, .303, -.098], [.083, .289, -.109], [.056, .278, -.117], [.028, .27, -.121], [0, .268, -.122]];
function cinParade4(S, G, next) {
  const px = -30, pz = -177.2, ph = hAt(px, -176) + 1.1, cx = SPOTS.court[0], cz = SPOTS.court[1], chh = hAt(cx, cz);
  // Leave room for the outer wheel and the pair to clear the city well.
  const road = [[-30, -138], [-29.62, -124], [-25.616, -100], [-23.61, -80], [-22, -66]];
  // The lens, the axle and both horses follow the same continuous
  // road tangent. A change of street used to kick the camera sideways.
  const along=k=>{
    const n=road.length-1,f=clamp(k,0,.99999)*n,i=Math.floor(f),u=f-i;
    const axis=j=>{
      const a=road[i][j],b=road[i+1][j];
      const m=i?(b-road[i-1][j])*.5:b-a;
      const l=i<n-1?(road[i+2][j]-a)*.5:b-a;
      const c=3*(b-a)-2*m-l,d=2*(a-b)+m+l;
      return [a+u*(m+u*(c+u*d)),m+u*(2*c+3*u*d)];
    };
    const [x,dx]=axis(0),[z,dz]=axis(1);
    return [x,z,Math.atan2(dx,dz),Math.hypot(dx,dz)*n];
  };
  /* v50 the wagon itself was missing (scenes put it out of sight) and he glided through the air. Now it stands before the palace, he climbs on, takes the reins, and it goes at a walk between the people */
  const CT = GG.Cart, K0 = 0.06, ksp = 0.0276, [wx, wz, wf] = along(K0), wh = hAt(wx, wz), fx = Math.sin(wf), fz = Math.cos(wf), rx = -fz, rz = fx; let way = null;
  const at = (f, r, y) => [wx + fx * f + rx * r, wh + y, wz + fz * f + rz * r], show = () => { if (CT) CT.cineHide = false; };
  const drive = (t0, t) => { const [x,z,f,speed]=along(K0+(t0+t)*ksp),P=G.P; show(); if(CT)CT.film=speed*ksp; P.x = x; P.z = z; P.y = hAt(x, z); P.face=f; P.spd = 0; };
  const cAt = (t0, f, r, y) => t => { const [x, z, a] = along(K0 + (t0 + t) * ksp), s = Math.sin(a), c = Math.cos(a); return [x + s * f - c * r, hAt(x, z) + y, z + c * f + s * r]; };
  cine([
    { fn: () => { S.q.parade = 1; S.q.riding = 0; S.q.chariotOk = 1; if (S.flags.veh) S.flags.veh = 'chariot'; S.q.cartAt = { x: wx, z: wz, f: wf }; show(); G.teleport(wx - fx * 3.4, wz - fz * 3.4, wf); crowdLine(G, road, true); way = CT && CT.boardWay && CT.boardWay(S.q.cartAt); if (way) way.key = 'parade'; }, music: 'j_triumph', fadeIn: 1,
      cam: at(0.9, 5.2, 1.9), cam2: at(0.5, innerWidth>innerHeight*1.91 ? 5.234 : 4.7, 1.7), look: t => at(lerp(-1.5, innerWidth>innerHeight*1.91 ? .772 : .1, clamp((t - 1.2) / 3, 0, 1)), 0, 1.25), dur: 5.4, fov: 0.72,
      each: t => { show(); const P = G.P; if (!way) return; if (t < 2.1) { const u = t / 2.1, e = u * u * (3 - 2 * u); P.x = lerp(wx - fx * 3.4, way.a[0], e); P.z = lerp(wz - fz * 3.4, way.a[1], e); P.y = hAt(P.x, P.z); P.face = wf; P.spd = 1.6 * Math.sin(Math.PI * u); P.phase = u * 9; } else { P.spd = 0; GG.Board.film(way, (t - 2.1) / 2.3); } },
      t: '자기에게 있는 버금 수레에 그를 태우매', ref: '창세기 41:43' },
    { fn: () => { GG.Board && GG.Board.filmEnd(); G.teleport(wx, wz, wf); S.q.riding = 1; show(); }, keepFrame:true,cam:cAt(0,6.74,1.91,2.64),cam2:cAt(0,6.35,1.633,2.361),look:cAt(0,1.42,0,1.225),dur:7.5,fov:.812, sfx: 'cheerC', each: t => drive(0, t),
      t: '무리가 그 앞에서 소리 지르기를 「엎드리라」 하더라.', ref: '창세기 41:43' },
    { keepFrame:true,cam:cAt(7.5,-5.423,-.91,3.298),look:cAt(7.5,3.379,.26,1.012), dur: 6, fov: 0.86, sfx: 'cheerC', each: t => drive(7.5, t), t: '「엎드리라! 엎드리라!」', ref: '창세기 41:43' },
    { keepFrame:true,cam:cAt(13.5,1.186,2.421,1.651),cam2:cAt(13.5,1.341,2.254,1.695),look:cAt(13.5,.264,0,1.593),dur:5,fov:.707, each: t => drive(13.5, t) },
    { keepFrame:true, cam:cAt(18.5,9.15,-1.94,5.92),cam2:cAt(18.5,2.9,-2.9,9.2),look:cAt(18.5,1.062,0,.728),fov:.86,dur: 7, each: t => drive(18.5, t), t: '바로가 그로 애굽 전국을 총리하게 하였더라.', ref: '창세기 41:43', fadeOut: 1.4 },
    { fn: () => { S.q.parade = 0; S.q.riding = 0; if (CT) { CT.film = null; CT.cineHide = true; } crowdLine(G, road, false); G.teleport(cx, cz, Math.PI); pharSeat(true); place('pharaoh', px, pz, 0, { sit: true }); }, fadeIn: 1.2, music: 'j_court',
      cam: [px + 1.25, ph + 1.05, pz + 3.9], cam2: [px + 1.05, ph + 1.05, pz + 3.3], look: [px, ph + 0.95, pz], fov: 0.66, dur: 7, n: '바로', t: '나는 바로라. 애굽 온 땅에서 네 허락 없이는 수족을 놀릴 자가 없으리라.', ref: '창세기 41:44', e: 'solemn' },
    { cam: [cx - 3, chh + 2.2, cz + 3], look: [cx, chh + 1.3, cz - 2], dur: 6, t: '그가 요셉의 이름을 사브낫바네아라 하고,', ref: '창세기 41:45', fadeOut: 1.2 },
  ], () => { GG.Game.musicOverride = null; next(); });
}

// ------------------------------------------------------------------ ⑦ the wedding feast: the feast tutorial (the village feast's own table, food and dance)
function wedStart(S, G, re) { const c = C4(S);
  const setUp = () => { if (S.time < 17.6) S.time = 17.6; G.teleport(WED.x, WED.z + 7, Math.PI); G.setOutfit('josephVizier');
    GG.Feast && GG.Feast.stage({ x: WED.x, z: WED.z, v: { id: 'royalWed', n: '잔치 자리', folk: WED_GUESTS.map(([id]) => ({ id })) } });
    WED_GUESTS.forEach(([id, name, look, mode], i) => { const a = (i / WED_GUESTS.length) * Math.PI * 2 + 0.3, r = i % 2 ? 4.6 : 3.4, x = WED.x + Math.cos(a) * r, z = WED.z + Math.sin(a) * r;
      if (!G.npc(id)) G.spawnNPC({ id, name, look, x, z, face: Math.atan2(WED.x - x, WED.z - z), noTalk: true, noTag: true, act: mode === 'sit' ? null : mode }); if (mode === 'sit') place(id, x, z, Math.atan2(WED.x - x, WED.z - z), { sit: true }); });
    if (!G.npc('potipherah')) G.spawnNPC({ id: 'potipherah', name: '온의 제사장 보디베라', look: LOOK.priest, x: WED.x + 2.2, z: WED.z - 2.4, face: 0, noTalk: true });
    place('potipherah', WED.x + 2.2, WED.z - 2.4, 0, { sit: true }); place('asenath', WED.x - 2.2, WED.z - 2.4, 0, { sit: true }); };
  setUp();
  if (c.wedIn) return;
  GG.Game.musicOverride = 'j_plenty';
  /* the two of them at the head of the table, everybody round them (it was twelve seconds of an empty house wall) */
  const h = hAt(WED.x, WED.z), jx = WED.x + 0.37, ax = WED.x - 0.37, z0 = WED.z - 2, couple = k => { G.teleport(jx, z0, -0.7 * k); place('asenath', ax, z0, 0.7 * k, { sit: false }); if (G.npc('wg6')) place('wg6', WED.x + 2.6, WED.z - 3.4, -0.65); /* (his raised hands stood out behind Joseph's head) */ };
  cine([
    { fn: () => couple(0.35), fadeIn: 1.2, keepFrame: true, title: '혼인 잔치', sub: '', cam: [WED.x + 1.9, h + 1.62, WED.z + 7.4], cam2: [WED.x + 1.45, h + 1.6, WED.z + 6.2], look: [WED.x, h + 1.42, z0], fov: 0.86, dur: 5.6 },
    { cut: true, fn: () => couple(1), keepFrame: true, cam: [WED.x - 1.7, h + 1.75, z0 + 4.4], cam2: [WED.x - 1.35, h + 1.7, z0 + 3.9], look: [WED.x, h + 1.2, z0], fov: 0.66, dur: 7, t: '또 온 제사장 보디베라의 딸 아스낫을 그에게 주어 아내를 삼게 하니라.', ref: '창세기 41:45' }],
  () => { c.wedIn = 1; G.checkStep(); });
}
/* 잔치 밤 → 강 위의 새벽 「일곱 해 풍년」 → 아침, 성문 밖의 버금 수레. 마지막 그림이 곧 걷기 시작하는 자리예요. (순찰의 말씀 41:46은 걸을 때 풍경 위에 떠요: js/after.js) */
function wedEnd(S, G, next) { const c = C4(S), H = [-25, -29.5, 1.2], hs = Math.sin(H[2]), hc = Math.cos(H[2]), A = [H[0] - hs * 6.4, H[1] - hc * 6.4], h = hAt(H[0], H[1]);
  const morning = () => { GG.Feast && GG.Feast.stage(null); WED_GUESTS.forEach(([id]) => { if (G.npc(id)) G.removeNPC(id); }); if (G.npc('potipherah')) G.removeNPC('potipherah'); S.q.chariotOk = 1; S.q.riding = 0; S.q.needCart = 1; S.q.cartAt = { x: -20.6, z: -25.6, f: Math.PI }; G.teleport(A[0], A[1], H[2]); };
  const walk = (t0, sp) => t => { const L = Math.hypot(H[0] - A[0], H[1] - A[1]); runHero(G.P, A, [H[0], H[1]], Math.min(1, (t0 + t) * sp / L), sp); G.P.face = H[2]; if (GG.Cart) GG.Cart.cineHide = false; };
  cine([{ cam: [WED.x + 8, hAt(WED.x, WED.z) + 4, WED.z + 10], cam2: [WED.x + 6, hAt(WED.x, WED.z) + 6, WED.z + 8], look: [WED.x, hAt(WED.x, WED.z) + 1, WED.z], dur: 7, t: '요셉이 애굽 왕 바로 앞에 설 때에 삼십 세라.', ref: '창세기 41:46', fadeOut: 1.6 },
    { fn: morning, hour: 5.9, fadeIn: 1.6, keepFrame: true, music: 'j_plenty', title: '일곱 해 풍년', sub: '창세기 41:46–52', cam: [-84, hAt(-84, -120) + 7, -120], cam2: [-85.5, hAt(-84, -120) + 8.2, -113], look: [-98, 0.4, -60], look2: [-97, 0.8, -60], fov: 0.95, dur: 6.2 },
    { hour: 7.2, keepFrame: true, cam: [-17.4, h + 1.5, -22.8], cam2: [-17.9, h + 1.62, -23.3], look: [-27.4, h + 1.5, -30.6], look2: [-26.6, h + 1.45, -30.2], fov: 0.86, dur: 3.4, each: walk(0, 1.25) },
    { home: H, dur: 3, each: walk(3.4, 1.25) }],
  () => { G.teleport(H[0], H[1], H[2]); GG.Game.musicOverride = null; c.wedDone = 1; next(); }, { cart: true }); }
{ const a = npcs.find(n => n.id === 'asenath'); if (a) { const s0 = a.show; a.show = S => S.step === 'c4_wedding' || s0(S); } }

// ------------------------------------------------------------------ the new steps
const CH4 = {
  c4_go: { ch: 5, obj: '바로의 사자를 따라 궁으로', target: 'npc:messenger', need: ['messenger'],
    enter(S, G) {
      C4(S).atGate = 0;
      fade(() => { G.teleport(SPOTS.palaceGate[0], SPOTS.palaceGate[1] + 2, Math.PI); }, () => {
        C4(S).atGate = 1; G.checkStep();
      });
    },
    check: S => !!C4(S).atGate, done(S, G, next) { GG.Game.musicOverride = 'j_court'; next(); }, next: 'c4_court' },
  c4_robe: { ch: 5, obj: S => { const c = C4(S), r = ROBE4.find(q => !c[q[0]]); return r ? r[1] : '바로 앞에서'; },
    list: S => { const c = C4(S); return [{ t: '인장 반지', ok: !!c.ring }, { t: '세마포 옷', ok: !!c.linen }, { t: '금사슬', ok: !!c.chain }]; },
    target: () => ({ x: SPOTS.court[0], z: SPOTS.court[1] }), need: ['pharaoh'],
    enter(S, G, re) {
      stage(S, G);
      // Warm the decorated pair before the long court scene. The wagon
      // must be drawn with both horses on the first frame of the parade.
      G.animalMesh('horse','plain',{royal:1});
      if (!re) say([N('pharaoh', '내가 너로 애굽 온 땅을 총리하게 하노라.', '창세기 41:41', 'solemn')]); },
    check: S => { const c = C4(S); return !!(c.ring && c.linen && c.chain); }, done(S, G, next) { cinParade4(S, G, (...a) => { try { pharSeat(true); const n = G.npc('pharaoh'); if (n && Math.hypot(n.x + 30, n.z + 177.2) > 0.5) place('pharaoh', -30, -177.2, 0, { sit: true }); } catch (e) { } next && next(...a); }); }, next: 'c4_wedding' },
  c4_wedding: { ch: 5, obj: '아스낫과의 혼인', target: () => ({ x: WED.x, z: WED.z }), need: ['asenath'],
    enter(S, G) { wedStart(S, G); },
    check: S => !!C4(S).wedIn, done(S, G, next) { wedEnd(S, G, next); }, next: 'c5_patrol' }
};
GG.Game.CTX.push(function (S) { const G = Gm(), p = G.P; if (!S || G.cineOn || GG.UI.busy() || S.step !== 'c4_robe') return null; const c = C4(S), r = ROBE4.find(q => !c[q[0]]); if (!r) return null;
  const [x, z] = SPOTS.court, d = Math.hypot(p.x - x, p.z - z); if (d > 4.5) return null; return [{ d: d - 0.8, x: p.x, z: p.z, y: 1.2, story: true, noMagnet: true, key: 'c4Robe', label: r[1], use: () => robe4(S, G, r[0]) }]; });
function ch4Tick(dt, S) { if (!S || !/^c4_/.test(S.step || '')) return; try { const G = Gm(), c = C4(S);
    if (S.step === 'c4_go') escTick(dt);
    if ((S.step === 'c4_robe' && c.linen) || S.step === 'c4_wedding') { if (!GG.Cine.on && S.outfit !== 'josephVizier') G.setOutfit('josephVizier'); }
  } catch (e) { console.error('ch4', e); } }
/* put the new steps in order (c4_answer now ends in c4_robe; the old cinInvest is no longer used) */
{ const keys = Object.keys(steps), cut = keys.indexOf('c4_shave'), tail = keys.slice(cut + 1).map(k => [k, steps[k]]); for (const [k] of tail) delete steps[k];
  steps.c4_go = CH4.c4_go; for (const [k, v] of tail) { steps[k] = v; if (k === 'c4_answer') { steps.c4_robe = CH4.c4_robe; steps.c4_wedding = CH4.c4_wedding; } }
  ORDER = Object.keys(steps); }
