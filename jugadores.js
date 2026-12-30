// Goles de cada jugador antes de una fecha y probabilidad de que marque.
// Parte de los goles del equipo que son suyos, aplicada a los goles que se esperan del equipo.
(function (root) {
  const C = 5; // goles "de otros" añadidos: frena las conclusiones con pocos goles
  function scorers(goals, dateOf, team, before) {
    const p = {}; let total = 0;
    for (const m of goals) {
      const i = m.h === team ? 0 : m.a === team ? 1 : -1; if (i < 0 || dateOf(m) >= before) continue;
      const seen = new Set();
      for (const [n, t] of m.g[i]) { total++; if (t.includes('(pp)')) continue; const o = p[n] ||= { n, g: 0, pen: 0, m: 0 }; o.g++; if (t.includes('(gp)')) o.pen++; if (!seen.has(n)) { o.m++; seen.add(n); } }
    }
    return { total, list: Object.values(p).sort((a, b) => b.g - a.g || a.pen - b.pen) };
  }
  const prob = (lambda, g, total, c = C) => 1 - Math.exp(-lambda * g / (total + c));
  const api = { scorers, prob };
  if (typeof module !== 'undefined') module.exports = api; else root.Jugadores = api;
})(this);
