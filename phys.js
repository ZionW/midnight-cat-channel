// 翻倒力學：腳架當剛體，繞受推側的支撐邊翻轉，不打滑；貓撲上後抓住不放（完全非彈性）。
// 單位 mm、kg、s。標準樹的尺寸和 RhinoFEM 分析的那棵相同。
(function (root) {
  const g = 9.81, STEEL = 7850e-9, tube = (d, t) => Math.PI / 4 * (d * d - (d - 2 * t) ** 2);
  // H 樹幹頂、z0 最低枝高、R0/R1 最低/最高枝長、leg 支腳長、orn 每枝吊飾重量(N)、ballast 底座配重 kg
  const TREES = [
    { id: 'mini', name: '窗邊小樹', note: '90 公分，誰都想欺負它', H: 900, z0: 230, R0: 290, R1: 70, tiers: 6, per: 6, d: 20, t: 1.5, leg: 210, legz: 90, orn: .5, top: 1, ballast: 0 },
    { id: 'slim', name: '鉛筆瘦樹', note: '又高又窄，重心也高', H: 1900, z0: 360, R0: 330, R1: 90, tiers: 10, per: 6, d: 32, t: 2, leg: 330, legz: 150, orn: .7, top: 2, ballast: 1 },
    { id: 'std', name: '經典鐵腳樹', note: '骨架用 RhinoFEM 分析過', H: 1700, z0: 380, R0: 520, R1: 130, tiers: 9, per: 6, d: 32, t: 2, leg: 380, legz: 160, orn: 1, top: 2, ballast: 0, fem: true },
    { id: 'fir', name: '真冷杉水盆座', note: '底座裝滿水，下盤很穩', H: 2100, z0: 420, R0: 640, R1: 120, tiers: 11, per: 7, d: 76, t: 38, rho: 520e-9, leg: 400, legz: 120, orn: 1.2, top: 2, ballast: 8, basin: true },
    { id: 'giant', name: '飯店大廳巨樹', note: '3 公尺高的大魔王', H: 2900, z0: 520, R0: 860, R1: 150, tiers: 14, per: 8, d: 50, t: 2, leg: 480, legz: 200, orn: .9, top: 4, ballast: 4 }
  ];
  function build(T) {
    const P = [], b = T.leg * Math.SQRT1_2, seg = (x0, z0, x1, z1, L, A, rho) => { for (let i = 0; i < 40; i++) { const s = (i + .5) / 40; P.push([x0 + (x1 - x0) * s, z0 + (z1 - z0) * s, rho * A * L / 40]); } };
    seg(0, 60, 0, T.H, T.H - 60, tube(T.d, T.t), T.rho || STEEL);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 2 * i + Math.PI / 4; seg(0, T.legz, T.leg * Math.cos(a), 0, Math.hypot(T.leg, T.legz), tube(20, 2), STEEL); }
    for (let t = 0; t < T.tiers; t++) {
      const f = t / (T.tiers - 1), z = T.z0 + f * (T.H - 150 - T.z0), L = T.R0 + f * (T.R1 - T.R0);
      for (let i = 0; i < T.per; i++) { const a = 2 * Math.PI * i / T.per + (t % 2) * Math.PI / T.per, x = L * .985 * Math.cos(a), y = L * .985 * Math.sin(a), q = z - .17 * L; seg(0, z, x, q, Math.hypot(x, y, z - q), Math.PI / 4 * 25, STEEL); P.push([x, q, T.orn / g]); }
    }
    P.push([0, T.H, T.top / g]); if (T.ballast) P.push([0, 70, T.ballast]);
    const M = P.reduce((s, p) => s + p[2], 0), X = P.reduce((s, p) => s + p[0] * p[2], 0) / M, Z = P.reduce((s, p) => s + p[1] * p[2], 0) / M;
    const I = P.reduce((s, p) => s + p[2] * ((p[0] - b) ** 2 + p[1] ** 2), 0) * 1e-6;
    const tipz = T.z0 - .17 * T.R0;
    return Object.assign({}, T, { b, M, X, Z, I, touch: Math.atan2(tipz, T.R0 * .985 - b), radius: h => T.R0 + Math.min(1, Math.max(0, (h - T.z0) / (T.H - 150 - T.z0))) * (T.R1 - T.R0) });
  }
  const gripX = (T, h) => -.77 * T.radius(h);
  const push = (T, h) => T.M * g * (T.b - T.X) / h;             // 慢慢推倒所需的力 N
  function sys(T, mc, h) { const cx = gripX(T, h), m = T.M + mc, x = (T.M * T.X + mc * cx) / m, z = (T.M * T.Z + mc * h) / m; return { m, x, z, cx, J: s => T.I + mc * ((cx - s * T.b) ** 2 + h * h) * 1e-6 }; }
  function vcrit(T, mc, h) { const s = sys(T, mc, h), r = Math.hypot(s.x - T.b, s.z); return Math.sqrt(2 * s.m * g * (r - s.z) * 1e-3 * s.J(1)) / (mc * h * 1e-3); }
  const balance = (T, mc, h) => { const s = sys(T, mc, h); return Math.atan2(T.b - s.x, s.z); };
  // 撲上瞬間起的傾角序列（每 1/fps 秒一值）。樹枝著地後的落定是動畫，不是計算。
  function run(T, mc, h, v, fps = 120, tEnd = 6, dt = 5e-4) {
    const s = sys(T, mc, h), out = [], every = Math.round(1 / fps / dt), rest = 84 * Math.PI / 180; let th = 0, w = mc * v * h * 1e-3 / s.J(1), hit = null, max = 0;
    for (let k = 0; k * dt < tEnd; k++) {
      if (k % every === 0) out.push(th);
      const sg = th > 0 || (th === 0 && w > 0) ? 1 : -1, a = Math.abs(th), x = (sg > 0 ? s.x - T.b : -(T.b + s.x)) * 1e-3;
      let acc = sg * s.m * g * (s.z * 1e-3 * Math.sin(a) + x * Math.cos(a)) / s.J(sg);
      if (a > T.touch) { if (hit === null) hit = k * dt; acc = sg * (rest - a) * 60 - w * 7; }
      w += acc * dt; let nt = th + w * dt;
      if (th !== 0 && nt * th < 0) { w *= .5; nt = 0; if (Math.abs(w) < .05) { while (out.length < tEnd * fps) out.push(0); break; } }
      th = nt; if (hit === null) max = Math.max(max, th);
    }
    return { th: out, fps, hit, max, fell: hit !== null, back: hit !== null && th < 0 };   // back：貓太重，把樹往自己這邊拉倒
  }
  const API = { TREES: TREES.map(build), push, vcrit, run, balance, gripX, g };
  if (typeof module !== 'undefined') module.exports = API; else root.PHYS = API;
})(this);
