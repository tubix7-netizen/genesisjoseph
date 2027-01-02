/* 약속의 길 — UI: HUD, input, dialogue, narration, menus, shop, pens, sites, minigames */
'use strict';
(function (G) {
const $ = id => document.getElementById(id);
const UI = G.UI = {};
const Game = G.Game;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v; // v17.0 (new minigames)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let busyFlags = { dialog: false, narr: false, panel: false, mg: false, fade: false, rot: false };
UI.busy = () => { for (const k in busyFlags) if (busyFlags[k]) return true; return false; };
UI.setBusy = (k, v) => { busyFlags[k] = !!v; }; UI._bf = busyFlags; /* (for testing) */
UI.lastTalk = 0;
UI.modal = UI.busy;
UI.overlayOn = () => busyFlags.panel || busyFlags.narr; // v18.11 a menu / narration card covers the world (phones draw it at 15 fps meanwhile)
UI.cw = 1; UI.ch = 1; UI.W = 1; UI.H = 1;

// ------------------------------------------------------------------ icons
const IC = {
  stick: '<path d="M4 20 L20 4" stroke="C" stroke-width="3" stroke-linecap="round"/><path d="M11 13 L15 15" stroke="C" stroke-width="2" stroke-linecap="round"/>',
  log: '<rect x="3" y="8" width="16" height="9" rx="4" fill="C"/><ellipse cx="19" cy="12.5" rx="3" ry="4.5" fill="#e8c890"/><ellipse cx="19" cy="12.5" rx="1.2" ry="2" fill="none" stroke="#a87a4a"/>',
  stone: '<path d="M4 16 Q3 9 9 7 Q15 4 19 9 Q22 14 18 18 Q11 21 4 16Z" fill="C"/><path d="M8 11 Q11 9 14 10" stroke="rgba(255,255,255,.4)" fill="none" stroke-width="1.5"/>',
  reed: '<path d="M8 21 L9 6 M12 21 L12 3 M16 21 L15 7" stroke="C" stroke-width="2" stroke-linecap="round"/><ellipse cx="12" cy="5" rx="1.6" ry="3" fill="#9a7a4a"/>',
  clay: '<path d="M3 17 Q4 10 12 10 Q20 10 21 17 Z" fill="C"/><circle cx="9" cy="13" r="1.3" fill="rgba(255,255,255,.3)"/>',
  straw: '<path d="M6 20 L10 4 M9 20 L12 4 M12 20 L14 4 M15 20 L16 4 M18 20 L18 5" stroke="C" stroke-width="1.8" stroke-linecap="round"/><rect x="6" y="12" width="13" height="2.4" fill="#8a5a2a"/>',
  wool: '<circle cx="8" cy="13" r="5" fill="C"/><circle cx="14" cy="10" r="5.5" fill="C"/><circle cx="16" cy="15" r="4.5" fill="C"/><circle cx="11" cy="16" r="4" fill="C"/>',
  thread: '<rect x="6" y="4" width="12" height="16" rx="2" fill="#8a6440"/><rect x="7" y="7" width="10" height="10" fill="C"/><path d="M7 9 H17 M7 12 H17 M7 15 H17" stroke="rgba(0,0,0,.18)"/>',
  cloth: '<path d="M4 7 L18 5 L20 17 L6 19 Z" fill="C"/><path d="M6 10 L19 8 M7 14 L19.5 12" stroke="rgba(0,0,0,.15)"/>',
  flax: '<path d="M12 21 L12 8" stroke="#6a9a48" stroke-width="2"/><circle cx="12" cy="6" r="3.5" fill="C"/><circle cx="12" cy="6" r="1.2" fill="#f0e070"/>',
  brick: '<rect x="3" y="7" width="18" height="10" rx="1.5" fill="C"/><path d="M3 12 H21 M10 7 V12 M14 12 V17" stroke="rgba(0,0,0,.2)"/>',
  berry: '<circle cx="9" cy="14" r="4.5" fill="C"/><circle cx="15" cy="12" r="4.5" fill="C"/><path d="M12 7 Q14 3 18 4" stroke="#5a8a3a" stroke-width="2" fill="none"/>',
  oil: '<path d="M9 4 H15 V7 Q19 9 19 14 Q19 20 12 20 Q5 20 5 14 Q5 9 9 7Z" fill="C"/><rect x="10" y="3" width="4" height="3" fill="#7a5232"/>',
  milk: '<path d="M8 4 H16 L17 8 Q19 11 19 15 Q19 20 12 20 Q5 20 5 15 Q5 11 7 8Z" fill="C"/><path d="M8 4 H16" stroke="#b5673a" stroke-width="2"/>',
  cheese: '<path d="M3 16 L12 6 L21 13 L21 18 L3 18Z" fill="C"/><circle cx="12" cy="14" r="1.5" fill="rgba(0,0,0,.15)"/><circle cx="17" cy="15.5" r="1" fill="rgba(0,0,0,.15)"/>',
  grain: '<path d="M12 21 L12 9" stroke="#a88a40" stroke-width="2"/><ellipse cx="12" cy="7" rx="2.6" ry="4" fill="C"/><ellipse cx="8.5" cy="11" rx="2" ry="3.3" fill="C" transform="rotate(-30 8.5 11)"/><ellipse cx="15.5" cy="11" rx="2" ry="3.3" fill="C" transform="rotate(30 15.5 11)"/>',
  bean: '<ellipse cx="8" cy="13" rx="3.5" ry="4.5" fill="C" transform="rotate(-20 8 13)"/><ellipse cx="15" cy="11" rx="3.5" ry="4.5" fill="C" transform="rotate(20 15 11)"/>',
  veg: '<ellipse cx="12" cy="14" rx="6" ry="6" fill="C"/><path d="M12 8 Q10 3 7 3 M12 8 Q14 3 17 4" stroke="#5a8a3a" stroke-width="2" fill="none"/>',
  bread: '<path d="M3 15 Q3 8 12 8 Q21 8 21 15 Q21 18 12 18 Q3 18 3 15Z" fill="C"/><path d="M8 11 L9 14 M12 10 L12 14 M16 11 L15 14" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>',
  bowl: '<path d="M3 11 H21 Q20 19 12 19 Q4 19 3 11Z" fill="#6a4a3a"/><ellipse cx="12" cy="11" rx="9" ry="2.6" fill="C"/>',
  rod: '<path d="M5 20 L19 4" stroke="#7a5a3a" stroke-width="3.5" stroke-linecap="round"/><path d="M7 18 L9 16 M11 13.5 L13 11.5 M15 9 L17 7" stroke="C" stroke-width="3.5"/>',
  seed: '<path d="M7 7 Q12 4 17 7 L18 19 Q12 21 6 19Z" fill="#c8a878"/><path d="M8 7 Q12 9 16 7" stroke="#8a6440" fill="none"/><circle cx="12" cy="14" r="2.6" fill="C"/>',
  sack: '<path d="M7 6 Q12 3 17 6 L19 18 Q12 21 5 18Z" fill="C"/><path d="M8 6 Q12 8 16 6" stroke="#8a6440" fill="none" stroke-width="1.5"/>',
  drop: '<path d="M12 3 Q18 11 18 15 A6 6 0 0 1 6 15 Q6 11 12 3Z" fill="C"/>',
  coin: '<circle cx="12" cy="12" r="8" fill="C"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>',
  key: '<circle cx="7.5" cy="12" r="4.5" fill="none" stroke="C" stroke-width="2.6"/><rect x="11" y="10.8" width="10.5" height="2.6" rx="1" fill="C"/><rect x="17" y="13" width="2.4" height="3.6" fill="C"/><rect x="13.6" y="13" width="2.2" height="2.6" fill="C"/>', /* v18.17 house keys */
  bag: '<path d="M6 9 H18 L19 20 H5Z" fill="C"/><path d="M9 9 Q9 4 12 4 Q15 4 15 9" stroke="C" stroke-width="2" fill="none"/>',
  sun: '<circle cx="12" cy="12" r="5" fill="C"/><path d="M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5" stroke="C" stroke-width="2"/>',
  moon: '<path d="M15 3 A9 9 0 1 0 21 15 A7 7 0 1 1 15 3Z" fill="C"/>',
  rain: '<path d="M6 14 Q3 14 3 11 Q3 8 7 8 Q8 4 12 4 Q17 4 17 9 Q21 9 21 12 Q21 14 18 14Z" fill="C"/><path d="M8 17 L7 20 M12 17 L11 20 M16 17 L15 20" stroke="#8ac0f0" stroke-width="1.8"/>',
  tool: '<path d="M5 19 L15 9" stroke="#8a6440" stroke-width="3" stroke-linecap="round"/><path d="M13 5 L19 11 L16 12 L12 8Z" fill="C"/>',
  meat: '<path d="M5 15 Q3 8 10 6 Q18 4 19 11 Q20 17 13 18 Q8 19 5 15Z" fill="C"/><circle cx="7" cy="16" r="2.2" fill="#f0e6d0"/><circle cx="13" cy="11" r="2" fill="rgba(255,255,255,.25)"/>',
  hide: '<path d="M6 4 L9 7 L15 7 L18 4 L19 10 L17 13 L18 20 L12 18 L6 20 L7 13 L5 10Z" fill="C"/>',
  bone: '<path d="M6 6 L18 18" stroke="C" stroke-width="3.5" stroke-linecap="round"/><circle cx="5" cy="7.5" r="2.2" fill="C"/><circle cx="7.5" cy="5" r="2.2" fill="C"/><circle cx="16.5" cy="19" r="2.2" fill="C"/><circle cx="19" cy="16.5" r="2.2" fill="C"/>',
  horn: '<path d="M6 20 Q4 10 12 5 Q18 2 20 5 Q14 6 12 11 Q10 16 10 20Z" fill="C"/>',
  feather: '<path d="M18 3 Q8 6 6 18 L8 20 Q18 14 18 3Z" fill="C"/><path d="M6 20 L15 8" stroke="rgba(0,0,0,.3)"/>',
  arrow: '<path d="M4 20 L18 6" stroke="#8a6440" stroke-width="2"/><path d="M18 6 L14 6 L18 2 L18 6 L22 6 L18 10Z" fill="C"/><path d="M4 20 L3 16 M4 20 L8 21" stroke="#e8e0d0" stroke-width="2"/>',
  herb: '<path d="M12 21 L12 9" stroke="#5a8a3a" stroke-width="2"/><ellipse cx="8" cy="10" rx="4" ry="2.4" fill="C" transform="rotate(-30 8 10)"/><ellipse cx="16" cy="8" rx="4" ry="2.4" fill="C" transform="rotate(30 16 8)"/><ellipse cx="12" cy="5" rx="2.4" ry="3.5" fill="C"/>',
  flower: '<circle cx="12" cy="9" r="3" fill="#f0d040"/><circle cx="12" cy="4.5" r="3" fill="C"/><circle cx="16.5" cy="9" r="3" fill="C"/><circle cx="12" cy="13.5" r="3" fill="C"/><circle cx="7.5" cy="9" r="3" fill="C"/><path d="M12 13 L12 22" stroke="#5a8a3a" stroke-width="2"/>',
  fish: '<path d="M3 12 Q8 5 15 8 L20 5 L19 12 L20 19 L15 16 Q8 19 3 12Z" fill="C"/><circle cx="7" cy="11" r="1.2" fill="#1a1210"/>',
  sword: '<path d="M5 19 L17 7 L19 5 L17 9 L5 21Z" fill="C"/><path d="M4 16 L8 20" stroke="#8a6440" stroke-width="2.5" stroke-linecap="round"/>',
  sling: '<circle cx="15" cy="16" r="4" fill="C"/><path d="M6 4 Q9 12 13 14 M6 4 Q14 8 17 13" stroke="#8a6440" stroke-width="1.6" fill="none"/>',
  bow: '<path d="M6 3 Q20 12 6 21" stroke="C" stroke-width="2.5" fill="none"/><path d="M6 3 L6 21" stroke="#e8e0d0" stroke-width="1"/>',
  star: '<path d="M12 2 L14.6 9 L22 9.3 L16.2 13.9 L18.2 21 L12 16.9 L5.8 21 L7.8 13.9 L2 9.3 L9.4 9Z" fill="C"/>',
  shield: '<path d="M12 2 L20 5 Q20 15 12 22 Q4 15 4 5Z" fill="C"/>',
  cloud: '<path d="M6 18 Q2 18 2 14 Q2 10 6.5 10 Q7.5 5 12.5 5 Q18 5 18.5 10.5 Q22 11 22 14.5 Q22 18 18 18Z" fill="C"/>',
  storm: '<path d="M6 15 Q2 15 2 11.5 Q2 8 6.5 8 Q7.5 3.5 12.5 3.5 Q18 3.5 18.5 8.5 Q22 9 22 12 Q22 15 18 15Z" fill="C"/><path d="M13 13 L9.5 18.5 H12.5 L10.5 23 L16 16.5 H13 L15 13Z" fill="#ffd24a"/>',
  wind: '<path d="M3 9 H14 A3 3 0 1 0 11 6 M3 13 H19 A3 3 0 1 1 16 16 M3 17 H10" stroke="C" stroke-width="2" fill="none" stroke-linecap="round"/>',
  dust: '<path d="M4 8 H15 A3 3 0 1 0 12 5 M2 12 H18 A3 3 0 1 1 15 15" stroke="C" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="6" cy="17" r="1.2" fill="C"/><circle cx="11" cy="19" r="1" fill="C"/><circle cx="17" cy="20" r="1.3" fill="C"/>',
  fog: '<path d="M3 8 H21 M5 12 H19 M3 16 H21 M7 20 H17" stroke="C" stroke-width="2" stroke-linecap="round"/>',
  fire: '<path d="M12 2 Q15 7 17 9 Q20 13 18 17 Q16 22 12 22 Q7 22 6 17 Q5 13 8 10 Q8 13 10 14 Q9 8 12 2Z" fill="C"/><path d="M12 12 Q14 15 14 17 Q14 20 12 20 Q10 20 10 17.5 Q10 15 12 12Z" fill="#ffe08a"/>',
  hammer: '<path d="M10 11 L19 20" stroke="#8a6440" stroke-width="3" stroke-linecap="round"/><path d="M4 7 L9 2 L15 8 L13 10 L10 7 L7 10Z" fill="C"/>',
  house: '<path d="M3 11 L12 4 L21 11 V20 H3Z" fill="C"/><rect x="10" y="14" width="4" height="6" fill="#4a3222"/>',
  donkey: '<path d="M5 12 Q5 9 9 9 H15 Q17 9 18 7 L17 3 L19 6 L20 3 L20.5 7 Q22 9 21 11 L19 12 Q18 15 16 15 V20 H14.5 V15.5 H9.5 V20 H8 V15 Q5 15 5 12Z" fill="C"/><path d="M5 11 Q3 12 3 15" stroke="C" stroke-width="1.5" fill="none"/>',
  map: '<path d="M3 5 L9 3 L15 5 L21 3 V19 L15 21 L9 19 L3 21Z" fill="C"/><path d="M9 3 V19 M15 5 V21" stroke="rgba(0,0,0,.25)"/>',
  move: '<circle cx="12" cy="12" r="9" fill="none" stroke="C" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="C"/><path d="M12 1 L10 4 H14Z M12 23 L10 20 H14Z M1 12 L4 10 V14Z M23 12 L20 10 V14Z" fill="C"/>',
  look: '<path d="M2 12 Q12 3 22 12 Q12 21 2 12Z" fill="none" stroke="C" stroke-width="2"/><circle cx="12" cy="12" r="3.4" fill="C"/>',
  eye: '<path d="M2 12 Q12 4 22 12 Q12 20 2 12Z" fill="C"/><circle cx="12" cy="12" r="3.6" fill="#1a1210"/><circle cx="13.2" cy="10.8" r="1.1" fill="#fff"/>',
  tap: '<circle cx="12" cy="9" r="6" fill="none" stroke="C" stroke-width="1.6" opacity=".6"/><path d="M10 9 V18 L8 16 Q7 15.4 6.4 16.4 L10 21 H17 L18 15 Q18 13 16 13 H12 V9 Q12 7.6 11 7.6 Q10 7.6 10 9Z" fill="C"/>',
  jump: '<path d="M12 3 L18 10 H14 V16 H10 V10 H6Z" fill="C"/><path d="M4 21 H20" stroke="C" stroke-width="2.4" stroke-linecap="round"/>',
  run: '<circle cx="14.5" cy="4.5" r="2.4" fill="C"/><path d="M13 8 L9 12 L11 14 L8 20 M13 8 L16 12 L20 12 M11 14 L15 16 L14 21 M9 12 L5 11" stroke="C" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  chain: '<rect x="3" y="9" width="8" height="6" rx="3" fill="none" stroke="C" stroke-width="2"/><rect x="13" y="9" width="8" height="6" rx="3" fill="none" stroke="C" stroke-width="2"/><path d="M9 12 H15" stroke="C" stroke-width="2"/>',
  /* v41 each tool has its own small picture (they were all an axe, the water jar too) */
  t_jar: '<path d="M9.5 3 H14.5 L14 6 Q19 9 18.5 14 Q18 19 14 21 H10 Q6 19 5.5 14 Q5 9 10 6Z" fill="C"/><path d="M9.8 6 Q5 5.5 5.8 11 M14.2 6 Q19 5.5 18.2 11" fill="none" stroke="C" stroke-width="1.6"/><path d="M6.2 12.5 Q12 14.5 17.8 12.5" fill="none" stroke="#7a4a2c" stroke-width="1.3"/>',
  t_staff: '<path d="M9 21 L13 8 Q14.5 3 17.5 4.2 Q20 5.5 18 8.6" fill="none" stroke="C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  t_hoe: '<path d="M6 21 L15 5" stroke="#a87a4c" stroke-width="2.4" stroke-linecap="round"/><path d="M13.5 3 L20 6.5 Q20.5 10 18 12.5 L15.5 11 Q17 8.5 13 6.5Z" fill="C"/>',
  t_sickle: '<path d="M6 21 L9 15" stroke="#a87a4c" stroke-width="3" stroke-linecap="round"/><path d="M8 15.5 Q5 5 14 3.5 Q20 3.5 20.5 9 Q17 5.8 13.5 7 Q9.5 8.6 10.5 14.8Z" fill="C"/>',
  t_shears: '<path d="M8 3 L13.2 14 M16 3 L10.8 14" stroke="C" stroke-width="2.4" stroke-linecap="round"/><circle cx="9" cy="17.5" r="3" fill="none" stroke="C" stroke-width="2"/><circle cx="15" cy="17.5" r="3" fill="none" stroke="C" stroke-width="2"/>',
  t_umbrella: '<path d="M12 7 V20 Q12 22 14.5 21" fill="none" stroke="#a87a4c" stroke-width="2" stroke-linecap="round"/><path d="M2.5 13 Q4 4 12 3 Q20 4 21.5 13 Q18.5 10.8 15.5 13 Q12 10.6 8.5 13 Q5.5 10.8 2.5 13Z" fill="C"/>',
  pray: '<path d="M12 3 Q10 8 9 12 L7 19 H11 L12 14 L13 19 H17 L15 12 Q14 8 12 3Z" fill="C"/>',
  heart: '<path d="M12 20 Q3 14 3 8.5 Q3 5 6.5 5 Q9.5 5 12 8 Q14.5 5 17.5 5 Q21 5 21 8.5 Q21 14 12 20Z" fill="C"/>',
  scroll: '<path d="M7 4 H17 Q19 4 19 6 V18 Q19 20 17 20 H7 Q5 20 5 18 V6 Q5 4 7 4Z" fill="none" stroke="C" stroke-width="2"/><path d="M8.5 9 H15.5 M8.5 12.5 H15.5 M8.5 16 H13" stroke="C" stroke-width="1.8" stroke-linecap="round"/>',
  cog: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="C" stroke-width="2"/><path d="M12 2.8 V5.4 M12 18.6 V21.2 M2.8 12 H5.4 M18.6 12 H21.2 M5.5 5.5 L7.3 7.3 M16.7 16.7 L18.5 18.5 M5.5 18.5 L7.3 16.7 M16.7 7.3 L18.5 5.5" stroke="C" stroke-width="2.2" stroke-linecap="round"/>',
};
const toolIc = k => k === 'bigjar' ? 't_jar' : k === 'hammer' ? 'hammer' : IC['t_' + k] ? 't_' + k : 'tool'; UI.toolIc = toolIc;
function icon(ic, col) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${(IC[ic] || IC.sack).replace(/"C"/g, '"' + (col || '#e5b552') + '"')}</svg>`; }
UI.icon = icon;
const itemIcon = k => { const it = Game.ITEMS[k], o = icon(it ? it.ic : 'sack', it ? it.c : '#ccc'); return G.Food && G.Food.icon && G.Food.has(k) ? G.Food.icon(k, o) : o; }; /* v38 food shows as a photo (js/foodview.js) */ UI.itemIcon = itemIcon;

// ------------------------------------------------------------------ sizing
const canvas = $('view');
UI.resize = function () {
  UI.W = innerWidth; UI.H = innerHeight; const dpr = (Game.dpr || Math.min(devicePixelRatio || 1, 2)) * ((Game.perf && Game.perf.scale) || 1);
  UI.cw = Math.round(UI.W * dpr); UI.ch = Math.round(UI.H * dpr); { /* v37 the canvas keeps (nearly) the screen's own sharpness; only the 3D picture inside it is drawn smaller when the phone needs it (js/post.js enlarges it cleanly) */ const po = G.R && G.R.post, k = po && po.level > 0 && po.ok !== false && po.ok !== null ? Math.max(1, Math.min(devicePixelRatio || 1, 2) / dpr) : 1, w = Math.round(UI.W * dpr * k), h = Math.round(UI.H * dpr * k); if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; UI.cvK = k; }
  document.body.classList.toggle('portrait', UI.H > UI.W * 1.05); UI.applyUIScale(); UI.checkRotate();
};
/* UI scale. A phone that lays the page out at desktop width (a scaled-down preview frame, "desktop site" mode, a missing
   viewport) makes every button and label tiny: detect it from the real screen width and zoom the HUD back up. */
const UIK = { s: 0.88, m: 1, l: 1.14, xl: 1.3 };
UI.applyUIScale = function () {
  const SET = Game.SET || {}, sw = Math.min(screen.width || 0, screen.height || 0), lw = Math.max(screen.width || 0, screen.height || 0);
  const devW = UI.W > UI.H ? lw : sw; let k = 1;
  if (matchMedia('(pointer:coarse)').matches && devW > 200 && UI.W > devW * 1.2) k = Math.min(4, UI.W / devW);
  if (window.visualViewport && visualViewport.scale > 0 && visualViewport.scale < 0.8 && k === 1 && matchMedia('(pointer:coarse)').matches) k = Math.min(4, 1 / visualViewport.scale);
  UI.uiK = k * (UIK[SET.ui] || 1); document.documentElement.style.setProperty('--uik', UI.uiK.toFixed(3));
  /* 조작 단추는 화면이 허락하는 만큼만 커져요: 왼손 쪽(집중 · 조준)과 오른손 쪽(공격 · 막기)이 서로 닿기 직전까지예요 */
  UI.padK = Math.min(UI.uiK, Math.max(1, UI.W > UI.H ? Math.min(UI.W / 740, UI.H / 340) : Math.min(UI.W / 330, UI.H / 600))); document.documentElement.style.setProperty('--uikp', UI.padK.toFixed(3));
};
/* 단추 위에는 글자를 얹지 않아요: 「행동」 이름표 · 말풍선 · 사람 이름이 단추에 걸리면 그 단추 위로 올려요. (x: 가운데, y: 아래 끝, hw: 너비의 반, h: 높이) */
let padR = [], padT = 0; UI.padRects = () => { UI.offPad(-999, -999, 1, 1); return padR; }; /* js/room.js */
UI.offPad = function (x, y, hw, h) {
  const n = performance.now(); if (n - padT > 250) { padT = n; padR = []; const hot = $('hot'), hotUp = hot && +getComputedStyle(hot).opacity > 0.15; for (const e of $('controls').querySelectorAll('.cbtn,.stick,.hot button')) { if (e.hidden || !e.offsetParent || (e.parentNode === hot ? !hotUp : +getComputedStyle(e).opacity < 0.15)) continue; const r = e.getBoundingClientRect(); if (r.width) padR.push(r); } }
  for (let k = 0; k < 9; k++) { let top = null; for (const r of padR) if (x + hw > r.left - 3 && x - hw < r.right + 3 && y > r.top - 3 && y - h < r.bottom + 3 && (top === null || r.top < top)) top = r.top; if (top === null) break; y = top - 6; } return y; };
// phones held sideways get a "please rotate" card (landscape HUD is cramped on phones); tablets & PCs are unaffected
let rotOk = false; try { rotOk = sessionStorage.getItem('genesisRotOk') === '1'; } catch (e) { }
const coarse = matchMedia('(pointer:coarse)');
UI.checkRotate = function () {
  const want = Game.mode === 'play' && !rotOk && coarse.matches && UI.W > UI.H && UI.H < 520;
  if (want === busyFlags.rot) return; busyFlags.rot = want; $('rotate').hidden = !want;
};
$('rotGo').onclick = () => { rotOk = true; try { sessionStorage.setItem('genesisRotOk', '1'); } catch (e) { } UI.checkRotate(); };
addEventListener('resize', () => UI.resize());
addEventListener('orientationchange', () => setTimeout(() => UI.resize(), 250));

// ------------------------------------------------------------------ input
/* floating thumb sticks. Robust against lost touch-ends (the game runs inside an iframe: a finger that slides off the
   frame, a system gesture or a dialog popping up can swallow pointerup) — a new touch always takes the stick over, and
   when no finger is left on the screen the stick is released. */
const STICKS = [];
function stick(zone, el, cb) {
  const knob = el.querySelector('.knob'), R = 50, st = { id: null, ox: 0, oy: 0 };
  const zk = () => { const r = zone.getBoundingClientRect(); return zone.offsetWidth ? Math.max(0.2, r.width / zone.offsetWidth) : 1; };
  const place = () => { const r = zone.getBoundingClientRect(), k = zk(); el.style.left = (st.ox - r.left) / k + 'px'; el.style.top = (st.oy - r.top) / k + 'px'; };
  const release = () => { if (st.id === null) return; const id = st.id; st.id = null; try { zone.releasePointerCapture(id); } catch (_) { }
    el.style.left = ''; el.style.top = ''; el.classList.remove('live'); knob.style.transform = ''; cb(0, 0); };
  zone.addEventListener('pointerdown', e => { if (st.id !== null) release(); st.id = e.pointerId; try { zone.setPointerCapture(st.id); } catch (_) { }
    st.ox = e.clientX; st.oy = e.clientY; place(); el.classList.add('live'); cb(0, 0); e.preventDefault(); });
  addEventListener('pointermove', e => { if (e.pointerId !== st.id) return; const z = zk(), Rv = R * z; let dx = e.clientX - st.ox, dy = e.clientY - st.oy; const d = Math.hypot(dx, dy);
    if (d > Rv) { const k = Rv / d; st.ox += dx - dx * k; st.oy += dy - dy * k; place(); dx *= k; dy *= k; } // drag the base along for smoother control
    knob.style.transform = `translate(${dx / z}px,${dy / z}px)`; cb(dx / Rv, dy / Rv); }, true);
  const end = e => { if (e.pointerId === st.id) release(); };
  for (const t of ['pointerup', 'pointercancel']) { zone.addEventListener(t, end); addEventListener(t, end, true); }
  zone.addEventListener('lostpointercapture', end);
  addEventListener('touchend', e => { if (e.touches.length === 0) release(); }, true); addEventListener('touchcancel', e => { if (e.touches.length === 0) release(); }, true);
  addEventListener('touchstart', e => { if (st.id !== null && e.touches.length === 1 && !zone.contains(e.target)) release(); }, true); // our finger is gone if this is the only one
  STICKS.push(release);
}
UI.stick = stick;
UI.releaseSticks = () => STICKS.forEach(f => f());
addEventListener('blur', () => UI.releaseSticks()); document.addEventListener('visibilitychange', () => { if (document.hidden) UI.releaseSticks(); });
stick($('zoneL'), $('stickL'), (x, y) => { Game.INPUT.mx = x; Game.INPUT.my = y; });
stick($('zoneR'), $('stickR'), (x, y) => { Game.INPUT.cx = x; Game.INPUT.cy = y; });
const btnA = $('btnA');
btnA.addEventListener('pointerdown', e => { e.preventDefault(); Game.INPUT.actHeld = true; if (mgHold) { mgHold(true); return; } Game.pressAction(); });
const relA = () => { Game.INPUT.actHeld = false; if (mgHold) mgHold(false); };
btnA.addEventListener('pointerup', relA); btnA.addEventListener('pointercancel', relA); btnA.addEventListener('pointerleave', relA);
$('btnJump').addEventListener('pointerdown', e => { e.preventDefault(); const C = G.Combat, P0 = Game.P; if (C && C.inCombat && !P0.climb) { if (!C.dodge()) { if (P0.atk) P0.dodgeQ = 1; else if (!P0.ride && P0.stam < 18 && P0.dodgeT <= 0) G.UI.toast('기력이 모자라요 · 구르기'); } return; } Game.jump(); }); /* v18.34 on a ladder it still lets go; the stamina message only when it is the stamina */ /* v18.34 「구르기」 is never a hop: during a swing it waits for the swing to end */
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('btnJump').addEventListener(t, () => Game.jumpRelease()); // hold for a full jump, tap for a hop
let teachingCharge=false;
const btnAtk = $('btnAtk'), staffCharge = $('staffCharge'), staffChargeText = $('staffChargeText'), staffChargeFill = $('staffChargeFill');
const btnGuard = $('btnGuard'), strikePrompt = $('strikePrompt'), arrival = $('arrival');
let guardSource = null;
function beginGuard(source) {
  if (guardSource !== null || !G.Combat?.beginGuard()) return false;
  guardSource = source;
  return true;
}
function endGuard(source) {
  if (source === null || guardSource !== source) return;
  guardSource = null;
  G.Combat.endGuard();
}
btnGuard.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (e.button === 0 && beginGuard(e.pointerId)) btnGuard.setPointerCapture(e.pointerId);
});
for (const event of ['pointerup', 'pointercancel']) addEventListener(event, e => endGuard(e.pointerId));
btnGuard.addEventListener('lostpointercapture', e => endGuard(e.pointerId));
UI.arrive = (name, detail) => {
  arrival.querySelector('strong').textContent = name;
  arrival.querySelector('span').textContent = detail;
  arrival.hidden = false;
  arrival.getAnimations().forEach(animation => animation.cancel());
  const reveal = arrival.animate([{ opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 4200);
  reveal.onfinish = () => { arrival.hidden = true; };
};
let attackSource = null;
function beginAttack(source) {
  if (attackSource !== null || !G.Combat || Game.mode !== 'play') return false;
  attackSource = source;
  G.Combat.attack(true);
  return true;
}
function endAttack(source, cancel = false) {
  if (source === null || attackSource !== source) return;
  attackSource = null;
  G.Combat.releaseAttack(cancel);
}
btnAtk.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (e.button !== 0 || !beginAttack(e.pointerId)) return;
  try { btnAtk.setPointerCapture(e.pointerId); } catch (_) { }
});
addEventListener('pointerup', e => endAttack(e.pointerId));
addEventListener('pointercancel', e => endAttack(e.pointerId, true));
btnAtk.addEventListener('lostpointercapture', e => endAttack(e.pointerId, true));
$('wpnBtn').onclick = () => G.Combat && G.Combat.toggleMode();
$('btnRun').addEventListener('pointerdown', e => { e.preventDefault(); Game.toggleSprint(); });
$('btnCrouch').addEventListener('pointerdown', e => { e.preventDefault(); if (!UI.busy()) G.Vitals && G.Vitals.crouch(); });
$('seedBtn').onclick = () => Game.cycleSeed();
$('waterBtn').onclick = () => UI.toast(Game.water() > 0 ? `항아리의 물 ${Game.S().water}/${Game.S().jarMax}` : '우물이나 물가에서 물을 길을 수 있어요');
$('bagBtn').onclick = () => UI.menu('bag');
// 손 버튼: 빈손 → 가진 도구들 → 빈손… 차례로 바꿔 듭니다 (한 번에 하나만)
$('handBtn').onclick = () => { if (UI.busy() || (G.Cine && G.Cine.on)) return; const S = Game.S(); if (Game.handLock && Game.handLock()) { UI.toast('지금은 손에 아무것도 들 수 없어요'); return; } const only = Game.EP().handOnly && Game.EP().handOnly(S), ks = [null, ...Object.keys(S.tools).filter(k => S.tools[k] && Game.TOOL_PROP[k] && (!only || only.includes(k))), ...(!only && G.Combat && G.Combat.hasWeapon() ? ['weapon'] : [])]; Game.hold(ks[(ks.indexOf(Game.hand()) + 1) % ks.length]); };
$('menuBtn').onclick = () => UI.menu(); /* v58n where he left it (the bag the first time) */
$('questBox').onclick = () => { const q = $('questBox'); if (q.classList.contains('more') && !q.classList.contains('all')) { q.classList.add('all'); G.Audio && G.Audio.sfx('click'); return; } q.classList.remove('all'); UI.menu('quest'); }; /* v58n the goal on the screen: a tap unfolds its list, the next one opens 할 일 */
{ const st = document.createElement('style'); st.textContent = `#questBox:not(.all) .q-list,#questBox:not(.all) .q-side span:not(.now):not(.next){display:none}
.q-ch[data-n]::after{content:attr(data-n);margin-left:8px;padding:1px 7px;border-radius:999px;background:rgba(229,181,82,.18);color:var(--gold-hi,#f7dd98);font-size:11.5px;font-weight:700;letter-spacing:0;font-variant-numeric:tabular-nums;white-space:nowrap}`; document.head.appendChild(st); }
$('qSide').onclick = e => { e.stopPropagation(); const S = Game.S(), tr = G.Life && G.Life.tracked(S); if (!tr) return; const toSide = !Game.goalSide(); G.Life.goal(toSide ? tr.id : null); G.Audio && G.Audio.sfx('click'); UI.toast(toSide ? `「${tr.q.title}」을 목표로 · 푸른 빛이 길을 비춰요` : '이야기를 목표로 · 금빛이 길을 비춰요'); }; // v18.13 tap the side quest line to switch goals
addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  Game.INPUT.keys[e.code] = true;
  if (Game.mode !== 'play') return;
  if (e.repeat && ['Tab', 'Escape', 'KeyI', 'KeyQ', 'KeyC', 'ControlLeft', 'KeyT', 'KeyM', 'KeyR'].includes(e.code)) {
    e.preventDefault();
    return;
  }
  if (busyFlags.map) {
    if (e.code === 'Escape' || e.code === 'KeyM') { e.preventDefault(); closeBig(); }
    return;
  }
  if (MENU && busyFlags.panel && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target && e.target.matches && e.target.matches('input,textarea,select'))) { /* v58n the journey menu by keys */
    const dr = { KeyQ: -1, KeyE: 1 }[e.code], pg = { ArrowLeft: -1, ArrowRight: 1, KeyA: -1, KeyD: 1 }[e.code], nd = /^Digit[1-4]$/.test(e.code) ? +e.code.slice(5) - 1 : -1;
    if (dr || pg) { e.preventDefault(); if (!e.repeat) UI.menuStep(dr || pg, !!pg); return; }
    if (nd >= 0) { const b = $('pDoors') && $('pDoors').children[nd]; if (b) { e.preventDefault(); b.click(); return; } } }
  if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) { Game.INPUT.actHeld = true; if (mgHold) mgHold(true); else Game.pressAction(); } }
  else if (e.code === 'Space') { e.preventDefault(); if (e.repeat) return; if (busyFlags.narr) nextCard(); else if (busyFlags.dialog) UI.advance(); else if (!busyFlags.panel) Game.jump(); }
  else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') Game.P.sprint = true;
  else if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); if (busyFlags.panel) { if (!panelLock) UI.closePanel(); } else if (!UI.busy()) UI.menu('bag'); }
  else if (e.code === 'Escape') { if (busyFlags.panel) { if (!panelLock) UI.closePanel(); } else if (!UI.busy()) UI.menu(); }
  else if (e.code === 'KeyQ') Game.cycleSeed();
  else if (e.code === 'KeyX') { e.preventDefault(); if (!e.repeat) beginGuard('key'); }
  else if (e.code === 'KeyF') {
    e.preventDefault();
    if (!e.repeat) beginAttack('key');
    else if (attackSource === 'key' && G.Combat.armedK() !== 'staff') G.Combat.attack();
  }
  else if (e.code === 'KeyC') { if (G.Combat && G.Combat.inCombat) G.Combat.dodge(); else if (!UI.busy()) G.Vitals && G.Vitals.crouch(); }
  else if (e.code === 'ControlLeft') { if (!UI.busy()) G.Vitals && G.Vitals.crouch(); }
  else if (e.code === 'KeyT') { G.Combat && G.Combat.toggleMode(); }
  else if (e.code === 'KeyM') { if (!UI.busy()) UI.bigMap(); }
  else if (e.code === 'KeyR') { if (G.Phys && G.Phys.held) { if (!e.repeat && !UI.busy() && !Game.cineOn) G.Phys.place(); return; } if (G.Build && G.Build.placing) G.Build.rotate(); else UI.rideBtn(); }
});
addEventListener('keyup', e => { Game.INPUT.keys[e.code] = false; if (e.code === 'KeyE' || e.code === 'Enter') { Game.INPUT.actHeld = false; if (mgHold) mgHold(false); } if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') Game.P.sprint = !!(Game.INPUT.keys.ShiftLeft || Game.INPUT.keys.ShiftRight); if (e.code === 'Space') Game.jumpRelease(); if (e.code === 'KeyF') endAttack('key'); if (e.code === 'KeyX') endGuard('key'); });
function releaseHeldInput() {
  const keys = Game.INPUT.keys;
  if (keys.ShiftLeft || keys.ShiftRight) Game.P.sprint = false;
  for (const k in keys) keys[k] = false;
  if (Game.INPUT.actHeld) relA();
  if (Game.INPUT.jumpHeld) Game.jumpRelease();
  endAttack(attackSource, true);
  endGuard(guardSource);
}
addEventListener('blur', releaseHeldInput);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseHeldInput(); });
// swipe-look: dragging on open screen (outside the stick zones and buttons) turns the camera directly
{ let did = null, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => { if (did !== null || Game.mode !== 'play' || UI.busy()) return; did = e.pointerId; lx = e.clientX; ly = e.clientY; try { canvas.setPointerCapture(did); } catch (_) { } });
  canvas.addEventListener('pointermove', e => { if (e.pointerId !== did) return; Game.camDrag(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; });
  const up = e => { if (e.pointerId === did) did = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up); }
// v15: the page itself must never zoom (pinch, double-tap, iOS gestures); if a zoom sneaks in anyway, snap it back
{ const stop = e => {if(e.cancelable)e.preventDefault();};
  for (const n of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(n, stop, { passive: false });
  document.addEventListener('touchmove', e => { if (e.cancelable && e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let lastTap = 0; document.addEventListener('touchend', e => { const t = Date.now(); if (e.cancelable && t - lastTap < 350 && !(e.target && e.target.closest && e.target.closest('button,#dialog,#narr,#questBox,#minimap,#qSide,.slotAsk,[data-lore],.jmRow,.trRow,summary'))) e.preventDefault(); lastTap = t; /* v18.34 never swallow a button tap · v58n nor a tap on a card that opens (one item after another in the bag) */ }, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
  const vp = document.querySelector('meta[name=viewport]'); let fixing = false;
  const unzoom = () => { if (fixing || !window.visualViewport || visualViewport.scale <= 1.02 || !vp) return; fixing = true; const c = vp.content; vp.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'; scrollTo(0, 0); setTimeout(() => { vp.content = c; fixing = false; UI.resize(); }, 120); };
  if (window.visualViewport) { visualViewport.addEventListener('resize', unzoom); visualViewport.addEventListener('scroll', unzoom); } }
canvas.addEventListener('dblclick', () => { Game.CAM.zoom = 1; });
canvas.addEventListener('wheel', e => { Game.CAM.zoom = Math.max(0.6, Math.min(1.6, (Game.CAM.zoom || 1) * (e.deltaY > 0 ? 1.08 : 0.93))); }, { passive: true });

// ------------------------------------------------------------------ toast / gains / day card
let toastT = 0;
// v16.1 조작 모드: 모바일(터치) / 데스크탑(키보드·마우스) / 자동. On touch, keyboard hints like "(키보드: WASD)" are taken out of
// every popup; on desktop the on-screen sticks and buttons are hidden and a key legend is shown instead.
UI.isDesk = () => { const m = Game.SET.input || 'auto'; return m === 'desk' || (m === 'auto' && !matchMedia('(pointer:coarse)').matches && !/[?&]coarse=1\b/.test(location.search)); }; /* v18.29 ?coarse=1 is the phone layout: no keyboard legend */
const KEYRX = /(?:키보드|Shift|스페이스|WASD|방향키|Space|Enter|Tab|Esc|Ctrl|마우스|[A-Z] ?키|\b[A-Z]\b(?= ?(?:키|로|를|·|\))))/;
const JOSA = { '이(가)': ['이', '가'], '을(를)': ['을', '를'], '은(는)': ['은', '는'], '과(와)': ['과', '와'] }; /* v58v a name put into a sentence takes the right particle */
UI.josa = s => String(s).replace(/([가-힣])([」)’”]*)(이\(가\)|을\(를\)|은\(는\)|과\(와\))/g, (m, c, q, j) => c + q + JOSA[j][(c.charCodeAt(0) - 0xac00) % 28 ? 0 : 1]);
UI.txt = s => { if (!s) return s; s = UI.josa(s); if (UI.isDesk()) return String(s).replace(/(^|[^A-Za-z])A\s?키/g, '$1E 키').replace(/(^|[^A-Za-z])B\s?키/g, '$1F 키').replace(/(^|[^A-Za-z])A 버튼으로/g, '$1E 키로').replace(/(^|[^A-Za-z])A 버튼/g, '$1E 키') /* v18.56 「E 키로」, not 「E 키으로」 */.replace(/(^|[^A-Za-z])A(를|로|만|!)/g, '$1E$2'); s = String(s); // v16.9: A = the action button (the keyboard's E)
  const KN = { A: '행동 단추', B: '옆 단추' }; s = s.replace(/(^|[^A-Za-z])([AB])\s?키/g, (m, a, b) => a + KN[b]).replace(/(^|[^A-Za-z])([AB]) 버튼(으로|을|은|이|과)?/g, (m, a, b, j) => a + KN[b] + (j ? { '으로': '로', '을': '를', '은': '는', '이': '가', '과': '와' }[j] : '')); /* v18.29 on a phone they are buttons, not keys; v59b and no button there is called A: the big one reads 「행동」 */
  s = s.replace(/\s*\(([^()]*)\)/g, (m, inner) => KEYRX.test(inner) || /^\s*[A-Z][a-z]{0,5}\s*$/.test(inner) ? '' : m); s = s.replace(/\s*·\s*키보드[^·]*/g, ''); s = s.replace(/\s*키보드\s*:[^·)]*/g, ''); return s.trim(); };
UI.applyMode = () => { const d = UI.isDesk(); const pk = $('promptK'); if (pk) pk.textContent = d ? 'E' : 'A'; document.body.classList.toggle('desk', d); let lg = $('keyLegend'); if (d && !lg) { lg = document.createElement('div'); lg.id = 'keyLegend'; document.body.appendChild(lg); }
  if (lg) lg.innerHTML = 'WASD 이동 · 마우스 끌기 시점 · <b>E</b> 행동 · <b>Space</b> 점프 · <b>Shift</b> 달리기 · <b>C</b> 앉기 · <b>F</b> 공격 · <b>X</b> 막기 · <b>V</b> 조준 · <b>M</b> 지도 · <b>Tab</b> 가방'; };
setTimeout(() => UI.applyMode(), 0);
/* v16.9 도움말 「간단히」 (the default): tips, toasts and new-feature cards keep only their first part(s) — the "·" pieces that fit
   in about one line — so the screen isn't covered in text. 「자세히」 shows everything, 「끄기」 hides the tips. */
const brief = () => (Game.SET.help || 'brief') === 'brief';
UI.short = function (s, max) { s = String(s || ''); if (!brief()) return s; s = s.replace(/\s*\([^()]*\)/g, ''); const parts = s.split(' · ').filter(Boolean); let out = parts[0] || '';
  for (let i = 1; i < parts.length && (out + ' · ' + parts[i]).length <= max; i++) out += ' · ' + parts[i];
  out = out.replace(/\s*\([^)]*\)\s*$/, ''); return out.length > max + 8 ? out.slice(0, max + 6).replace(/\s+\S*$/, '') + '…' : out; };
UI.toast = function (m, full) { const t = $('toast'), s = full ? UI.txt(m) : UI.short(UI.txt(m), 64); t.textContent = s; t.classList.toggle('two', s.length > 24); t.classList.add('show'); toastT = 2.6 + Math.min(2.2, Math.max(0, s.length - 30) * 0.05); }; // v18.13c up to two lines (was cut at 36 characters), longer ones stay a little longer
/* v18.21 days matter little in this story: up to 30 days 「N일째」, then months, then years (the exact count is kept in the journal) */
UI.dayLabel = d => d <= 30 ? `${d}일째` : d <= 360 ? `${Math.ceil(d / 30)}달째` : `${Math.ceil(d / 360)}해째`;
// A lesson belongs to the player. Remember it immediately, even if a
// different slot is opened or the app closes before the next autosave.
// Also keep the existing save flag for imports and storage-restricted views.
const lessonBook = 'genesisLessons';
const learned = new Set();
function readBook(raw) {
  try {
    const old = JSON.parse(raw);
    if (Array.isArray(old)) for (const k of old) if (typeof k === 'string') learned.add(k);
  } catch (_) {}
}
try { readBook(localStorage.getItem(lessonBook)); } catch (_) {}
addEventListener('storage',e=>{if(e.key===lessonBook)readBook(e.newValue)});
const sameLesson = { jump:'gdjump', run:'gdrun', move:'gdwalk', gdW:'gdgoal' };
const lessonKey=k=>Object.hasOwn(sameLesson,k)?sameLesson[k]:k;
const remember=()=>{
  try { localStorage.setItem(lessonBook,JSON.stringify([...learned])); } catch (_) {}
};
// Include keys from pre-book saves. Guide decisions and work gestures
// used to be tracked separately for each slot on this device.
UI.importLessons = flags => {
  if(!flags)return;
  const n=learned.size;
  for(const [set,prefix] of [[flags.tips,''],[flags.gd,'gd'],[flags.gest,'work/']]){
    if(set)for(const k of Object.keys(set))if(set[k])learned.add(lessonKey(prefix+k));
  }
  if(flags.regHint||flags.regUsed)learned.add('regard');
  if(flags.mapPins?.length)learned.add('mapBookmark');
  if(flags.tipLock)learned.add('releaseAim');
  if(flags.tipUrn)learned.add('throwPot');
  if(flags.rodeOnce)learned.add('rideBasics');
  if(n!==learned.size)remember();
};
UI.seenLesson = k => {
  const tips=Game.S()?.flags?.tips,key=lessonKey(k);
  return learned.has(key)||!!(tips?.[key]||tips?.[k]);
};
UI.firstLesson = k => {
  const S = Game.S();
  if (!S || !k || Game.SET.help === 'off') return false;
  const key=lessonKey(k),fresh=!UI.seenLesson(k);
  (S.flags.tips ||= {})[key]=1;
  if (!learned.has(key)) {
    learned.add(key);
    remember();
  }
  return fresh;
};
// Keep the status itself available when a player needs to react.
UI.status = (key, status, how) => {
  if (UI.firstLesson(key)) UI.toast(status ? status + ' · ' + how : how);
  else if (status) UI.toast(status);
};
UI.tipOnce = (key,m,full) => {
  if (!UI.firstLesson(key)) return false;
  UI.toast(m,full);
  return true;
};
UI.gain = function (k, n) {
  G.Audio && G.Audio.sfx('pickup', { pitch: 0.95 + Math.random() * 0.15, gap: 0.08 });
  const it = Game.ITEMS[k]; if (!it) return; const box = $('gains');
  const el = document.createElement('div'); el.className = 'gain'; el.innerHTML = itemIcon(k) + `<span>${esc(it.n)} +${n}</span>`; box.appendChild(el);
  while (box.children.length > 5) box.removeChild(box.firstChild);
  setTimeout(() => { el.remove(); }, 2200);
};
UI.dayCard = function (day, weather, msg) {
  $('dcT').textContent = `${UI.dayLabel(day)} 아침`; $('dcS').textContent = msg || (weather === 'rain' ? '비가 내려 밭이 촉촉해졌어요' : '새날이 밝았어요');
  const c = $('daycard'); c.classList.add('show'); setTimeout(() => c.classList.remove('show'), 2300);
};
UI.fade = function (mid, after) { busyFlags.fade = true; $('fader').classList.add('on'); setTimeout(() => { mid && mid(); setTimeout(() => { $('fader').classList.remove('on'); setTimeout(() => { busyFlags.fade = false; after && after(); }, 380); }, 200); }, 470); };

// ------------------------------------------------------------------ dialogue
let DL = null, typeT = null;
UI.say = function (lines, done) { DL = { lines: UI.film && G.Actor && G.Actor.split ? lines.flatMap(G.Actor.split) : lines.slice(), i: 0, done }; busyFlags.dialog = true; $('dialog').hidden = false; showLine(); };
UI.speaker = () => (G.Cine && G.Cine.on && G.Cine.speaker !== undefined && !DL) ? G.Cine.speaker : DL && DL.lines[DL.i] && DL.lines[DL.i].n;
UI.inDialog = () => !!DL;
function showLine() {
  const L = DL.lines[DL.i]; let nm = L.n || ''; if (/^[A-Za-z][A-Za-z0-9_]*$/.test(nm)) { /* v18.58 a code name must never reach the name tag: use the person's own name, or none */ const who = Game.npc && Game.npc(nm); nm = who && who.name && !/^[A-Za-z0-9_]+$/.test(who.name) ? who.name : ''; } $('dName').textContent = nm; $('dText').classList.toggle('n', !nm); $('dRef').textContent = L.ref || '';
  $('dChoices').hidden = true; $('dChoices').innerHTML = ''; $('dNext').hidden = true;
  if (L.fn) L.fn();
  if (G.Actor && G.Actor.start) G.Actor.start(nm, UI.txt(L.t || ''), L.ref, L.e, L._p, L._n);
  if (UI.onLine) { try { UI.onLine(L); } catch (e) { } } /* v18.49 js/voice.js: a sound and a gesture for the speaker */
  DL.full = UI.txt(L.t || ''); DL.typing = true; DL.shownT = performance.now(); let k = 0; clearInterval(typeT); $('dText').textContent = '';
  const myDL = DL, myI = DL.i;
  if (UI.film) { const e = $('dText'); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; e.style.animationDelay = G.Actor && G.Actor.pre && !L._p ? Math.min(1.6, G.Actor.pre(nm, L.ref, L.e) * 0.8) + 's' : ''; } typeT = setInterval(() => { k += UI.film ? 999 : 2; $('dText').textContent = DL.full.slice(0, k); if (k >= DL.full.length) finishType(); }, 24);
}
function finishType() {
  if (!DL) return; clearInterval(typeT); DL.typing = false; $('dText').textContent = DL.full; const L = DL.lines[DL.i];
  if (L.choices) { const ch = $('dChoices'); ch.hidden = false; ch.innerHTML = '';
    /* v16.9 a story question (some answers wrong) shows its answers in a fresh random order every time, so the right one isn't
       always first and you have to read them; menus (안부·선물·작별, 고르기) keep their order */
    let opts = L.choices;
    /* v18.40 in an everyday talk with someone (not a cutscene, not a question with a right answer) there is always a way to say "wait, let me think" */
    const quiz = opts.some(c => c.ok === false || c.fb); /* v18.41 the forced 「잠시만요」 choice is gone: each menu has its own natural way out (작별 인사, 일어나기, 다음에요 …) */
    if (quiz) { opts = opts.slice(); for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; } }
    opts.forEach(c => { const b = document.createElement('button'); b.textContent = c.t; b.onclick = ev => { ev.stopPropagation(); pick(c); }; ch.appendChild(b); }); }
  else {
    $('dNext').textContent=!UI.film && Game.SET.auto!=='on' && UI.firstLesson('advance')?'눌러서 계속 ▼':'▼';
    $('dNext').hidden = false; // 대사 자동 넘김 (설정): give the player time to read, longer for longer lines
    if (Game.SET.auto === 'on' || UI.film) { const myDL = DL, myI = DL.i, turn = () => { if (DL !== myDL || DL.i !== myI || DL.typing) return; if (G.Dub && G.Dub.speaking && !(L._n && L._p < L._n - 1)) { setTimeout(turn, 350); return; } nextLine(); }; setTimeout(turn, UI.film && Game.SET.auto !== 'on' ? Math.max(1500 + DL.full.length * 95, G.Actor && G.Actor.len ? 700 + 1000 * G.Actor.len(L.n, DL.full, L.ref, L.e, L._p) : 0) : 1400 + DL.full.length * 55); } }
}
function pick(c) {
  if (!DL) return; /* v18.49 a second tap on a choice after the talk closed */
  const L = DL.lines[DL.i];
  if (c.cancel) { DL.lines = DL.lines.slice(0, DL.i + 1).concat([{ n: Game.EP().hero, t: '잠시만요… 조금 더 생각해 보고 다시 올게요.' }]); DL.done = null; nextLine(); return; } /* v18.40 back out: nothing chosen, the talk just ends */
  if (c.ok !== false && !c.fb) { if (c.reply) DL.lines.splice(DL.i + 1, 0, { n: c.rn === undefined ? Game.EP().hero : c.rn, t: c.reply, ref: c.ref }); const d0 = DL; if (c.then) c.then(); if (DL !== d0) return; /* v18.40 the choice opened a new talk at once: don't skip its first line */ if (c.lines) DL.lines.splice(DL.i + 1, 0, ...c.lines); nextLine(); }
  else { DL.lines.splice(DL.i + 1, 0, { n: '', t: c.fb }, L); nextLine(); }
}
function nextLine() { G.Audio && G.Audio.sfx('blip', { vol: 0.5 }); DL.i++; if (DL.i >= DL.lines.length) { const d = DL.done; DL = null; busyFlags.dialog = false; UI.lastTalk = performance.now(); $('dialog').hidden = true; const dn = Game.dlgNpc && Game.dlgNpc.talking ? Game.dlgNpc : null; for (const id in Game.ENT.npcs) Game.ENT.npcs[id].talking = false; d && d(); if (DL && dn && dn === Game.dlgNpc && dn.vis && !dn.walk && !dn.follow) dn.talking = true; /* v62 the talk goes straight on with the next lines: he is still the one spoken to (the talk camera lost him, and Joseph said the rest with his back to us) */ } else showLine(); }
UI.advance = function () { if (busyFlags.narr) { nextCard(); return; } if (!DL) return; const now = performance.now(); if (now - (DL.shownT || 0) < 160) return; /* v18.40 one tap (pointer + click) can't both show and skip a new line */ if (DL.typing) { finishType(); DL.doneT = now; return; } if (DL.lines[DL.i].choices) return; if (now - (DL.doneT || 0) < 140) return; nextLine(); };
$('dialog').addEventListener('click', UI.advance);

// ------------------------------------------------------------------ narration
let NR = null;
/* v18.64 switching to another map (a story of the ancestors and back): whatever was being said there is dropped, its callbacks with it */
UI.hush = function () { clearInterval(typeT); DL = null; NR = null; busyFlags.dialog = false; busyFlags.narr = false; $('dialog').hidden = true; $('narr').hidden = true; };
UI.narr = function (cards, done) { if (!Array.isArray(cards)) cards = [{ title: cards.s ? cards.t : '', t: cards.s || cards.t || '' }]; /* (one card on its own) */ NR = { cards, i: 0, done }; busyFlags.narr = true; $('narr').hidden = false; showCard(); };
function showCard() {
  $('narr').classList.toggle('reunion',!!NR.cards[NR.i].reunion);
  $('narr').querySelector('.n-next').textContent=UI.firstLesson('advance')?'화면을 눌러 계속':'▼';
  G.Audio && G.Audio.sfx('page', { vol: 0.7 }); const c = NR.cards[NR.i]; $('nKick').textContent = c.kick || ''; $('nTitle').textContent = c.title || ''; $('nTitle').hidden = !c.title; $('nText').textContent = UI.txt(c.t || ''); $('nRef').textContent = c.ref || ''; NR.lock = performance.now() + (c.anim ? 2600 : 380); if (c.anim) c.anim($('nTitle'), $('nText'), $('nRef')); if (c.fn) c.fn(); }
function nextCard() { if (!NR || performance.now() < NR.lock) return; NR.i++; if (NR.i >= NR.cards.length) { const d = NR.done; NR = null; busyFlags.narr = false; $('narr').hidden = true; d && d(); } else showCard(); }
$('narr').addEventListener('click', nextCard);
UI.nextCard = nextCard;

// ------------------------------------------------------------------ panels
let panelClose = null, panelLock = false, MENU = null; // v16.8 panelLock: a story puzzle can't be closed by tapping outside or Esc (the story would hang)
function openPanel(title, tabs, cur, render, onClose) {
  if (panelLock) return; // a story puzzle is open: nothing may replace it
  busyFlags.panel = true; $('panelWrap').hidden = false; panelClose = onClose || null; MENU = null; $('panel').classList.remove('jm');
  const P = $('panel'); P.innerHTML =`<div class="p-head"><h3>${esc(title)}</h3><button class="p-x" id="pX">닫기</button></div>` + (tabs ? `<div class="tabs" id="pTabs">${tabs.map(t => `<button data-t="${t[0]}" class="${t[0] === cur ? 'on' : ''}">${esc(t[1])}</button>`).join('')}</div>` : '') + `<div class="p-body" id="pBody"></div>`;
  $('pX').onclick = UI.closePanel;
  if (tabs) $('pTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; [...$('pTabs').children].forEach(x => x.classList.toggle('on', x === b)); $('pBody').scrollTop = 0; render(b.dataset.t, $('pBody')); };
  render(cur, $('pBody'));
}
UI.openPanel = openPanel;
UI.closePanel = function () { panelLock = false; busyFlags.panel = false; $('panelWrap').hidden = true; MENU = null; $('panel').classList.remove('jm'); $('panel').innerHTML = ''; const c = panelClose; panelClose = null; c && c(); UI.hud(); Game.checkStep(); };
$('panelWrap').addEventListener('click', e => { if (e.target !== $('panelWrap')) return; /* v18.34 click, not pointerdown: a scroll that starts at the edge no longer closes the sheet, and no tap leaks to the button under it */ if (panelLock) { UI.toast('이 퍼즐을 마쳐야 이야기가 이어져요'); return; } UI.closePanel(); });
const costHTML = (cost, silver) => { const S = Game.S(); let h = ''; for (const k in cost || {}) { const ok = Game.have(k, cost[k]); h += `<em class="${ok ? '' : 'no'}">${esc(Game.ITEMS[k].n)} ${Game.inv(k)}/${cost[k]}</em>`; } if (silver) h += `<em class="${S.silver >= silver ? '' : 'no'}">은 ${S.silver}/${silver}</em>`; return `<div class="cost">${h}</div>`; };

/* v58n the journey menu is four doors (가방 · 할 일 · 기록 · 만들기) with one quiet row of the open door's pages under them;
   settings sit behind the gear in the header. Only pages that have something in them are listed, and a door without a page is not shown.
   Every old key still opens its page (UI.menu('journal'), ('quest'), ('base'), ('set') …); 임무 and 관찰 now live inside 할 일 and 배움
   and open unfolded there. A page of a newer module (UI.extraTabs) that is not in the table goes to 기록. */
const DOORS = [['bag', '가방', 'bag'], ['todo', '할 일', 'star'], ['log', '기록', 'scroll'], ['make', '만들기', 'hammer']];
const PAGES = { bag: ['bag', '소지품'], gear: ['bag', '장비'], quest: ['todo', '할 일'], journal: ['log', '일지'], kin: ['log', '인물'], skill: ['log', '배움'], dreams: ['log', '꿈 앨범', '꿈'], trail: ['log', '발자취'], letters: ['log', '편지'], cavemap: ['log', '동굴 지도', '동굴'], craft: ['make', '제작'], build: ['make', '짓기'], base: ['make', '거점'] };
const INSIDE = { mission: 'quest', watch: 'skill' }, FROM_MODULE = { kin: 1, dreams: 1, trail: 1, letters: 1, cavemap: 1, base: 1 };
const menuMem = { door: 'bag', page: {}, open: {}, more: {}, lore: null, force: null };
const xtab = k => (UI.extraTabs || []).find(t => t.k === k);
const xOn = k => { const x = xtab(k); try { return !!x && (!x.on || !!x.on()); } catch (e) { return false; } };
function pageOn(k) {
  try { const S = Game.S(), st = Game.step(), late = !!st && st.ch > 1;
    if (menuMem.force === k) return true; /* a workbench asked for this page by name (the loom, the smith's fire): it opens even when it would not be listed yet */
    if (FROM_MODULE[k] && !xOn(k)) return false;
    if (k === 'gear') { const H = S.hero || {}; return !!(H.weapon || H.ranged || H.armor || Game.tool('staff') || Object.keys(H.gear || {}).some(g => G.Combat.GEAR[g])); }
    if (k === 'craft') { if (late || S.flags.jmMake) return true; const on = Game.recipes().some(r => Object.keys(r.in).some(i => Game.have(i, 1))); if (on) S.flags.jmMake = 1; return on; } /* nothing to make on the first road until he has picked something up */
    if (k === 'build') return !!(Game.feat('build') && G.Build);
    if (k === 'base') return !!(G.Base && G.Base.cur && G.Base.cur()); /* on the road there is no camp to look after: the page would only say so */
    if (k === 'dreams') return !G.Dreams || G.Dreams.list.some(d => d.open());
    if (k === 'trail') return late || !G.Trail || G.Trail.GROUPS.some(gr => gr.list.some(g => { try { return +g.v(S) > 0; } catch (e) { return false; } }));
  } catch (e) { }
  return true;
}
function menuPages() { const out = [];
  for (const k in PAGES) if (pageOn(k)) out.push({ k, door: PAGES[k][0], n: PAGES[k][1], short: PAGES[k][2] });
  for (const t of UI.extraTabs || []) if (!PAGES[t.k] && !INSIDE[t.k] && xOn(t.k)) out.push({ k: t.k, door: DOORS.some(d => d[0] === t.door) ? t.door : 'log', n: t.n });
  return out; }
/* a folded block: one line that opens on a tap and stays as it was left while the menu is up; `lazy` names what fills it when it opens */
const fold = (k, title, inner, lazy) => `<div class="jmD${menuMem.open[k] ? ' open' : ''}" data-k="${k}"${lazy ? ` data-lazy="${lazy}"` : ''}><button class="jmDh" aria-expanded="${menuMem.open[k] ? 'true' : 'false'}"><span>${title}</span></button><div class="jmDin"${menuMem.open[k] ? '' : ' hidden'}>${inner || ''}</div></div>`; /* a button and a hidden block, not <details>: what is folded must not be reachable by the pad */
/* the small ⓘ: what used to be printed under every headline is said only when asked */
const tip = (k, text) => `<button class="jmI" data-tip="${k}" aria-label="도움말">ⓘ</button><p class="jmTip"${menuMem.open['tip:' + k] ? '' : ' hidden'}>${text}</p>`;
const LAZY = {
  mission: el => { const x = xtab('mission'); if (x) x.render(el, () => { }); },
  watch: el => { const x = xtab('watch'); if (x) x.render(el, () => LAZY.watch(el)); },
  chapters: el => { if (!G.Chapters) return; el.innerHTML = G.Chapters.html(); G.Chapters.bind(el); } };
const FOLD = { card: 8, row: 6, trRow: 6, rgc: 6, miRow: 8, pastTale: 4 }, FOLD_SEL = '.card,.row,.trRow,.rgc,.miRow,.pastTale', FOLD_BOX = { bcU: 3, bcP: 6 } /* lists of a module where every child is an entry (거점) */, BOX_SEL = '.bcU,.bcP';
let calming = false;
function calm() { /* after every drawing of a page: long lists start folded, folded blocks are filled, the opened card stays open */
  const body = $('pBody'); if (!MENU || !body || calming) return; calming = true;
  try {
    body.querySelectorAll('.jmD.open[data-lazy]').forEach(d => { const el = d.querySelector(':scope > .jmDin'); if (el && !el.dataset.done) { el.dataset.done = 1; try { LAZY[d.dataset.lazy](el); } catch (e) { } } });
    const boxes = [...body.querySelectorAll(BOX_SEL)]; body.querySelectorAll(FOLD_SEL).forEach(e => { if (!boxes.includes(e.parentNode)) boxes.push(e.parentNode); });
    const seen = {}; boxes.forEach(box => { const dk = box.closest('.jmD'), nm = MENU.page + ':' + (dk ? dk.dataset.k : '') + ':' + (box.dataset.fk || box.className.split(' ')[0] || box.id), id = nm + ':' + (seen[nm] = (seen[nm] || 0) + 1); if (box.querySelector(':scope > .jmMoreB') || box.dataset.nofold) return; const whole = box.matches(BOX_SEL), isE = e => whole || e.matches(FOLD_SEL), all = [...box.children].filter(isE); if (!all.length) return;
      const lim = +box.dataset.fold || (whole ? FOLD_BOX[Object.keys(FOLD_BOX).find(c => box.classList.contains(c))] : FOLD[Object.keys(FOLD).find(c => all[0].classList.contains(c))]) || 8; if (all.length <= lim + 2 || menuMem.more[id]) return;
      let hide = false, n = 0; for (const e of [...box.children]) { if (hide) { e.classList.add('jmHid'); if (isE(e)) n++; } else if (e === all[lim - 1]) hide = true; }
      const b = document.createElement('button'); b.className = 'jmMoreB'; b.textContent = `더 보기 · ${n}`; b.onclick = ev => { ev.stopPropagation(); menuMem.more[id] = 1; box.querySelectorAll(':scope > .jmHid').forEach(e => e.classList.remove('jmHid')); b.remove(); }; box.appendChild(b); });
    if (menuMem.lore) { const el = [...body.querySelectorAll('[data-lore]')].find(e => e.dataset.lore === menuMem.lore); if (el) el.classList.add('loreOn'); }
  } catch (e) { }
  calming = false;
}
function menuShow(k, inner) { /* draw the doors, the row of pages and the page `k` ('set' = settings) */
  const pages = menuPages(), set = k === 'set', pg = pages.find(p => p.k === k) || pages[0], door = set ? null : pg.door, row = set ? [] : pages.filter(p => p.door === door), doors = DOORS.filter(d => pages.some(p => p.door === d[0]));
  MENU = { page: set ? 'set' : pg.k, door, pages }; if (!set) { menuMem.door = door; menuMem.page[door] = pg.k; }
  if (inner) menuMem.open[inner] = 1;
  const D = $('pDoors'); D.style.setProperty('--n', doors.length);
  D.innerHTML = doors.map(d => `<button data-d="${d[0]}" class="${d[0] === door ? 'on' : ''}">${icon(d[2], d[0] === door ? '#f7dd98' : '#cdbfa6')}<span>${d[1]}</span></button>`).join('');
  const T = $('pTabs'); T.hidden = row.length < 2; T.classList.toggle('tight', row.length > 5);
  T.innerHTML = row.length < 2 ? '' : row.map(p => `<button data-t="${p.k}" class="${p.k === pg.k ? 'on' : ''}">${esc(row.length > 5 && p.short || p.n)}</button>`).join('');
  $('pSet').classList.toggle('on', set);
  const body = $('pBody'); body.scrollTop = 0; body.onclick = null; renderMenu(MENU.page, body); calm();
  if (inner) { const d = body.querySelector(`.jmD[data-k="${inner}"]`); if (d) { try { d.scrollIntoView({ block: 'start' }); } catch (e) { } } }
}
{ /* v58n the look of the journey menu (doors, the quiet row of pages, folded blocks); it does not lean on js/skin.js, so `?skin=0` keeps the layout */
  const st = document.createElement('style'); st.textContent = `
#panel.jm{height:min(100%,760px)}#panel.jm .p-body{flex:1 1 auto}#panel.jm .p-head{gap:8px}#panel.jm .p-x{min-height:44px}
#panel.jm .jmGear{display:inline-flex;align-items:center;gap:6px;padding:0 14px}#panel.jm .jmGear svg{width:18px;height:18px;flex:none}#panel.jm .jmGear.on{box-shadow:inset 0 0 0 2px var(--gold);color:var(--gold-hi)}
#panel.jm .doors{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:8px;padding:12px 16px 0}
#panel.jm .doors button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:68px;padding:8px 2px;border-radius:16px;border:1.5px solid rgba(255,238,208,.12);background:rgba(255,238,208,.05);color:var(--muted);font-size:14.5px;font-weight:700;line-height:1.2;white-space:nowrap}
#panel.jm .doors button svg{width:26px;height:26px;flex:none}
#panel.jm .doors button.on{border-color:var(--gold);background:rgba(233,182,90,.16);color:var(--gold-hi)}
#panel.jm .jmChips{display:flex;flex-wrap:wrap;margin:6px 16px 0;border-bottom:1px solid rgba(255,238,208,.12)}#panel.jm .jmChips[hidden]{display:none}
#panel.jm .jmChips button{flex:1 1 auto;min-width:0;min-height:44px;padding:0 6px;margin-bottom:-1px;border:0;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--muted);font-size:14px;font-weight:700;white-space:nowrap}
#panel.jm .jmChips.tight button{padding:0 1px;font-size:13.5px}
#panel.jm .jmChips button.on{color:var(--gold-hi);border-bottom-color:var(--gold)}
#panel.jm .jmH{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:44px;margin:0 2px;flex:none}
#panel.jm .jmH>b{font-family:var(--serif);font-size:18px;line-height:1.35;color:var(--sand)}#panel.jm .jmH>span{font-size:13px;color:var(--muted)}
#panel.jm .jmI{margin-left:auto;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:var(--muted);font-size:19px;line-height:1}
#panel.jm .jmTip{flex:1 0 100%;box-sizing:border-box;margin:0;padding:10px 12px;border-radius:12px;background:rgba(255,233,184,.07);color:var(--sand);font-size:13px;font-weight:400;line-height:1.65;word-break:keep-all}#panel.jm .jmTip[hidden]{display:none}
#panel.jm .jmNote{margin:2px 4px;font-size:13px;line-height:1.6;color:var(--muted);word-break:keep-all}
#panel.jm .jmD{flex:none;border-radius:14px;border:1px solid rgba(255,238,208,.1);background:rgba(0,0,0,.12)}
#panel.jm .jmDh{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;padding:0 14px;border:0;border-radius:14px;background:transparent;color:var(--sand);font-size:14px;font-weight:700;text-align:left}
#panel.jm .jmDh::after{content:"";flex:none;width:8px;height:8px;margin:-4px 4px 0 0;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg)}
#panel.jm .jmD.open>.jmDh::after{transform:rotate(-135deg);margin-top:4px}
#panel.jm .jmDin{display:flex;flex-direction:column;gap:8px;padding:2px 10px 12px}#panel.jm .jmDin[hidden],#panel.jm .jmDin:empty{display:none}
#panel.jm .jmList{display:flex;flex-direction:column;gap:8px;flex:none}
#panel.jm .jmMoreB{grid-column:1/-1;flex:none;width:100%;min-height:44px;border-radius:12px;border:1px dashed rgba(255,238,208,.24);background:transparent;color:var(--muted);font-size:13.5px;font-weight:700}
#panel.jm .jmSteps{display:flex;flex-direction:column;gap:3px;margin-top:8px}#panel.jm .qgoal.main .t>.jmSteps span{color:var(--muted);font-size:13.5px;font-weight:400;line-height:1.5}#panel.jm .qgoal.main .t>.jmSteps span.ok{color:var(--leaf)}
#panel.jm .jmSk{align-items:center}#panel.jm .jmSk .jmMore{margin-top:2px}#panel.jm .trRow{cursor:pointer}#panel.jm .trRow:not(.open) .trT b+span{display:none}
#panel.jm .jmHid{display:none!important}#panel.jm .set.jm4 .seg{grid-template-columns:repeat(4,minmax(0,1fr))}
#panel.jm .sbtn,#panel.jm .seg button,#panel.jm .p-body .chip{min-height:44px}#panel.jm .card .bb .sbtn{font-size:13px}
#panel.jm .card[data-lore] .bb{display:none}#panel.jm .card[data-lore].loreOn .bb{display:flex}
#panel.jm .bagG .card{align-items:center}#panel.jm .bagG .card .t b{white-space:normal;word-break:keep-all}#panel.jm .card.inHand{border-color:var(--gold)}#panel.jm .card .bmk{color:var(--gold);font-size:12px}#panel.jm .card.cant{opacity:.72}
#panel.jm .jmRow{cursor:pointer;align-items:flex-start}#panel.jm .jmRow .jmMore{display:none;flex-direction:column;gap:3px;margin-top:6px}#panel.jm .jmRow.open .jmMore{display:flex}#panel.jm .jmRow:not(.open)>.sbtn,#panel.jm .jmRow.open .jmNext{display:none}
#panel.jm .qgoal.on{box-shadow:none;border-color:var(--gold)}#panel.jm .qgoal.side.on{border-color:#7cc8ff}
#panel.jm .qgoal.main .t>span{color:var(--gold);font-size:12.5px;font-weight:700}#panel.jm .qgoal.main .t>b{font-size:16px;line-height:1.45;white-space:normal}
#panel.jm .jmLv .bar{margin-top:6px}#panel.jm .jmTale{margin:0;font-size:14.5px;line-height:1.75;color:var(--sand);word-break:keep-all;white-space:pre-line}
@media (max-height:520px){#panel.jm .p-head{padding-top:6px;padding-bottom:6px}#panel.jm .doors{padding-top:8px}#panel.jm .doors button{flex-direction:row;min-height:44px;gap:8px}#panel.jm .doors button svg{width:20px;height:20px}#panel.jm .jmChips{margin-top:2px}}
@media (max-width:374px){#panel.jm .doors{gap:6px;padding:10px 12px 0}#panel.jm .jmChips{margin:6px 12px 0}#panel.jm .doors button{font-size:13.5px}}
`; document.head.appendChild(st); }
UI.menu = function (tab) {
  if (UI.busy() || panelLock) return;
  menuMem.force = null; if ((tab === 'craft' || tab === 'gear') && !pageOn(tab)) menuMem.force = tab;
  const pages = menuPages(), inner = INSIDE[tab] ? tab : null; let k = INSIDE[tab] || tab;
  if (DOORS.some(d => d[0] === k) && !PAGES[k]) { const p = pages.filter(q => q.door === k); k = (p.find(q => q.k === menuMem.page[k]) || p[0] || {}).k; } /* a door by its own name: UI.menu('log') */
  if (k === undefined || k === null || k === '') { const p = pages.filter(q => q.door === menuMem.door); k = (p.find(q => q.k === menuMem.page[menuMem.door]) || p[0] || pages[0]).k; } /* no key: where he left it */
  else if (k !== 'set' && !pages.some(p => p.k === k)) k = 'bag'; /* a page that is not there (yet): the bag, as before */
  busyFlags.panel = true; $('panelWrap').hidden = false; panelClose = null; menuMem.more = {}; menuMem.lore = null; if (!inner) menuMem.open = {};
  const P = $('panel'); P.classList.add('jm');
  P.innerHTML = `<div class="p-head"><h3>여정 메뉴</h3><button class="p-x jmGear" id="pSet" aria-label="설정">${icon('cog', '#f4e8cc')}<span>설정</span></button><button class="p-x" id="pX">닫기</button></div><div class="doors" id="pDoors"></div><div class="jmChips" id="pTabs"></div><div class="p-body" id="pBody"></div>`;
  $('pX').onclick = UI.closePanel;
  $('pSet').onclick = () => { G.Audio && G.Audio.sfx('click'); if (MENU && MENU.page === 'set') UI.menuGo(menuMem.page[menuMem.door] || 'bag'); else menuShow('set'); };
  $('pDoors').onclick = e => { const b = e.target.closest('button'); if (!b) return; G.Audio && G.Audio.sfx('click'); const p = menuPages().filter(q => q.door === b.dataset.d); menuShow((p.find(q => q.k === menuMem.page[b.dataset.d]) || p[0] || {}).k); };
  $('pTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; G.Audio && G.Audio.sfx('click'); menuShow(b.dataset.t); };
  menuShow(k, inner);
};
UI.menuTip = tip; UI.menuFold = fold; /* for the pages that modules bring */
UI.menuGo = k => { if (MENU) menuShow(INSIDE[k] || k, INSIDE[k] ? k : null); else UI.menu(k); };
/* keys and shoulder buttons: dir ±1 walks the doors, `page` ±1 walks the row under them */
UI.menuStep = function (dir, page) { if (!MENU) return false; const pages = MENU.pages, doors = DOORS.filter(d => pages.some(p => p.door === d[0])).map(d => d[0]);
  if (page) { const row = pages.filter(p => p.door === MENU.door); if (row.length < 2) return true; const i = row.findIndex(p => p.k === MENU.page); menuShow(row[(i + dir + row.length) % row.length].k); return true; }
  const i = MENU.door ? doors.indexOf(MENU.door) : (dir > 0 ? -1 : 0), d = doors[(i + dir + doors.length) % doors.length], p = pages.filter(q => q.door === d); menuShow((p.find(q => q.k === menuMem.page[d]) || p[0]).k); return true; };
UI.menuState = () => MENU ? { page: MENU.page, door: MENU.door, doors: DOORS.filter(d => MENU.pages.some(p => p.door === d[0])).map(d => d[0]), pages: MENU.pages.map(p => p.k) } : null;
{ const P = $('panel');
  P.addEventListener('click', e => { if (!MENU) return;
    const fh = e.target.closest('.jmDh'); if (fh) { const d = fh.parentNode, on = !d.classList.contains('open'); d.classList.toggle('open', on); fh.setAttribute('aria-expanded', on ? 'true' : 'false'); const el = d.querySelector(':scope > .jmDin'); if (el) el.hidden = !on; menuMem.open[d.dataset.k] = on ? 1 : 0; G.Audio && G.Audio.sfx('click'); e.stopPropagation(); if (on) { calm(); try { d.scrollIntoView({ block: 'nearest' }); } catch (er) { } } return; }
    const t = e.target.closest('.jmI'); if (t) { const p = t.nextElementSibling; if (p && p.classList.contains('jmTip')) { p.hidden = !p.hidden; menuMem.open['tip:' + t.dataset.tip] = p.hidden ? 0 : 1; } e.stopPropagation(); return; }
    const c = e.target.closest('[data-lore]'); if (c && !e.target.closest('button')) menuMem.lore = c.nextElementSibling && c.nextElementSibling.classList.contains('loreBox') ? null : c.dataset.lore; /* (js/lore.js opens the card right after this) */
    const tw = e.target.closest('.trRow'); if (tw && !e.target.closest('button')) tw.classList.toggle('open');
    const r = e.target.closest('.jmRow'); if (r && !e.target.closest('button')) { const on = !r.classList.contains('open'); r.parentNode.querySelectorAll('.jmRow.open').forEach(x => x.classList.remove('open')); r.classList.toggle('open', on); menuMem.open['row'] = on ? r.dataset.q : null; } }, true);
  try { new MutationObserver(() => { if (MENU && !calming) calm(); }).observe(P, { childList: true, subtree: true }); } catch (e) { } }
function renderMenu(tab, body) {
  const S = Game.S(), EP = Game.EP();
  const xt = (UI.extraTabs || []).find(t => t.k === tab); if (xt) { xt.render(body, () => renderMenu(tab, body)); return; }
  if (tab === 'build') { G.Build.renderMenu(body, () => renderMenu('build', body)); }
  else if (tab === 'bag' && G.Bag && G.Bag.render) { G.Bag.render(body, () => renderMenu('bag', body)); } // v18.14 storage.js: sorted bag, slots, quick slot, seeds
  else if (tab === 'bag') {
    const items = Object.keys(S.inv).filter(k => S.inv[k] > 0 && Game.ITEMS[k]);
    const tools = Object.keys(S.tools).filter(k => S.tools[k]);
    body.innerHTML = `<div class="sec">도구</div><div class="grid">${tools.length ? tools.map(k => `<div class="card">${icon(toolIc(k), Game.hand() === k ? '#f0d8b0' : '#d8b98c')}<div class="t"><b>${esc(Game.TOOLS[k])}</b><span>${k === 'jar' || k === 'bigjar' ? `물 ${S.water}/${S.jarMax}` : Game.hand() === k ? '손에 들고 있어요' : '가방 속'}</span></div>${Game.TOOL_PROP[k] ? `<button class="sbtn" data-hold="${Game.hand() === k ? '' : k}">${Game.hand() === k ? '내려놓기' : '손에 들기'}</button>` : ''}</div>`).join('') : '<div class="card"><div class="t"><span>아직 도구가 없어요. 만들기에서 만들 수 있어요.</span></div></div>'}</div>
      <div class="sec">소지품 · 은 ${S.silver}</div><div class="grid">${items.length ? items.map(k => { const it = Game.ITEMS[k]; return `<div class="card">${itemIcon(k)}<div class="t"><b>${esc(it.n)}</b><span>×${S.inv[k]}</span></div>${it.stam || it.hp || (G.Surv && G.Surv.food(k) > 0) ? `<button class="sbtn" data-eat="${k}">먹기</button>` : ''}</div>`; }).join('') : '<div class="card"><div class="t"><span>비어 있어요</span></div></div>'}</div>`;
    body.onclick = e => { const b = e.target.closest('[data-eat]'); if (b) { Game.eat(b.dataset.eat); renderMenu('bag', body); } const h = e.target.closest('[data-hold]'); if (h) { Game.hold(h.dataset.hold || null); renderMenu('bag', body); } };
  } else if (tab === 'gear') { /* v18.21 the gear tab looks like the bag: what you own, as cards — making new gear lives in the craft tab · v58n one line each, what it does and its buttons on a tap */
    const C = G.Combat, H = S.hero, GE = C.GEAR, near = Game.nearStation('fire') || Game.nearStation('smith');
    const gi = g => icon(g.kind === 'armor' ? 'shield' : g.kind === 'ranged' ? (g.ammo === 'stone' ? 'sling' : 'bow') : 'sword', g.rareW ? '#ffd24a' : '#e8dcc0');
    const stat = (k, g) => { const lv = C.lv(k); return g.kind === 'armor' ? `방어 ${g.def + lv}` : g.kind === 'ranged' ? `피해 ${Math.round(C.wdmg(k))} · ${g.range}m` : `피해 ${Math.round(C.wdmg(k))} · ${g.rate < 0.45 ? '빠름' : g.rate > 0.72 ? '묵직함' : '보통'}`; };
    const slot = (lab, k) => `<div class="card"${k ? ` data-lore="gear:${k}" data-lorefx="${esc(stat(k, GE[k]))}"` : ''}><div class="t"><span>${lab}</span><b>${k ? esc(GE[k].n) + (C.lv(k) ? ' +' + C.lv(k) : '') : '없음'}</b></div></div>`;
    const own = Object.keys(H.gear).filter(k => GE[k]);
    body.innerHTML = `<div class="jmH"><b>장비 ${own.length}</b>${tip('gear', '장비를 누르면 설명과 할 수 있는 일이 나와요. 새 장비는 만들기에서 만들고, 강화는 모닥불 곁에서 해요.')}</div>
      ${own.length > 3 || !own.length ? `<div class="grid bagG">${slot('근접', H.weapon || (Game.tool('staff') ? 'staff' : null))}${slot('원거리', H.ranged)}${slot('방어구', H.armor)}</div>` : ''}
      <div class="grid bagG">${own.map(k => { const g = GE[k], lv = C.lv(k), eq = H.weapon === k || H.ranged === k || H.armor === k, c = C.upCost(k), can = lv < 5 && S.silver >= c.silver && Object.keys(c.items).every(x => Game.have(x, c.items[x]));
        return `<div class="card ${eq ? 'bag-val' : 'bag-etc'}" data-lore="gear:${k}" data-lorefx="${esc(stat(k, g))}">${gi(g)}<div class="t"><b>${esc(g.n)}${lv ? ' +' + lv : ''}</b>${eq ? '<span>쓰는 중</span>' : ''}</div><div class="bb">${eq ? '' : `<button class="sbtn" data-eq="${k}">쓰기</button>`}${lv < 5 ? `<button class="sbtn ${can && near ? 'pri' : ''}" data-up="${k}" ${can && near ? '' : 'disabled'}>강화</button>` : ''}</div></div>`; }).join('')}</div>`;
    body.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || b.classList.contains('jmI') || b.classList.contains('jmMoreB')) return; if (b.dataset.up) C.upgrade(b.dataset.up);
      if (b.dataset.eq) { const g = GE[b.dataset.eq]; if (g.kind === 'melee') H.weapon = b.dataset.eq; else if (g.kind === 'ranged') H.ranged = b.dataset.eq; else { H.armor = b.dataset.eq; Game.refreshLook(); } G.Audio && G.Audio.sfx('click'); UI.hud(); }
      renderMenu('gear', body); };
  } else if (tab === 'skill') { /* v58n 배움: what he can learn now on top, the field notes (관찰) folded under it */
    const C = G.Combat, H = S.hero, need = 40 + H.lvl * 25;
    body.innerHTML = `<div class="jmH"><b>배움</b>${H.ip > 0 ? `<span style="color:var(--gold)">깨달음 ${H.ip} · 하나를 골라 배워요</span>` : ''}${tip('skill', `깨달음은 이야기를 따라가고, 부탁을 들어주고, 하나님 앞에 엎드릴 때 얻어요. 하나를 써서 능력을 한 단계 올려요. 지금까지 모은 깨달음은 ${H.insight}이에요. 몸의 힘은 일하고 걷고 사냥하면 자라요.`)}</div>
      <div class="row jmLv"><div class="t"><b>몸의 힘 ${H.lvl}</b><span>체력 ${H.hpMax} · 기력 ${H.stamMax}</span><div class="bar"><i style="width:${H.xp / need * 100}%"></i></div></div></div>
      ${Object.keys(C.SKILL).map(k => `<div class="row${H.ip > 0 ? '' : ' jmRow jmSk' + (menuMem.open.row === 'sk:' + k ? ' open' : '')}" data-q="sk:${k}">${icon('star', H.sk[k] ? '#ffd24a' : '#8a8070')}<div class="t"><b>${esc(C.SKILL[k].n)} ${'●'.repeat(H.sk[k])}${'○'.repeat(5 - H.sk[k])}</b>${H.ip > 0 ? `<span>${esc(C.SKILL[k].d)}</span>` : `<div class="jmMore"><span>${esc(C.SKILL[k].d)}</span></div>`}</div>${H.ip > 0 && H.sk[k] < 5 ? `<button class="sbtn pri" data-sk="${k}">배우기</button>` : ''}</div>`).join('')}
      ${xOn('watch') ? fold('watch', '관찰 수첩', '', 'watch') : ''}`;
    body.onclick = e => { const b = e.target.closest('[data-sk]'); if (!b || b.disabled) return; C.learn(b.dataset.sk); renderMenu('skill', body); };
  } else if (tab === 'quest') { /* v58n 할 일: the story goal as one card, under it the errands he took (one line each, the rest on a tap), then who is waiting nearby; what is over is folded away */
    const L = G.Life, act = L.active(S), QS = EP.quests || {}, done = Object.keys((S.side || {}).done || {}).length, tr = L.tracked(S);
    const gs = Game.goalSide(), st0 = Game.step(), obj = st0 ? (typeof st0.obj === 'function' ? st0.obj(S, Game) : st0.obj || '') : '';
    let h = `<div class="jmH"><b>할 일</b>${tip('quest', '금빛 테두리가 지금 목표예요. 집중하면 이야기는 금빛으로, 부탁은 푸른빛으로 길을 비춰요. 이름 위에 <b style="color:var(--gold)">!</b> 가 있는 사람은 부탁할 일이 있고, <b style="color:#9be0ff">?</b> 는 다 했으니 말을 걸어 보라는 뜻이에요. 「표시」를 누르면 지도와 화살표가 그 사람에게 안내해요.')}</div>` +
      `<div class="row qgoal main ${gs ? '' : 'on'}"><div class="t"><span>이야기</span><b>${esc(obj)}</b>${(() => { try { const l = st0 && st0.list ? st0.list(S, Game) : []; return l.length ? `<div class="jmSteps">${l.map(x => `<span class="${x.ok ? 'ok' : ''}">${x.ok ? '✓' : '·'} ${esc(x.t)}</span>`).join('')}</div>` : ''; } catch (e) { return ''; } })()}</div>${gs ? '<button class="sbtn pri" data-goal="main">목표로</button>' : ''}</div>`;
    if (act.length) h += `<div class="sec">맡은 부탁 ${act.length}</div><div class="jmList">` + act.map(id => { const q = QS[id], st = S.side.act[id], giver = Game.ENT.npcs[q.giver], on = !!(gs && tr && tr.id === id), line = o => esc(typeof o.t === 'function' ? o.t(S, Game, st) : o.t), nx = q.obj.find(o => !o.ok(S, Game, st));
      return `<div class="row qgoal side jmRow ${on ? 'on' : ''} ${on || menuMem.open.row === id ? 'open' : ''}" data-q="${id}"><div class="t"><b>${esc(q.title)}</b><span class="jmNext">${nx ? line(nx) : '다 했어요 · 말을 걸어 보세요'}</span><div class="jmMore"><span>${esc(giver ? giver.name : '')}${q.desc ? ' · ' + esc(q.desc) : ''}</span>${q.obj.map(o => `<span>${o.ok(S, Game, st) ? '✓' : '·'} ${line(o)}</span>`).join('')}</div></div>${on ? '' : `<button class="sbtn sideb" data-tr="${id}">목표로</button>`}</div>`; }).join('') + '</div>';
    { /* v18.38 where to go next: who has work for you, nearest first; a tap puts a mark on the map */ const P0 = Game.P, near = []; for (const id in QS) { const q = QS[id], n = Game.ENT.npcs[q.giver]; if (!n || !n.vis || q.hidden || !L.avail(S, id)) continue; near.push({ id, t: q.title, g: n.name, x: n.x, z: n.z, d: Math.hypot(n.x - P0.x, n.z - P0.z) }); } if (L.nearby) near.splice(0,near.length,...L.nearby(S,near)); else near.sort((a,b)=>a.d-b.d);
      if (near.length) h += `<div class="sec">찾아가 볼 사람 ${near.length}</div><div class="jmList" data-fold="3">` + near.slice(0, 8).map(q => `<div class="row"><div class="t"><b>${esc(q.g)}</b><span>${esc(q.t)} · ${Math.round(q.d)}걸음</span></div><button class="sbtn" data-wp="${q.x.toFixed(1)},${q.z.toFixed(1)}" data-wn="${esc(q.g)}">표시</button></div>`).join('') + '</div>'; }
    body.innerHTML = h;
    { let tales = []; try { tales = G.Depth && G.Depth.pages ? G.Depth.pages() : []; } catch (e) { } /* v58m 지난 이야기 (js/depth.js): what happened with the people he helped, one line each, the telling on a tap */
      if (tales.length || done) body.insertAdjacentHTML('beforeend', fold('tales', `마친 부탁 ${Math.max(done, tales.length)}`, tales.length ? `<div class="jmList" data-fold="4">${tales.map(p => `<div class="row jmRow${menuMem.open.row === 't:' + p.id ? ' open' : ''}" data-q="t:${esc(p.id)}"><div class="t"><b>${esc(p.title)}</b><div class="jmMore"><p class="jmTale">${esc(p.text)}</p></div></div></div>`).join('')}</div>` : '<p class="jmNote">도와준 사람들과 있었던 일이 여기에 모여요.</p>'));
      if (xOn('mission')) body.insertAdjacentHTML('beforeend', fold('mission', '지나온 이야기', '', 'mission')); }
    body.onclick = e => { const w = e.target.closest('[data-wp]'); if (w) { const [x, z] = w.dataset.wp.split(',').map(Number); S.wp = { x, z, n: w.dataset.wn }; G.Audio && G.Audio.sfx('click'); UI.toast(`${w.dataset.wn} 쪽으로 안내해요`); return; } const b = e.target.closest('[data-tr],[data-goal]'); if (!b) return; L.goal(b.dataset.tr || null); G.Audio && G.Audio.sfx('click'); UI.toast(b.dataset.tr ? '부탁을 목표로 정했어요 · 집중하면 푸른 빛이 길을 비춰요' : '이야기를 목표로 정했어요 · 집중하면 금빛이 길을 비춰요'); renderMenu('quest', body); };
  } else if (tab === 'craft') { /* v18.21 only what can be made where you stand: a few simple things by hand, the rest at the fire, the loom, … · v58n what he can make now comes first, a button only where it would work */
    const ST = { fire: '모닥불', loom: '베틀', press: '기름틀', tan: '가죽 작업대', smith: '대장장이 화덕' }, here = k => !k || Game.nearStation(k);
    const rs = Game.recipes(), C = G.Combat, H = S.hero, GE = C.GEAR, forge = Game.nearStation('fire') || Game.nearStation('smith');
    const gearKeys = Object.keys(GE).filter(k => k !== 'staff' && GE[k].recipe && !H.gear[k] && (GE[k].kind !== 'ranged' || k === 'sling' || S.flags.slingOK));
    const groups = {}; let hidden = 0;
    const canR = r => Object.keys(r.in).every(k => Game.have(k, r.in[k])) && (!r.water || S.water >= r.water) && !(r.tool && S.tools[r.tool]);
    rs.forEach((r, i) => { if (!here(r.st)) { hidden++; return; } (groups[r.st || 'hand'] = groups[r.st || 'hand'] || []).push([r, i]); });
    for (const k in groups) groups[k].sort((a, b) => canR(b[0]) - canR(a[0]));
    const gearNow = gearKeys.filter(k => k === 'sling' || forge); hidden += gearKeys.length - gearNow.length;
    const card = (r, i) => { const can = canR(r); let ch = costHTML(r.in); if (r.water) ch = ch.replace('</div>', `<em class="${S.water >= r.water ? '' : 'no'}">물 ${r.water}</em></div>`);
      return `<div class="card ${can ? 'can' : 'cant'}">${r.tool ? icon(toolIc(r.tool), '#d8b98c') : itemIcon(Object.keys(r.out)[0])}<div class="t"><b>${esc(r.n)}${r.tool && S.tools[r.tool] ? ' ✓' : ''}</b>${ch}</div>${can ? `<div class="bb"><button class="sbtn pri" data-r="${i}">만들기</button>${!r.tool ? `<button class="sbtn" data-r5="${i}">×5</button>` : ''}</div>` : ''}</div>`; };
    const gcard = k => { const g = GE[k], can = Object.keys(g.recipe).every(x => Game.have(x, g.recipe[x])), hint = g.rareW && !Object.keys(g.recipe).some(x => Game.have(x));
      return `<div class="card ${can ? 'can' : 'cant'}">${icon(g.kind === 'armor' ? 'shield' : g.kind === 'ranged' ? (g.ammo === 'stone' ? 'sling' : 'bow') : 'sword', '#c8c0b0')}<div class="t"><b>${hint ? '??? · 희귀한 재료' : esc(g.n)}</b>${hint ? '' : costHTML(g.recipe)}</div>${can ? `<div class="bb"><button class="sbtn pri" data-mk="${k}">만들기</button></div>` : ''}</div>`; };
    const sec = (t, cards) => cards ? `<div class="sec">${t}</div><div class="grid bagG" data-fold="6">${cards}</div>` : '';
    body.innerHTML = sec('손으로', (groups.hand || []).map(([r, i]) => card(r, i)).join('') + gearNow.filter(k => k === 'sling').map(gcard).join(''))
      + Object.keys(ST).map(k => sec(ST[k] + ' 곁에서', (groups[k] || []).map(([r, i]) => card(r, i)).join(''))).join('')
      + sec('장비 · ' + (Game.nearStation('smith') ? '대장장이 화덕' : '모닥불') + ' 곁에서', gearNow.filter(k => k !== 'sling').map(gcard).join(''))
      + (hidden ? `<p class="jmNote">모닥불·베틀 같은 곳에 가면 ${hidden}가지를 더 만들 수 있어요</p>` : '');
    body.onclick = e => { const b = e.target.closest('[data-r],[data-r5],[data-mk]'); if (!b || b.disabled) return; if (b.dataset.mk) { C.craftGear(b.dataset.mk); UI.hud(); } else { const r = rs[+(b.dataset.r || b.dataset.r5)]; Game.craft(r, b.dataset.r5 ? 5 : 1); } renderMenu('craft', body); };
  } else if (tab === 'journal') { /* v58n 일지: the day and the chapter he is in; the list of chapters, the questions, going back to a chapter and the household numbers open on a tap */
    const st = Game.step(); const chs = EP.chapters; const cur = st ? st.ch : 1;
    const herdTxt = (EP.pens || []).filter(p => S.herds[p.id] && !(p.hidden && p.hidden(S))).map(p => `<div><b>${Game.herdCount(p.id)}</b><span>${esc(p.n)}</span></div>`).join('');
    const chap = (c, i, k) => `<div class="chap ${k}"><span class="s">${k === 'done' ? '✓' : k === 'cur' ? '▸' : (c.t.match(/^\d+/) || ['·'])[0]}</span><span>${esc(c.t)}</span><span class="r">${esc(c.r)}</span></div>`;
    let now = '', list = ''; chs.forEach((c, i) => { if (c.same) return; let e = i + 1; while (chs[e] && chs[e].same) e++; const k = cur > e ? 'done' : cur > i ? 'cur' : 'lock'; /* v54 a chapter on this list may hold several inner ones (`same`) */ const row = chap(c, i, k); list += row; if (k === 'cur') now = row; });
    const led = EP.ledger ? EP.ledger(S, Game) : null;
    const when = String(UI.dayLabel(S.day) || '').replace(new RegExp('^' + S.day + '일째(\\s*·\\s*)?'), ''); /* in the first month the short label is the same day count: say it once */
    body.innerHTML = `<div class="jmH"><b>여정 ${S.day}일째</b>${when ? `<span>${esc(when)}</span>` : ''}</div>${now}
      ${G.GrainRecord?.leaf(S)||''}
      ${G.FarCity?.leaf?.()||''}
      ${fold('chaps', esc(EP.title), list)}
      ${G.Chapters ? fold('chapters', '생각해 볼 질문 · 장 다시 하기', '', 'chapters') : ''}
      ${fold('house', '살림', `${led ? `<div class="sec">${esc(led.title)}</div><div class="stats">${led.rows.map(r => `<div><b>${esc(String(r[1]))}</b><span>${esc(r[0])}</span>${r[2] !== undefined ? `<div class="bar"><i style="width:${Math.min(100, r[2] * 100)}%"></i></div>` : ''}</div>`).join('')}</div>` : ''}<div class="stats"><div><b>${S.day}</b><span>지난 날수</span></div><div><b>${S.silver}</b><span>은 (세겔)</span></div><div><b>${Object.values(S.stats.harvest).reduce((a, b) => a + b, 0)}</b><span>거둔 곡식과 열매</span></div><div><b>${S.stats.born || 0}</b><span>태어난 새끼</span></div>${herdTxt}</div>`)}`;
  } else if (tab === 'set') {
    const SET = Game.SET;
    /* v58n the same switches in the order he reaches for them: saving first, then sound and letters; the camera, the controls and the picture open on a tap */
    body.innerHTML = `<div class="jmH"><b>설정</b></div>
      <div class="set"><span>진행 상황</span><div class="seg"><button id="sSave">저장하기</button><button id="sTitle">타이틀로</button></div></div>
      <div class="set"><span>음악</span><input type="range" id="sMus" min="0" max="1" step="0.05" value="${SET.music === undefined ? 0.6 : SET.music}"></div>
      <div class="set"><span>효과음</span><input type="range" id="sSfx" min="0" max="1" step="0.05" value="${SET.sfx === undefined ? 0.8 : SET.sfx}"></div>
      <div class="set stack jm4"><span>글자·버튼 크기</span><div class="seg">${[['s', '작게'], ['m', '보통'], ['l', '크게'], ['xl', '최대']].map(q => `<button data-ui="${q[0]}" class="${(SET.ui || 'm') === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div></div>
      <div class="set"><span>대사 자동 넘김</span><div class="seg"><button data-au="on" class="${SET.auto === 'on' ? 'on' : ''}">켜기</button><button data-au="off" class="${SET.auto !== 'on' ? 'on' : ''}">끄기</button></div></div>
      ${G.Dub && G.Dub.ready ? `<div class="set"><span>한국어 더빙</span><div class="seg"><button data-db="on" class="${SET.dub !== 'off' ? 'on' : ''}">켜기</button><button data-db="off" class="${SET.dub === 'off' ? 'on' : ''}">끄기</button></div></div>` : ''}
      ${navigator.vibrate ? `<div class="set"><span>진동</span><div class="seg"><button data-hp="on" class="${SET.haptic !== 'off' ? 'on' : ''}">켜기</button><button data-hp="off" class="${SET.haptic === 'off' ? 'on' : ''}">끄기</button></div></div>` : ''}
      ${fold('set:cam', '카메라', `<div class="set"><span>카메라 감도</span><input type="range" id="sSens" min="0.4" max="2" step="0.1" value="${SET.sens}"></div><div class="set"><span>카메라 거리</span><input type="range" id="sDist" min="0.7" max="1.5" step="0.05" value="${SET.dist}"></div><div class="set"><span>시점</span><div class="seg"><button data-v="shoulder" class="${SET.view !== 'classic' ? 'on' : ''}">어깨 너머</button><button data-v="classic" class="${SET.view === 'classic' ? 'on' : ''}">일반 3인칭</button></div></div><div class="set"><span>어깨 방향</span><div class="seg"><button data-sd="right" class="${SET.side !== 'left' ? 'on' : ''}">오른쪽</button><button data-sd="left" class="${SET.side === 'left' ? 'on' : ''}">왼쪽</button></div></div><div class="set"><span>카메라 자동 따라가기</span><div class="seg"><button data-a="1" class="${SET.autoCam ? 'on' : ''}">켜기</button><button data-a="0" class="${SET.autoCam ? '' : 'on'}">끄기</button></div></div><div class="set"><span>고정 시야</span><div class="seg"><button data-fx="1" class="${SET.fixView ? 'on' : ''}">켜기</button><button data-fx="0" class="${SET.fixView ? '' : 'on'}">끄기</button></div></div><div class="set"><span>카메라 위아래 반전</span><div class="seg"><button data-i="0" class="${SET.invert ? '' : 'on'}">기본</button><button data-i="1" class="${SET.invert ? 'on' : ''}">반전</button></div></div><div class="set"><span>연출 색감 (컷신 분위기 색)</span><div class="seg"><button data-cg="on" class="${SET.cgrade !== 'off' ? 'on' : ''}">켜기</button><button data-cg="off" class="${SET.cgrade === 'off' ? 'on' : ''}">끄기</button></div></div>`)}
      ${fold('set:pad', '조작과 도움말', `<div class="set"><span>조작 모드</span><div class="seg">${[['auto', '자동'], ['touch', '모바일'], ['desk', '데스크탑']].map(q => `<button data-in="${q[0]}" class="${(SET.input || 'auto') === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div></div><div class="set stack"><span>단추 보이기</span><div class="seg">${[['pro', '프롤로그에서만 숨기기'], ['all', '항상 보이기'], ['need', '필요할 때만']].map(q => `<button data-bs="${q[0]}" class="${(SET.btns || 'pro') === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div><small>${{ all: '처음부터 끝까지 필요한 단추가 늘 제자리에 있어요', need: '걷는 동안 단추와 지도가 물러나요 · 오른쪽 아래 점 셋이나 화면 맨 위를 누르면 나와요' }[SET.btns] || '프롤로그에서는 필요할 때 하나씩, 1장부터는 늘 제자리에 있어요'}</small></div><div class="set"><span>도움말 표시</span><div class="seg"><button data-hl="brief" class="${(SET.help || 'brief') === 'brief' ? 'on' : ''}">간단히</button><button data-hl="on" class="${SET.help === 'on' ? 'on' : ''}">자세히</button><button data-hl="off" class="${SET.help === 'off' ? 'on' : ''}">끄기</button></div></div><div class="set"><span>움직임 느낌</span><div class="seg">${[['calm', '느긋하게'], ['heavy', '묵직하게'], ['wild', '자유롭게'], ['snappy', '경쾌하게']].map(q => `<button data-fl="${q[0]}" class="${(SET.feel || 'calm') === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div></div><div class="set"><span>승마 중 장애물 피하기</span><div class="seg"><button data-reins="on" class="${SET.reins !== 'off' ? 'on' : ''}">켜기</button><button data-reins="off" class="${SET.reins === 'off' ? 'on' : ''}">끄기</button></div></div><div class="set"><span>주민이 먼저 말 걸기</span><div class="seg">${[['often', '자주'], ['some', '가끔'], ['off', '끄기']].map(q => `<button data-ch="${q[0]}" class="${(SET.chatty || 'off') === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div></div>${G.Pad?.connected?`<div class="emo-note">패드 · 왼쪽 스틱 이동 / 오른쪽 시선 · A 행동·요리 · B 앉기·뒤로 · X 공격 · Y 점프<br>왼쪽 스틱 누르기 달리기 · 오른쪽 스틱 누르기 멀리 보기 · LB/RB 배율 · 보기 단추 지도 · 메뉴 단추 가방</div>`:''}`)}
      ${fold('set:gfx', '그래픽', `<div class="set"><span>그래픽 품질</span><div class="seg">${[['low', '낮음'], ['mid', '보통'], ['high', '높음']].map(q => `<button data-q="${q[0]}" class="${SET.quality === q[0] ? 'on' : ''}">${q[1]}</button>`).join('')}</div></div>`)}
      <p style="margin:14px 2px 4px;font-size:11.5px;line-height:1.6;opacity:.62;word-break:keep-all">배경음악 · 0 A.D. 의 음악, <a href="https://www.wildfiregames.com/" target="_blank" rel="noopener" style="color:inherit">Wildfire Games</a> (<a href="http://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener" style="color:inherit">CC BY-SA 3.0</a>). 길이와 음량을 다듬어 썼어요.</p>`;
    { const on = (id, f) => { const e = $(id); if (e) e.oninput = f; };
    on('sSens', e => { SET.sens = +e.target.value; Game.saveSettings(); });
    on('sDist', e => { SET.dist = +e.target.value; Game.saveSettings(); });
    on('sMus', e => { SET.music = +e.target.value; Game.saveSettings(); G.Audio && G.Audio.applyVolume(); });
    on('sSfx', e => { SET.sfx = +e.target.value; Game.saveSettings(); G.Audio && G.Audio.applyVolume(); G.Audio && G.Audio.sfx('pickup'); }); }
    body.onclick = e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.hl) { SET.help = b.dataset.hl; Game.saveSettings(); if (SET.help === 'off') UI.hint(null); renderMenu('set', body); }
      if (b.dataset.in) { SET.input = b.dataset.in; Game.saveSettings(); UI.applyMode(); renderMenu('set', body); }
      if (b.dataset.bs) { SET.btns = b.dataset.bs; Game.saveSettings(); document.body.classList.toggle('padAll', !UI.quietPad()); renderMenu('set', body); }
      if (b.dataset.cg) { SET.cgrade = b.dataset.cg; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.hp) { SET.haptic = b.dataset.hp; Game.saveSettings(); G.haptic && G.haptic('hit'); renderMenu('set', body); }
      if (b.dataset.db) { SET.dub = b.dataset.db; Game.saveSettings(); if (G.Dub && SET.dub === 'off') G.Dub.stop(); renderMenu('set', body); }
      if (b.dataset.au) { SET.auto = b.dataset.au; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.v) { SET.view = b.dataset.v; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.sd) { SET.side = b.dataset.sd; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.reins) { SET.reins=b.dataset.reins;Game.saveSettings();renderMenu('set',body); }
      if (b.dataset.fx) { SET.fixView = b.dataset.fx === '1'; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.a) { SET.autoCam = b.dataset.a === '1'; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.i) { SET.invert = b.dataset.i === '1'; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.ch) { SET.chatty = b.dataset.ch; Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.fl) { SET.feel = b.dataset.fl; Game.saveSettings(); renderMenu('set', body); G.UI.toast(G.Motion.FEEL[SET.feel].n + ' · ' + (SET.feel === 'wild' ? '빠르게 출발하고, 급히 멈추면 살짝 미끄러지며, 방향 전환이 시원해요' : SET.feel === 'heavy' ? '관성이 크고 멈출 때 미끄러져요' : SET.feel === 'snappy' ? '바로 가속하고 즉시 방향을 바꿔요' : '자연스러운 기본값')); }
      if (b.dataset.ui) { SET.ui = b.dataset.ui; Game.saveSettings(); UI.applyUIScale(); renderMenu('set', body); }
      if (b.dataset.fps) { SET.fps = b.dataset.fps; if (Game.perf) { Game.perf.autoLock = false; Game.perf.sticky = false; Game.perf.trial = 0; Game.perf.hn = 0; } Game.saveSettings(); renderMenu('set', body); }
      if (b.dataset.q) { SET.quality = b.dataset.q; Game.saveSettings(); Game.applyQuality(); renderMenu('set', body); }
      if (b.id === 'sSave') { Game.save(); }
      if (b.id === 'sTitle') { Game.save(true); UI.closePanel(); G.Main.toTitle(); } };
  }
}

UI.shop = function (shopId) {
  const EP = Game.EP(), shop = EP.shops[shopId];
  openPanel(shop.n, [['sell', '팔기'], ['buy', '사기']], 'sell', function render(tab, body) {
    const S = Game.S();
    if (tab === 'sell') {
      const ks = Object.keys(S.inv).filter(k => S.inv[k] > 0 && Game.ITEMS[k] && Game.ITEMS[k].cat !== 'key' && Game.ITEMS[k].cat !== 'quest' && (!shop.sells || shop.sells.includes(Game.ITEMS[k].cat)) && !(shop.no && shop.no.includes(k)) && !(shop.buy || []).some(x => x.item === k) && Game.ITEMS[k].p > 0); /* v18.34 nor anything it sells (buy 3 bread for 12, sell for 12 each = endless silver), nor things worth nothing (the cave's glowing stones) */ /* v18.23 a shop does not buy back what it sells */
      body.innerHTML = `<div class="sec">가진 은 ${S.silver}</div>` + (ks.length ? ks.map(k => { const it = Game.ITEMS[k]; const pr = Game.price(k, shop.mul); return `<div class="row" data-lore="${k}">${itemIcon(k)}<div class="t"><b>${esc(it.n)} ×${S.inv[k]}</b><span>하나에 은 ${pr}</span></div><button class="sbtn" data-s="${k}" data-n="1">1개</button><button class="sbtn pri" data-s="${k}" data-n="999">모두</button></div>`; }).join('') : '<div class="row"><div class="t"><span>팔 물건이 없어요</span></div></div>');
      body.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; Game.sell(b.dataset.s, +b.dataset.n, shop.mul); render('sell', body); };
    } else {
      const list = shop.buy.filter(x => !x.when || x.when(S, Game)).concat(G.Stones ? G.Stones.shopList(shopId) : []); const St = G.Stones;
      body.innerHTML = `<div class="sec">가진 은 ${S.silver}</div>` + list.map((x, i) => `<div class="row" data-lore="${x.item || x.tool || x.fn || ''}" data-lored="${esc(x.d || '')}">${x.item ? itemIcon(x.item) : icon(x.tool ? toolIc(x.tool) : 'wool', '#e8dcc0')}<div class="t"><b>${esc(x.n)}</b><span>${esc(x.d || '')}</span></div><button class="sbtn pri" data-b="${i}" ${S.silver >= x.price && (!x.daily || St.left(shopId, x) > 0) ? '' : 'disabled'}>${x.daily ? (St.left(shopId, x) > 0 ? `은 ${x.price} · 오늘 ${St.left(shopId, x)}번` : '오늘은 다 팔렸어요') : `은 ${x.price}`}</button></div>`).join('');
      body.onclick = e => { const b = e.target.closest('[data-b]'); if (!b || b.disabled) return; const ent = list[+b.dataset.b]; if (Game.buy(ent) && ent.daily) St.spent(shopId, ent); render('buy', body); };
    }
  });
};
UI.pen = function (id) {
  const p = Game.pen(id);
  openPanel(p.n, null, null, function render(_, body) {
    const S = Game.S(), h = Game.herd(id); const list = h.list; const groups = {};
    list.forEach(a => { const k = a[0] + ':' + a[1]; groups[k] = groups[k] || { f: 0, m: 0, y: 0 }; if (a[3] < 4) groups[k].y++; else if (a[2]) groups[k].m++; else groups[k].f++; });
    const sheep = list.some(a => a[0] === 'sheep'), goats = list.some(a => a[0] === 'goat' || a[0] === 'cow');
    const adults=list.filter(a=>a[0]==='sheep'&&a[3]>=4);
    const ready=h.wool&&adults.some(a=>!a[4]),cut=adults.filter(a=>a[4]).length;
    const rack=Game.usesRack(p),need=Game.portions(list.length);
    const woolHint=ready?'털이 충분히 자랐어요':!adults.length?'어린 양이 더 자라야 해요':
      cut?`${cut}마리의 털이 ${h.woolDays?'절반쯤 자랐어요':'다시 자라고 있어요'} · 구유를 채워 주세요`:'이틀 동안 기분 좋게 지내면 깎을 수 있어요';
    body.innerHTML = `<div class="row"><div class="t"><b>${list.length}마리 · 기분 ${h.joy}%</b><div class="bar"><i style="width:${h.joy}%"></i></div><span>물구유 ${h.trough}/12 · ${rack ? `꼴 ${h.hay}/20` : '풀밭에서 풀을 뜯어요'}${h.rods ? ` · 가지 ${h.rods}일` : ''}</span></div></div>
      <div class="grid">${Object.keys(groups).map(k => { const [sp, pat] = k.split(':'); const g = groups[k]; return `<div class="card">${icon('wool', pat === 'plain' ? (sp === 'goat' ? '#3a302a' : '#f0eadc') : pat === 'black' ? '#3a302a' : pat === 'brown' ? '#8a5a3a' : '#c8b8a0')}<div class="t"><b>${esc(Game.PATN[pat] || pat)} ${esc(Game.SPN[sp])}</b><span>암 ${g.f} · 수 ${g.m}${g.y ? ` · 새끼 ${g.y}` : ''}</span></div></div>`; }).join('') || '<div class="card"><div class="t"><span>아직 가축이 없어요</span></div></div>'}</div>
      <div class="sec">돌보기</div>
      <div class="row"><div class="t"><b>구유에 물 채우기</b><span>하루 ${need.water} · 항아리에 든 물 ${S.water}</span></div><button class="sbtn pri" data-a="water" ${S.water > 0 && h.trough < 12 ? '' : 'disabled'}>채우기</button></div>
      ${rack ? `<div class="row"><div class="t"><b>꼴 주기</b><span>하루 ${need.hay} · 가진 꼴 ${Game.inv('hay')}</span></div><button class="sbtn pri" data-a="hay" ${Game.inv('hay') && h.hay<20 ? '' : 'disabled'}>주기</button></div>` : ''}
      ${sheep ? `<div class="row"><div class="t"><b>양털 깎기</b><span>${woolHint}${Game.tool('shears') ? '' : ' · 양털 가위 필요'}</span></div><button class="sbtn pri" data-a="shear" ${ready && Game.tool('shears') ? '' : 'disabled'}>깎기</button></div>` : ''}
      ${goats ? `<div class="row"><div class="t"><b>젖 짜기</b><span>${h.milk ? '오늘 젖을 짤 수 있어요' : '기분 좋게 하루를 보내면 젖을 짤 수 있어요'}</span></div><button class="sbtn pri" data-a="milk" ${h.milk ? '' : 'disabled'}>짜기</button></div>` : ''}
      ${Game.EP().rods && p.rods ? `<div class="row"><div class="t"><b>껍질 벗긴 가지 세우기</b><span>물 마시러 온 튼튼한 양과 염소 앞에 세워요 (창 30:38) · 가진 가지 ${Game.inv('rod')}</span></div><button class="sbtn pri" data-a="rods" ${Game.inv('rod') >= 2 ? '' : 'disabled'}>세우기</button></div>` : ''}`;
    body.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; Game.penAction(id, b.dataset.a); render(null, body); };
  });
};
UI.site = function (s) {
  if (s.opts && s.work) return UI.siteDesign(s);
  openPanel(s.n, null, null, function render(_, body) {
    const S = Game.S(); const can = Object.keys(s.cost || {}).every(k => Game.have(k, s.cost[k])) && (!s.silver || S.silver >= s.silver);
    body.innerHTML = `<div class="row"><div class="t"><b>${esc(s.n)}</b><span>${esc(s.d || '')}</span>${costHTML(s.cost, s.silver)}</div><button class="sbtn pri" id="bBuild" ${can ? '' : 'disabled'}>짓기</button></div>`;
    $('bBuild').onclick = () => { if (Game.build(s)) UI.closePanel(); };
  });
};
// design a building before it is raised: pick its shape, finish and trim (each choice may change the materials)
UI.siteDesign = function (s) {
  const opt = {}; for (const k in s.opts) opt[k] = s.opts[k][0][0];
  openPanel(s.n + ' 설계', null, null, function render(_, body) {
    const S = Game.S(), cost = Game.siteCost(s, opt), can = Object.keys(cost).every(k => Game.have(k, cost[k])) && (!s.silver || S.silver >= s.silver);
    const LBL = s.optNames || {};
    body.innerHTML = `<div class="row"><div class="t"><b>${esc(s.n)}</b><span>${esc(s.d || '')}</span></div></div>` +
      Object.keys(s.opts).map(k => `<div class="sec">${esc(LBL[k] || k)}</div><div class="chips">${s.opts[k].map(o => `<button class="chip ${opt[k] === o[0] ? 'on' : ''}" data-k="${k}" data-v="${o[0]}">${o[2] && typeof o[2] === 'number' ? `<i style="background:#${o[2].toString(16).padStart(6, '0')}"></i>` : ''}${esc(o[1])}</button>`).join('')}</div>`).join('') +
      `<div class="row"><div class="t"><b>필요한 재료</b><span>터를 닦은 뒤 ${s.work}번에 걸쳐 직접 지어 올려요 (${esc((s.stages || []).join(' → '))})</span>${costHTML(cost, s.silver)}</div><button class="sbtn pri" id="bBuild" ${can ? '' : 'disabled'}>이대로 짓기 시작</button></div>`;
    body.querySelectorAll('.chip').forEach(b => b.onclick = () => { opt[b.dataset.k] = b.dataset.v; G.Audio && G.Audio.sfx('click'); render(_, body); });
    $('bBuild').onclick = () => { if (Game.siteStart(s, Object.assign({}, opt))) UI.closePanel(); };
  });
};
UI.sleepAsk = function () {
  const h = Game.hour();
  const from = Game.EP().sleepFrom || 16; if (h < from && h >= 5 && !(Game.EP().canSleep && Game.EP().canSleep(Game.S()))) { const wh = `아직 해가 높아요. 밤에는 ${from > 12 ? '오후 ' + (from - 12) : '오전 ' + from}시가 지나야 아침까지 잘 수 있어요.`; if (G.Rest && G.Rest.napAsk) { G.Rest.napAsk('bed', null, wh); return; } UI.say([{ n: '', t: wh }]); return; } /* v18.65 by day: a few hours' nap instead (it lifts a sleepless night) */
  UI.say([{ n: '', t: '아침까지 잘까요? 밭의 곡식이 자라고 가축이 새끼를 낳아요.', choices: [{ t: '잔다', then: () => setTimeout(() => { if (!G.Sleep) { Game.sleep(); return; } G.Sleep.bedIn(); G.Sleep.go('bed'); }, 50) }, { t: '조금 더 있는다' }] }]);
};
UI.choose = function (title, opts, cb) { UI.say([{ n: '', t: title, choices: opts.map((o, i) => ({ t: o, then: () => cb(i) })) }]); };

// ------------------------------------------------------------------ minigames
let mgHold = null; UI.mgActive = () => busyFlags.mg;
UI.minigame = function (kind, opt, done) {
  busyFlags.mg = true; $('mg').hidden = false; const box = $('mgBox'); opt = opt || {};
  const explain=UI.firstLesson('minigame/'+kind);
  let ended = false; const finish = (ok) => { if (ended) return; ended = true; busyFlags.mg = false; /* v17.0: once only (a stale button or a timer can't end it twice) */ $('mg').hidden = true; mgHold = null; cancelAnimationFrame(raf); if (Game.P && Game.P._mgAct) { Game.P._mgAct = false; Game.P.act = null; } done && done(ok); };
  let raf = 0, last = performance.now();
  if (kind === 'push') {
    let prog = 0, holding = false, stam = 100, mgBuzz = 0;
    box.innerHTML = `<h4>${esc(opt.title || '힘껏 밀기')}</h4><p>${esc(opt.hint || 'A를 누르고 있으면 밀어요. 힘이 빠지면 잠깐 놓았다가 다시 미세요.')}</p><div class="meter"><i id="mgP" style="width:0%"></i></div><div class="meter"><i id="mgS" style="width:100%;background:#9be07a"></i></div><button class="btn big" id="mgBtn">${esc(opt.btn || '꾹 눌러 밀기')}</button>`;
    mgHold = v => holding = v; const b = $('mgBtn'); b.onpointerdown = e => { e.preventDefault(); holding = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => holding = false;
    const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (holding && stam > 0) { prog += dt * (opt.rate || 14); stam -= dt * 32; Game.P.act = 'push'; } else { prog = Math.max(0, prog - dt * 4); stam = Math.min(100, stam + dt * 40); if (Game.P.act === 'push') Game.P.act = null; }
      $('mgP').style.width = Math.min(100, prog) + '%'; $('mgS').style.width = Math.max(0, stam) + '%'; if (opt.onTick) opt.onTick(dt, holding && stam > 0); /* v18.78 (sounds while pushing / blowing) */
      if (holding && stam > 0) { mgBuzz = (mgBuzz || 0) - dt; if (mgBuzz <= 0) { mgBuzz = 0.22; G.haptic && G.haptic('tap'); } }
      if (prog >= 100) { Game.P.act = null; finish(true); return; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  } else if (kind === 'wrestle') {
    let pos = 0, dir = 1, hits = 0, miss = 0, time = 0, streak = 0, best = 0, fine = 0; const need = opt.need || 8, dur = opt.dur || 40; let zw = 22; /* v18.48 a run of hits narrows the green a little (22 → 14); a hit in its middle counts twice; a miss widens it again */
    let zx = 40;
    box.innerHTML = `<h4>${esc(opt.title || '씨름')}</h4><p>${esc(opt.hint || `하얀 표시가 초록 구간에 들어올 때 A를 누르세요. 날이 새기 전에 ${need}번 붙잡아야 해요.`)}</p><div class="meter" id="mgM"><div class="zone" id="mgZ" style="left:40%;width:${zw}%"></div><div class="mk" id="mgK"></div></div><p id="mgT">${esc(opt.unit || '붙잡음')} 0/${need}</p><button class="btn big" id="mgBtn">${esc(opt.btn || '붙잡기')}</button>`;
    let note = ''; const press = () => { if (hits >= need) return; /* v18.42 no 「8/6」 after it is done */ if (pos >= zx && pos <= zx + zw) { const mid = Math.abs(pos - (zx + zw / 2)) <= zw * 0.2; hits = Math.min(need, hits + (mid ? 2 : 1)); streak++; best = Math.max(best, streak); if (mid) { fine++; if (G.Audio) G.Audio.sfx('blip', { vol: 0.5, pitch: 1.5 }); } note = mid ? '딱 맞았어요! 두 번 몫' : streak >= 2 ? '연속 ' + streak + '번' : ''; G.haptic && G.haptic('hit'); zw = Math.max(14, 22 - streak * 2); zx = 8 + Math.random() * (92 - zw - 8); $('mgZ').style.left = zx + '%'; $('mgZ').style.width = zw + '%'; if (opt.act !== null) { const P0 = Game.P; P0.act = opt.act || 'wrestle'; P0.actT = 0; P0.actDur = 0.5; P0.actHits = 1; P0.fired = true; P0.actFn = null; P0._mgAct = true; } /* v18.50 a timed pose that ends by itself (with no length set it never ended and he could not walk) */ G.FX.burst(Game.P.x, Game.P.y + 1, Game.P.z, 10, { c: [1, 0.9, 0.6], sp: 2 }); } else { miss++; streak = 0; note = '빗나갔어요'; zw = 22; $('mgZ').style.width = zw + '%'; if (zx + zw > 96) { zx = 96 - zw; $('mgZ').style.left = zx + '%'; } G.haptic && G.haptic('tap'); } $('mgT').textContent = `${opt.unit || '붙잡음'} ${hits}/${need}` + (note ? ' · ' + note : ''); if (hits >= need) { UI.mgLast = { miss, best, fine }; finish(true); } };
    mgHold = v => { if (v) press(); }; $('mgBtn').onpointerdown = e => { e.preventDefault(); press(); };
    const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; pos += dir * dt * (55 + hits * 6); if (pos > 100) { pos = 100; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } $('mgK').style.left = pos + '%'; if (opt.onTick) opt.onTick(time / dur, hits / need); if (time > dur * 3) { finish(true); return; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  } else if (kind === 'count') {
    let n = 0; const need = opt.need || 7;
    box.innerHTML = `<h4>${esc(opt.title || '')}</h4><p>${esc(opt.hint || '')}</p><p id="mgT" style="font-size:22px;color:var(--gold-hi)">0 / ${need}</p><button class="btn big" id="mgBtn">${esc(opt.btn || '누르기')}</button>`;
    const press = () => { n++; G.haptic && G.haptic('tap'); $('mgT').textContent = `${n} / ${need}`; if (opt.onPress) opt.onPress(n); if (n >= need) setTimeout(() => finish(true), 400); };
    mgHold = v => { if (v) press(); }; $('mgBtn').onpointerdown = e => { e.preventDefault(); press(); };
  } else if (kind === 'rhythm') { // v17.0 키질·타작: beats slide to the line; tap as each one crosses it
    const need = opt.need || 10, total = opt.beats || 16, gap = opt.gap || 0.8, spd = 42; let tt = -1.2, hit = 0, miss = 0, nx = 0; const beats = [];
    for (let i = 0; i < total; i++) beats.push({ t: i * gap + (i % 4 === 3 ? gap * 0.5 : 0), st: 0 }); // a little syncopation every fourth beat
    box.innerHTML = `<h4>${esc(opt.title || '키질하기')}</h4><p>${esc(opt.hint || `동그라미가 금에 닿을 때 A를 누르세요. ${need}번 맞히면 돼요.`)}</p><div class="mgLane" id="mgL"><b class="mgLine"></b></div><p id="mgT" style="font-size:15px;color:var(--gold-hi)">0 / ${need}</p><button class="btn big" id="mgBtn">${esc(opt.btn || '털기')}</button>`;
    const L = $('mgL'); for (const b of beats) { b.el = document.createElement('i'); L.appendChild(b.el); }
    const press = () => { let best = null, bd = 0.2; for (const b of beats) if (!b.st && Math.abs(b.t - tt) < bd) { bd = Math.abs(b.t - tt); best = b; }
      if (best) { best.st = 1; hit++; best.el.className = 'ok'; G.haptic && G.haptic('tap'); if (opt.onHit) opt.onHit(hit); } else { miss++; L.classList.remove('bad'); void L.offsetWidth; L.classList.add('bad'); }
      $('mgT').textContent = `${hit} / ${need}`; };
    mgHold = v => { if (v) press(); }; $('mgBtn').onpointerdown = e => { e.preventDefault(); press(); };
    const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; tt += dt;
      for (const b of beats) { const x = 12 + (b.t - tt) * spd; b.el.style.left = x + '%'; b.el.style.opacity = x > 100 || x < -6 ? 0 : 1; if (!b.st && tt - b.t > 0.2) { b.st = 2; b.el.className = 'miss'; } }
      if (hit >= need) { setTimeout(() => finish(true), 350); return; }
      if (tt > beats[total - 1].t + 0.6) { finish(hit >= need); return; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  } else if (kind === 'memory') { // v17.0 기억놀이: remember the things shown, then pick them out of a bigger set
    const pool = (opt.pool || []).slice(), n = opt.n || 4, show = opt.show || 3.2; for (let i = pool.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const want = pool.slice(0, n), grid = pool.slice(0, Math.min(pool.length, opt.grid || 9)); for (let i = grid.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [grid[i], grid[j]] = [grid[j], grid[i]]; }
    const nm = k => (Game.ITEMS[k] ? Game.ITEMS[k].n : (opt.names && opt.names[k]) || k), ic = k => Game.ITEMS[k] ? itemIcon(k) : icon((opt.icons && opt.icons[k]) || 'star', '#ffd98a');
    let picked = new Set(), wrong = 0, phase = 0;
    box.innerHTML = `<h4>${esc(opt.title || '기억놀이')}</h4><p id="mgH">${esc(opt.hint || '잘 보고 기억하세요!')}</p><div class="mgGrid" id="mgG">${want.map(k => `<span>${ic(k)}<small>${esc(nm(k))}</small></span>`).join('')}</div><div class="meter"><i id="mgP" style="width:100%"></i></div>`;
    let left = show; const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; left -= dt; $('mgP').style.width = Math.max(0, left / show * 100) + '%';
      if (left > 0) { raf = requestAnimationFrame(tick); return; } phase = 1;
      $('mgH').textContent = explain?`방금 본 ${n}가지를 골라요. (틀려도 두 번까지 괜찮아요)`:`0 / ${n}`;
      $('mgG').innerHTML = grid.map(k => `<button class="btn" data-k="${k}">${ic(k)}<small>${esc(nm(k))}</small></button>`).join('');
      $('mgG').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; const k = b.dataset.k; b.disabled = true;
        if (want.includes(k)) { picked.add(k); if(!explain)$('mgH').textContent=`${picked.size} / ${n}`; b.classList.add('ok'); G.haptic && G.haptic('tap'); if (picked.size >= n) setTimeout(() => finish(true), 450); }
        else { wrong++; b.classList.add('no'); if (wrong > 2) setTimeout(() => finish(false), 450); } }; };
    raf = requestAnimationFrame(tick);
  } else if (kind === 'balance') { // v17.0 물동이 이고 가기: the load sways; lean left/right to keep it in the middle until you arrive
    const dur = opt.dur || 14; let x = 0, v = 0, gust = 0, gT = 0, t = 0, ok = 0, held = 0;
    box.innerHTML = `<h4>${esc(opt.title || '물동이 이고 가기')}</h4><p>${esc(opt.hint || '흔들리는 표시가 가운데 초록 구간에 머물도록 ◀ ▶ 를 눌러 균형을 잡아요.')}</p><div class="meter" id="mgM"><div class="zone" style="left:35%;width:30%"></div><i id="mgK" style="width:4px;left:48%;background:#fff"></i></div><div class="meter"><i id="mgP" style="width:0%"></i></div><div style="display:flex;gap:10px;justify-content:center"><button class="btn big" id="mgLft">◀</button><button class="btn big" id="mgRgt">▶</button></div>`;
    for (const [id, d] of [['mgLft', -1], ['mgRgt', 1]]) { const b = $(id); b.onpointerdown = e => { e.preventDefault(); held = d; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { if (held === d) held = 0; }; }
    mgHold = v2 => { if (v2) held = x > 0 ? -1 : 1; else held = 0; }; // the A button / E key leans back toward the middle
    const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; gT -= dt; if (gT <= 0) { gT = 0.8 + Math.random() * 1.4; gust = t < 1.5 ? 0 : (Math.random() - 0.5) * (1.6 + t * 0.06); } // a calm first moment
      v += (gust + x * 0.6 + held * 2.6) * dt; v *= Math.pow(0.35, dt); x = clamp(x + v * dt * 1.7, -1, 1);
      const inZone = Math.abs(x) < 0.3; if (inZone) ok += dt; $('mgK').style.left = (48 + x * 48) + '%'; $('mgM').classList.toggle('bad', !inZone); $('mgP').style.width = Math.min(100, ok / (dur * 0.7) * 100) + '%';
      if (Math.abs(x) >= 1) { G.haptic && G.haptic('thud'); finish(false); return; }
      if (ok >= dur * 0.7) { finish(true); return; } if (t > dur * 1.6) { finish(false); return; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  } else if (kind === 'catch') { // v17.0 열매 받기: fruit drops in three rows; move the basket under it
    const need = opt.need || 10, dur = opt.dur || 30; let lane = 1, got = 0, lost = 0, t = 0, nT = 0.6; const drops = [];
    box.innerHTML = `<h4>${esc(opt.title || '열매 받기')}</h4><p>${esc(opt.hint || `떨어지는 열매 아래로 바구니를 옮겨요. ${need}개를 받으면 돼요.`)}</p><div class="mgField" id="mgF"><b id="mgB"></b></div><p id="mgT" style="font-size:15px;color:var(--gold-hi)">0 / ${need}</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn big" id="mgLft">◀</button><button class="btn big" id="mgRgt">▶</button></div>`;
    const F = $('mgF'), Bk = $('mgB'), place = () => { Bk.style.left = (lane * 33.3 + 16.6) + '%'; };
    const mv = d => { lane = clamp(lane + d, 0, 2); place(); G.haptic && G.haptic('tap'); }; $('mgLft').onpointerdown = e => { e.preventDefault(); mv(-1); }; $('mgRgt').onpointerdown = e => { e.preventDefault(); mv(1); };
    mgHold = v2 => { if (v2) mv(lane >= 2 ? -2 : 1); }; place(); const fic = itemIcon(opt.item || 'fig');
    const tick = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; nT -= dt;
      if (nT <= 0) { nT = Math.max(0.45, 1.05 - t * 0.02); const el = document.createElement('i'); el.innerHTML = Math.random() < 0.15 ? icon('stone', '#9a9080') : fic; const bad = el.innerHTML !== fic; el.style.left = ((Math.random() * 3 | 0) * 33.3 + 16.6) + '%'; F.appendChild(el); drops.push({ el, y: -8, lane: Math.round((parseFloat(el.style.left) - 16.6) / 33.3), sp: 38 + t * 0.9, bad }); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.y += d.sp * dt; d.el.style.top = d.y + '%';
        if (d.y > 78 && d.y < 92 && d.lane === lane) { if (d.bad) { got = Math.max(0, got - 1); G.haptic && G.haptic('thud'); } else { got++; } d.el.remove(); drops.splice(i, 1); $('mgT').textContent = `${got} / ${need}`; continue; }
        if (d.y > 104) { if (!d.bad) lost++; d.el.remove(); drops.splice(i, 1); } }
      if (got >= need) { finish(true); return; } if (t > dur) { finish(false); return; } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  // Only the instructional paragraph. Keep all live counters, clues,
  // controls and targets, including a different memory set on a retry.
  if (!explain) {
    const intro=box.querySelector('h4 + p');
    if(intro?.id!=='mgH')intro?.remove();
    else intro.textContent='기억할 물건 '+(opt.n||4)+'개';
    const b=$('mgBtn');
    if (b && kind==='push') b.textContent=b.textContent.replace(/^꾹 눌러 /,'');
  }
  if (opt.quit !== false && ['rhythm', 'memory', 'balance', 'catch'].includes(kind)) { const q = document.createElement('button'); q.className = 'btn'; q.textContent = '그만두기'; q.style.alignSelf = 'center'; q.onclick = () => finish(false); box.appendChild(q); }
};
/* v50 matching what was seen with what it means. One picture at a time stands on the papyrus and its possible meanings lie under it; nothing is drawn again after a
   choice (the whole list used to be rebuilt with the title screen's slow fade-in, so the words went away for two seconds at every touch). */
UI.puzzle = function (def, done) {
  let sel = def.syms[0].id; const solved = new Set(), n = def.syms.length;
  openPanel(def.title, null, null, function render(_, body) {
    body.innerHTML = `<div class="pzB"><div class="pzDots">${def.syms.map(s => `<button data-s="${s.id}" aria-label="${esc(s.t)}"></button>`).join('')}</div><div class="pzCard"><div class="pzArt"></div><b id="pzT"></b><span id="pzTo"></span></div><p id="pzMsg"></p><div class="pzM">${def.means.map(m => `<button data-m="${m.id}">${esc(m.t)}</button>`).join('')}</div><button class="sbtn pri" id="pzOk" hidden>${esc(def.okText || '해석을 전하기')}</button></div>`;
    const q = k => body.querySelector(k), show = id => { sel = id; const s = def.syms.find(x => x.id === id), ok = solved.has(id); q('.pzArt').innerHTML = s.art || ''; q('.pzArt').hidden = !s.art; q('#pzT').textContent = s.t; q('#pzTo').textContent = ok ? def.means.find(m => m.id === s.m).t : ''; q('.pzCard').classList.toggle('ok', ok);
      body.querySelectorAll('[data-s]').forEach(d => { d.classList.toggle('on', d.dataset.s === id); d.classList.toggle('ok', solved.has(d.dataset.s)); }); body.querySelectorAll('[data-m]').forEach(m => { m.classList.remove('dim', 'hit'); if (ok) m.classList.add(m.dataset.m === s.m ? 'hit' : 'dim'); }); };
    show(sel); q('#pzMsg').textContent = def.hint1 || def.hint; let busy = 0;
    body.onclick = e => { const s = e.target.closest('[data-s]'), m = e.target.closest('[data-m]'); if (s) { clearTimeout(busy); busy = 0; show(s.dataset.s); return; }
      if (e.target.id === 'pzOk') { panelClose = null; UI.closePanel(); done && done(); return; }
      if (!m) return; if (busy || solved.has(sel)) { clearTimeout(busy); busy = 0; const nx = def.syms.find(x => !solved.has(x.id)); if (!nx) return; show(nx.id); }
      const sy = def.syms.find(x => x.id === sel); if (sy.m !== m.dataset.m) { q('#pzMsg').textContent = sy.h; return; }
      solved.add(sel); G.Audio && G.Audio.sfx('insight', { pitch: 0.9 + solved.size * 0.07, vol: 0.5 }); show(sel); q('#pzMsg').textContent = ''; const nx = def.syms.find(x => !solved.has(x.id));
      if (nx) busy = setTimeout(() => { busy = 0; show(nx.id); }, 1500); else { q('#pzMsg').textContent = def.doneMsg || '모든 뜻을 찾았어요!'; q('#pzOk').hidden = false; } };
  }, null);
  $('pX').hidden = true; panelLock = true;
};
{ const c = document.createElement('style'); c.textContent = `.pzB{display:flex;flex-direction:column;gap:12px;align-items:stretch;max-width:420px;margin:0 auto;width:100%}.pzDots{display:flex;gap:10px;justify-content:center}.pzDots button{width:13px;height:13px;border-radius:50%;padding:0;border:1.5px solid #c9a566;background:none;position:relative}.pzDots button::after{content:"";position:absolute;inset:-14px -6px}.pzDots .on{box-shadow:0 0 0 3px #c9a56655}.pzDots .ok{background:#e0b65c}
.pzCard{background:linear-gradient(160deg,#f3e4bd,#dcc18a);color:#3d2712;border-radius:10px;padding:14px 14px 12px;text-align:center;box-shadow:inset 0 0 26px #a8783a55,0 3px 12px #0006;border:1px solid #a67c42}.pzArt svg{width:100%;height:auto;display:block;max-height:26vh}.pzCard b{display:block;font:700 18px/1.35 var(--serif,serif);margin-top:6px}.pzCard span{display:block;font:600 15px/1.4 var(--serif,serif);color:#8a3a1c;min-height:21px;transition:opacity .5s;opacity:0}.pzCard.ok span{opacity:1}
#pzMsg{margin:0;min-height:38px;text-align:center;font-size:14px;line-height:1.4;color:#ecd9ac}.pzM{display:flex;flex-direction:column;gap:8px}.pzM button{padding:13px 14px;border-radius:10px;border:1px solid #c9a56688;background:#5b412c;color:#fff2d6;font:600 15.5px/1.35 var(--serif,serif);text-align:center;transition:opacity .4s,background .3s}.pzM .dim{opacity:.4}.pzM .hit{background:#a8742c;border-color:#ffe0a0}#pzOk{align-self:center}
@media (max-height:480px){.pzB{max-width:none;display:grid;grid-template-columns:1fr 1fr}.pzArt svg{max-height:40vh}}`; document.head.appendChild(c); }

// ------------------------------------------------------------------ HUD
const fmtTime = h => { h = h % 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10; const am = hh < 12; const h12 = hh % 12 === 0 ? 12 : hh % 12; return `${am ? '오전' : '오후'} ${h12}:${String(mm).padStart(2, '0')}`; };
UI.quest = function () {
  const st = Game.step(); const EP = Game.EP(); if (!st) return;
  $('qCh').textContent = EP.chapters[(st.ch || 1) - 1] ? EP.chapters[(st.ch || 1) - 1].t : '';
  const S = Game.S(); $('qObj').textContent = typeof st.obj === 'function' ? st.obj(S, Game) : (st.obj || '');
  let list = st.list ? st.list(S, Game) : []; const qFull = list; /* v18.48 a long list folds what is done into one line, so the box does not cover a quarter of a phone screen */ if (list.length > 4) { const dn = list.filter(l => l.ok).length; if (dn > 1) list = [{ ok: true, t: dn + '가지 마쳤어요' }].concat(list.filter(l => !l.ok)); } $('qList').innerHTML = list.map(l => `<div class="${l.ok ? 'ok' : ''}"><i>${l.ok ? '✓' : '·'}</i><span>${esc(l.t)}</span></div>`).join('');
  { /* v58n the panel says the step he is on and how far the list is (2/4); the whole list opens on a tap, and again in 할 일 */ const full = qFull, counted = full.length > 1 && full.every(l => typeof l.ok === 'boolean') && !{ c2_banquet: 1, c3_wait: 1 }[S.step] /* those two lists are notes, not steps */; const ch = $('qCh'); if (counted) ch.dataset.n = full.filter(l => l.ok).length + '/' + full.length; else delete ch.dataset.n; $('questBox').classList.toggle('more', list.length > 0); }
  const tr = G.Life && G.Life.tracked(S); const qs = $('qSide'); if (tr && tr.q) { qs.hidden = false; const gs = Game.goalSide(); $('questBox').classList.toggle('sideGoal', gs); qs.classList.toggle('goal', gs); let qNow = false; qs.innerHTML = `<b>${gs ? '목표 · ' : '부탁 · '}${esc(tr.q.title)}</b>` + tr.q.obj.map(o => { const ok = o.ok(S, Game, tr.st), nowRow = !ok && !qNow; if (nowRow) qNow = true; return `<span class="${ok ? 'ok' : nowRow ? 'now' : ''}">${ok ? '✓' : '·'} ${esc(typeof o.t === 'function' ? o.t(S, Game, tr.st) : o.t)}</span>`; }).join('') + (() => { /* v18.65 done rows turn green, and once every row is done the box says whom to go back to */ try { if (!tr.q.obj.every(o => o.ok(S, Game, tr.st))) return ''; const g = tr.q.giver, n = g && Game.npc(g), d = !n && g && (Game.EP().npcs || []).find(x => x.id === g), nm = (n && n.name) || (d && d.name) || ''; return nm ? `<span class="next">→ ${esc(nm)}에게 돌아가 말하기</span>` : ''; } catch (e) { return ''; } })(); if (tr.q.obj.length > 1) $('questBox').classList.add('more'); } else { qs.hidden = true; $('questBox').classList.remove('sideGoal'); }
};
UI.hud = function () { try { /* v18.34 the right-hand column follows the map and its rings, whatever the pills above do (when they wrap to two rows the compass covered the 정신력 ring) */
    const mw = document.getElementById('mapwrap'); if (mw && mw.offsetParent) { let b = mw.getBoundingClientRect().bottom; mw.querySelectorAll('.core').forEach(c => { const r = c.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); }); b = Math.round(b); if (b > 0 && b !== UI._hudB) { UI._hudB = b; document.documentElement.style.setProperty('--hudB', b + 'px'); } } } catch (e) { }
  const S = Game.S(); if (!S) return;
  const h = S.time % 24, night = h < 5.6 || h > 19.6;
  const wic = G.Weather ? G.Weather.icon(S) : S.weather === 'rain' ? 'rain' : 'sun'; const ic = wic === 'sun' && night ? 'moon' : wic;
  const ck = ic + S.day + fmtTime(S.time); if ($('clock').dataset.k !== ck) { $('clock').dataset.k = ck; $('clock').innerHTML = icon(ic, ic === 'sun' ? '#f7d070' : ic === 'moon' ? '#cfd8f0' : ic === 'dust' ? '#e0b070' : '#d8e0ec') + `<span class="ckd">${UI.dayLabel(S.day)} ·</span><span>${fmtTime(S.time)}</span>`; /* 자리가 모자라면 해와 철 이름만 줄어들고 시각은 온전히 남아요 (「오전 10:00」이 되는 순간 줄이 넘어가 지도까지 내려앉던 것) */ $('clock').title = `${S.day}일째` + (G.Weather ? ' · ' + G.Weather.name(S) : ''); }
  if (G.Surv) { const sv = G.Surv.get(), gf = $('gFood'), gw = $('gWarm'); gf.hidden = !Game.feat('surv'); gw.hidden = !Game.feat('warm');
    if (!gf.hidden) { gf.querySelector('i').style.width = sv.food + '%'; gf.classList.toggle('low', sv.food < 28); }
    if (!gw.hidden) { gw.querySelector('i').style.width = sv.warm + '%'; gw.classList.toggle('low', sv.warm < 35); gw.classList.toggle('warmHot', !!G.Surv.src && G.Surv.heat > G.Surv.cold); /* v18.34 '.hot' is the hotbar's class: the gauge jumped down onto it */ } }
  const rb = $('rideBtn'); if (rb && G.Ride) { const P = Game.P, own = G.Ride.list.length > 0; rb.hidden = !own || (P.ride && P.ride.m.sp === 'horse') /* v18.38 B is 내리기 on a horse */ || !Game.feat('ride') || !!(G.Caves && G.Caves.inside && G.Caves.inside()) || !!(G.Cave && G.Cave.inside && G.Cave.inside()) || !!(G.Homes && G.Homes.inside && G.Homes.inside()); const lab = P.ride ? '내리기' : '부르기'; if (rb.dataset.l !== lab) { rb.dataset.l = lab; rb.innerHTML = icon('donkey', '#e8d8b8') + lab; } }
  $('silverPill').innerHTML = icon('coin', '#e8c870') + `은 ${S.silver}`;
  const seed = Game.curSeed();
  $('seedBtn').innerHTML = seed ? itemIcon(seed) + `${esc(Game.ITEMS[seed].n.replace(' 씨앗', ''))} ×${S.inv[seed]}` : icon('seed', '#8a8070') + '씨앗 없음';
  const hasJar = Game.tool('jar') || Game.tool('bigjar');
  $('waterBtn').hidden = !hasJar; $('waterBtn').innerHTML = icon('drop', '#63c3b6') + `<span class="wbar"><i style="width:${S.water / S.jarMax * 100}%"></i></span>${S.water}`;
  $('bagBtn').innerHTML = icon('bag', '#e5b552') + '가방';
  { const hk = Game.hand(), any = (Object.keys(S.tools).some(k => S.tools[k] && Game.TOOL_PROP[k]) || (G.Combat && G.Combat.hasWeapon())) && !(Game.handLock && Game.handLock()); $('handBtn').hidden = !any; if (any) { const lab = hk ? Game.handName(hk) : '빈손'; if ($('handBtn').dataset.l !== lab) { $('handBtn').dataset.l = lab; $('handBtn').innerHTML = icon(toolIc(hk), hk ? '#f0d8b0' : '#8a8070') + esc(lab); } } }
  $('seedBtn').hidden = !Object.keys(S.inv).some(k => Game.ITEMS[k] && Game.ITEMS[k].cat === 'seed') && !Game.tool('hoe');
  const H = S.hero; if (H) { $('hpFill').style.width = (H.hp / H.hpMax * 100).toFixed(1) + '%'; $('hpTxt').textContent = `${Math.ceil(H.hp)} / ${H.hpMax}`; $('lvlTxt').textContent = `체력 Lv${H.lvl}`; $('menuDot').hidden = !(H.ip > 0);
    const C = G.Combat, mel = H.weapon || (Game.tool('staff') ? 'staff' : null); btnAtk.hidden = !Game.P.atk?.charging && ((!mel && !H.ranged) || (!(C && C.inCombat) && ((G.Cart && G.Cart.town && G.Cart.town(Game.P.x, Game.P.z)) || (S.flags && S.flags.inHouse)))); /* v18.42 no red attack button in town or indoors unless a fight is on */
    const rng = H.mode === 'ranged' && H.ranged; $('wpnBtn').hidden = !H.ranged; if (H.ranged) $('wpnBtn').innerHTML = icon(rng ? (C.GEAR[H.ranged].ammo === 'stone' ? 'sling' : 'bow') : 'sword', '#f0d8b0') + (rng ? (C.GEAR[H.ranged].ammo === 'stone' && G.Stones ? G.Stones.label() : `${C.GEAR[H.ranged].ammo === 'stone' ? '돌' : '화살'} ${Game.inv(C.GEAR[H.ranged].ammo)}`) : '근접'); if (G.Stones) G.Stones.hud();
    $('btnAtkL').textContent = rng ? '쏘기' : '공격'; }
  extraBtns(); UI.quest();
};
UI.rideBtn = function () { const P = Game.P; if (!G.Ride || UI.busy()) return; if (P.ride) { if (G.Ride.isHorse && G.Ride.isHorse() && Math.abs(G.Ride.H.v) > 1.6) { UI.status('brakeHorse','먼저 말을 세워요','「정지」를 눌러요'); return; } G.Ride.dismount(); } else G.Ride.call(); UI.hud(); };
$('rideBtn').onclick = UI.rideBtn; $('gFood').onclick = () => { if (!UI.busy()) G.Surv && G.Surv.quickEat(); };
$('gWarm').onclick = () => { const sv = G.Surv && G.Surv.get(); if (!sv) return; UI.toast(sv.warm > 70 ? '몸이 따뜻해요' : G.Surv.src ? `${G.Surv.src}에서 몸을 녹이는 중이에요` : '추워요 · 모닥불이나 장막, 집으로 가면 몸이 따뜻해져요'); };
// A surface discovery can wait until the player returns. It must not
// displace the next foothold or outlive the save that earned it.
UI.noticeArea = () => {
  const f=Game.S()?.flags;
  return f?.caveIn || (f?.cave ? 'sage' : f?.dream ? 'dream' : '');
};
UI.noticeHere = entry => {
  const area=UI.noticeArea();
  return entry.owner===Game.S() && (!area || area===entry.area);
};
UI.noticeIndex = list => {
  for(let i=list.length-1;i>=0;i--)if(list[i].owner!==Game.S())list.splice(i,1);
  return list.findIndex(UI.noticeHere);
};
UI.handsBusy = () => !!(G.Sling?.on || G.Struggle?.current || G.Labor?.on || G.Combat?.fish ||
  Game.P?.leap || Game.P?.balance>0 || Game.P?.climb || document.body.classList.contains('savoring'));

// Feature unlocks wait behind actions. A queued lesson only counts once
// its card can actually be read.
const fq = []; let fcEnd = 0, fcHide = 0, hintEnd = 0, hintStep = null, shownFeat=null;
UI.featCard = function (k, f) {
  const lesson=(!f.kick || f.kick==='쓰는 법' || f.kick==='새로 열린 기능') ? 'feature/'+k : null;
  if(lesson && (Game.SET.help==='off' || UI.seenLesson(lesson) || fq.some(m=>m.owner===Game.S()&&m.lesson===lesson)))return;
  fq.push({f,lesson,owner:Game.S(),area:UI.noticeArea()});
};
function closeFeat() { shownFeat=null;const el = $('featCard'); el.classList.remove('show'); fcEnd = 0; clearTimeout(fcHide); fcHide = setTimeout(() => { if (!fcEnd) el.hidden = true; }, 450); }
function featTick(dt) {
  const el = $('featCard');
  if (fcEnd) {
    if (shownFeat && (!UI.noticeHere(shownFeat) || UI.handsBusy())) closeFeat();
    return;
  }
  if (!fq.length || UI.busy() || (UI.settled && !UI.settled()) || UI.handsBusy() || $('hint').classList.contains('show') || $('toast').classList.contains('show') || +getComputedStyle($('toast')).opacity > 0.03 /* v48 still fading */ || UI.titleWait || (UI.titleUp && UI.titleUp()) || (G.Cine && G.Cine.on) || (G.DLC && G.DLC.cur())) return; /* v18.61 Joseph's new-feature cards wait until he is back from a story */ { const pb = $('popBox'); if ((pb && pb.children.length) || $('helpC') || (Game.P && Game.P.swim)) return; } /* v18.42 one card at a time: not over a pop or a help card, not while swimming */
  const i=UI.noticeIndex(fq);
  if(i<0)return;
  const item=fq.splice(i,1)[0];
  if(item.lesson&&!UI.firstLesson(item.lesson))return;
  shownFeat=item;
  const f=item.f;
  const kk = document.querySelector('#featCard small'); if (kk) kk.textContent = f.kick || '새로 열린 기능'; $('fcIc').innerHTML = icon(f.ic || 'star', '#ffd98a'); $('fcT').textContent = f.n; { const t0 = UI.txt(f.d), m0 = t0.match(/^.*?[.!?요다](?=\s|$)/); $('fcD').textContent = UI.short(m0 ? m0[0] : t0, 30); } /* v18.34 no regex lookbehind (Safari before 16.4 could not read ui.js at all) */ clearTimeout(fcHide); el.hidden = false; requestAnimationFrame(() => {if(shownFeat===item)el.classList.add('show');}); fcEnd = Date.now() + (brief() ? 3200 : 4500); G.Audio && G.Audio.sfx('quest', { pitch: 1.2 }); }
$('featCard').style.pointerEvents = 'auto'; $('featCard').onclick = closeFeat; $('featCard').addEventListener('pointerdown', e => { e.stopPropagation(); closeFeat(); });
// tutorial hints: a small non-blocking pill above the thumb controls (UI.hint(text, key) / UI.hint(null))
let hintK = null;
function closeHint() { const el = $('hint'); if (el) el.classList.remove('show'); hintEnd = 0; }
UI.hint = function (text, key, ic) { const el = $('hint'); if (!el) return; if (!text) { if (hintK !== null) { closeHint(); hintK = null; } return; }
  if (G.Sling?.on || hintK === (key || text) || !UI.firstLesson(key || text)) return false;
  hintK = key || text; $('hintT').textContent = UI.short(UI.txt(text), 36); $('hintI').innerHTML = icon(ic || 'star', '#ffd98a'); el.hidden = false; const id = hintK;
  requestAnimationFrame(() => { if (id === hintK && hintEnd) el.classList.add('show'); }); hintEnd = Date.now() + (brief() ? 4500 : 6000); hintStep = Game.S() && Game.S().step; G.Audio && G.Audio.sfx('click'); return true; };
UI.holdHint = () => { if (hintEnd) hintEnd = Date.now() + 1500; }; /* v54 stays until it is done (js/guide.js) */
setInterval(() => { const now = Date.now(); if (fcEnd && now > fcEnd) closeFeat();
  if (hintEnd && (now > hintEnd || (Game.S() && hintStep !== null && Game.S().step !== hintStep) || Game.mode !== 'play')) closeHint(); }, 200);
// episode buttons in the hotbar: EP.extra = [{ id, label, ic, on(S, G), click(S, G) }]
function extraBtns() {
  const EP = Game.EP(), S = Game.S(), host = $('hot'); if (!EP || !S) return;
  for (const e of EP.extra || []) { let b = document.getElementById('xb_' + e.id);
    if (!b) { b = document.createElement('button'); b.id = 'xb_' + e.id; b.className = 'xb'; b.onclick = () => { if (UI.busy() || (G.Cine && G.Cine.on)) return; e.click(Game.S(), Game); UI.hud(); }; host.appendChild(b); } /* v18.14 episode buttons go on top of the column: the wide ones used to sit at the bottom, under 집중 / 조준 */
    const on = !e.on || e.on(S, Game); b.hidden = !on; if (on) { const lab = typeof e.label === 'function' ? e.label(S, Game) : e.label; if (b.dataset.l !== lab) { b.dataset.l = lab; b.innerHTML = icon(e.ic || 'star', '#e8d8b8') + '<span class="xl">' + esc(lab) + '</span>'; } } }
}
UI.enterGame = function () { document.querySelectorAll('.xb').forEach(b => b.remove()); $('title').hidden = true; $('hud').hidden = false; $('controls').hidden = false; UI.resize(); UI.hud(); UI.checkRotate(); };
UI.toTitle = function () { UI.hint(null); document.querySelectorAll('.xb').forEach(b => b.remove()); busyFlags.rot = false; $('rotate').hidden = true; $('title').hidden = false; $('hud').hidden = true; $('controls').hidden = true; $('prompt').hidden = true; $('stam').hidden = true; $('tags').innerHTML = ''; tagEls = {}; };

// minimap
const mm = $('minimap').getContext('2d'); let mapImg = null;
UI.buildMap = function () {
  const W = Game.W(); const c = document.createElement('canvas'); const N = 256; c.width = c.height = N; const x = c.getContext('2d'); const img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const wx = -W.half + (i + 0.5) / N * W.size, wz = -W.half + (j + 0.5) / N * W.size; const ix = Math.min(W.N - 1, Math.round((wx + W.half) / W.cell)), iz = Math.min(W.N - 1, Math.round((wz + W.half) / W.cell)); const k = iz * W.N + ix; let r = W.col[k * 3], g = W.col[k * 3 + 1], b = W.col[k * 3 + 2];
    if (W.water && W.h[k] < W.water.level) { r = 0.25; g = 0.55; b = 0.62; } const sh = 0.85 + (W.nx[k] * 0.3 - W.nz[k] * 0.3);
    const o = (j * N + i) * 4; img.data[o] = Math.min(255, r * 255 * sh); img.data[o + 1] = Math.min(255, g * 255 * sh); img.data[o + 2] = Math.min(255, b * 255 * sh); img.data[o + 3] = 255; }
  x.putImageData(img, 0, 0); x.fillStyle = 'rgba(70,50,35,.9)';
  for (const col of W.cols) if (col.t === 'b' && col.cam && !col.stage) { const sx = (col.x + W.half) / W.size * N, sz = (col.z + W.half) / W.size * N; x.save(); x.translate(sx, sz); x.rotate(-col.a || 0); x.fillRect(-col.hw / W.size * N, -col.hd / W.size * N, col.w / W.size * N, col.d / W.size * N); x.restore(); }
  mapImg = c;
};
function drawMap(tg) {
  if (Game.inCave() && G.CaveAtlas?.mini(mm)) return;
  const W = Game.W(), P = Game.P, S2 = 192, R = S2 / 2, view = 70; if (!mapImg) UI.buildMap();
  mm.save(); mm.clearRect(0, 0, S2, S2); mm.beginPath(); mm.arc(R, R, R, 0, Math.PI * 2); mm.clip(); mm.fillStyle = '#2a3a5a'; mm.fillRect(0, 0, S2, S2);
  const N = mapImg.width, sc = N / W.size; mm.imageSmoothingEnabled = true;
  mm.drawImage(mapImg, (P.x - view + W.half) * sc, (P.z - view + W.half) * sc, view * 2 * sc, view * 2 * sc, 0, 0, S2, S2);
  const k = S2 / (view * 2);
  // npcs dots
  for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || n.d.animal) continue; const dx = (n.x - P.x) * k, dz = (n.z - P.z) * k; if (Math.hypot(dx, dz) > R - 6) continue; mm.fillStyle = '#f4e8cc'; mm.beginPath(); mm.arc(R + dx, R + dz, 3, 0, 7); mm.fill(); }
  // v12: the way to the goal is drawn on the map (dashed route + pulsing ring), instead of a light pillar in the world
  const navOn = G.Nav && G.Nav.draw(mm, (x, z) => [R + (x - P.x) * k, R + (z - P.z) * k], 4); /* v18.30 on the wagon: the road it can take, in yellow */
  const foot = !navOn && UI.footRoute && UI.footRoute(mm, (x, z) => [R + (x - P.x) * k, R + (z - P.z) * k], 4); /* v49 on foot: the way round walls and water */
  if (tg) { const t = performance.now() / 1000; let dx0 = (tg.x - P.x) * k, dz0 = (tg.z - P.z) * k; const d0 = Math.hypot(dx0, dz0);
    if (!navOn && !foot) { mm.save(); mm.setLineDash([7, 6]); mm.strokeStyle = tg.side ? 'rgba(120,200,255,.9)' : 'rgba(255,214,90,.9)'; mm.lineWidth = 3.5; mm.beginPath(); mm.moveTo(R, R); const cl = Math.min(1, (R - 12) / (d0 || 1)); mm.lineTo(R + dx0 * cl, R + dz0 * cl); mm.stroke(); mm.restore(); }
    if (d0 <= R - 12) { const pr = 12.5; /* 가만히 있는 노란 고리 */ mm.strokeStyle = tg.side ? 'rgba(120,200,255,.75)' : 'rgba(255,214,90,.75)'; mm.lineWidth = 3; mm.beginPath(); mm.arc(R + dx0, R + dz0, pr, 0, 7); mm.stroke(); } }
  if (tg) { let dx = (tg.x - P.x) * k, dz = (tg.z - P.z) * k; const d = Math.hypot(dx, dz); if (d > R - 12) { dx *= (R - 12) / d; dz *= (R - 12) / d; } mm.fillStyle = tg.side ? '#7cc8ff' : '#ffd24a'; mm.strokeStyle = tg.side ? '#10283a' : '#3a2a10'; mm.lineWidth = 2; mm.beginPath(); mm.moveTo(R + dx, R + dz - 9); mm.lineTo(R + dx + 7, R + dz); mm.lineTo(R + dx, R + dz + 9); mm.lineTo(R + dx - 7, R + dz); mm.closePath(); mm.fill(); mm.stroke(); }
  if (G.FieldMap) G.FieldMap.mini(mm,P,k,R);
  if (UI.miniExtra) try { UI.miniExtra(mm, P, k, R); } catch (e) { console.warn(e); } // v30 the next story and the people with something to ask
  const fa = Math.atan2(-Math.cos(Game.CAM.yaw), -Math.sin(Game.CAM.yaw)); mm.fillStyle = 'rgba(255,255,255,.18)'; mm.beginPath(); mm.moveTo(R, R); mm.arc(R, R, 44, fa - 0.55, fa + 0.55); mm.closePath(); mm.fill();
  mm.translate(R, R); mm.rotate(Math.PI - P.face); mm.fillStyle = '#fff'; mm.strokeStyle = '#14213d'; mm.lineWidth = 2.5; mm.beginPath(); mm.moveTo(0, -11); mm.lineTo(8, 8); mm.lineTo(0, 4); mm.lineTo(-8, 8); mm.closePath(); mm.stroke(); mm.fill();
  mm.restore();
  mm.save(); mm.beginPath(); mm.arc(R, R, R - 4, 0, Math.PI * 2);
  mm.strokeStyle = 'rgba(69,37,13,.68)'; mm.lineWidth = 5; mm.stroke();
  mm.lineWidth = 2; mm.strokeStyle = '#f4d597'; mm.stroke();
  mm.fillStyle = '#fff0cd'; mm.font = '29px Journey, serif'; mm.textAlign = 'center';
  mm.lineWidth = 5; mm.strokeStyle = '#49271a'; mm.strokeText('북', R, 28); mm.fillText('북', R, 28); mm.restore();
}
// ------------------------------------------------------------------ big map (tap the minimap)
let bigImg = null; const BM = { on: false, cx: 0, cz: 0, k: 2, ptr: new Map(), moved: 0, hits: [] };
function zoomMap(next, dx = 0, dy = 0) {
  // Keep the spot under the fingers (or the wheel) stationary.
  const k = clamp(next, BM.floor || .6, BM.cave ? 42 : 28);
  BM.cx += dx * (1 / BM.k - 1 / k); BM.cz += dy * (1 / BM.k - 1 / k); BM.k = k;
}
UI.mapArt = () => (bigImg ||= G.Atlas.build(Game.W(),Game.EP()));
UI.bigMap = function () {
  if (UI.busy() || Game.mode !== 'play') return;
  BM.cave=Game.inCave()&&!!G.CaveAtlas;
  if(BM.cave){
    BM.on=busyFlags.map=true;BM.hits=[];BM.ptr.clear();
    $('bigmap').hidden=false;
    G.CaveAtlas.open(BM,zoomMap);G.Audio?.sfx('page',{vol:.5});
    return;
  }
  UI.mapArt(); const P = Game.P; BM.on = true; BM.cx = P.x; BM.cz = P.z; const cv = $('bmC');
  $('bigmap').hidden = false; busyFlags.map = true; if (G.FieldMap) G.FieldMap.open(BM,zoomMap); const r = cv.getBoundingClientRect(); BM.hits = []; BM.k = Math.max(.6, Math.min(r.width, r.height) / 190); $('bmClr').hidden = !Game.S().wp; if (UI.mapHead) { const hs = document.querySelector('#bigmap .bm-head span'); if (hs) hs.textContent = UI.mapHead(); } G.Audio && G.Audio.sfx('page', { vol: 0.6 });
};
UI.mapCenter = (x, z) => { BM.cx = x; BM.cz = z; if (BM.k < 2.4) BM.k = 2.4; };
function closeBig() { if(BM.cave) G.CaveAtlas.close(); else G.FieldMap?.close(); BM.cave=false; BM.on = false; $('bigmap').hidden = true; busyFlags.map = false; BM.ptr.clear(); BM.hits = []; }
$('minimap').addEventListener('click', () => UI.bigMap());
$('bmX').onclick = closeBig; $('bmMe').onclick = () => { if(BM.cave)return G.CaveAtlas.here(); if (G.FieldMap) G.FieldMap.here(); BM.cx = Game.P.x; BM.cz = Game.P.z; };
$('bmZi').onclick = () => { zoomMap(BM.k * 1.4); }; $('bmZo').onclick = () => { zoomMap(BM.k / 1.4); };
$('bmClr').onclick = () => { if(G.FieldMap && G.FieldMap.active) return G.FieldMap.clear(); Game.S().wp = null; $('bmClr').hidden = true; UI.toast('표시를 지웠어요'); };
{ const cv = $('bmC');
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); BM.downAt=performance.now(); BM.ptr.set(e.pointerId, [e.clientX, e.clientY]); BM.moved = BM.ptr.size > 1 ? 99 : 0; });
  cv.addEventListener('pointermove', e => { const p = BM.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
    if (BM.ptr.size === 1) { BM.cx -= dx / BM.k; BM.cz -= dy / BM.k; BM.moved += Math.abs(dx) + Math.abs(dy); }
    if (BM.ptr.size === 2) {
      const [a,b] = [...BM.ptr.values()], r = cv.getBoundingClientRect();
      const d = Math.hypot(a[0]-b[0], a[1]-b[1]);
      const x = (a[0]+b[0]-r.width)/2 - r.left, y = (a[1]+b[1]-r.height)/2 - r.top;
      p[0] = e.clientX; p[1] = e.clientY;
      if (d > 1) zoomMap(BM.k * Math.hypot(a[0]-b[0], a[1]-b[1]) / d, x, y);
      BM.cx -= dx / (2*BM.k); BM.cz -= dy / (2*BM.k); BM.moved = 99;
    } else { p[0] = e.clientX; p[1] = e.clientY; } });
  const up = e => { const had = BM.ptr.has(e.pointerId); BM.ptr.delete(e.pointerId); if (!had || BM.moved > 8 || e.type !== 'pointerup') return;
    const r = cv.getBoundingClientRect(), wx = BM.cx + (e.clientX - r.left - r.width / 2) / BM.k, wz = BM.cz + (e.clientY - r.top - r.height / 2) / BM.k; const S = Game.S();
    const tx = e.clientX - r.left, ty = e.clientY - r.top;
    if (BM.cave) return G.CaveAtlas.tap(wx,wz);
    if (G.FieldMap && G.FieldMap.active && G.FieldMap.tap(tx,ty,wx,wz,performance.now()-BM.downAt>470)) return;
    if (UI.mapTap && UI.mapTap(tx, ty)) return;
    const label = BM.hits.find(({b}) => tx >= b[0] && tx <= b[2] && ty >= b[1] && ty <= b[3]);
    if (!label && Math.max(Math.abs(wx), Math.abs(wz)) > Game.W().half) return;
    let pl = label && label.p, best = 18 / BM.k + 4;
    if (!pl) for (const p of Game.EP().places || []) {
      if ((p.when && !p.when(S)) || (UI.placeKnown && !UI.placeKnown(p, S))) continue;
      const d = Math.hypot(p.x - wx, p.z - wz);
      if (d < best) { best = d; pl = p; }
    }
    S.wp = pl ? { x: pl.x, z: pl.z, n: pl.n } : { x: wx, z: wz, n: '표시한 곳' }; $('bmClr').hidden = false; UI.toast(`${S.wp.n}을(를) 표시했어요 · 나침반이 길을 알려 줘요`); G.Audio && G.Audio.sfx('click'); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomMap(BM.k * (e.deltaY > 0 ? 0.88 : 1.14), e.clientX - r.left - r.width/2, e.clientY - r.top - r.height/2); }, { passive: false }); }
function drawBig() {
  if(BM.cave)return G.CaveAtlas.draw();
  const cv = $('bmC'), r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Game.W(), S = Game.S(), P = Game.P, EP = Game.EP(); if (!r.width) return;
  if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  const c = cv.getContext('2d'), w = r.width, h = r.height;
  BM.floor = Math.max(.45, (Math.min(w,h)-24)/W.size);
  const k = BM.k = Math.max(BM.floor, BM.k);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Keep the margin small even at the edge of the hills. Centre the sheet at overview scale.
  const rx = Math.max(0, W.half - (w/2 - 10)/k), rz = Math.max(0, W.half - (h/2 - 10)/k);
  BM.cx = clamp(BM.cx, -rx, rx); BM.cz = clamp(BM.cz, -rz, rz);
  const sx = x => w / 2 + (x - BM.cx) * k, sz = z => h / 2 + (z - BM.cz) * k;
  G.Atlas.draw(bigImg,c,W,sx,sz,k,w,h);
  const px = sx(P.x), py = sz(P.z);
  const boxes = [[px-12,py-12,px+12,py+12],[w-70,0,w,71],[0,0,111,39],[0,h-45,116,h]];
  c.textAlign = 'center'; c.textBaseline = 'middle';
  // wells, shops & fires
  const fm = G.FieldMap && G.FieldMap.active ? G.FieldMap : null;
  if(fm)fm.under(c,sx,sz,k,w,h);
  if (!fm && k > 1.2) for (const st of EP.stations || []) { if (st.on && !st.on(S, Game)) continue; const col = st.type === 'well' ? '#63c3e6' : st.type === 'shop' ? '#e5b552' : st.type === 'fire' ? '#ff8a4a' : st.type === 'bed' ? '#c8a0f0' : null; if (!col) continue;
    c.fillStyle = col; c.beginPath(); c.arc(sx(st.x), sz(st.z), 3, 0, 7); c.fill(); }
  if (UI.mapExtra) try { UI.mapExtra(c, sx, sz, k, w, h, boxes); } catch (e) { console.warn(e); }
  // own buildings & mounts
  for (const b of S.bld || []) { c.fillStyle = '#a0623a'; c.strokeStyle = '#f4e8cc'; c.lineWidth = 1.5; c.fillRect(sx(b.x) - 4, sz(b.z) - 4, 8, 8); c.strokeRect(sx(b.x) - 4, sz(b.z) - 4, 8, 8); }
  if (G.Ride) for (const m of G.Ride.list) if (m !== P.ride) { c.fillStyle = '#e8d8b8'; c.beginPath(); c.arc(sx(m.x), sz(m.z), 4, 0, 7); c.fill(); c.strokeStyle = '#5a3a24'; c.stroke(); }
  if (!UI.mapMarks) for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; if (!n.vis || n.d.animal || n.d.noTag || !G.Life || !G.Life.mark(id)) continue; c.fillStyle = G.Life.mark(id) === '?' ? '#9be0ff' : '#ffd24a'; c.font = '800 13px sans-serif'; c.fillText(G.Life.mark(id), sx(n.x), sz(n.z)); }
  if (!(G.Nav && G.Nav.draw(c, (x, z) => [sx(x), sz(z)], 4)) && UI.footRoute) UI.footRoute(c, (x, z) => [sx(x), sz(z)], 4);
  const tg = Game.curTarget; if (tg) { const x = sx(tg.x), y = sz(tg.z); c.fillStyle = tg.wp ? '#ff7a6a' : tg.side ? '#7cc8ff' : '#ffd24a'; c.strokeStyle = '#3a2a10'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 7, y); c.lineTo(x, y + 9); c.lineTo(x - 7, y); c.closePath(); c.fill(); c.stroke(); }
  if (S.wp && !(tg && tg.wp)) { c.fillStyle = '#ff7a6a'; c.beginPath(); c.arc(sx(S.wp.x), sz(S.wp.z), 5, 0, 7); c.fill(); }
  if (UI.mapMarks) try { UI.mapMarks(c, sx, sz, k, w, h, boxes); } catch (e) { console.warn(e); }
  if(fm)fm.icons(c,sx,sz,k,w,h,boxes);
  BM.hits = G.Atlas.places(c,EP,S,sx,sz,k,w,h,boxes);
  if(fm)fm.over(c,sx,sz,k,w,h,boxes);
  // hero
  c.save(); c.translate(sx(P.x), sz(P.z)); c.rotate(Math.PI - P.face); c.fillStyle = '#fff'; c.strokeStyle = '#14213d'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 8); c.lineTo(0, 4); c.lineTo(-8, 8); c.closePath(); c.stroke(); c.fill(); c.restore();
  G.Atlas.furniture(c,k,w,h);
}
/* v50 what the round button says: the short verb of the whole line (「벽에 기대어 해 지는 것 보기」 → 「보기」), with the word before it when both fit */
const VAUX = /^(주기|보기|가기|오기|있기|내기|두기|넣기)$/, VWEAK = /^(것|더|다시|함께|같이|한|두|세|하나씩|잠시|천천히|조용히|모두|다|좀|잘|곳|수|채|번|위에|안에|곁에|앞에|여기|벌씩)$/, VPART = /(에서|에게|에|으로|로|까지|부터|처럼|하고|이랑|랑|와|과|의|며|고|서|해|여|어|아)$/, VOK = /^(말|물|불|짐|옷|밥|떡|빵|문|길|일|양|풀|배|손|발|밧줄|수레|곡식|그물|장작|이삭|씨앗|항아리|바구니)$/, VC = {};
UI.verb = function (lab) { if (VC[lab] !== undefined) return VC[lab]; const l = lab.split(' · ')[0].replace(/\s*\([^()]*\)/g, '').replace(/[「」]/g, '').trim(); let o = l; if (l.length > 6) { const w = l.split(/\s+/), v = w[w.length - 1], q = w[w.length - 2] || ''; o = v; if (q && !VWEAK.test(q) && (VOK.test(q) || !VPART.test(q)) && (q + ' ' + v).length <= 6) o = q + ' ' + v; const A = w.slice(0, -1).reverse(); /* v59f 「주기」 하나만 남지 않게: 「보여 주기」 「길어 가기」 「옷 주기」 */
    if (o === v && VAUX.test(v)) { const j = w.length - 2, t = (w[j] + ' ' + v).length <= 7 && /[가-힣](아|어|여|해|려|러|켜|와|워|춰|내|눠|쳐|져|타고|들고|이고|앉아|서서)$|^((타|들|이)고|서)$/.test(w[j]) ? w[j] : v === '주기' ? A.find(x => !VWEAK.test(x) && !VPART.test(x) && !/[을를은는이가큼씩]$/.test(x) && x.length < 5) : ''; if (t) o = t + ' ' + v; } if (o.length > 8) o = o.slice(0, 7) + '…'; } return VC[lab] = o; };
let tagEls = {}, hudT = 0, mapT = 0; UI.tagOf = id => tagEls[id]; let qbR = null, sbR = null, mpR = null, qbT = 0; const qbRect = () => qbR;
/* 단추 보이기: 프롤로그에서는 필요할 때 하나씩, 1장(c2_arrive)부터는 필요한 단추가 늘 제자리에 있어요. 설정에서 「항상 보이기」(all) · 「필요할 때만」(need)으로 바꿀 수 있어요.
   quietPad()가 참이면 단추 · 지도 · 시각이 물러나는 조용한 화면이에요. still · film · stage · tidy · first · after 가 모두 이것 하나만 물어요. */
let padS = null, padE = null, padQ = false;
UI.quietPad = () => { const m = Game.SET.btns; if (m === 'all') return false; if (m === 'need') return true; const s = Game.S(), ep = Game.EP(); if (!s || !ep) return false;
  if (s.step !== padS || ep !== padE) { padS = s.step; padE = ep; const o = Game.stepOrder(), c = o.indexOf('c2_arrive'), i = o.indexOf(s.step); padQ = c > 0 && i >= 0 && i < c; } return padQ; };
UI.frame = function (dt) {
  const R = G.R, P = Game.P, S = Game.S();
  document.body.classList.toggle('padAll', !UI.quietPad());
  if (toastT > 0) { toastT -= dt * (busyFlags.dialog || busyFlags.narr ? 5 : 1); /* v18.29 a toast makes way for a conversation or a story card */ if (toastT <= 0) $('toast').classList.remove('show'); }
  document.body.classList.toggle('busy', UI.busy());
  hudT -= dt; if (hudT <= 0) { hudT = 0.5; UI.hud(); }
  // action button
  const c = Game.ctx(); const lab = busyFlags.dialog || busyFlags.narr ? '다음' : c ? c.label : '행동';
  const Cf = G.Combat && G.Combat.fish; let labS = c && c.btn && lab === c.label ? c.btn : UI.verb(lab); /* v18.34 the round A button gets the verb; the whole line stays on the floating prompt */
  if (Cf) labS = Cf.st === 'bite' ? '챔질!' : Cf.st === 'reel' ? '당기기' : '거두기'; else if (G.Cine && G.Cine.on) labS = '다음'; /* (decided once: it was written twice a frame) */
  if ($('btnAL').textContent !== labS) { $('btnAL').textContent = labS; btnA.classList.toggle('long', labS.length > 6); }
  btnA.classList.toggle('off', !c && !busyFlags.dialog); btnA.classList.toggle('on', !!c && !c.disabled && !UI.busy());
  $('btnRun').classList.toggle('on', P.sprint || !!(G.Cart && G.Cart.feeding && G.Cart.feeding())); $('btnJump').hidden = P.swim; { const sw = !!P.swim; if (sw !== UI._swimL) { UI._swimL = sw; if (!(G.Cart && G.Cart.jumpLabel && G.Cart.jumpLabel())) $('btnRun').textContent = sw ? '가속' : '달리기'; } } /* v18.35 in the water it is 「가속」 */
  const C = G.Combat, inC = C && C.inCombat; const jl = (G.Cart && G.Cart.jumpLabel && G.Cart.jumpLabel()) || (inC ? '구르기' : '점프'); /* v18.25 on the wagon: 짐칸 / 태우기 */ if ($('btnJump').textContent !== jl) $('btnJump').textContent = jl;
  const withStaff = C?.armedK() === 'staff';
  btnGuard.hidden = !withStaff || (!inC && !P.staffGuard) || P.ride || P.swim;
  btnGuard.classList.toggle('on', !!P.staffGuard);
  const threat = withStaff && inC && !UI.busy() && C.wild().find(a => Game.dist(a.x, a.z) < 4.5 &&
    ((a.st === 'windup' && a.t < 0.18) || (a.st === 'attack' && !a.hitDone)));
  strikePrompt.hidden = !threat;
  if (threat) {
    const label = UI.isDesk() ? 'X · 막기' : '막기';
    if (strikePrompt.textContent !== label) strikePrompt.textContent = label;
  }
  const charging = P.atk?.charging, canCharge = C?.staffComboReady();
  const beasts = canCharge && !inC ? C.wild().filter(a => a.st !== 'gone' && Game.dist(a.x, a.z) < 7) : null, showCharge = charging || canCharge && !(beasts && beasts.length && beasts.every(a => a.st === 'dead')); /* 상대가 방금 쓰러졌으면 더 칠 일이 없으니 바로 사라져요 */
  if(staffCharge.hidden && showCharge)teachingCharge=UI.firstLesson('staffCharge');
  staffCharge.hidden = !showCharge;
  if (charging || canCharge) {
    const value = charging ? P.atk.charge : 0, full = value === 1;
    const label = full ? (teachingCharge?'최대 충전 · 놓아서 내려치기':'최대 충전') :
      charging ? '힘 모으는 중' : teachingCharge?'3타 · 공격 길게 누르기':'3타';
    if (staffChargeText.textContent !== label) staffChargeText.textContent = label;
    staffChargeFill.hidden = !charging;
    staffChargeFill.value = value;
    staffCharge.classList.toggle('full', full);
  }
  if (C && C.fish) { const f = C.fish, l2 = f.st === 'bite' ? '챔질!' : f.st === 'reel' ? '당기기' : '거두기';  btnA.classList.toggle('on', f.st === 'bite'); btnA.classList.remove('off'); }
  if (C && C.hpDirty) { C.hpDirty = 0; const H = S.hero; $('hpFill').style.width = (H.hp / H.hpMax * 100).toFixed(1) + '%'; $('hpTxt').textContent = `${Math.ceil(H.hp)} / ${H.hpMax}`; }
  const ctg = C && C.target(), tb = $('tgtBar');
  const hq = ctg && G.Stalk && G.Stalk.prey(ctg); tb.classList.toggle('hq', !!hq); /* v42 game has a name, not a health bar */
  if (ctg && !ctg.mark && ctg.st !== 'dead' && !UI.busy() && !(hq && G.Sling && G.Sling.on) && !(hq && ctg.st === 'flee' && Math.hypot(ctg.x - P.x, ctg.z - P.z) > 17)) { const s = R.project(ctg.x, ctg.y + ctg.fy + (ctg.d.big ? 2.0 : 1.3), ctg.z, UI.W, UI.H); if (s) { tb.hidden = false; tb.style.transform = `translate(${s[0]}px,${s[1]}px) translate(-50%,-100%) scale(var(--uik,1))`; { const e = $('tgtName'); if (e.textContent !== ctg.name) e.textContent = ctg.name; } $('tgtFill').style.width = Math.max(0, ctg.hp / ctg.hpMax * 100) + '%'; } else tb.hidden = true; } else tb.hidden = true;
  // prompt bubble
  const pr = $('prompt'); if (performance.now() - qbT > 400) { qbT = performance.now(); const q = $('questBox'); qbR = q && !q.hidden && q.offsetParent !== null && q.offsetHeight ? q.getBoundingClientRect() : null; const sb = $('flSub'), ts = $('toast'), up = sb && sb.classList.contains('on') ? sb : ts && ts.classList.contains('show') ? ts : null; sbR = up ? up.getBoundingClientRect() : null; const mw = $('mapwrap'); mpR = mw && mw.offsetParent && mw.offsetWidth ? mw.getBoundingClientRect() : null; }
  const aimN = (G.Sling && G.Sling.on) || P.atk || (G.Stalk && (G.Stalk.hold > 0 || (G.Stalk.job && G.Stalk.job()))); /* 겨누고 놓고 맞는 동안은 「둥근 돌 들기」 같은 이름표를 내려놓아요 */
  if (c && !UI.busy() && !c.noTag && !aimN) { const EPf = Game.EP(), /* v18.22 noTag: things that are always there (drinking from the jar, the cart's space) show only on the A button, not as a tag beside Joseph */ fl = EPf && EPf.floor ? EPf.floor(c.x, c.z, Game.S()) : null, gy = fl !== null && fl !== undefined ? fl : Game.W().heightAt(c.x, c.z); // v16.9 the bubble sits on the thing (absolute height when given, else above the floor/ground under it)
    const s = R.project(c.x, c.yAbs !== undefined ? c.yAbs : gy + (c.y || 1.5), c.z, UI.W, UI.H); if (s) { pr.hidden = false; { const e = $('promptT'); if (e.textContent !== c.label) { e.textContent = c.label; pr._w = 0; } } let px = s[0], py = px < -20 || px > UI.W + 20 ? Math.min(s[1], UI.H * 0.5) : s[1]; if (!pr._w) { pr.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%) scale(var(--uik,1))`; const r = pr.getBoundingClientRect(); pr._w = r.width || 160; pr._h = r.height || 30; }
      if (G.Room && G.Room.on) { const b = G.Room.seat(pr._st || (pr._st = {}), px, py + 10, pr._w / 2, pr._h, null, 130, dt); if (b) { px = b.x; py = b.y - 10; } else pr.hidden = true; G.Room.prompt = b; } /* js/room.js 가 빈자리를 정해요. 멀리 옮겨야 하면 접어 둬요: 같은 말이 「행동」 단추에 적혀 있어요 */
      else { const hw = pr._w / 2; px = Math.max(hw + 4, Math.min(UI.W - hw - 4, px)); if (mpR && px + hw > mpR.left - 4 && py + 10 > mpR.top && py + 10 - pr._h < mpR.bottom) { if (mpR.left - 10 - pr._w > 4) px = mpR.left - 10 - hw; else py = mpR.bottom + pr._h; } /* 지도 위에도 */ const qb = qbRect(); { const y1 = UI.offPad(px, py + 10, hw, pr._h + 4) - 10; /* (여백 10은 skin.js의 margin-top) */ if (py - y1 > 120) pr.hidden = true; /* 발치의 것이라 너무 멀리 올려야 하면 접어 둬요: 같은 말이 「행동」 단추에 적혀 있어요 */ py = y1; } if (qb && px - hw < qb.right + 4 && px + hw > qb.left && py - pr._h < qb.bottom + 4 && py > qb.top) py = qb.bottom + pr._h + 8; if (sbR && px - hw < sbR.right && px + hw > sbR.left && py + 10 > sbR.top && py + 10 - pr._h < sbR.bottom) { py = sbR.bottom + pr._h - 4; if (UI.offPad(px, py + 10, hw, pr._h) < py + 8) pr.hidden = true; } /* 자막과 알림 글 위에도 얹지 않아요 */ } /* v18.42 the action tag never sits on the quest box (indoors the camera looks down and things project up there) */
      pr.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%) scale(var(--uik,1))`; /* v18.34 write only when it changes (layout every frame on the phone) */ pr.classList.toggle('off', !!c.disabled); } else pr.hidden = true; }
  else pr.hidden = true;
  if (pr.hidden && G.Room) { G.Room.prompt = null; if (pr._st) pr._st.on = 0; }
  // stamina ring
  const sv = $('stam');
  const scap = (G.Vitals && G.Vitals.cap) || 100, smx = (Game.S().hero && Game.S().hero.stamMax) || 100;
  const hr = G.Cart && G.Cart.ring ? G.Cart.ring() : null; /* v18.25 driving the wagon: the ring is the horses' breath (gold) */
  if (hr) { const s = R.project(P.x, P.y + 2.3, P.z, UI.W, UI.H); if (s && hr.f < 0.995 && !UI.busy()) { sv.hidden = false; $('stamCap').setAttribute('stroke-dashoffset', '0'); sv.style.transform = `translate(${s[0] + 38}px,${s[1]}px) translate(-50%,-50%) scale(var(--uik,1))`; $('stamArc').setAttribute('stroke-dashoffset', String(106.8 * (1 - hr.f))); $('stamArc').setAttribute('stroke', hr.tired ? '#e0704f' : hr.f < 0.3 ? '#f0a040' : hr.buff ? '#fff0a0' : '#f0c850'); } else sv.hidden = true; }
  else if ((P.stam < scap - 0.5 || scap < smx - 1) && !UI.busy() && !P.downed) { $('stamCap').setAttribute('stroke-dashoffset', String(106.8 * (1 - scap / smx))); const s = R.project(P.x, P.y + 2.3, P.z, UI.W, UI.H); if (s) { sv.hidden = false; sv.style.transform = `translate(${s[0] + 38}px,${s[1]}px) translate(-50%,-50%) scale(var(--uik,1))`; $('stamArc').setAttribute('stroke-dashoffset', String(106.8 * (1 - P.stam / smx))); $('stamArc').setAttribute('stroke', P.exhausted ? '#e0704f' : P.stam < 30 ? '#f0c040' : '#9be07a'); } }
  else sv.hidden = true;
  // compass
  const tg = Game.curTarget; const cp = $('compass');
  // The default destination underground is the exit, directly below
  // the course. Keep a player's own pin visible while climbing.
  if (tg && !UI.busy() && (tg.cavern || !G.Caves?.onStones?.())) { const dx = tg.x - P.x, dz = tg.z - P.z, vw = G.FootPath && G.FootPath.via; const rel = Math.atan2(vw ? vw.x - P.x : dx, vw ? vw.z - P.z : dz) /* v18.42 round the wall, through the door */ - Math.atan2(-Math.sin(Game.CAM.yaw), -Math.cos(Game.CAM.yaw)); cp.hidden = false; cp.classList.toggle('side', !!tg.side); $('cArrow').style.transform = `rotate(${-rel}rad)`; { const e = $('cDist'), v = ((tg.wp && S.wp && S.wp.stops && S.wp.stops.length) ? '① · ' : '') + Math.round(Math.hypot(dx, dz)) + 'm'; if (e.textContent !== String(v)) e.textContent = v; } }
  else cp.hidden = true;
  document.body.classList.toggle('dlgcam', Game.dlgW > 0.3); // dialogue close-up: clear the frame
  // name tags
  if (UI.tagReveal > 0) UI.tagReveal -= dt; const goal = tg && tg.npc, tagsUp = [];
  for (const id in Game.ENT.npcs) { const n = Game.ENT.npcs[id]; let el = tagEls[id]; const d = Math.hypot(n.x - P.x, n.z - P.z);
    const mk0 = !n.d.noTag && !n.noTagNow && n.vis && n.near && d < 34 && G.Life && G.Life.mark(id); let show = n.vis && n.near && (d < (id === goal ? 24 : UI.tagReveal > 0 ? 16 : 9.5) || mk0) && !n.d.noTag && !n.noTagNow && !busyFlags.narr && !(Game.dlgW > 0.3);
    /* v18.24 only the people Joseph could actually see: not through walls, not from inside a house to the street. 「집중」 shows every name once for a moment. */
    if (show && !(UI.tagReveal > 0)) { const W = Game.W(); if ((n._losT = (n._losT || 0) - dt) <= 0) { n._losT = 0.25 + Math.random() * 0.15; const hy = n.y + (n.d.animal ? 1.0 : 1.55) * (n.scale || 1), C = Game.CAM;
        n._los = !W || !W.sees || (W.sees(P.x, P.y + 1.6, P.z, n.x, hy, n.z) && (C.x === undefined || W.sees(C.x, C.y, C.z, n.x, hy, n.z))); }
      if (n._los === false) show = false; }
    if (!show) { if (el) el.hidden = true; continue; }
    if (!el) { el = document.createElement('div'); el.className = 'tag'; $('tags').appendChild(el); tagEls[id] = el; } const mk = mk0; const key = (mk || '') + n.name; if (el.dataset.k !== key) { el.dataset.k = key; el._hw = 0; el.innerHTML = (mk ? `<i class="mk ${mk === '?' ? 'q' : ''}">${mk}</i>` : '') + esc(n.name); }
    const s = R.project(n.x, n.y + (n.d.animal ? 1.6 : 2.5) * (n.scale || 1), n.z, UI.W, UI.H); if (!s || s[0] < -30 || s[0] > UI.W + 30 /* 화면 밖에 있는 사람의 이름이 가장자리에 붙어 다니지 않게 */) { el.hidden = true; continue; }
    if (id !== goal) { /* v18.48 a name never lies over the quest box or the map */ if ((UI._tbT = (UI._tbT || 0) - 1) <= 0) { UI._tbT = 40; UI._tb = ['questBox', 'mapwrap', 'compass', 'menuBtn', 'silverPill', 'clock'].map(k => { const e = $(k); if (!e || !e.offsetParent || getComputedStyle(e).visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return r.width ? r : null; }).filter(Boolean); const rb = G.Rail && G.Rail.box, te = $('toast'); if (rb && rb.bottom > rb.top) UI._tb.push(rb); if (te && te.classList.contains('show')) UI._tb.push(te.getBoundingClientRect()); } let cov = false; for (const r of UI._tb || []) if (s[0] > r.left - 34 && s[0] < r.right + 34 && s[1] > r.top && s[1] < r.bottom + 24) { cov = true; break; } if (cov) { el.hidden = true; continue; } }
    else { /* the one he looks for steps back too while a note lies on his name */ const te = $('toast'), r = te && te.classList.contains('show') ? te.getBoundingClientRect() : null; if (r && r.width && s[0] > r.left - 20 && s[0] < r.right + 20 && s[1] > r.top && s[1] < r.bottom + 24) { el.hidden = true; continue; } }
    el.hidden = false; if (!el._hw) { el.style.transform = `translate(${s[0]}px,${s[1]}px) translate(-50%,-100%) scale(var(--uik,1))`; el._hw = el.getBoundingClientRect().width / 2 || 40; } const tx = Math.max(el._hw + 4, Math.min(UI.W - el._hw - 4, s[0])); /* v18.42 a name at the screen's edge is kept whole */ { const y1 = UI.offPad(tx, s[1], el._hw, 24); if (s[1] - y1 > 70 && id !== goal) { el.hidden = true; continue; } s[1] = y1; } /* 단추 위에 놓일 이름은 조금 올리고, 많이 올려야 하면 접어 둬요 */ el.style.transform = `translate(${tx}px,${s[1]}px) translate(-50%,-100%) scale(var(--uik,1))`; { const op = UI.tagReveal > 0 && n._los === false ? String(Math.min(1, UI.tagReveal / 0.8)) : id === goal || mk || UI.tagReveal > 0 || d < 7 ? '' : ((9.5 - d) / 2.5).toFixed(2); if (el.style.opacity !== op) el.style.opacity = op; } tagsUp.push([id === goal ? -1 : mk ? d * 0.2 : d, el, tx, s[1]]); el.classList.toggle('goal', id === goal); el.classList.toggle('sideGoal', id === goal && !!tg.side); }
  /* v29 names never pile up: the goal first, then whoever is nearest; one that would lie on another is lifted a line, or left out */
  if (G.Room && G.Room.on) for (let i = tagsUp.length - 1; i >= 0; i--) { const t = tagsUp[i]; let y = t[3], o = null; for (let k = 0; k < 3 && (o = G.Room.taken(t[2], y, t[1]._hw, 24)); k++) y = o.top - 4; if (o || t[3] - y > (t[0] < 0 ? 90 : 34)) { t[1].hidden = true; tagsUp.splice(i, 1); } else if (y !== t[3]) { t[3] = y; t[1].style.transform = `translate(${t[2]}px,${y}px) translate(-50%,-100%) scale(var(--uik,1))`; } } /* 이름은 마지막 차례: 말풍선 · 행동 이름표 · 요셉의 머리를 비켜요 */
  if (tagsUp.length > 1) { tagsUp.sort((a, b) => a[0] - b[0]); const kept = [], H = 24; for (const t of tagsUp) { let y = t[3], ok = false; for (let k = 0; k < 3 && !ok; k++) { ok = !kept.some(o => Math.abs(o[2] - t[2]) < (o[1]._hw + t[1]._hw + 4) && Math.abs(o[3] - y) < H); if (!ok) y -= H; }
      if (!ok) { t[1].hidden = true; continue; } if (y !== t[3]) { t[3] = y; t[1].style.transform = `translate(${t[2]}px,${y}px) translate(-50%,-100%) scale(var(--uik,1))`; } kept.push(t); } }
  mapT -= dt; if (mapT <= 0) { mapT = 0.12; drawMap(tg); }
  featTick(dt); if (BM.on) drawBig();
};
UI.clearTags = () => { $('tags').innerHTML = ''; tagEls = {}; mapImg = null; bigImg = null; };
UI.dropTag = id => { if (tagEls[id]) { tagEls[id].remove(); delete tagEls[id]; } };
// floating damage numbers
UI.dmg = function (x, y, z, n, kind) { const s = G.R.project(x, y, z, UI.W, UI.H); if (!s) return; const el = document.createElement('div'); el.className = 'dmg ' + (kind || ''); el.textContent = kind === 'dodge' ? '회피' : n; el.style.transform = `translate(${s[0] + (Math.random() - 0.5) * 30}px,${s[1]}px) translate(-50%,-100%) scale(var(--uik,1))`; $('dmgs').appendChild(el); setTimeout(() => el.remove(), 820); };
// fishing meter
UI.fishUI = function (on, f) {
  const el=$('fishUI'),note=$('fishHint');
  el.hidden=!on;
  if(!on||!f){note.hidden=true;note.textContent='';$('fishMsg').textContent='';return;}
  const bite=f.st==='bite',reel=f.st==='reel',early=f.st==='nibble';
  // Own each hint for a single uninterrupted phase of the very first
  // cast. Don't flash it back when the float returns after a nibble.
  if(reel) f.reelTip??=UI.firstLesson('fishReel');
  else if(!bite && !early) f.castTip??=UI.firstLesson('fishCast');
  if(bite||early||reel)f.castTip=false;
  const pull=f.rest>0?'물고기가 지쳤어요':f.dir<0?'◀ 왼쪽으로 달아나요':'오른쪽으로 달아나요 ▶';
  const title=reel?pull+(f.kg>4?' · 무겁다!':''):bite?'입질!':early?'톡… 톡…':'입질 대기';
  const help=reel?(f.reelTip && (f.t||0)<5.5?'당기기를 누르고, 줄이 빨개지면 손을 떼요':''):
    f.castTip?'찌가 쑥 들어가면 챔질해요':'';
  if($('fishMsg').textContent!==title)$('fishMsg').textContent=title;
  if(note.textContent!==help)note.textContent=help;
  note.hidden=!help;
  $('fishProg').style.width=Math.max(0,f.prog*100)+'%';
  $('fishTen').style.width=Math.min(100,f.tension*100)+'%';
};
$('cine').addEventListener('pointerdown', e => { e.preventDefault(); G.Cine && G.Cine.skip(); });
})(window.G);
