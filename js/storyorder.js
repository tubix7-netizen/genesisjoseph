/* 부탁이 열리는 순서. 본편 진행 조건, 등장인물의 위치와 시간 조건은 그대로 둔다. */
(function(G) {
'use strict';
const E=G.EP?.joseph, L=G.Life;
if(!E || !L)return;
const rules={
  d_garden:['c2_work'], d_cook:['c2_field'], d_store:['c2_manage'], sg_old:['c2_days'],
  d_cell:['c3_cell'], x_photo:['c4_wedding'],
  river_sail:['c5_patrol'], river_basket:['c5_farm','river_sail'], river_pipes:['c5_year2','river_basket'],
  twScale:['c5_year1'], twSlate:['c5_farm','twScale'], twWind:['c5_build','twSlate'], twDawn:['c5_haul','twWind'],
  x_keys:['c5_year1'], x_jail1:['c5_farm'], x_wrong:['c5_count'],
  sg_wall:['c5_year1'], sg_spring:['c5_patrol'], sg_child:['c5_farm'], sg_paint:['c5_build'], sg_harp:['c5_year2'],
  dq_boy:['c5_manasseh'], dq_sack:['c6_open'], d_brick:['c5_build'],
  sg_seed:['c6_dry'], sg_bowl:['c6_south','sg_seed'], dl_grain:['c5_haul'],
  k_more2:[null,'k_more1'], k_more3:[null,'k_more2'],
  g_lamb:['j_end'],g_tent:['j_end'],g_bread:['j_end','g_tent'],g_benj:['j_end','g_lamb'],
  g_story:['j_end','g_bread','g_benj'],tq_tent:['j_end','g_tent'],
  d_figs:['j_end','g_bread'],d_pack:['j_end','d_figs'],pyrBell:['j_end']
};
const rank=new Map(Object.keys(E.steps).map((v,i)=>[v,i]));
function unlocked(s,id){
  if(!rules[id] || s.side?.act?.[id])return true;
  const [first,...required]=rules[id];
  if(first && (rank.get(s.step)??-1)<rank.get(first))return false;
  return required.every(k=>s.side?.done?.[k]!==undefined);
}
for(const id of Object.keys(rules)){
  const q=E.quests[id];
  if(!q)continue;
  const allow=q.when;
  q.when=function(s,g){ return !!s && unlocked(s,id) && (!allow || allow.call(this,s,g)); };
}
L.nearby=(s,rows)=>{
  const compare=(a,b)=> (a.dist??a.d)-(b.dist??b.d);
  if(G.Game.EP()!==E)return rows.sort(compare);
  const sorted=rows.filter(r=>!E.quests[r.id]?.hidden).sort(compare);
  const pin=s.wp?.q;
  // These requests can only be met during the short interludes.
  const fleeting=r=>/^yard/.test(r.id) || r.id==='sg_old';
  const visible=sorted.filter(r=>!E.quests[r.id]?.main)
    .sort((a,b)=>Number(b.id===pin)-Number(a.id===pin)||Number(!!a.wait)-Number(!!b.wait)||Number(fleeting(b))-Number(fleeting(a))||compare(a,b)).slice(0,3);
  return sorted.filter(r=>E.quests[r.id]?.main||visible.includes(r));
};
})(window.G);
