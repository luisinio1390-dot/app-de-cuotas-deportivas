// Motor estadístico. Lo usan la página y la prueba histórica (prueba.js).
(function (root) {
  const DAY = 864e5;
  const ts = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

  // Fuerza a favor y en contra de cada equipo para una estadística (goles, córners...).
  // Cada partido pesa menos cuanto más antiguo es. Con pocos partidos, el equipo
  // se acerca a la media de su división (k = partidos "de media" añadidos).
  function fit(rows, key, day, { half = 400, k = 5, div = {}, iter = 40 } = {}) {
    const t0 = ts(day), H = 'h' + key, A = 'a' + key, ms = [];
    for (const r of rows) {
      if (r[H] == null || r[A] == null) continue;
      const age = (t0 - ts(r.d)) / DAY;
      if (age <= 0 || age > 1100) continue;
      ms.push([r.h, r.a, r[H], r[A], Math.pow(0.5, age / half)]);
    }
    if (ms.length < 40) return null;
    const teams = new Set(Object.keys(div));
    let sw = 0, sh = 0, sa = 0;
    for (const m of ms) { teams.add(m[0]); teams.add(m[1]); sw += m[4]; sh += m[4] * m[2]; sa += m[4] * m[3]; }
    let mh = sh / sw, ma = sa / sw;
    const cats = [...new Set(Object.values(div))], att = {}, def = {}; for (const t of teams) att[t] = def[t] = 1;
    const mean = (o, d) => { let s = 0, n = 0; for (const t of teams) if (div[t] === d) { s += o[t]; n++; } return n ? s / n : 1; };
    for (let i = 0; i < iter; i++) {
      for (const [mine, other, fa] of [[att, def, 1], [def, att, 0]]) {
        const num = {}, den = {}; for (const t of teams) num[t] = den[t] = 0;
        for (const [h, a, x, y, w] of ms) {
          if (fa) { num[h] += w * x; den[h] += w * mh * other[a]; num[a] += w * y; den[a] += w * ma * other[h]; }
          else { num[h] += w * y; den[h] += w * ma * other[a]; num[a] += w * x; den[a] += w * mh * other[h]; }
        }
        const pm = {}; for (const x of cats) pm[x] = mean(mine, x); const g = (mh + ma) / 2;
        for (const t of teams) { const p = pm[div[t]] || 1; mine[t] = (num[t] + k * g * p) / (den[t] + k * g); }
      }
      let eh = 0, ea = 0;
      for (const [h, a, , , w] of ms) { eh += w * att[h] * def[a]; ea += w * att[a] * def[h]; }
      mh = sh / eh; ma = sa / ea;
    }
    // Dispersión del total: 1 = Poisson; más de 1 = más variable
    let chi = 0;
    for (const [h, a, x, y, w] of ms) { const e = mh * att[h] * def[a] + ma * att[a] * def[h]; chi += w * (x + y - e) ** 2 / e; }
    return { att, def, mh, ma, disp: Math.max(1, chi / sw), n: ms.length };
  }
  const rate = (f, h, a) => [f.mh * (f.att[h] ?? 1) * (f.def[a] ?? 1), f.ma * (f.att[a] ?? 1) * (f.def[h] ?? 1)];

  function pois(l, n) { const p = [Math.exp(-l)]; for (let i = 1; i <= n; i++) p[i] = p[i - 1] * l / i; return p; }

  // Matriz de marcadores: Poisson con la corrección de Dixon y Coles para 0-0, 1-0, 0-1 y 1-1
  function scores(lh, la, rho = -0.06, n = 10) {
    const p = pois(lh, n), q = pois(la, n), m = []; let s = 0;
    for (let i = 0; i <= n; i++) { m[i] = []; for (let j = 0; j <= n; j++) {
      let c = 1;
      if (i === 0 && j === 0) c = 1 - lh * la * rho; else if (i === 0 && j === 1) c = 1 + lh * rho;
      else if (i === 1 && j === 0) c = 1 + la * rho; else if (i === 1 && j === 1) c = 1 - rho;
      s += m[i][j] = Math.max(0, p[i] * q[j] * c);
    } }
    for (const r of m) for (let j = 0; j <= n; j++) r[j] /= s;
    return m;
  }
  const sum = (m, f) => { let s = 0; m.forEach((r, i) => r.forEach((p, j) => { if (f(i, j)) s += p; })); return s; };

  function goals(f, h, a) {
    const [lh, la] = rate(f, h, a), m = scores(lh, la), S = g => sum(m, g);
    const top = []; m.forEach((r, i) => r.forEach((p, j) => top.push([i, j, p]))); top.sort((x, y) => y[2] - x[2]);
    const over = {}; for (const l of [0.5, 1.5, 2.5, 3.5, 4.5]) over[l] = S((i, j) => i + j > l);
    return { lh, la, h: S((i, j) => i > j), d: S((i, j) => i === j), a: S((i, j) => i < j), btts: S((i, j) => i > 0 && j > 0), over, top: top.slice(0, 8), m };
  }
  // P(total > línea): binomial negativa si hay más variación que en una Poisson
  function overTotal(mu, disp, line) {
    let p, acc = 0; const r = disp > 1.01 ? mu / (disp - 1) : 0;
    p = r ? Math.pow(1 / disp, r) : Math.exp(-mu);
    for (let k = 0; k < line; k++) { acc += p; p *= r ? (k + r) / (k + 1) * (1 - 1 / disp) : mu / (k + 1); }
    return Math.min(1, Math.max(0, 1 - acc));
  }
  const api = { fit, rate, goals, overTotal, ts };
  if (typeof module !== 'undefined') module.exports = api; else root.Modelo = api;
})(this);
