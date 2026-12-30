/* 약속의 길 · 게임 폴더와 판별로 저장한다. 두 탭에서 다른 판을
   동시에 실행해도 늦게 내려받은 이전 파일이 새 판을 지우지 않는다. */
'use strict';
const base = new URL(self.registration.scope);
const C = 'yaksok-58@' + base.pathname, age = 3 * 864e5;
const cache = () => caches.open(C);
const mine = u => u.origin === base.origin && u.search.length > 1 &&
  ['js/', 'assets/', 'sfx/'].some(kind => u.pathname.startsWith(base.pathname + kind));
const ok = res => res && res.status === 200 && res.type === 'basic';
async function put(url, res) {
  if (ok(res)) await (await cache()).put(url, res);
}
const ignore = () => {};
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// The first visit starts before registration, and the page that installed
// an update may have been served by its predecessor. Keep the exact URLs
// used by this page, including the ones beyond the resource timing buffer.
async function fill(items) {
  const c = await cache();
  const list = [...new Set(items)].filter(h => {
    try { return mine(new URL(h)); } catch (_) { return false; }
  });
  const next = async () => {
    for (let url; (url = list.pop());) {
      try {
        if (await c.match(url)) continue;
        const copy = await caches.match(url, {cacheName:'yaksok-1'});
        await put(url, copy || await fetch(url));
      } catch (_) { /* Another request can retry a missed file. */ }
    }
  };
  await Promise.all([next(),next(),next(),next()]);
  // Seed the start page on the first visit as well as subsequent navigations.
  if (!await c.match(base.href)) {
    const res = await fetch(base.href, {cache:'no-cache'});
    if (ok(res) && (await res.clone().text()).includes('js/main.js?v=58d')) await put(base.href, res);
  }
}
self.addEventListener('message', e => {
  if (e.data?.build === '58d' && Array.isArray(e.data.keep)) e.waitUntil(fill(e.data.keep).catch(ignore));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === base.origin &&
      (u.pathname === base.pathname || u.pathname === base.pathname + 'index.html')) {
    e.respondWith((async () => {
      try {
        const res = await fetch(r, {cache:'no-cache'});
        if (ok(res)) e.waitUntil(put(base.href,res.clone()).catch(ignore));
        return res;
      } catch (err) {
        const hit = await (await cache()).match(base.href);
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }
  if (!mine(u)) return;
  e.respondWith((async () => {
    const hit = await cache().then(c => c.match(u.href)).catch(ignore);
    if (hit) {
      if (!(Date.now()-Date.parse(hit.headers.get('date') || '') < age)) {
        e.waitUntil(fetch(r,{cache:'no-cache'}).then(res => put(u.href,res)).catch(ignore));
      }
      return hit;
    }
    const res = await fetch(r);
    e.waitUntil(put(u.href,res.clone()).catch(ignore));
    return res;
  })());
});
