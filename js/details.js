/* One background thread for detail shared by a whole flock or town.
   The very same generators run on the main thread without worker support.
   Inputs belong to live meshes. Only newly computed buffers are transferred. */
'use strict';
(() => {
  if (typeof document === 'undefined') {
    self.window = self;
    self.onmessage = ({data}) => {
      if (data.sources) {
        importScripts(...data.sources);
        return;
      }
      const {id, kind, input} = data;
      let result;
      if (kind === 'coat') {
        G.BEAST_DEF = {[input.sp]: {n: input.nose}};
        result = G.Fleece.build(input);
      } else if (kind === 'crown') {
        result = G.HeroAsset.crownGeometry(input, input.mask);
      } else if (kind === 'cloth') {
        result = G.HeroAsset.clothZones(input);
      } else if (kind === 'gear' || kind === 'flowers') {
        const g = kind === 'gear' ? G.Folk.fit(input.look, input.profiles) :
          G.FieldPlants.flowerBed(input.far);
        result = g.count ? {...G.weld(g), bs: g.bounds()} : {count: 0};
      }
      const buffers = Object.values(result || {}).filter(ArrayBuffer.isView).map(x => x.buffer);
      self.postMessage({id, result}, [...new Set(buffers)]);
    };
    return;
  }

  const url = document.currentScript && document.currentScript.src;
  const jobs = new Map();
  let worker, sequence = 0, watchdog, nap;
  const D = window.G.Details = {
    enabled: !!url && typeof Worker !== 'undefined' &&
      location.protocol !== 'file:' && !/[?&]mw=0\b/.test(location.search),
    get pending() { return jobs.size; },
    completed: {coat: 0, crown: 0, cloth: 0, gear: 0, flowers: 0}
  };
  function failed() {
    clearTimeout(watchdog);
    D.enabled = false;
    if (worker) worker.terminate();
    const batch = [...jobs.values()];
    jobs.clear();
    for (const job of batch) job.done(null);
  }
  function start() {
    // Use the same versioned URLs as the page, also on subdirectory hosts.
    const sources = ['fast', 'core', 'fleece', 'heroasset', 'folk', 'fieldplants'].map(name =>
      document.querySelector('script[src*="js/' + name + '.js"]').src);
    worker = new Worker(url);
    worker.onerror = worker.onmessageerror = failed;
    worker.onmessage = ({data}) => {
      const job = jobs.get(data.id);
      if (!job) return;
      jobs.delete(data.id);
      if (!jobs.size) {
        clearTimeout(watchdog);
        // With nothing left to do it would only hold its scripts (some 20 MB).
        clearTimeout(nap);
        nap = setTimeout(() => {
          if (jobs.size || !worker) return;
          worker.terminate();
          worker = null;
        }, 20000);
      }
      D.completed[job.kind]++;
      job.done(data.result);
    };
    worker.postMessage({sources});
  }
  D.ask = (kind, input, done) => {
    if (!D.enabled) return false;
    const id = ++sequence;
    try {
      if (!worker) start();
      worker.postMessage({id, kind, input});
      if (!jobs.size) watchdog = setTimeout(failed, 20000);
      jobs.set(id, {kind, done});
      return true;
    } catch (_) {
      failed();
      return false;
    }
  };
})();
