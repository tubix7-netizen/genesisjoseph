/* 약속의 길 · 성읍의 곳간. The raised corners enclose the sorting
   platform. The centre of the steps remains open in all seven years.
   References and deliberate adaptations are listed in docs/nile.md. */
'use strict';
(function(G){
  const {sin,cos,PI}=Math;
  const reed=0xd0a158,oil=0x70422c,wood=0x925733,twine=0xc1995d;
  const fleece=[0xdcc392,0xc6a26a,0xecd0a3,0xd5b37e];
  const awning=(g,M,r,plaster,band)=>{
    // The two short walls flank, never cover, the three old silo doors.
    for(const sign of [-1,1]){
      const X=sign*4.844;
      g.box(.307,.81,5.88,{m:M,at:[X,1.21,-.054],c:plaster,j:.024});
      for(const z of [-2.748,2.599]){
        g.box(.421,1.244,.429,{m:M,at:[X,1.411,z],c:plaster,j:.021});
        g.box(.46,.074,.469,{m:M,at:[X,2.038,z],c:0xe3bf82});
        g.box(.425,.089,.441,{m:M,at:[X,1.856,z],c:band});
      }
      for(let i=0;i<10;i++){
        const dx=4.64-.036*i,y=1.699+.036*i;
        g.box(.177,.104,.32,{m:M,at:[sign*dx,y,2.614],c:plaster});
      }
      g.box(3.48,.65,.245,{m:M,at:[3.102*sign,1.136,2.825],c:plaster,j:.017});
      g.box(3.47,.077,.312,{m:M,at:[3.102*sign,1.466,2.825],c:0xe0b572});
      for(let j=0;j<14;j++){
        const x=(1.524+.245*j)*sign;
        g.box(.235,.096,.014,{m:M,at:[x,1.312,2.958],c:j%3===0?band:j%3===1?0xba6941:0xcb8f39});
      }
      for(let j=0;j<3;j++)g.box(.28,.044,.02,{m:M,at:[1.695*sign,1.197-j*.14,2.959],c:0xb18a5b});
    }
    // A light mat of long stems. Four forked posts and lashings are
    // set *in* the storage platform, out of the walked path.
    for(const side of [-1,1]){
      const x=-3.464+1.398*side;
      for(const z of [1.64,2.801]){
        g.cyl(.047,.065,2.09,8,{m:M,at:[x,1.847,z],c:wood});
        for(const y of [1.67,2.651,2.719,2.748])g.cyl(.065,.065,.025,10,{m:M,at:[x,y,z],c:twine});
      }
      g.box(.104,.113,3.697,{m:M,at:[x,2.834,3.146],c:wood});
    }
    for(let i=0;i<4;i++){
      const z=1.726+i*.994;
      g.box(3.357,.086,.094,{m:M,at:[-3.459,2.905,z],c:oil});
    }
    for(let j=0;j<44;j++){
      const x=-5.097+j*.0755,h=2.973+.015*sin(6.4*j);
      g.box(.074,.052,3.722+r()*.198,{m:M,at:[x,h,3.158],c:[0xca995d,0xd5ac69,0xe1b472,0xd3a15c][j%4],j:.014});
      g.box(.063,.093+.112*r(),.052,{m:M,at:[x,h-.065,5.026],c:j%5===0?band:reed,rx:.107});
    }
    for(const z of [1.769,3.71,4.92])g.box(3.407,.051,.047,{m:M,at:[-3.46,3.002,z],c:oil});
    // Reeds, stopper and shoulder ridges on the water jars.
    for(let j=0;j<3;j++){
      const x=1.664+.54*j,z=3.486-.114*j;
      g.lathe([[.108,0],[.183,.087],[.248,.323],[.211,.545],[.124,.631],[.106,.667],[.119,.708],[.101,.726],[.081,.691]],16,
        {m:M,at:[x,.105,z],c:[0xbc6a3a,0xd69a61,0xb7663c][j],s:[1,.913+j*.123,1]});
      g.cyl(.112,.093,.063,12,{m:M,at:[x,.105+.71*(.913+j*.123),z],c:0x643f27});
      g.cyl(.223,.239,.053,16,{m:M,at:[x,.105+.49*(.913+j*.123),z],c:j===1?band:0xe5ba80});
    }
  };

  // Tied sacks grow on the *platform* during the plenty montage.
  // The old wall of balls across ground level hid the scribe's hands.
  function sacks(g,M,r,level){
    for(const side of [-1,1])for(let row=0;row<level;row++){
      const N=5-row;
      for(let i=0;i<N;i++){
        const x=side*(1.706+(i+row*.5)*.629),z=-2.87+.351*row+.083*r(),y=.823;
        const c=fleece[(i+row+(side===1?2:0))%4],h=.784+r()*.112;
        g.lathe([[.167,0],[.281,.07],[.307,.326],[.294,.55],[.218,.736],[.104,.83],[.067,.856],[.114,.962],[.078,1],[0,.952]],
          13,{m:M,at:[x,y,z+4.56],s:[1,h,.82],c,j:.02,weave:1});
        g.cyl(.089,.103,.05,9,{m:M,at:[x,y+.859*h,z+4.56],c:oil});
        for(let n=0;n<2;n++)g.cyl(.306,.306,.041,13,{m:M,at:[x,y+(.349+.078*n)*h,z+4.56],s:[1,1,.835],c:n?0xab7a4b:0xb78553});
      }
    }
  }
  function stool(g,M){
    for(const side of [-1,1]){
      for(const z of [-.154,.154])g.cyl(.031,.023,.391,9,{m:M,at:[.168*side,.196,z],c:wood});
      g.box(.038,.037,.363,{m:M,at:[.168*side,.112,0],c:oil});
    }
    for(let j=0;j<14;j++)g.box(.438,.044,.028,{m:M,at:[0,.397,-.192+j*.0295],c:j%3?reed:0xe1bb77});
    for(const side of [-1,1])g.box(.04,.094,.443,{m:M,at:[side*.199,.374,0],c:wood});
  }
  G.StoreYard={awning,sacks,stool};
})(window.G);
