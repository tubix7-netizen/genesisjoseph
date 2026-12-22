/* 멀리서 쓰는 가벼운 모델 만들기 (v30). joseph.bin → joseph_lo.bin, joseph_lo2.bin
   예전 것은 조각 경계마다 구멍이 나 있어서(열린 변 3,072개) 얼굴과 머리에 금이 보였다. 여기서는 이음매를 붙인 채로 줄인다.
   쓰는 법: npm i meshoptimizer 한 폴더에서  node <이 파일> <저장소 폴더> */
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const req = createRequire(path.join(process.cwd(), 'x.js')); const { MeshoptSimplifier: S } = await import(req.resolve('meshoptimizer/simplifier')); await S.ready;
const root = path.join(process.argv[2] || '.', 'assets/heroes/');
const m = JSON.parse(fs.readFileSync(root + 'joseph.json')), b = fs.readFileSync(root + 'joseph.bin'), nv = m.verts, ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length); let o = 0;
const take = (T, n) => { const v = new T(ab, o, n); o += n * T.BYTES_PER_ELEMENT; return v; };
const pos = take(Float32Array, nv * 3), nrm = take(Float32Array, nv * 3), uv = take(Float32Array, nv * 2), bone = take(Float32Array, nv), soft = take(Float32Array, nv), idx = take(Uint16Array, m.tris * 3);
const at = new Float32Array(nv * 5); for (let i = 0; i < nv; i++) { at.set(uv.subarray(i * 2, i * 2 + 2), i * 5); at.set(nrm.subarray(i * 3, i * 3 + 3), i * 5 + 2); }
const open = ix => { const key = new Map(), id = i => { const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2]; let j = key.get(k); if (j === undefined) key.set(k, j = key.size); return j; }, E = new Map();
  for (let t = 0; t < ix.length; t += 3) { const a = [id(ix[t]), id(ix[t + 1]), id(ix[t + 2])]; for (let k = 0; k < 3; k++) { const p = a[k], q = a[(k + 1) % 3], e = Math.min(p, q) * 65536 + Math.max(p, q); E.set(e, (E.get(e) || 0) + 1); } } return [...E.values()].filter(n => n === 1).length; };
console.log('joseph', m.tris, 'open edges', open(idx));
for (const [name, tris, flags] of [['joseph_lo', 7600, []], ['joseph_lo2', 3200, ['Permissive']]]) {
  const lock = new Uint8Array(nv); // the fingers and the face keep a little more: their error counts for more through the uv and normal weights
  const [ix, err] = S.simplifyWithAttributes(new Uint32Array(idx), pos, 3, at, 5, [0.6, 0.6, 0.12, 0.12, 0.12], lock, tris * 3, 1, flags);
  const map = new Int32Array(nv).fill(-1); let n = 0; const out = new Uint16Array(ix.length), src = []; for (let i = 0; i < ix.length; i++) { let k = map[ix[i]]; if (k < 0) { k = map[ix[i]] = n++; src.push(ix[i]); } out[i] = k; }
  const pick = (A, s) => { const r = new Float32Array(n * s); src.forEach((q, i) => { for (let k = 0; k < s; k++) r[i * s + k] = A[q * s + k]; }); return Buffer.from(r.buffer); };
  fs.writeFileSync(root + name + '.bin', Buffer.concat([pick(pos, 3), pick(nrm, 3), pick(uv, 2), pick(bone, 1), pick(soft, 1), Buffer.from(out.buffer)]));
  const old = JSON.parse(fs.readFileSync(root + name + '.json')); fs.writeFileSync(root + name + '.json', JSON.stringify(Object.assign(old, { verts: n, tris: out.length / 3 }), null, 1));
  console.log(name, 'tris', out.length / 3, 'verts', n, 'error', err.toFixed(4), 'open edges', open(ix));
}
