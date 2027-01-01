/* 약속의 길 · 게임 폴더와 판별로 저장한다. 두 탭에서 다른 판을
   동시에 실행해도 늦게 내려받은 이전 파일이 새 판을 지우지 않는다. */
'use strict';
const base = new URL(self.registration.scope);
const C = 'yaksok-58@' + base.pathname, age = 3 * 864e5;
const cache = () => caches.open(C);
const unversioned = new Set(['manifest.webmanifest','assets/dub/index.json','favicon.ico'].map(path=>base.pathname+path));
const mine = u => u.origin === base.origin && (
  unversioned.has(u.pathname) || u.pathname.startsWith(base.pathname+'icons/') ||
  (u.search.length > 1 && ['js/', 'assets/', 'sfx/', 'music/'].some(kind => u.pathname.startsWith(base.pathname + kind))));
const ok = res => res && res.status === 200 && res.type === 'basic';
// A completed Cache.put() can still leave no record on the next read.
// Test a tiny local entry once per worker. Keep the normal Cache API whenever
// it works. The alternative contains static files only, never game saves.
const probe = new URL('.asset-test',base).href;
let selected, switching;
let opening = new Set();
function fileStore() {
  if (!selected) selected = selectStore().catch(err=>{selected=null;throw err;});
  return selected;
}
async function selectStore() {
  const c = await cache();
  // Use the same fallback after the worker has been stopped and restarted.
  if (typeof indexedDB !== 'undefined' && indexedDB.databases &&
      await indexedDB.databases().then(list=>list.some(d=>d.name===C)).catch(()=>false)) return openFiles();
  if (!await c.match(probe)) {
    await c.put(probe,new Response('1'));
    if (!await c.match(probe)) return openFiles();
  }
  return c;
}
function openFiles() {
  return new Promise((resolve,reject)=>{
    const r = indexedDB.open(C,1);
    r.onupgradeneeded = ()=>r.result.createObjectStore('files');
    r.onerror = r.onblocked = ()=>reject(new Error('No local asset store'));
    r.onsuccess = ()=>{
      const db = r.result;
      db.onversionchange = db.onclose = ()=>{selected=null;db.close();};
      function run(mode,fn) {
        return new Promise((ok,fail)=>{
          const tx = db.transaction('files',mode);
          const q = fn(tx.objectStore('files'));
          tx.oncomplete = ()=>ok(q.result);
          tx.onabort = ()=>fail(tx.error);
        });
      }
      resolve({
        async match(url) {
          const item = await run('readonly',s=>s.get(url));
          if (item) return new Response(item.bytes,{headers:item.headers});
        },
        async put(url,res) {
          // The fetch body is decoded. Preserve MIME and policy headers
          // without describing the original compressed HTTP transfer.
          const bytes = await res.arrayBuffer(), h = new Headers(res.headers);
          for (const k of ['content-encoding','content-length','transfer-encoding']) h.delete(k);
          await run('readwrite',s=>s.put({bytes,headers:[...h]},url));
        }
      });
    };
  });
}

async function put(url, res) {
  if (ok(res)) await (await fileStore()).put(url, res);
}
const ignore = () => {};
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// The first visit starts before registration, and the page that installed
// an update may have been served by its predecessor. Keep the exact URLs
// used by this page, including the ones beyond the resource timing buffer.
async function fill(items,required,retry=false) {
  const c = await fileStore();
  const valid = h => {
    try { return mine(new URL(h)); } catch (_) { return false; }
  };
  const core = new Set(required.filter(valid));
  const list = [...new Set([...items.filter(valid),...core])];
  let complete = core.size > 0;
  const next = async () => {
    for (let url; (url = list.pop());) {
      try {
        if (await c.match(url)) continue;
        const copy = await caches.match(url,{cacheName:retry?C:'yaksok-1'}).catch(ignore);
        const res = copy || await fetch(url);
        if (ok(res)) {await c.put(url,res); continue;}
      } catch (_) { /* A later visit can retry a missing file. */ }
      if (core.has(url)) complete = false;
    }
  };
  await Promise.all([next(),next(),next(),next()]);
  // Only promote the new start page once its scripts, styles and hero
  // have arrived. A connection lost mid-update leaves the old page intact.
  if (!complete) return;
  // After replacing an older worker a fresh test URL may survive even when
  // formerly cached URLs cannot be read back. Check the real startup list.
  if (!retry && c.keys) {
    const keys = new Set((await c.keys()).map(req=>req.url));
    if ([...core].some(url=>!keys.has(url))) {
      // Requests for animals, voices and songs can finish while the core
      // files are being checked. Carry those URLs into the same store.
      if (!switching) switching = openFiles().catch(err=>{switching=null;throw err;});
      const nextStore = await switching;
      selected = Promise.resolve(nextStore);
      switching = null;
      return fill([...items,...(opening||[]),...keys],required,true);
    }
  }
  opening=null;
  const isCurrent = async r => !!r && (await r.text()).includes('js/main.js?v=58y');
  if (await isCurrent(await c.match(base.href))) return;
  const res = await fetch(base.href,{cache:'no-cache'});
  if (ok(res) && await isCurrent(res.clone())) await c.put(base.href,res);
}
self.addEventListener('message', e => {
  if (e.data?.build === '58y' && Array.isArray(e.data.keep) && Array.isArray(e.data.required))
    e.waitUntil(fill(e.data.keep,e.data.required).catch(ignore));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  const start = r.mode === 'navigate' && u.origin === base.origin &&
    (u.pathname === base.pathname || u.pathname === base.pathname+'index.html');
  if (opening && opening.size<512 && mine(u)) opening.add(u.href);
  if (start || (mine(u) && !u.search)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(r,{cache:'no-cache'});
        if (start && res.status>=500) {
          const previous = await fileStore().then(c=>c.match(base.href)).catch(ignore);
          if (previous) return previous;
        }
        if (!start && ok(res)) e.waitUntil(put(u.href,res.clone()).catch(ignore));
        return res;
      } catch (err) {
        const hit = await (await fileStore()).match(start?base.href:u.href);
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }
  if (!mine(u)) return;
  e.respondWith((async () => {
    const hit = await fileStore().then(c => c.match(u.href)).catch(ignore);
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
