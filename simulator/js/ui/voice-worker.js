/* Cutaway: the natural voices, made in the visitor's browser and away from the page's own thread (started by js/ui/voice-natural.js,
   never loaded by index.html). The speech model is Kokoro (Apache 2.0), run by onnxruntime-web on the graphics card; kokoro-js
   turns the words into sounds. Where the files come from is told by the page.
     in:  { type: 'load', base: { hf, ort, lib, parts, size, wasm }, keep, cast }          { type: 'say', id, text, voice, speed }
     out: { type: 'progress', loaded, total, kept }   { type: 'starting' }   { type: 'ready', ms, T }
          { type: 'audio', id, pcm, ms }              { type: 'error', on, id, reason }                                             */
'use strict';
let ort = null, sess = null, tts = null, base = null; const styles = new Map(), post = (m, t) => self.postMessage(m, t || []);

async function bytes(url, onPart) {
  const r = await fetch(url); if (!r.ok) throw new Error('http ' + r.status + ' for ' + url);
  if (!onPart || !r.body) return new Uint8Array(await r.arrayBuffer());
  const total = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const x = await rd.read(); if (x.done) break; parts.push(x.value); n += x.value.length; onPart(n, total); }
  if (total && n < total) throw new Error('http: the download stopped early');
  const out = new Uint8Array(n); n = 0; for (const p of parts) { out.set(p, n); n += p.length; } return out;
}
/* the big file stays in the browser's own store for later visits; where there is none (a private window) it is loaded again */
async function kept(url, name, onPart) {
  let c = null, b = null;
  try { c = await caches.open(name); const r = await c.match(url); if (r) b = new Uint8Array(await r.arrayBuffer()); } catch (e) { c = null; }
  if (b) { onPart(b.length, b.length, true); return b; }
  b = await bytes(url, onPart);
  if (c) try { await c.put(url, new Response(b, { headers: { 'content-type': 'application/octet-stream' } })); } catch (e) { /* no room */ }
  return b;
}
/* the big file: whole from its own place, or in pieces lying beside the page */
async function model(m) {
  const urls = m.base.parts || [m.base.hf + 'onnx/model_quantized.onnx'], n = urls.map(() => 0), had = new Set(); let whole = m.base.size || 0;
  const got = await Promise.all(urls.map((u, i) => kept(u, m.keep, (k, total, own) => { n[i] = k; if (own) had.add(i); if (!m.base.size) whole = total; post({ type: 'progress', loaded: n.reduce((a, b) => a + b, 0), total: whole, kept: had.size === urls.length }); })));
  try { const c = await caches.open(m.keep); for (const q of await c.keys()) if (urls.indexOf(q.url) < 0) await c.delete(q); } catch (e) { /* nothing kept, nothing to tidy */ }
  if (got.length === 1) return got[0];
  const out = new Uint8Array(got.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of got) { out.set(p, at); at += p.length; }
  if (m.base.size && at !== m.base.size) throw new Error('http: a piece of the file is missing'); return out;
}
async function load(m) {
  const T = {}, t0 = performance.now(); let t = t0; const lap = n => { T[n] = Math.round(performance.now() - t); t = performance.now(); }; base = m.base;
  if (!self.navigator || !navigator.gpu || !(await navigator.gpu.requestAdapter())) throw new Error('WebGPU: no graphics card');
  const got = await Promise.all([import(base.ort + 'ort.webgpu.min.mjs'), import(base.lib), bytes(base.hf + 'tokenizer.json'),
    model(m)].concat(m.cast.map(async v => { styles.set(v, new Float32Array((await bytes(base.hf + 'voices/' + v + '.bin')).buffer)); })));
  ort = got[0]; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base.wasm ? { wasm: base.wasm, mjs: base.ort + 'ort-wasm-simd-threaded.asyncify.mjs' } : base.ort; ort.env.logLevel = 'error'; lap('files'); post({ type: 'starting' });
  const lib = got[1], vocab = JSON.parse(new TextDecoder().decode(got[2])).model.vocab; let r = convert(got[3]); got.length = 0; lap('convert');
  sess = await ort.InferenceSession.create(r.graph, { executionProviders: ['webgpu'], logSeverityLevel: 3, externalData: [{ path: 'w', data: r.data }] }); r = null; lap('session');
  const tok = s => { const ids = [0]; for (const c of s) if (vocab[c] !== undefined && ids.length < 511) ids.push(vocab[c]); ids.push(0); return { input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]) }; };
  tts = new lib.KokoroTTS(null, tok);
  tts.generate_from_ids = async (ids, o) => {
    const s = styles.get(o.voice), k = 256 * Math.min(Math.max(ids.dims[1] - 2, 0), 509);
    const out = await sess.run({ input_ids: ids, style: new ort.Tensor('float32', s.slice(k, k + 256), [1, 256]), speed: new ort.Tensor('float32', [o.speed || 1], [1]) });
    return { audio: out.waveform.data || await out.waveform.getData(), sampling_rate: 24000 };
  };
  await tts.generate('Good morning.', { voice: m.cast[0] }); lap('first');                       // the first line takes seconds, so nobody hears it
  post({ type: 'ready', ms: Math.round(performance.now() - t0), T });
}
self.onmessage = async e => {
  const m = e.data || {};
  try {
    if (m.type === 'load') await load(m);
    else if (m.type === 'say') { const t = performance.now(), a = await tts.generate(m.text, { voice: m.voice, speed: m.speed || 1 }), pcm = new Float32Array(a.audio); post({ type: 'audio', id: m.id, pcm, ms: performance.now() - t }, [pcm.buffer]); }
  } catch (err) { post({ type: 'error', on: m.type, id: m.id, reason: String(err && err.message || err).slice(0, 300) }); }
};

/* The 92 MB model file keeps its weights in 8 bits, which only the processor can compute with (slower than speech). This
   turns it back into the plain model for the graphics card: every quantized convolution, matrix product and table becomes
   its ordinary form with full weights. Returns the graph and the weights apart, so that the weights go straight to the GPU. */
function convert(buf) {
  const td = new TextDecoder(), te = new TextEncoder();
  let p = 0;
  const vint = () => { let r = 0, s = 1, c; do { c = buf[p++]; r += (c & 127) * s; s *= 128; } while (c > 127); return r; };
  /* the fields of a message: [number, wire type, value or start, end, start of the whole field] */
  const fields = (a, b) => { const out = []; p = a; while (p < b) { const at = p, k = vint(), w = k & 7; let v, e; if (w === 0) { v = vint(); e = p; } else if (w === 2) { const n = vint(); v = p; e = p += n; } else if (w === 5) { v = p; e = p += 4; } else if (w === 1) { v = p; e = p += 8; } else throw new Error('model file: field'); out.push([Math.floor(k / 8), w, v, e, at]); } return out; };
  const str = (f) => td.decode(buf.subarray(f[2], f[3]));
  const enc = []; let outN = 0;
  const top = fields(0, buf.length), graphF = top.find(f => f[0] === 7);
  const nodes = [], inits = new Map(), keepG = [], outputs = [];
  for (const f of fields(graphF[2], graphF[3])) {
    if (f[0] === 1) {
      const n = { raw: buf.subarray(f[4], f[3]), op: '', name: '', in: [], out: [], attrs: [] };
      for (const g of fields(f[2], f[3])) { if (g[0] === 1) n.in.push(str(g)); else if (g[0] === 2) n.out.push(str(g)); else if (g[0] === 3) n.name = str(g); else if (g[0] === 4) n.op = str(g); else if (g[0] === 5) n.attrs.push(buf.subarray(g[4], g[3])); }
      nodes.push(n);
    } else if (f[0] === 5) {
      const t = { raw: buf.subarray(f[4], f[3]), dims: [], type: 0, name: '', data: null };
      for (const g of fields(f[2], f[3])) {
        if (g[0] === 1) { if (g[1] === 0) t.dims.push(g[2]); else { p = g[2]; while (p < g[3]) t.dims.push(vint()); } }
        else if (g[0] === 2) t.type = g[2]; else if (g[0] === 8) t.name = str(g); else if (g[0] === 9) t.data = buf.subarray(g[2], g[3]);
        else if (g[0] === 4 && g[1] === 2) t.data = buf.subarray(g[2], g[3]);                                    // float_data
        else if (g[0] === 5) { const l = []; if (g[1] === 0) l.push(g[2]); else { p = g[2]; while (p < g[3]) l.push(vint()); } t.ints = (t.ints || []).concat(l); }   // int32_data
      }
      inits.set(t.name, t);
    } else if (f[0] === 13 || f[0] === 14) continue;                                                              // types of the values in between: no longer true, and optional
    else { if (f[0] === 12) outputs.push(str(fields(f[2], f[3]).find(g => g[0] === 1))); keepG.push(buf.subarray(f[4], f[3])); }
  }
  const prod = new Map(), cons = new Map();
  for (const n of nodes) { for (const o of n.out) if (o) prod.set(o, n); for (const i of n.in) if (i) { const l = cons.get(i); if (l) l.push(n); else cons.set(i, [n]); } }
  const need = (c, what) => { if (!c) throw new Error('model file: ' + what); return c; };
  const next = (n, op) => { const l = cons.get(n.out[0]) || []; return need(l.length === 1 && l[0].op === op && l[0], n.name + ' > ' + op); };
  const floats = (t) => new Float32Array(t.data.slice().buffer);
  const ints = (t) => t.data ? (t.type === 3 ? new Int8Array(t.data.slice().buffer) : t.data) : t.type === 3 ? Int8Array.from(t.ints) : Uint8Array.from(t.ints);
  /* weights: name -> { dims, write(Float32Array) } */
  const full = new Map();
  const expand = (qn, sn, zn) => {
    const name = qn + '_full'; if (full.has(name)) return name;
    const q = need(inits.get(qn), qn), s = floats(need(inits.get(sn), sn)), z = ints(need(inits.get(zn), zn)), n = q.dims.reduce((a, b) => a * b, 1), last = q.dims[q.dims.length - 1];
    if (s.length > 1 && s.length !== last) throw new Error('model file: scale of ' + qn);
    full.set(name, { name, dims: q.dims, n, write: (out) => {
      const src = q.type === 3 ? new Int8Array(q.data.buffer, q.data.byteOffset, q.data.length) : q.data;
      if (s.length === 1) { const k = s[0], o = z[0]; for (let i = 0; i < n; i++) out[i] = (src[i] - o) * k; }
      else for (let i = 0, j = 0; i < n; i++) { out[i] = (src[i] - z[z.length > 1 ? j : 0]) * s[j]; if (++j === last) j = 0; }
    } });
    return name;
  };
  const isInit = (x) => inits.has(x);
  /* pieces of protobuf to write */
  const vbytes = (v) => { const b = []; while (v > 127) { b.push((v % 128) | 128); v = Math.floor(v / 128); } b.push(v); return b; };
  const cat = (l) => { let n = 0; for (const x of l) n += x.length; const o = new Uint8Array(n); n = 0; for (const x of l) { o.set(x, n); n += x.length; } return o; };
  const lenf = (num, bytes) => cat([vbytes(num * 8 + 2), vbytes(bytes.length), bytes]);
  const node = (op, name, ins, outs, attrs) => lenf(1, cat(ins.map(x => lenf(1, te.encode(x))).concat(outs.map(x => lenf(2, te.encode(x))), [lenf(3, te.encode(name)), lenf(4, te.encode(op))], attrs)));
  const swap = new Map();                                                                                        // last node of a quantized group -> its plain replacement
  for (const n of nodes) {
    if (n.op === 'ConvInteger' || n.op === 'MatMulInteger') {
      const dq = need(prod.get(n.in[0]), n.name); if (dq.op !== 'DynamicQuantizeLinear') throw new Error('model file: ' + n.name);
      let c = (cons.get(n.out[0]) || [])[0], bias = null, a = n;
      if (c && c.op === 'Add') {
        const other = c.in[0] === n.out[0] ? c.in[1] : c.in[0]; let b = need(prod.get(other), other);
        for (const op of ['Reshape', 'Cast', 'Floor']) { if (b.op !== op) throw new Error('model file: bias of ' + n.name + ' ' + b.op); b = need(prod.get(b.in[0]), b.in[0]); }
        if (b.op !== 'Div' || !isInit(b.in[0])) throw new Error('model file: bias of ' + n.name); bias = b.in[0]; a = c;
      }
      const cast = next(a, 'Cast'), mul = next(cast, 'Mul'), sc = need(prod.get(mul.in[0] === cast.out[0] ? mul.in[1] : mul.in[0]), n.name + ' scale');
      const ws = sc.in.find(isInit); if (sc.op !== 'Mul' || !ws || sc.in.indexOf(dq.out[1]) < 0) throw new Error('model file: scale of ' + n.name);
      const w = expand(n.in[1], ws, n.in[3]);
      swap.set(mul, { in: [dq.in[0], w].concat(bias ? [bias] : []), out: mul.out, bytes: node(n.op === 'ConvInteger' ? 'Conv' : 'MatMul', n.name + '_full', [dq.in[0], w].concat(bias ? [bias] : []), mul.out, n.attrs) });
    } else if (n.op === 'DequantizeLinear') {
      const g = need(prod.get(n.in[0]), n.name); if (g.op !== 'Gather' || !isInit(g.in[0])) throw new Error('model file: ' + n.name);
      const w = expand(g.in[0], n.in[1], n.in[2]); swap.set(n, { in: [w, g.in[1]], out: n.out, bytes: node('Gather', g.name + '_full', [w, g.in[1]], n.out, g.attrs) });
    }
  }
  /* keep what the outputs need, in the order of the file */
  const want = new Set(outputs), kept = [];
  for (let i = nodes.length - 1; i >= 0; i--) { const n = swap.get(nodes[i]) || nodes[i]; if (!n.out.some(o => want.has(o))) continue; for (const x of n.in) if (x) want.add(x); kept.push(n.bytes || n.raw); }
  kept.reverse();
  /* weights: the big ones apart, the small ones stay in the graph */
  const parts = [], blobs = []; let size = 0;
  const outside = (name, type, dims, bytes, write) => {
    const off = size; size += Math.ceil(bytes / 64) * 64; blobs.push([off, bytes, write]);
    const kv = (k, v) => lenf(13, cat([lenf(1, te.encode(k)), lenf(2, te.encode(v))]));
    parts.push(lenf(5, cat(dims.map(d => cat([[8], vbytes(d)])).concat([[16, type], lenf(8, te.encode(name)), kv('location', 'w'), kv('offset', String(off)), kv('length', String(bytes)), [112, 1]]))));
  };
  for (const [name, t] of inits) if (want.has(name)) { if (t.data && t.data.length >= 1024) outside(name, t.type, t.dims, t.data.length, (d, o) => new Uint8Array(d, o, t.data.length).set(t.data)); else parts.push(t.raw); }
  for (const [name, t] of full) if (want.has(name)) outside(name, 1, t.dims, t.n * 4, (d, o) => t.write(new Float32Array(d, o, t.n)));
  const data = new ArrayBuffer(size); for (const [o, , w] of blobs) w(data, o);
  const g = cat(kept.concat(parts, keepG));
  const graph = cat(top.filter(f => f !== graphF).map(f => buf.subarray(f[4], f[3])).concat([lenf(7, g)]));
  return { graph, data: new Uint8Array(data), nodes: kept.length, swapped: swap.size };
}
