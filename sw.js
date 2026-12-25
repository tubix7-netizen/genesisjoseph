/* 약속의 길 — v50 받은 파일 간직하기.
   판 번호가 붙은 js/… 와 assets/… (?v=48a, ?a30)만 간직한다. 번호가 바뀌면 새로 받고 옛것은 지운다.
   index.html은 늘 서버에서 받는다(그래야 새 판이 바로 보인다). 인터넷이 끊겼을 때만 간직한 것을 쓴다. 음악은 건드리지 않는다. */
'use strict';
const C = 'yaksok-1', OLD = 3 * 864e5, base = new URL('./', self.location).pathname;
const mine = u => u.origin === self.location.origin && u.search.length > 1 && (u.pathname.startsWith(base + 'js/') || u.pathname.startsWith(base + 'assets/') || u.pathname.startsWith(base + 'sfx/'));
const store = async (req, res) => { if (!res || res.status !== 200 || res.type !== 'basic') return; const c = await caches.open(C), u = new URL(req.url || req); await c.put(u.href, res);
  for (const k of await c.keys(u.origin + u.pathname, { ignoreSearch: true })) if (k.url !== u.href) await c.delete(k); };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (/^yaksok-/.test(k) && k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { const L = (e.data && e.data.keep) || []; e.waitUntil((async () => { const c = await caches.open(C); for (const h of L) { try { const u = new URL(h); if (mine(u) && !(await c.match(h))) await store(h, await fetch(h)); } catch (err) { } } })()); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.headers.has('range')) return; const u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === self.location.origin && (u.pathname === base || u.pathname === base + 'index.html')) { // the page: the server first
    e.respondWith((async () => { try { const res = await fetch(r); if (res.status === 200) { const c = await caches.open(C); e.waitUntil(c.put(base, res.clone())); } return res; } catch (err) { const hit = await caches.match(base); if (hit) return hit; throw err; } })()); return; }
  if (!mine(u)) return;
  e.respondWith((async () => { const c = await caches.open(C), hit = await c.match(u.href);
    if (hit) { const at = Date.parse(hit.headers.get('date') || ''); if (!(Date.now() - at < OLD)) e.waitUntil(fetch(u.href, { cache: 'no-cache' }).then(res => store(u.href, res)).catch(() => { })); return hit; } // (now and then looked at again behind the scenes)
    const res = await fetch(r); e.waitUntil(store(u.href, res.clone()).catch(() => { })); return res; })());
});
