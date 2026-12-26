// 貓：距離場 → surface nets 網格 → 依骨頭距離自動綁定 → 多層毛殼。單位 m，+X 為前方，+Y 為上。
window.makeCatKit = function (THREE) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // leg 腿長倍率、fur 毛長 m、tail 尾巴粗、ear 耳朵、head 頭、slim 身形、kg 體重範圍、v 最高速度 m/s、jump 抓得到的高度 mm
  const BREEDS = [
    { id: 'orange', name: '橘貓米克斯', line: '十隻橘貓九隻胖', kg: [3.5, 5, 9], v: 8, jump: 1600, leg: 1, fur: .009, tail: 1, ear: 1, head: 1, slim: 1, base: '#d9853b', dark: '#a8521c', light: '#f6dfbf', eye: '#c9a227', nose: '#d98078', pat: 'tabby', chest: true },
    { id: 'siam', name: '暹羅貓', line: '話多、腿長、跳得高', kg: [2.5, 4, 5.5], v: 9.5, jump: 1800, leg: 1.12, fur: .005, tail: .75, ear: 1.28, head: .92, slim: .86, base: '#e6d6bd', dark: '#3b2a22', light: '#f2e8d6', eye: '#4aa3e0', nose: '#3a2a26', pat: 'point' },
    { id: 'munch', name: '曼赤肯', line: '腿短，志氣不短', kg: [2, 3.2, 4.5], v: 6, jump: 850, leg: .5, fur: .010, tail: 1.05, ear: 1, head: 1.06, slim: 1, base: '#b9a58c', dark: '#5b4a3b', light: '#f3ece0', eye: '#8fb04a', nose: '#c98a80', pat: 'tabby', chest: true },
    { id: 'brit', name: '英國短毛貓', line: '圓臉重裝坦克', kg: [4, 6, 8.5], v: 6.5, jump: 1300, leg: .9, fur: .010, tail: 1.2, ear: .8, head: 1.14, slim: 1.14, base: '#77808c', dark: '#5f6772', light: '#8d96a1', eye: '#d98a1f', nose: '#5a5f68', pat: 'solid' },
    { id: 'bengal', name: '孟加拉豹貓', line: '客廳裡的豹', kg: [3.5, 5.5, 7], v: 10, jump: 1900, leg: 1.08, fur: .0045, tail: .95, ear: .95, head: .95, slim: .95, base: '#c88f4e', dark: '#3a2213', light: '#f0dcb8', eye: '#7fb348', nose: '#b9685c', pat: 'spot', chest: true },
    { id: 'sphynx', name: '斯芬克斯', line: '沒有毛，只有決心', kg: [3, 4.2, 5.5], v: 8.5, jump: 1600, leg: 1.05, fur: 0, tail: .62, ear: 1.42, head: .95, slim: .9, base: '#d9a797', dark: '#a87468', light: '#e9c3b5', eye: '#7cc3c9', nose: '#c27f78', pat: 'skin' },
    { id: 'ragdoll', name: '布偶貓', line: '長得溫柔，撲得凶狠', kg: [4.5, 7, 9], v: 6.5, jump: 1300, leg: 1, fur: .020, tail: 1.75, ear: .95, head: 1.05, slim: 1.1, base: '#e9dfd0', dark: '#54443c', light: '#fbf7ef', eye: '#5c9fe6', nose: '#c98f88', pat: 'point', chest: true },
    { id: 'coon', name: '緬因貓', line: '最重的一張王牌', kg: [5, 8.5, 11], v: 7.5, jump: 1500, leg: 1.1, fur: .022, tail: 1.95, ear: 1.22, head: 1.05, slim: 1.12, base: '#8a6d4e', dark: '#2f221a', light: '#e0cfb4', eye: '#b8a03a', nose: '#a5665c', pat: 'tabby', chest: true }
  ];
  const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'FL1', 'FL2', 'FL3', 'FR1', 'FR2', 'FR3', 'HL1', 'HL2', 'HL3', 'HR1', 'HR2', 'HR3', 't0', 't1', 't2', 't3', 't4', 't5'], BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
  const PARENT = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', FL1: 'chest', FL2: 'FL1', FL3: 'FL2', FR1: 'chest', FR2: 'FR1', FR3: 'FR2', HL1: 'hips', HL2: 'HL1', HL3: 'HL2', HR1: 'hips', HR2: 'HR1', HR3: 'HR2', t0: 'hips', t1: 't0', t2: 't1', t3: 't2', t4: 't3', t5: 't4' };
  const hash = (x, y, z) => { let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };
  function noise(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), L = (a, b, t) => a + (b - a) * t; return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), u), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w); }

  function skeleton(B, fat) {
    const l = B.leg, hy = .205 * l + .012, J = {}, w = .036 * (.6 + .4 * B.slim) * (.85 + .15 * fat);
    J.hips = V(-.135, hy + .005, 0); J.spine = V(-.05, hy + .004, 0); J.chest = V(.055, hy, 0); J.neck = V(.125, hy + .024, 0); J.head = V(.172, hy + .072, 0);
    for (const [s, z] of [['L', 1], ['R', -1]]) {
      J['F' + s + 1] = V(.092, hy - .012, z * w); J['F' + s + 2] = V(.074, .012 + .100 * l, z * w * 1.02); J['F' + s + 3] = V(.088, .022, z * w);
      J['H' + s + 1] = V(-.125, hy - .008, z * w * 1.05); J['H' + s + 2] = V(-.082, .012 + .115 * l, z * w * 1.2); J['H' + s + 3] = V(-.152, .020 + .045 * l, z * w * 1.1);
    }
    let p = V(-.178, hy + .024, 0); const dir = [V(-.050, .012, 0), V(-.052, .004, 0), V(-.052, 0, 0), V(-.050, 0, 0), V(-.046, 0, 0), V(-.04, 0, 0)]; dir.forEach((d, i) => { J['t' + i] = p.clone(); p.add(d); }); J.tEnd = p; return J;
  }
  function prims(B, J, fat) { // [a, b, ra, rb, 骨頭, 融合半徑]
    const s = B.slim, f = fat, r = [], P = (a, b, ra, rb, bone, k = .02) => r.push({ a, b, ra, rb, bone: BI[bone], k }), o = (v, x, y, z) => V(v.x + x, v.y + y, v.z + z), hd = J.head, H = B.head * 1.2;
    P(o(J.hips, -.012, -.006, 0), J.spine, .056 * s * (.8 + .2 * f), .054 * s * (.7 + .3 * f), 'hips', .03); P(J.spine, J.chest, .054 * s * (.68 + .32 * f), .057 * s * (.85 + .15 * f), 'spine', .03); P(J.chest, o(J.chest, .048, .004, 0), .057 * s * (.85 + .15 * f), .050 * s, 'chest', .03);
    P(o(J.spine, -.028, -.020 * f, 0), o(J.spine, .045, -.016 * f, 0), .049 * s * (.55 + .45 * f), .048 * s * (.6 + .4 * f), 'spine', .03); P(o(J.chest, .030, -.018, 0), o(J.chest, .056, .006, 0), .040 * s, .034 * s, 'chest', .03);
    P(o(J.neck, -.02, -.006, 0), hd, .044 * s, .037 * H, 'neck', .03);
    P(o(hd, .012 * H, .012 * H, 0), o(hd, .022 * H, .010 * H, 0), .050 * H, .047 * H, 'head', .018); for (const z of [-1, 1]) { P(o(hd, .024 * H, -.008 * H, z * .021 * H), o(hd, .034 * H, -.010 * H, z * .017 * H), .030 * H, .024 * H, 'head', .016); P(o(hd, .058 * H, -.013 * H, z * .0095 * H), o(hd, .063 * H, -.013 * H, z * .009 * H), .0150 * H, .0135 * H, 'head', .008); }
    P(o(hd, .050 * H, -.026 * H, 0), o(hd, .056 * H, -.027 * H, 0), .0125 * H, .011 * H, 'head', .008); P(o(hd, .044 * H, .010 * H, 0), o(hd, .069 * H, -.003 * H, 0), .014 * H, .0085 * H, 'head', .010);
    const th = .5 + .5 * f;
    for (const q of ['L', 'R']) {
      const z = q === 'L' ? 1 : -1, F = n => J['F' + q + n], K = n => J['H' + q + n];
      P(o(F(1), .002, .012, -z * .006), F(2), .031 * s, .0185 * s * (.8 + .2 * f), 'F' + q + 1, .016); P(F(2), F(3), .0180 * s, .0132 * s, 'F' + q + 2, .008); P(o(F(3), .002, -.006, 0), o(F(3), .018, -.009, 0), .0145, .0128, 'F' + q + 3, .006);
      P(o(K(1), -.004, .000, -z * .004), K(2), .043 * s * th + .002, .025 * s, 'H' + q + 1, .018); P(K(2), K(3), .0225 * s, .0135 * s, 'H' + q + 2, .010); P(K(3), V(K(3).x + .010, .016, K(3).z), .0130 * s, .0125, 'H' + q + 3, .006); P(V(K(3).x + .010, .0145, K(3).z), V(K(3).x + .034, .0125, K(3).z), .0138, .0125, 'H' + q + 3, .006);
    }
    const T = .0115 * B.tail * .9, tp = ['t0', 't1', 't2', 't3', 't4', 't5', 'tEnd'];
    for (let i = 0; i < 6; i++) { const u = i / 6, w = B.tail > 1.4 ? .75 + .55 * Math.sin(Math.PI * (.15 + u * .8)) : 1 - .28 * u, w2 = B.tail > 1.4 ? .75 + .55 * Math.sin(Math.PI * (.15 + (u + 1 / 6) * .8)) : 1 - .28 * (u + 1 / 6); P(J[tp[i]], J[tp[i + 1]], T * w, T * w2 * (i === 5 ? .7 : 1), tp[i], i ? .006 : .016); }
    return r;
  }
  function dist(p, x, y, z) { const a = p.a, b = p.b, bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, t = clamp(((x - a.x) * bx + (y - a.y) * by + (z - a.z) * bz) / (bx * bx + by * by + bz * bz), 0, 1); return Math.hypot(x - a.x - bx * t, y - a.y - by * t, z - a.z - bz * t) - (p.ra + (p.rb - p.ra) * t); }
  function surface(pr, h) { // surface nets
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of pr) for (const e of [[p.a, p.ra], [p.b, p.rb]]) ['x', 'y', 'z'].forEach((k, i) => { lo[i] = Math.min(lo[i], e[0][k] - e[1] - .02); hi[i] = Math.max(hi[i], e[0][k] + e[1] + .02); });
    const n = lo.map((l, i) => Math.ceil((hi[i] - l) / h) + 1), sx = 1, sy = n[0], sz = n[0] * n[1], F = new Float32Array(n[0] * n[1] * n[2]).fill(.05);
    for (const p of pr) {
      const m = Math.max(p.ra, p.rb) + p.k + h * 2, r = ['x', 'y', 'z'].map((k, i) => [Math.max(0, Math.floor((Math.min(p.a[k], p.b[k]) - m - lo[i]) / h)), Math.min(n[i] - 1, Math.ceil((Math.max(p.a[k], p.b[k]) + m - lo[i]) / h))]);
      for (let k = r[2][0]; k <= r[2][1]; k++) for (let j = r[1][0]; j <= r[1][1]; j++) for (let i = r[0][0]; i <= r[0][1]; i++) { const q = i + j * sy + k * sz, d = dist(p, lo[0] + i * h, lo[1] + j * h, lo[2] + k * h), f = F[q], e = Math.max(p.k - Math.abs(f - d), 0) / p.k; F[q] = Math.min(f, d) - e * e * p.k * .25; }
    }
    const idx = new Int32Array(F.length).fill(-1), pos = [], tri = [];
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
      const q = i + j * sy + k * sz; let c = 0, X = 0, Y = 0, Z = 0, mask = 0; const v = [F[q], F[q + sx], F[q + sy], F[q + sx + sy], F[q + sz], F[q + sx + sz], F[q + sy + sz], F[q + sx + sy + sz]]; for (let a = 0; a < 8; a++) if (v[a] < 0) mask |= 1 << a; if (!mask || mask === 255) continue;
      for (const [a, b] of EDGE) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
      idx[q] = pos.length / 3; pos.push(lo[0] + (i + X / c) * h, lo[1] + (j + Y / c) * h, lo[2] + (k + Z / c) * h);
    }
    const quad = (a, b, c, d, flip) => flip ? tri.push(a, c, b, a, d, c) : tri.push(a, b, c, a, c, d);
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const q = i + j * sy + k * sz, s = F[q] < 0; if (s !== F[q + sx] < 0) quad(idx[q - sy - sz], idx[q - sz], idx[q], idx[q - sy], !s); if (s !== F[q + sy] < 0) quad(idx[q - sx - sz], idx[q - sx], idx[q], idx[q - sz], !s); if (s !== F[q + sz] < 0) quad(idx[q - sx - sy], idx[q - sy], idx[q], idx[q - sx], !s); }
    return { pos, tri };
  }
  const EDGE = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

  const eyeAt = (B, s) => { const H = B.head * 1.2, d = V(Math.cos(.34), .12, s * Math.sin(.34)).normalize(); return { c: V(.046 * H, .0125 * H, s * .0222 * H), d, out: V(-Math.sin(.34), 0, s * Math.cos(.34)) }; };
  function paint(B, J, x, y, z, bone, bd) { // 花色：回傳顏色與毛長倍率
    const base = C(B.base), dark = C(B.dark), light = C(B.light), c = base.clone(), n = noise(x * 60, y * 60, z * 60), n2 = noise(x * 22 + 9, y * 22, z * 22), hy = J.hips.y, hx = J.head.x, u = x - hx, v = y - J.head.y, isHead = bone === 'head', leg = /^[FH][LR]/.test(bone), paw = /3$/.test(bone), tail = bone[0] === 't';
    let L = 1; c.offsetHSL(0, 0, (n2 - .5) * .035);
    if (B.pat === 'tabby') {
      let s = 0; if (tail) s = sm(.1, .5, Math.sin(x * 190)); else if (leg) s = sm(.25, .7, Math.sin(y * 210 + n2 * 2)) * .8; else if (isHead) s = Math.max(sm(.35, .75, Math.sin(Math.abs(z) * 330 + 1.2)) * sm(.02, .045, v) * sm(.05, .0, u - .02), sm(.5, .8, Math.sin(v * 260 + Math.abs(z) * 120)) * sm(.026, .040, Math.abs(z)) * sm(.05, .02, u)); else { s = sm(.15, .65, Math.sin(x * 150 + Math.abs(z) * 60 + (n2 - .5) * 5 + (y - hy) * 30)) * sm(-.055, -.01, y - hy); s = Math.max(s, sm(.012, .004, Math.abs(z)) * sm(.02, .05, y - hy)); }
      c.lerp(dark, s * .82);
    } else if (B.pat === 'spot') {
      const q = 48, cx = x * q, cy = y * q + 7, cz = z * q; let best = 9, X = Math.floor(cx), Y = Math.floor(cy), Z = Math.floor(cz); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = X + i, b = Y + j, e = Z + k; best = Math.min(best, Math.hypot((a + hash(a, b, e) - cx) * .75, b + hash(b, e, a) - cy, e + hash(e, a, b) - cz)); }
      const ring = isHead || leg || tail ? sm(.36, .24, best) : sm(.46, .38, best) * (1 - .72 * sm(.25, .12, best)); c.lerp(dark, ring * .92);
      if (tail) c.lerp(dark, sm(.2, .6, Math.sin(x * 170)) * .7);
    } else if (B.pat === 'point') { const face = isHead ? sm(.030, .052, u + n * .008) * sm(.050, .010, v) : 0, e = Math.max(face, leg ? sm(.115 * B.leg, .035, y) : 0, tail ? sm(-.17, -.24, x) : 0); c.lerp(dark, e * .92); }
    else if (B.pat === 'skin') { c.lerp(dark, .35 * sm(.45, .75, Math.sin(x * 260 + n2 * 9) * .5 + .5) * (isHead || tail ? .6 : 1)); c.lerp(light, .4 * n2); }
    if (B.chest) { const w = Math.max(!isHead && !leg && !tail ? sm(.004, -.034, y - hy + Math.max(0, x - .05) * -.5) : 0, isHead ? sm(.046, .058, u) * sm(.014, -.004, v) : 0, isHead ? sm(-.016, -.03, v) : 0, bone === 'neck' ? sm(.03, -.01, y - J.neck.y) : 0, leg ? sm(.040, .022, y + n * .008) : 0); if (B.pat !== 'point' || B.id === 'ragdoll') c.lerp(light, w * .95); }
    if (isHead) L = u > .04 * B.head ? .28 : .62; else if (paw) L = .35; else if (leg) L = .6; else if (tail) L = 1.15; else if (bone === 'neck' || bone === 'chest') L = 1.15;
    if (isHead && u > .015) { const H = B.head * 1.2, { c: q, d, out } = eyeAt(B, z < 0 ? -1 : 1), p = V(u, v, z).sub(q), a = p.dot(out) / (.0192 * H), b = (p.y - d.y * p.dot(d)) / (.018 * H), r = Math.hypot(a, b); L *= .5 + .5 * sm(1.05, 1.7, r); L = Math.min(L, .5 + sm(1.0, 1.5, r)); if (B.pat === 'tabby' || B.pat === 'spot') c.lerp(light, .55 * sm(1.75, 1.15, r)); }
    c.offsetHSL(0, 0, (n - .5) * .05); return [c, L];
  }
  // 眼睛：貼著頭部表面的一片曲面，杏眼輪廓、虹膜、豎瞳、眼線都在著色器裡畫，眨眼時輪廓合起來
  function eyeMat(B) {
    const U = { open: { value: 1 }, dil: { value: .45 }, ang: { value: 0 }, look: { value: new THREE.Vector2(-.07, .02) }, iris: { value: C(B.eye) }, line: { value: C(B.pat === 'skin' ? '#4a2722' : '#140d0a') } };
    const m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .5, clearcoat: .5, clearcoatRoughness: .06, envMapIntensity: .22 }); m.userData.U = U;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 eye;varying vec2 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=eye;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vE;uniform float open,dil,ang;uniform vec2 look;uniform vec3 iris,line;vec3 eGlow;
float eH(float n){return fract(sin(n*91.7)*4375.5);}float eN(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(eH(i),eH(i+1.),f);}
float eUp(float x){float k=max(0.,1.-x*x);return mix(-.22*k,.90*pow(k,.62)*(1.-ang*.42*smoothstep(.75,-.85,x)),open);}
float eLo(float x){float k=max(0.,1.-x*x);return mix(-.22*k,-.80*pow(k,.80),open);}`).replace('#include <color_fragment>', `
vec2 e=mat2(.978,-.208,.208,.978)*vE;float u0=eUp(e.x),l0=eLo(e.x),su=(eUp(e.x+.02)-eUp(e.x-.02))*25.,sl=(eLo(e.x+.02)-eLo(e.x-.02))*25.;
float du=(u0-e.y)/sqrt(1.+su*su),dl=(e.y-l0)/sqrt(1.+sl*sl),d=min(du,dl);if(d<-.075||abs(e.x)>1.06)discard;
vec2 p=vE-look;float r=length(p),a=atan(p.y,p.x);float fib=eN(a*13.+40.)*.5+eN(a*31.+90.)*.3+eN(a*67.+200.)*.2;
vec3 col=iris*mix(1.05,.50,smoothstep(.25,.95,r))*(.72+.5*fib);col=mix(col,iris.gbr*.25+iris*.9+vec3(.05,.07,.0),smoothstep(.5,.25,r)*.35);col*=1.+.55*smoothstep(.1,-.75,p.y);col*=1.-.80*smoothstep(.80,1.02,r);
float w=.09+.50*dil,h=.66+.02*dil,q=length(vec2(p.x/w,p.y/h));q=mix(abs(p.x)/w+p.y*p.y/(h*h),q,smoothstep(.15,.7,dil));float aa=fwidth(q)+.05;col=mix(vec3(.004,.003,.004),col,smoothstep(1.-aa,1.+aa,q));
col*=mix(.42,1.,smoothstep(.05,.48,du));col=mix(line*.6,col,smoothstep(.05,.10,d));
float g1=smoothstep(.17,.12,length((vE-vec2(GX,.36))*vec2(1.,.85))),g2=smoothstep(.09,.05,length(vE-vec2(-GX*.9,-.30)))*.45;eGlow=(col*.12+vec3(1.,.98,.94)*(g1*1.1+g2))*smoothstep(.06,.12,d);diffuseColor.rgb=col;`.replaceAll('GX', '(' + m.userData.gx + ')')).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=eGlow;'); };
    m.customProgramCacheKey = () => 'eye' + m.userData.gx; return m;
  }

  class Cat {
    constructor(B, kg, opt = {}) {
      this.B = B; this.group = new THREE.Group(); const [k0, k1, k2] = B.kg, f = kg <= k1 ? .72 + .28 * (kg - k0) / (k1 - k0) : 1 + .75 * (kg - k1) / (k2 - k1); this.fat = f; this.scale = Math.cbrt(k1 / 4.6); this.group.scale.setScalar(this.scale);
      const J = this.J = skeleton(B, f), pr = prims(B, J, f), h = opt.cell || .005, S = surface(pr, h), N = S.pos.length / 3;
      const nor = new Float32Array(N * 3), col = new Float32Array(N * 3), len = new Float32Array(N), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), W = new Float32Array(BONES.length);
      const field = this.field = (x, y, z) => { let s = .05; for (const p of pr) { const d = dist(p, x, y, z), e = Math.max(p.k - Math.abs(s - d), 0) / p.k; s = Math.min(s, d) - e * e * p.k * .25; } return s; };
      for (let i = 0; i < N; i++) {
        const x = S.pos[i * 3], y = S.pos[i * 3 + 1], z = S.pos[i * 3 + 2], e = .0025; let a = field(x + e, y, z) - field(x - e, y, z), b = field(x, y + e, z) - field(x, y - e, z), c = field(x, y, z + e) - field(x, y, z - e), l = Math.hypot(a, b, c) || 1; nor.set([a / l, b / l, c / l], i * 3);
        W.fill(0); for (const p of pr) W[p.bone] = Math.max(W[p.bone], Math.exp(-Math.max(0, dist(p, x, y, z) + .004) / .0085)); const o = [...W.keys()].sort((p, q) => W[q] - W[p]).slice(0, 4), t = o.reduce((s, q) => s + W[q], 0) || 1; o.forEach((q, j) => { si[i * 4 + j] = q; sw[i * 4 + j] = W[q] / t; });
        const [cc, L] = paint(B, J, x, y, z, BONES[o[0]], W); cc.toArray(col, i * 3); len[i] = L;
      }
      const geo = this.geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('furLen', new THREE.BufferAttribute(len, 1)); geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); geo.setIndex(S.tri);
      const bones = BONES.map(n => { const b = new THREE.Bone(); b.name = n; return b; }); this.b = Object.fromEntries(BONES.map((n, i) => [n, bones[i]])); BONES.forEach(n => { const p = PARENT[n]; if (p) { this.b[p].add(this.b[n]); this.b[n].position.copy(J[n]).sub(J[p]); } else this.b[n].position.copy(J[n]); });
      this.group.add(this.b.hips); this.group.updateMatrixWorld(true); const inv = BONES.map(n => new THREE.Matrix4().makeTranslation(-J[n].x, -J[n].y, -J[n].z)); const sk = this.sk = new THREE.Skeleton(bones, inv);
      const skin = B.pat === 'skin', body = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: skin ? .55 : .95, sheen: skin ? .5 : 0, sheenRoughness: .5, sheenColor: C('#ffd8c8') });
      if (B.fur) body.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.42;'); };
      const add = (mat, order) => { const m = new THREE.SkinnedMesh(geo, mat); m.bind(sk, new THREE.Matrix4()); m.frustumCulled = false; m.renderOrder = order; this.group.add(m); return m; };
      const main = add(body, 0); main.castShadow = main.receiveShadow = true; this.wind = { value: V(0, 0, 0) }; this.shells = [];
      const NS = B.fur ? opt.shells || 14 : 0;
      for (let i = 1; i <= NS; i++) { const u = i / NS, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), wind = this.wind;
        m.onBeforeCompile = s => { s.uniforms.wind = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float furLen;uniform vec3 wind;varying vec3 vP;varying vec3 vVN;').replace('#include <begin_vertex>', `vP=position;vec3 transformed=position+normal*furLen*${(B.fur * u).toFixed(5)}+(vec3(-.55,-.35,0.)+wind)*furLen*${(B.fur * u * u * .8).toFixed(5)};`);
          s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <color_fragment>', `#include <color_fragment>\nvec3 q=vP*${B.fur > .015 ? '720.' : '980.'};float w=max(length(fwidth(q))*.6-.35,0.);float n=mix(n3(q),.5,clamp(w,0.,.75))*.78+n3(vP*170.)*.22;if(n<${(.20 + .52 * Math.pow(u, .8)).toFixed(3)})discard;diffuseColor.rgb*=${(.50 + .62 * u).toFixed(3)}*(.86+.28*n3(vP*300.));`); };
        m.customProgramCacheKey = () => B.id + 's' + i + '/' + NS; const s = add(m, i); s.receiveShadow = true; this.shells.push(s); }
      this.face(B, f); this.pose = null;
    }
    face(B) {
      const H = B.head * 1.2, h = this.b.head, skin = B.pat === 'skin', furC = C(B.pat === 'point' ? B.dark : B.base), mat = (c, r = .6, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r }, o)), put = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x * H, y * H, z * H); o.castShadow = true; h.add(o); return o; };
      this.eyes = []; const off = (B.fur || 0) * .26, eo = (B.fur || 0) * .15 + .0005, J = this.J, EW = .0192 * H, EH = .0180 * H;
      for (const s of [-1, 1]) {
        const { c, d, out } = eyeAt(B, s), up = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), n = 18, P = [], E = [], I = [], hit = (y, z) => { const p = V(J.head.x, J.head.y, 0).add(c).addScaledVector(out, z).addScaledVector(up, y).addScaledVector(d, .05); for (let k = 0; k < 40; k++) { const f = this.field(p.x, p.y, p.z) - eo; if (f < 1e-5) break; p.addScaledVector(d, -f * .9); } return p.sub(J.head); };
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * 1.12, y = (j / n * 2 - 1) * 1.12, p = hit(y * EH, x * EW).addScaledVector(d, .0034 * H * Math.max(0, 1 - (x * x + y * y) * .8)); P.push(p.x, p.y, p.z); E.push(x, y); }
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, q = a + n + 1; s < 0 ? I.push(a, b, q, b, q + 1, q) : I.push(a, q, b, b, q, q + 1); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('eye', new THREE.Float32BufferAttribute(E, 2)); g.setIndex(I); g.computeVertexNormals(); const m = eyeMat(B); m.side = THREE.DoubleSide; m.userData.gx = (s * .24).toFixed(2); h.add(new THREE.Mesh(g, m)); this.eyes.push({ U: m.userData.U, s });
      }
      const nose = put(new THREE.SphereGeometry(.0072 * H, 16, 12), mat(B.nose, .35, { clearcoat: .5 }), (.0765 * H + off) / H, -.0035, 0); nose.scale.set(.6, .72, 1.05);
      const mm = mat('#3a2019', .8), tube = (pts, r) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p[0] * H + off * .9, p[1] * H, p[2] * H))), 12, r * H, 5), mm); h.add(m); return m; }; tube([[.0775, -.008, 0], [.0775, -.0145, 0]], .0007); for (const s of [-1, 1]) tube([[.0775, -.0145, 0], [.0765, -.0195, s * .005], [.0725, -.0185, s * .0125]], .0008);
      this.mouth = put(new THREE.SphereGeometry(.0085 * H, 16, 12), mat('#4a1518', .6), (.0690 * H + off) / H, -.0215, 0); this.mouth.scale.set(.7, .01, .9);
      const wm = new THREE.MeshBasicMaterial({ color: B.id === 'sphynx' ? '#c9a79a' : '#f6f1e8' }); if (B.id !== 'sphynx') for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (i - 2) * .16, c = new THREE.CatmullRomCurve3([V(.066, -.012 + (i - 2) * .0025, s * .015), V(.070, -.012 + a * .035, s * .045), V(.052, -.018 + a * .075, s * .085)].map(p => p.multiplyScalar(H))); h.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, .00032, 3), wm)); }
      const e = B.ear, cup = new THREE.BufferGeometry(), P = [], U = [], I = [], nu = 12, nv = 10; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, t = i / nu * 2 - 1, w = .0225 * Math.pow(1 - v, .72) * (1 + .15 * v) + .0012; P.push(-.010 * (1 - t * t) * (1 - v) * 1.25, v * .050 * e, t * w * (.75 + .25 * e)); U.push(i / nu, v); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } cup.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cup.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); cup.setIndex(I); cup.computeVertexNormals();
      this.ears = []; const inn = C('#d99a8c').lerp(C(skin ? B.base : B.pat === 'point' ? B.dark : B.light), .35); for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(.002 * H, .043 * H, s * .031 * H); g.rotation.set(s * .34, -s * .42, .02); g.scale.setScalar(H); const o = new THREE.Mesh(cup, mat(furC, .95, { side: THREE.DoubleSide })), i = new THREE.Mesh(cup, mat(inn, .8, { side: THREE.DoubleSide })); i.scale.set(.6, .88, .8); i.position.set(.0028, .001, 0); o.castShadow = true; g.add(o, i); h.add(g); this.ears.push({ g, s }); }
      // 紅圍巾
      const cc = V(J.neck.x + .010, J.neck.y + .008, 0), fr = V(.74, -.67, 0), pts = [], fo = (B.fur || 0) * .8 + .001; let front; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, d = V(fr.x * Math.cos(a), fr.y * Math.cos(a), Math.sin(a)), p = cc.clone(); for (let k = 0; k < 40; k++) { const f = this.field(p.x, p.y, p.z) - fo; if (f > -1e-4) break; p.addScaledVector(d, Math.min(-f, .02)); } pts.push(p.sub(J.neck)); } front = pts[0];
      const col = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 90, .0044, 10, true), mat('#b3202c', .6, { sheen: 1, sheenColor: C('#7a1c20') })); col.castShadow = true; this.b.neck.add(col); const bell = new THREE.Mesh(new THREE.SphereGeometry(.0095, 18, 14), mat('#e2b13c', .22, { metalness: 1 })); bell.position.set(front.x + .007, front.y - .010, 0); bell.castShadow = true; this.b.neck.add(bell);
    }
    // 姿勢：root{y,pitch}、脊椎角度、頭、四腳落點（身體座標，相對站姿的位移）、尾巴
    apply(p, t = 0) {
      const b = this.b, J = this.J, g = (k, d = 0) => p[k] === undefined ? d : p[k]; b.hips.position.set(J.hips.x + g('hx'), J.hips.y + g('hy'), 0); b.hips.rotation.set(g('roll'), 0, g('hips')); b.spine.rotation.z = g('spine'); b.spine.rotation.y = g('bend'); b.chest.rotation.z = g('chest'); b.neck.rotation.z = g('neck'); b.neck.rotation.y = g('yaw') * .45; b.head.rotation.set(g('tilt'), g('yaw') * .55, g('head'));
      const M = new THREE.Matrix4(), chain = n => { M.identity(); const s = []; for (let o = b[n]; o && o !== this.group; o = o.parent) s.unshift(o); for (const o of s) { o.updateMatrix(); M.multiply(o.matrix); } return M; }, ang = m => Math.atan2(m.elements[1], m.elements[0]);
      for (const k of ['FL', 'FR', 'HL', 'HR']) {
        const F = k[0] === 'F', par = chain(F ? 'chest' : 'hips').clone(), o = V().copy(b[k + 1].position).applyMatrix4(par), A = J[k + 1], K = J[k + 2], E = J[k + 3], L1 = Math.hypot(K.x - A.x, K.y - A.y), L2 = Math.hypot(E.x - K.x, E.y - K.y), d = p[k] || [0, 0, 0], tx = E.x + d[0] - o.x, ty = E.y + d[1] - o.y, D = clamp(Math.hypot(tx, ty), Math.abs(L1 - L2) + .002, L1 + L2 - .0015), a = Math.atan2(ty, tx), al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), dir = F ? -1 : 1, a1 = a + dir * al, kx = L1 * Math.cos(a1), ky = L1 * Math.sin(a1), a2 = Math.atan2(D * Math.sin(a) - ky, D * Math.cos(a) - kx), r0 = ang(par), b1 = Math.atan2(K.y - A.y, K.x - A.x), b2 = Math.atan2(E.y - K.y, E.x - K.x);
        const w1 = a1 - b1, w2 = a2 - b2; b[k + 1].rotation.set((F ? 1 : 1) * (d[3] || 0) * (k[1] === 'L' ? -1 : 1), 0, w1 - r0); b[k + 2].rotation.z = w2 - w1; b[k + 3].rotation.z = (d[2] || 0) - w2;
      }
      const T = p.tail || [0, 0]; for (let i = 0; i < 6; i++) { b['t' + i].rotation.z = (i ? 0 : T[0]) - T[1] * (i ? 1 : 0) - (i ? 0 : g('hips') * (p.tailFree ? 0 : 1)); b['t' + i].rotation.y = Math.sin(t * g('wagS', 2.2) - i * .7) * g('wag', .12) * (.4 + i * .25); }
      const sq = g('squint', .12), dil = g('pupil', .6), bl = Math.max(g('blink'), (t % 4.3) < .11 ? 1 : 0); for (const e of this.eyes) { e.U.open.value = clamp((1 - clamp(sq - .12, -.12, 1) * .95) * (1 - bl), 0, 1.06); e.U.dil.value = clamp(dil, 0, 1); e.U.ang.value = g('angry'); }
      for (const e of this.ears) e.g.rotation.set(e.s * (.34 + g('earBack') * .45), -e.s * (.42 + g('earBack') * .45), .02 + g('earBack') * .30); this.mouth.scale.y = .01 + g('mouth') * .8; this.mouth.position.y = (-.0195 - g('mouth') * .0045) * this.B.head * 1.2;
      this.group.updateMatrixWorld(true);
    }
    dispose() { this.group.traverse(o => { o.geometry && o.geometry.dispose(); o.material && (o.material.map && o.material.map.dispose(), o.material.dispose()); }); this.sk.dispose(); }
  }
  const P0 = { FL: [0, 0, 0], FR: [0, 0, 0], HL: [0, 0, 0], HR: [0, 0, 0] }, mix = (a, b, u) => { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; r[k] = Array.isArray(x) || Array.isArray(y) ? [0, 1, 2, 3].map(i => ((x || [])[i] || 0) + (((y || [])[i] || 0) - ((x || [])[i] || 0)) * u) : (x ?? (k === 'pupil' ? .6 : k === 'squint' ? .12 : 0)) + ((y ?? (k === 'pupil' ? .6 : k === 'squint' ? .12 : 0)) - (x ?? (k === 'pupil' ? .6 : k === 'squint' ? .12 : 0))) * u; } return r; };
  const seat = (L, o) => { const p = Math.asin(clamp((.205 * L - .062) / .23, .05, .9)); return { hips: p * .85, hy: .066 - .205 * L, hx: .02, spine: p * .1, chest: p * .05, neck: -p * .35, head: -p * .62, FL: [-.012, 0, 0], FR: [.002, 0, 0], HL: [.055, -.045 * L, 1.25], HR: [.055, -.045 * L, 1.25], tail: [.55, .02], tailFree: 1, wag: .22, ...o }; };
  const POSES = {
    stand: L => ({ ...P0, tail: [-.9, -.28] }),
    sit: L => seat(L, {}),
    crouch: L => ({ hy: -.045 * L, hips: -.10, spine: -.02, chest: -.10, neck: -.02, head: .22, FL: [.045, 0, 0], FR: [.02, 0, 0], HL: [.02, 0, 0], HR: [.035, 0, 0], tail: [.1, -.02], wag: .28, wagS: 9, pupil: 1, squint: .22, angry: 1, earBack: .25 }),
    leap: L => ({ hips: .10, spine: .06, chest: .05, neck: -.30, head: -.42, yaw: -.35, FL: [.145, .12, 1.1, .16], FR: [.135, .135, 1.1, .16], HL: [-.12, .035, -1.1], HR: [-.13, .03, -1.1], tail: [.1, -.05], pupil: 1, squint: -.05, mouth: .8, earBack: .7 }),
    cling: L => ({ hips: .04, chest: .02, neck: -.30, head: -.48, yaw: -.75, FL: [.075, .02, .9, .30], FR: [.09, .015, .9, .30], HL: [.05, .02, .6, .22], HR: [.03, .02, .6, .22], tail: [-.3, .10], wag: .3, wagS: 5, pupil: 1, squint: -.05, earBack: .5, mouth: .4 }),
    proud: L => seat(L, { chest: .12, head: -.36, tail: [.55, .05], wag: .25, wagS: 3, squint: .5, pupil: .2 })
  };
  function gait(L, ph, amp) { const s = Math.sin, q = (o, r, l) => { const a = ph + o; return [r * Math.cos(a), Math.max(0, s(a)) * l, -.5 * Math.max(0, s(a))]; }, A = .055 * amp * (.6 + .4 * L), l = .045 * amp * L, st = amp > 1.2; return { hy: .010 * amp * s(ph * (st ? 1 : 2)), hips: st ? .16 * s(ph + .6) : 0, spine: st ? -.20 * s(ph + .3) : 0, chest: st ? -.14 * s(ph) : 0, neck: st ? .12 * s(ph + .4) : 0, head: st ? .10 : 0, FL: q(0, A * 1.2, l), FR: q(st ? .55 : Math.PI, A * 1.2, l), HL: q(st ? Math.PI : Math.PI / 2 * 3, A * 1.15, l), HR: q(st ? Math.PI + .5 : Math.PI / 2, A * 1.15, l), tail: [st ? -.1 : -.7, st ? -.03 : -.2], wag: .15, pupil: st ? 1 : .5, angry: st ? 1 : 0, earBack: st ? .5 : 0 }; }
  return { BREEDS, Cat, POSES, mix, gait };
};
