/* 하란 농장. 수입은 라반 집안의 경영 자금으로, 성경 본문이나 요셉의 소지품과 분리한다. */
(function (G) {
'use strict';
const H = G.Haran = {}, game = G.Game, UI = G.UI;
const lots = [
  ['서쪽 보리밭', -26, 30,  6, '보리 판매 · 물길과 함께 증산', 0xdaa044],
  ['북쪽 꼴밭',   -26,-33,  6, '겨울 먹이 · 새끼 양 늘리기', 0x899e51],
  ['강변 물길',    46, 17,  9, '보리밭과 꼴밭의 수확량 증가', 0x519da6],
  ['젖양 목장',    18,-16, 10, '젖과 치즈 · 꼴밭이 있으면 증산', 0xbb7460],
  ['양털 공방',    17, 16, 11, '양 떼가 클수록 직물 값 상승', 0x6575a1],
  ['남쪽 포도원',   8, 39, 14, '포도 수확 · 장날에 높은 수입', 0x995991]
];
const market = ['봄비 · 꼴이 무성해요', '한여름 · 물길이 귀해요', '가을 장날 · 포도가 잘 팔려요', '겨울 장날 · 모직물이 귀해요'];
const state = () => G.DLC.st('jacob');
const levels = f => f.l.reduce((n,v) => n + (v > 0), 0);
H.init = s => s.farm || (s.farm = { l: lots.map(() => 0), silver: 12, mode: 0, due: 0, season: 0, flock: s.T?.n || s.fin?.n || 102 });
const cost = (f,i) => f.l[i] < 3 ? lots[i][3] * (1 << f.l[i]) : Infinity;
const count = s => s.ch === 3 ? s.T.n : H.init(s).flock;
function forecast(s) {
  const f = H.init(s), [b,h,w,d,m,v] = f.l, n = count(s), free = s.ch >= 6;
  const k = free ? f.season % 4 : (s.T.y - 1) % 4;
  const grain = b * (4 + w + (k === 1 && w ? 2 : 0));
  const feed = h * (2 + w + +(k === 0)), milk = d * (4 + Math.min(h,d)), wool = m * (3 + Math.min(6, Math.floor(n / 50)) + (k === 3 ? 3 : 0));
  const fruit = v * (6 + (k === 2 ? 6 : 0)), gross = 5 + grain + w + milk + wool + fruit;
  const growth = free ? 5 : [8,9,9,10,12,14,0][s.T.y - 1];
  // The last count has already happened under the staff. Trade produce only.
  const room = Math.max(0, 180 + 55*h + 40*d + 25*w - n);
  const lambs = Math.min(room, growth ? growth + feed + d : 0);
  const sold = f.mode ? Math.ceil(lambs/2) : 0;
  return { k, n, gain: lambs - sold, silver: gross + sold, sold, cap: n+room, profit: [grain,feed,w,milk,wool,fruit] };
}
function settle(s) {
  const f = H.init(s), q = forecast(s);
  f.flock = q.n + q.gain;
  f.silver += q.silver;
  f.last = { silver:q.silver, gain:q.gain };
  if (s.ch >= 6) {
    f.season++; s.best = Math.max(s.best || 0, f.flock);
    if (s.T) s.T.n = f.flock;
  }
  f.due = 0;
}
const save = () => { UI.quest(); game.save(true); };
H.finish = advance => {
  const s = state(), f = H.init(s);
  if (s.ch !== 3 || f.due) return;
  f.due = s.T.y;
  save(); open(advance);
};
function open(advance, local = -1) {
  const s = state(), f = H.init(s), free = s.ch >= 6, year = s.T?.y, due = !free && f.due === year;
  if (!free && s.ch !== 3) return;
  let advancing = false, confirm = -1;
  UI.openPanel(free ? '하란의 농장' : '하란의 농장 · ' + year + '년째', null, '', (_,body) => {
    const draw = () => {
      const top = body.scrollTop, q = forecast(s), n = levels(f);
      const action = free ? '철을 보내고 수확' : due ? year === 7 ? '라반에게 돌아가기' : '다음 해 맞기' : '들로 돌아가기';
      const rows = lots.map(([name,x,z,base,note,color],i) => {
        const lv = f.l[i], price = cost(f,i), full = lv >= 3, check = i === confirm;
        const detail = lv ? (i === 1 ? '꼴 +' : '은 +') + q.profit[i] : '빈터';
        return `<div class="ha-row ${local === i ? 'ha-here' : ''}">
          <i style="background:#${color.toString(16)}"></i><div><b>${name}</b> <small>${['','Ⅰ','Ⅱ','Ⅲ'][lv]}</small>
          <span>${check ? '한 번 더 누르면 확정' : note}</span></div>
          <button data-invest="${i}" ${full || f.silver < price ? 'disabled' : ''}>${full ? '완성' : (check ? '확정' : lv ? '확장' : '개간')+' · '+price}<span>${detail}</span></button></div>`;
      });
      if (local >= 0) rows.unshift(...rows.splice(local,1));
      const final = year === 7 && !free;
      body.innerHTML = `<section class="ha">
        <div class="ha-head"><div>${n}곳 <small>/ 6</small><span>농장</span></div><div>${q.n} <small>/ ${q.cap}</small><span>양 떼</span></div><div>은 ${f.silver}<span>보유 자금</span></div></div>
        <div class="ha-cycle">${free ? (f.season+1)+'번째 철' : due ? '결산' : '전망'}　${market[q.k]}</div>
        ${!final ? `<div class="ha-mode">${['양 떼 늘리기','새끼 절반 팔기'].map((t,i)=>`<button data-plan="${i}" aria-pressed="${i===f.mode}">${t}</button>`).join('')}</div>` : ''}
        <div class="ha-proj">${final ? '마지막 수확' : '이번 수확'}　은 +${q.silver}${final?'': '　양 +'+q.gain+'마리'}${q.sold?'　'+q.sold+'마리 판매':''}</div>
        ${rows.join('')}
        ${f.last ? `<div class="ha-prev">지난 수확　은 +${f.last.silver}　양 +${f.last.gain}마리</div>` : ''}
        <div class="ha-foot"><button data-harvest>${action}${free||due?'　+ '+q.silver+' 은':''}</button></div>
      </section>`;
      body.scrollTop = top;
    };
    body.onclick = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled || advancing || !body.contains(b) || G.DLC.cur() !== 'jacob' || s !== state()) return;
      if (b.hasAttribute('data-harvest')) {
        if (free) {
          settle(s); confirm = -1; save(); draw(); body.scrollTop = 0;
        } else { advancing = due; UI.closePanel(); }
        return;
      }
      if (b.dataset.plan !== undefined) { f.mode = +b.dataset.plan; confirm = -1; save(); }
      if (b.dataset.invest !== undefined) {
        const i = +b.dataset.invest, price = cost(f,i);
        if (confirm !== i) confirm = i;
        else if (price <= f.silver && f.l[i] < 3) {
          f.silver -= price; f.l[i]++; confirm = -1; save();
        }
      }
      draw();
    };
    draw();
  }, () => {
    if (!advancing || !due || f.due !== year || s !== state()) return;
    settle(s); advance(f.flock);
  });
}
H.pending = s => s.ch === 3 && s.farm?.due === s.T?.y && !!s.T;
H.actions = (s,lx,lz,advance) => {
  if (s.ch !== 3 && !(s.ch >= 6) || s.T?.wt > 0 || s.T?.pour) return [];
  const due = H.pending(s), i = lots.findIndex(([,x,z]) => Math.hypot(lx-x,lz-z) < 4.7);
  const base = Math.hypot(lx+8,lz-13) < 5.5;
  if (i < 0 && !due && !base) return [];
  return [{ x:lx, z:lz, y:1, key:'djFarm', noMagnet:true, d:due ? -2 : 0.5, story:due,
    label:due ? '농장 결산 이어가기' : i>=0 ? lots[i][0] + ' · 농장 관리' : '하란의 농장 관리', use:()=>open(advance,i) }];
};
H.reserve = (x,z) => lots.some(([,a,b]) => Math.abs(x-a) < 5.5 && z > b-5 && z < b+9);
H.target = () => [-8, 12];
H.summary = s => { const f = H.init(s); return '농장 '+levels(f)+'곳 · 양 '+count(s)+'마리 · 은 '+f.silver; };

// Low permanent markers and work surfaces belong to the terrain. Each
// expansion adds a distinct planted row with a bounded, reusable mesh.
H.places = lots.map(([n,x,z]) => ({n,x,z}));
const barriers = new WeakMap();
H.update = s => {
  const colliders = barriers.get(game.W());
  if (!colliders) return;
  for (const [box,i,j] of colliders) box.on = !!s.farm && s.ch >= 3 && s.farm.l[i] > j;
};
H.mark = B => {
  const boxes = [];
  barriers.set(B.W,boxes);
  for(let i=3;i<6;i++){
    const [,x,z]=lots[i];
    for(let j=0;j<3;j++){
      boxes.push([B.W.addCol({x,z:z+1.12-j*1.43,w:5.45,d:.83,y0:0,y1:i===3?1.04:1.56,on:false}),i,j]);
    }
  }
  for (const [,x,z,, ,c] of lots) {
    for (const a of [-1,1]) {
      B.cyl(.055,.075,1.44,8,x+a*.55,.72,z+2.4,0x795137);
      B.colR(x+a*.55,z+2.4,.1,1.4);
    }
    B.col(x,z+2.4,1.24,.08,0,1.4);
    B.box(1.24,.5,.06,x,1.14,z+2.4,0x65412a);
    B.box(1.06,.38,.075,x,1.14,z+2.4,c);
    for (const dx of [-.38,.38]) B.box(.04,.38,.088,x+dx,1.14,z+2.4,0xffe0a8);
  }
};
const cache = [];
function row(i) {
  const g = new G.GB(197+i);
  const wood=0x805136, straw=0xe9b954, cream=0xffefd1, soil=0x96623e;
  const box=(x,y,z,w,h,d,c,rz=0)=>g.box(w,h,d,{at:[x,y,z],c,rz,j:.018});
  const pole=(x,y,z,r,h,c)=>g.cyl(r*.92,r,h,8,{at:[x,y,z],c,j:.03});
  const ball=(x,y,z,r,c,s=[1,1,1])=>g.sph(r,7,5,{at:[x,y,z],c,s,j:.075});
  box(0,.028,0,5.6,.07,1.26,soil);
  if (i <= 1) {
    for(let j=0;j<40;j++) {
      const x=(j%20-9.5)*.27, z=j<20?-.27:.27, h=.61+.12*Math.sin(j*31.2);
      const color=i ? [0x699342,0x8fb351,0x47743c][j%3] : [0xe0ac47,0xeed27a,0xd89a37][j%3];
      for(const side of [-1,1])box(x+side*.055,h*.5,z,.075,h,.06,color,side*.32);
      if(i)ball(x,h*.55,z,.16,color,[1.08,1.35,1.45]);
      else {pole(x,h*.58,z,.018,h,0xc9a548);ball(x,h+.05,z,.072,straw,[1,2.1,1]);}
    }
  } else if (i===2) {
    for (const z of [-.5,.5]) for(let k=-3;k<=3;k++) box(k*.8,.16,z,.77,.25,.22,0xc4a06a);
    box(0,.16,0,5.59,.04,.82,0x50acb2);
    for(let k=0;k<8;k++) box(-2.4+k*.64,.186,.24*Math.sin(k),.38,.009,.024,0x9ae3d3);
    for(const z of [-.49,.49])pole(2.1,.47,z,.082,.94,wood);
    box(2.1,.68,0,.15,.14,1.2,wood);box(2.1,.4,0,.08,.49,.8,0xa26d43);
  } else if (i===3) {
    for(let k=-2;k<=2;k++) {
      pole(k,.2,-.33,.065,.4,wood);
      ball(k+.48,.45,.17,.34,0xba6a46,[1,1.14,1]);
      pole(k+.48,.81,.17,.18,.13,0xe1aa7a);
      pole(k+.48,.88,.17,.13,.02,k<2?cream:0x613629);
    }
    box(0,.45,-.33,5,.1,.22,wood);
    for(let j=-2;j<=2;j++)pole(j,.58,-.33,.23,.16,cream);
  } else {
    for (let j=-2;j<=2;j++)pole(j*1.22,.76,0,.045,1.52,wood);
    for (let y of [.55,1.43])box(0,y,0,5.18,.06,.068,wood);
    if(i===4)for(let j=-2;j<2;j++){
      let x=j*1.22+.61;
      box(x,.96,.025,1.06,1.06,.11,[0xc36044,0x476d8b,0xe9c18b,0x577966][j+2]);
      for(const y of [.5,.6,1.33]) box(x,y,.025,1.06,.041,.129,cream);
      for(let k=0;k<7;k++)box(x-.45+k*.15,.39,.025,.041,.12,.067,cream);
    } else for(let j=0;j<16;j++){
      const x=j*.34-2.55;
      ball(x,1.42+.1*Math.sin(j),0,.31,j%2?0x6e943b:0x45783d,[1,1,1.2]);
      if(j%2)for(const z of [-.18,.18])for(let k=0;k<3;k++)ball(x+(k-1)*.05,1.21-.09*k,z,.1,0x66346e);
    }
  }
  return {mesh:G.R.mesh(g), mats:[G.m4(),G.m4(),G.m4()]};
}
H.draw = (s,list) => {
  const f=s.farm;
  if(!f || s.ch<3)return;
  for (let i=0;i<lots.length;i++){
    if(!f.l[i])continue;
    const [,x,z] = lots[i];
    if(Math.hypot(game.P.x-x,game.P.z-z)>76)continue;
    const r=cache[i]||(cache[i]=row(i));
    for(let j=0;j<f.l[i];j++){
      const m=r.mats[j];
      G.m4trs(m,x,0,z+1.12-j*1.43,0,0,0,1,1,1);
      list.push({mesh:r.mesh,m,outline:false});
    }
  }
};
})(window.G);
