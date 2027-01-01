/* Wheel profiles shared between the street and the cooking close-up.
   Mouth, height and diameter follow the catalogue. Curves, clay, and the
   river / reed patterns are our own. Values are in metres. */
'use strict';
(function(G){
const catalogue=G.Collection;
const paths={
  water:[[.38,0],[.46,.026],[.77,.13],[.95,.29],[1,.41],[.96,.52],[.79,.66],[.49,.79]],
  spout:[[.65,0],[.72,.06],[.94,.2],[1,.37],[.96,.51],[.79,.69],[.56,.76]],
  store:[[.33,0],[.41,.021],[.62,.14],[.82,.36],[.977,.58],[1,.658],[.947,.746],[.71,.813],[.381,.895]],
  boat:[[.39,0],[.57,.093],[.78,.27],[.947,.481],[1,.64],[.97,.716],[.883,.81],[.596,.902]]
};
const ware=G.Vessels={};
for(const [key,shape] of Object.entries(paths)){
  const {h,d,mouth}=catalogue[key],r=d*.5,a=mouth/d;
  const body=shape.concat([[a*.957,.922],[a*1.04,.962],[a*1.046,.988],[a,1],
    [a*.889,.992],[a*.839,.954],[a*.878,.896],[.701,.739],[.731,.67],[0,.652]]);
  ware[key]={h,d,r,lip:mouth*.5,profile:body.map(([u,v])=>[u*r,v*h])};
}
const k=1.65/catalogue.modelFigure.h;
const {l,w,h}=catalogue.modelRoom;
G.BakeYard={x:-20.05,z:-58.56,width:l*k,depth:w*k,height:h*k,work:[-19.18,-58.76,-.082]};
})(window.G);
