/* 약속의 길 — v48 최적화: 가장 먼저 읽는 파일 (fast.js)
   · Math.hypot: 거리 계산은 한 프레임에 수천 번 쓰이는데, 원래 함수는 부를 때마다 임시 데이터를 만들어 휴대폰이 자주 청소하느라 멈칫했다.
   · hidden: 이미 숨은 단추를 매 프레임 또 숨기면 브라우저가 화면 꾸미기를 처음부터 다시 셈했다. 바뀔 때만 적는다.
   · 서비스 워커(sw.js): 판 번호가 붙은 파일은 한 번만 받는다. ?sw=0 이면 끄고 지운다. */
'use strict';
(function () {
const h0 = Math.hypot, sqrt = Math.sqrt;
Math.hypot = function hypot(a, b, c) { const n = arguments.length; return n === 2 ? sqrt(a * a + b * b) : n === 3 ? sqrt(a * a + b * b + c * c) : h0.apply(Math, arguments); };
if (typeof document === 'undefined') return; // importScripts needs only the identical distance calculation
const d = window.HTMLElement && Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'hidden');
if (d && d.set && d.configurable) Object.defineProperty(HTMLElement.prototype, 'hidden', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { if (typeof v !== 'boolean' || this.hasAttribute('hidden') !== v || (v && this.getAttribute('hidden') !== '')) d.set.call(this, v); } });
const sw = navigator.serviceWorker; if (!sw || !/^https?:$/.test(location.protocol)) return;
const scope = new URL('./',location.href);
if (/[?&]sw=0\b/.test(location.search)) {
  sw.getRegistrations().then(L=>L.forEach(r=>{if(r.scope===scope.href)r.unregister();})).catch(()=>{});
  const key='yaksok-58@'+scope.pathname;
  if(window.caches)caches.delete(key).catch(()=>{});
  try { indexedDB.deleteDatabase(key); } catch (_) {}
  return;
}
performance.setResourceTimingBufferSize?.(1500);
let lastWorker;
function keep(worker){
  if(!worker||worker===lastWorker)return;
  lastWorker=worker;
  // Remember the final family portrait during the background cache fill.
  // It is optional so a missing image cannot block a playable update.
  const urls = new Set([new URL('assets/ui/goshen.webp?v=58j',scope).href]);
  for(const e of performance.getEntriesByType('resource'))if(e.name.startsWith(scope.href))urls.add(e.name);
  const required=[];
  for(const el of document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=preload],link[rel=manifest],link[rel=icon],link[rel=apple-touch-icon],img[src]')){
    const url=el.src||el.href;
    if(!url || !url.startsWith(scope.href))continue;
    urls.add(url);
    if(el.tagName==='SCRIPT' || el.rel==='preload' || el.rel==='stylesheet')required.push(url);
  }
  worker.postMessage({build:'61a',keep:[...urls],required});
}
// An older worker can be ready while the new one is still installing.
addEventListener('load', () => {
  sw.addEventListener('controllerchange',()=>keep(sw.controller));
  setTimeout(()=>sw.register('sw.js',{updateViaCache:'none'}).then(()=>sw.ready)
    .then(r=>keep(r.active)).catch(()=>{}),1000);
});
})();
