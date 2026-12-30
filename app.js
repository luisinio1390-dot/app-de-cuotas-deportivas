{
const $ = s => document.querySelector(s), main = $('#main'), CUR = '2026-27';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nf = (x, d = 2) => x == null || !isFinite(x) ? '–' : x.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = p => Math.round(p * 100) + ' %', odd = p => p < .005 ? '+200' : nf(1 / p);
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const parse = d => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fd = (d, o) => parse(d).toLocaleDateString('es-ES', o);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const LIGAS = { 1: 'Primera División', 2: 'Segunda División', 31: 'Primera Federación, grupo 1', 32: 'Primera Federación, grupo 2', 41: 'Segunda Federación, grupo 1', 42: 'Segunda Federación, grupo 2', 43: 'Segunda Federación, grupo 3', 44: 'Segunda Federación, grupo 4', 45: 'Segunda Federación, grupo 5' };
const tier = l => l > 9 ? Math.floor(l / 10) : l;
let R, T, F, G, FJ, G3, byG = {}, id = {}, liga = +store.get('cj-liga') || 1, jor = {}, last, ref, sort = { k: 'pts', d: -1 }, scope = 'todos';
const NICK = { barcelona: 'barca fcb blaugrana', atletico: 'atleti atm', 'real-madrid': 'madrid rm', athletic: 'bilbao', betis: 'betis', deportivo: 'depor coruna', 'real-sociedad': 'sociedad erreala', 'real-sociedad-b': 'sanse', racing: 'santander', 'celta-b': 'celta b', sporting: 'gijon', oviedo: 'oviedo', leganes: 'lega', rayo: 'vallecano' };

const crest = i => typeof id[i].e === 'number' ? `<span class="c sp" style="background-position:${id[i].e % 12 / 11 * 100}% ${Math.floor(id[i].e / 12) / 10 * 100}%"></span>` : id[i].e ? `<img class="c" src="escudos/${i}.png" alt="">` : `<span class="nc">${esc(id[i].n[0])}</span>`;
const link = r => `#p-${r.h}--${r.a}${r.s === CUR ? '' : '--' + r.s}`;
const cur = l => T.filter(t => t.l === l).sort((a, b) => a.n.localeCompare(b.n, 'es'));

// Sin hora publicada: sábado de esa semana a las 16:00
function when(r) {
  if (r.t || r.hg != null) return { d: r.d, t: r.t, ok: true };
  if (r.d < iso(new Date()) && r.d < ref) return { d: r.d, t: '', ok: false, ap: true };
  const x = parse(r.d); if (x.getDay() === 0) x.setDate(x.getDate() - 1);
  return { d: iso(x), t: '16:00', ok: false };
}
const divOf = (s => { const c = {}; return s2 => c[s2] ||= R.reduce((o, r) => (r.s === s2 && (o[r.h] = tier(r.l), o[r.a] = tier(r.l)), o), {}); })();
const cache = {}, dG = {}, dateG = m => dG[m.h + '|' + m.a];
// Las categorías de la Federación se calculan aparte: menos datos, ajuste más prudente
const POOL = { pro: [r => r.l < 3, {}], f3: [r => r.l > 1, { k: 20, half: 150 }], f4: [r => r.l > 1, { k: 10, half: 200 }], mix: [() => true, { k: 10 }] }, rowsOf = {};
const fit = (key, day, s, h, a) => { const d = divOf(s), x = d[h] || 4, y = d[a] || 4, g = Math.max(x, y) < 3 ? 'pro' : Math.min(x, y) === 1 ? 'mix' : 'f' + Math.max(x, y); return cache[key + day + g] ||= Modelo.fit(rowsOf[g] ||= R.filter(POOL[g][0]), key, day, { div: d, ...POOL[g][1] }); };
const dayOf = r => r.hg != null ? r.d : ref;
const pred = r => { const f = fit('g', dayOf(r), r.s, r.h, r.a); return f && Modelo.goals(f, r.h, r.a); };

const x3 = (p, cls = '', el = 'span', names) => { const v = [p.h, p.d, p.a], m = v.indexOf(Math.max(...v)); return `<div class="x ${cls}">${v.map((q, i) => `<${el} class="${i === m ? 'max' : ''}"><small>${names ? names[i] : '1X2'[i]}</small><b>${pct(q)}</b><small>${cls ? 'cuota ' : ''}${odd(q)}</small></${el}>`).join('')}</div>`; };

function row(r) {
  const w = when(r), p = pred(r), s = r.hg != null;
  return `<a class="m" href="${link(r)}"><time>${fd(w.d, { weekday: 'short', day: 'numeric', month: 'short' })} · ${w.t || ''}${w.ok ? '' : w.ap ? 'aplazado' : ' · orientativo'}</time><div><div class="t">${crest(r.h)}${esc(id[r.h].n)}${s ? `<b>${r.hg}</b>` : ''}</div><div class="t">${crest(r.a)}${esc(id[r.a].n)}${s ? `<b>${r.ag}</b>` : ''}</div></div>${p ? x3(p) : ''}</a>`;
}
const opts = (l, sel) => cur(l).map(t => `<option value="${t.id}"${t.id === sel ? ' selected' : ''}>${esc(t.n)}</option>`).join('');

function vPartidos() {
  const ms = R.filter(r => r.s === CUR && r.l === liga), js = [...new Set(ms.map(r => r.j))].sort((a, b) => a - b), today = iso(new Date());
  if (!jor[liga]) jor[liga] = ms.filter(r => r.hg == null && r.d >= today).sort((a, b) => a.d < b.d ? -1 : 1)[0]?.j ?? js.at(-1);
  const j = jor[liga], i = js.indexOf(j), L = ms.filter(r => r.j === j).sort((a, b) => { const x = when(a), y = when(b); return (x.d + x.t).localeCompare(y.d + y.t); });
  const c = cur(liga);
  main.innerHTML = `<div class="w"><div class="top"><div><h2>Jornada ${j} de ${LIGAS[liga]}</h2><span class="hd">Probabilidad de cada resultado; debajo, su cuota equivalente</span></div><div class="pg"><button id="prev" aria-label="Jornada anterior"${i ? '' : ' disabled'}>‹</button><select id="js" aria-label="Jornada">${js.map(x => `<option${x === j ? ' selected' : ''} value="${x}">Jornada ${x}</option>`).join('')}</select><button id="next" aria-label="Jornada siguiente"${i < js.length - 1 ? '' : ' disabled'}>›</button></div></div>
  <div>${L.map(row).join('')}</div>
  <form class="pick" id="pk" style="margin:26px 0 0"><label>Local<select id="ph">${opts(liga, c[0].id)}</select></label><label>Visitante<select id="pa">${opts(liga, c[1].id)}</select></label><button>Ver partido</button></form></div>`;
  const go = x => { jor[liga] = x; vPartidos(); };
  $('#js').onchange = e => go(+e.target.value); $('#prev').onclick = () => go(js[i - 1]); $('#next').onclick = () => go(js[i + 1]);
  $('#pk').onsubmit = e => { e.preventDefault(); const h = $('#ph').value, a = $('#pa').value; if (h !== a) location.hash = `p-${h}--${a}`; else $('#pa').focus(); };
}

// Partidos de un equipo, vistos desde su lado, antes de una fecha
function side(t, s, before = '9999', w = 'todos') {
  return R.filter(r => r.hg != null && r.s === s && r.d < before && (w !== 'fuera' && r.h === t || w !== 'casa' && r.a === t)).map(r => {
    const H = r.h === t, m = H ? 'h' : 'a', o = H ? 'a' : 'h', v = { r, H, rival: H ? r.a : r.h };
    for (const k of 'gstcfy') { v[k] = r[m + k]; v[k + 'c'] = r[o + k]; }
    v.r2 = r[m + 'r'] || 0;
    v.res = v.g > v.gc ? 'G' : v.g === v.gc ? 'E' : 'P'; return v;
  });
}
const avg = (L, k) => { const x = L.filter(v => v[k] != null); return x.length ? x.reduce((s, v) => s + v[k], 0) / x.length : null; };
const share = (L, f) => L.length ? L.filter(f).length / L.length : null;

const bar = (n, p) => `<div class="b"><span>${n}</span><i style="--p:${p * 100}%"></i><b>${pct(p)}</b><span class="hd">${odd(p)}</span></div>`;
const cmp = (n, a, b, d = 2, f = nf) => { const m = Math.max(a || 0, b || 0) || 1; return `<div class="cmp"><b>${f(a, d)}</b><i style="--p:${(a || 0) / m * 100}%"></i><span>${n}</span><i style="--p:${(b || 0) / m * 100}%"></i><b>${f(b, d)}</b></div>`; };

function vPartido(h, a, s = CUR) {
  let r = R.find(x => x.s === s && x.h === h && x.a === a);
  const known = !!r; r ||= { h, a, s, l: id[h].l };
  const w = known && when(r), P = r.hg != null, day = dayOf(r), g = pred(r), H = esc(id[h].n), A = esc(id[a].n), cross = !known && id[h].l !== id[a].l;
  const before = P ? r.d : '9999', ha = side(h, s, before), aa = side(a, s, before), hc = side(h, s, before, 'casa'), af = side(a, s, before, 'fuera');
  const leg = `<div class="leg"><span>${crest(h)}${H}</span><span>${A}${crest(a)}</span></div>`;
  const block = (k, n, d) => leg + cmp(`${n} a favor<br><small>casa / fuera</small>`, avg(hc, k), avg(af, k), d) + cmp(`${n} en contra<br><small>casa / fuera</small>`, avg(hc, k + 'c'), avg(af, k + 'c'), d) + cmp(`${n} a favor<br><small>toda la liga</small>`, avg(ha, k), avg(aa, k), d) + cmp(`${n} en contra<br><small>toda la liga</small>`, avg(ha, k + 'c'), avg(aa, k + 'c'), d);
  const lines = (k, L, n) => { const f = fit(k, day, s, h, a); if (!f) return ''; const [x, y] = Modelo.rate(f, h, a); return `<div><h3>Total esperado: ${nf(x + y, 1)}</h3><p class="hd">${H} ${nf(x, 1)} · ${A} ${nf(y, 1)}</p><div class="b hd"><span>${n}</span><span></span><b>Prob.</b><span>Cuota</span></div>${L.map(l => bar('Más de ' + nf(l, 1), Modelo.overTotal(x + y, f.disp, l))).join('')}</div>`; };
  const streak = (L, f) => { let n = 0; for (let i = L.length - 1; i >= 0 && f(L[i]); i--) n++; return n; };
  const form = (t, all, loc, n) => `<div><h3 style="display:flex;gap:8px;align-items:center">${crest(t)}${esc(id[t].n)}</h3><p class="hd">Últimos ${Math.min(10, all.length)} de liga, el más reciente a la derecha</p><div class="run">${all.slice(-10).map(v => `<a class="${v.res}" href="${link(v.r)}" title="${esc(id[v.r.h].n)} ${v.r.hg}-${v.r.ag} ${esc(id[v.r.a].n)}">${v.res}</a>`).join('')}</div>${[['Seguidos ganando', v => v.res === 'G'], ['Seguidos sin perder', v => v.res !== 'P'], ['Seguidos sin ganar', v => v.res !== 'G'], ['Seguidos marcando', v => v.g > 0], ['Seguidos con la portería a cero', v => v.gc === 0], ['Seguidos con más de 2,5 goles', v => v.g + v.gc > 2.5]].map(([x, f]) => `<div class="fact"><span>${x}</span><b>${streak(all, f)}</b></div>`).join('')}<div class="fact"><span>Balance ${n}</span><b>${['G', 'E', 'P'].map(x => loc.filter(v => v.res === x).length + ' ' + x).join(' · ')}</b></div></div>`;
  const dv = divOf(s), full = (dv[h] || 9) < 3 && (dv[a] || 9) < 3, fed3 = !P && s === CUR && [h, a].some(t => tier(id[t].l) === 3);
  const h2h = R.filter(x => x.hg != null && x.d < before && (x.h === h && x.a === a || x.h === a && x.a === h)).reverse();
  const gm = s === CUR && P && byG[h + '|' + a], sc = gm ? gm.g.flat().map(([n, t]) => `${esc(n)} ${esc(t)}`).join(', ') : '';
  const SC = s === CUR ? [[h, g.lh], [a, g.la]].map(([t, l]) => {
    if (id[t].l > 2) { if (P) return []; const tg = side(t, CUR, '2026-12-14').reduce((q, v) => q + v.g, 0); return G3.filter(x => x.t === t).map(x => ({ n: x.n, g: x.g, pen: 0, t, p: Jugadores.prob(l, x.g, tg) })); } const x = Jugadores.scorers(G, dateG, t, before); return x.list.map(p => ({ ...p, t, p: Jugadores.prob(l, p.g, x.total) })); }) : [[], []];
  const best = SC.flat().sort((x, y) => y.p - x.p).slice(0, 2), tot = (k, line) => { const f = fit(k, day, s, h, a); if (!f) return null; const [x, y] = Modelo.rate(f, h, a); return Modelo.overTotal(x + y, f.disp, line); };
  const keys = [['Más de 2,5 goles', g.over[2.5]], ['Marcan los dos', g.btts], ...(full ? [['Más de 9,5 córners', tot('c', 9.5)], ['Más de 2,5 amarillas', tot('y', 2.5)]] : [['Más de 1,5 goles', g.over[1.5]], [`${H} marca`, 1 - Math.exp(-g.lh)], [`${A} marca`, 1 - Math.exp(-g.la)]]), ...best.map(x => ['Gol de ' + esc(x.n), x.p])].filter(x => x[1] != null);
  const pl = (L, t) => `<div><h3 style="display:flex;gap:8px;align-items:center">${crest(t)}${esc(id[t].n)}</h3>${L.length ? `<div class="b hd"><span>Jugador</span><span></span><b>Marca</b><span>Goles</span></div>` + L.slice(0, 8).map(x => `<div class="b"><span>${esc(x.n)}</span><i style="--p:${x.p * 100}%"></i><b>${pct(x.p)}</b><span class="hd">${x.g}${x.pen ? ` (${x.pen} p)` : ''}</span></div>`).join('') : '<p>Sin goleadores registrados.</p>'}</div>`;
  const tm = (t, tag) => `<a href="#e-${t}"><span class="disc">${crest(t)}</span><${tag}>${esc(id[t].n)}</${tag}></a>`;
  const long = d => fd(d, { weekday: 'long', day: 'numeric', month: 'long' });
  main.innerHTML = `<div class="hero"><div class="w"><div class="vs">${tm(h, 'h1')}<div class="when">${P ? `<b>${r.hg} – ${r.ag}</b>${fd(r.d, { day: 'numeric', month: 'long', year: 'numeric' })}<br>Finalizado${sc ? `<span class="gl">${sc}</span>` : ''}` : known ? w.ap ? `<b>Aplazado</b>Era de la jornada ${r.j}` : `<b>${w.t}</b>${long(w.d)}<br>${w.ok ? '' : 'Día y hora orientativos<br>'}Jornada ${r.j}` : `<b>vs</b>${cross ? 'Partido hipotético:<br>juegan en ligas distintas' : 'Fecha por publicar'}`}</div>${tm(a, 'h1')}</div>${x3(g, 'big', 'div', ['Gana ' + H, 'Empate', 'Gana ' + A])}</div></div>
  <div class="w"><div class="jump">${[['goles', 'Goles'], ...(SC.flat().length ? [['jugadores', 'Jugadores']] : []), ['rachas', 'Rachas'], ...(full ? [['corners', 'Córners'], ['tarjetas', 'Tarjetas'], ['tiros', 'Tiros']] : []), ['previos', 'Enfrentamientos']].map(([k, n]) => `<button type="button" data-j="${k}">${n}</button>`).join('')}</div>
  ${P ? '<p class="hd">Porcentajes y medias calculados solo con lo ocurrido antes de este partido.</p>' : ''}${Math.min(ha.length, aa.length) < 4 ? '<p class="hd">Hay muy pocos partidos de esta temporada: las medias aún dicen poco.</p>' : ''}
  ${Math.max(dv[h] || 0, dv[a] || 0) === 3 ? '<p class="hd">Ojo: Primera Federación está muy igualada y aquí el modelo no ha mejorado la media de la liga. Toma estos porcentajes como orientación.</p>' : ''}<div class="keys">${keys.map(([n, p]) => `<div><b>${pct(p)}</b>${n}</div>`).join('')}</div>
  <section id="s-goles"><h2>Goles</h2><p>El modelo espera ${nf(g.lh, 1)} goles de ${H} y ${nf(g.la, 1)} de ${A}.</p><div class="g2"><div><div class="b hd"><span>Goles</span><span></span><b>Prob.</b><span>Cuota</span></div>${[0.5, 1.5, 2.5, 3.5, 4.5].map(l => bar('Más de ' + nf(l, 1), g.over[l])).join('')}${bar('Menos de 2,5', 1 - g.over[2.5])}${bar('Marcan ambos', g.btts)}</div><div><h3>Marcadores más probables</h3><div class="sc">${g.top.map(([i, j, p]) => `<div><b>${i}-${j}</b><small>${nf(p * 100, 1)} %</small></div>`).join('')}</div></div></div>
  <h3 style="margin-top:26px">Media de goles por partido</h3>${block('g', 'Goles')}${cmp('Más de 2,5 goles', share(ha, v => v.g + v.gc > 2.5), share(aa, v => v.g + v.gc > 2.5), 0, p => p == null ? '–' : Math.round(p * 100) + '%')}${cmp('Marcan ambos', share(ha, v => v.g && v.gc), share(aa, v => v.g && v.gc), 0, p => p == null ? '–' : Math.round(p * 100) + '%')}</section>
  ${SC.flat().length ? `<section id="s-jugadores"><h2>Quién puede marcar</h2><p>Probabilidad de que el jugador marque al menos un gol, si juega lo habitual. Sale de sus goles en esta liga y de los que se esperan de su equipo. No tiene en cuenta lesiones, sanciones ni suplencias.${fed3 ? ' En Primera Federación solo tengo a los máximos goleadores de cada grupo, con datos del 13 de diciembre.' : ''}</p><div class="g2">${pl(SC[0], h)}${pl(SC[1], a)}</div></section>` : ''}
  <section id="s-rachas"><h2>Rachas</h2><div class="g2">${form(h, ha, hc, 'en casa')}${form(a, aa, af, 'fuera')}</div></section>
  ${full ? `<section id="s-corners"><h2>Córners</h2><div class="g2">${lines('c', [7.5, 8.5, 9.5, 10.5, 11.5], 'Córners')}<div><h3>Media por partido</h3>${block('c', 'Córners', 1)}</div></div></section>
  <section id="s-tarjetas"><h2>Tarjetas amarillas</h2><div class="g2">${lines('y', [2.5, 3.5, 4.5, 5.5, 6.5], 'Amarillas')}<div><h3>Media por partido</h3>${leg}${cmp('Amarillas<br><small>casa / fuera</small>', avg(hc, 'y'), avg(af, 'y'), 1)}${cmp('Amarillas<br><small>toda la liga</small>', avg(ha, 'y'), avg(aa, 'y'), 1)}${cmp('Amarillas del rival', avg(ha, 'yc'), avg(aa, 'yc'), 1)}${cmp('Rojas en total', ha.reduce((t, v) => t + v.r2, 0), aa.reduce((t, v) => t + v.r2, 0), 0)}${cmp('Faltas cometidas', avg(ha, 'f'), avg(aa, 'f'), 1)}</div></div></section>
  <section id="s-tiros"><h2>Tiros</h2><div class="g2"><div>${block('s', 'Tiros', 1)}</div><div>${block('t', 'Tiros a puerta', 1)}</div></div></section>` : '<p class="hd">En esta categoría no hay datos de córners, tarjetas ni tiros.</p>'}
  <section id="s-previos"><h2>Enfrentamientos en liga</h2>${h2h.length ? h2h.map(x => `<a class="fact" style="color:inherit"${x.nd ? '' : ` href="${link(x)}"`}><span>${x.nd ? 'Liga 2025-26' : fd(x.d, { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(id[x.h].n)} – ${esc(id[x.a].n)}</span><b>${x.hg} – ${x.ag}</b></a>`).join('') : '<p>No hay partidos de liga anteriores entre ellos en mis datos.</p>'}</section></div>`;
  main.querySelectorAll('[data-j]').forEach(b => b.onclick = () => $('#s-' + b.dataset.j).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
}

const base = (t, w) => { const L = side(t.id, CUR, '9999', w), n = x => L.filter(v => v.res === x).length, gf = L.reduce((s, v) => s + v.g, 0), gc = L.reduce((s, v) => s + v.gc, 0);
  return { id: t.id, n: t.n, pj: L.length, g: n('G'), e: n('E'), p: n('P'), gf, gc, dg: gf - gc, pts: n('G') * 3 + n('E'), mgf: avg(L, 'g'), mgc: avg(L, 'gc'), o25: share(L, v => v.g + v.gc > 2.5), am: share(L, v => v.g && v.gc), pc: share(L, v => !v.gc), sg: share(L, v => !v.g), c: avg(L, 'c'), cc: avg(L, 'cc'), y: avg(L, 'y'), s: avg(L, 's'), t: avg(L, 't') }; };
function table(cols, title, note) {
  const D = cur(liga).map(t => base(t, scope)), s = cols.some(c => c[0] === sort.k) ? sort : { k: cols[1][0], d: -1 };
  D.sort((a, b) => s.k === 'n' ? s.d * a.n.localeCompare(b.n, 'es') : s.d * ((a[s.k] ?? 0) - (b[s.k] ?? 0)) || b.dg - a.dg || b.gf - a.gf);
  main.innerHTML = `<div class="w"><div class="top"><div><h2>${title} de ${LIGAS[liga]}</h2><span class="hd">${note}</span></div><label class="hd">Partidos <select id="sc">${[['todos', 'Todos'], ['casa', 'En casa'], ['fuera', 'Fuera']].map(([v, n]) => `<option value="${v}"${v === scope ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="scroll"><table><thead><tr>${cols.map(([k, n, tt]) => `<th${k === 'n' ? ' class="name"' : ''}${k === s.k ? ` aria-sort="${s.d < 0 ? 'descending' : 'ascending'}"` : ''}><button data-k="${k}" title="${tt || n}">${n}</button></th>`).join('')}</tr></thead><tbody>${D.map((r, i) => `<tr>${cols.map(([k, , , f]) => k === 'n' ? `<td class="name"><a href="#e-${r.id}">${i + 1} ${crest(r.id)}<span>${esc(r.n)}</span></a></td>` : `<td>${f ? f(r[k]) : r[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  $('#sc').onchange = e => { scope = e.target.value; route(); };
  main.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; sort = { k, d: s.k === k ? -s.d : k === 'n' ? 1 : -1 }; route(); });
}
const n1 = x => nf(x, 1), n2 = x => nf(x, 2), pp = x => x == null ? '–' : pct(x);
const vClas = () => table([['n', 'Equipo'], ['pts', 'Pts', 'Puntos', x => `<b>${x}</b>`], ['pj', 'PJ', 'Partidos jugados'], ['g', 'G', 'Ganados'], ['e', 'E', 'Empatados'], ['p', 'P', 'Perdidos'], ['gf', 'GF', 'Goles a favor'], ['gc', 'GC', 'Goles en contra'], ['dg', 'DG', 'Diferencia de goles', x => (x > 0 ? '+' : '') + x]], 'Clasificación', `Calculada con los resultados hasta el ${fd(last, { day: 'numeric', month: 'long' })}. Los empates a puntos se ordenan por diferencia general de goles.`);
const vMedias = () => table([['n', 'Equipo'], ['mgf', 'Goles', 'Goles a favor por partido', n2], ['mgc', 'Encajados', 'Goles en contra por partido', n2], ['o25', '+2,5', 'Partidos con más de 2,5 goles', pp], ['am', 'Ambos', 'Partidos en que marcan ambos', pp], ...(liga < 3 ? [['c', 'Córners', 'Córners a favor por partido', n1], ['cc', 'Córners rival', 'Córners en contra por partido', n1], ['y', 'Amarillas', 'Amarillas por partido', n1], ['s', 'Tiros', 'Tiros por partido', n1], ['t', 'A puerta', 'Tiros a puerta por partido', n1]] : [['pc', 'A cero', 'Partidos sin encajar', pp], ['sg', 'Sin marcar', 'Partidos sin marcar', pp]])], 'Medias', 'Por partido, temporada 2026/27. Toca una columna para ordenar.');

function vEquipo(t) {
  const e = id[t], A = { todos: base(e, 'todos'), casa: base(e, 'casa'), fuera: base(e, 'fuera') }, L = side(t, CUR).reverse(), nx = R.filter(r => r.s === CUR && r.hg == null && (r.h === t || r.a === t)).slice(0, 5);
  const pos = e.l ? cur(e.l).map(x => base(x, 'todos')).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf).findIndex(x => x.id === t) + 1 : 0;
  main.innerHTML = `<div class="hero"><div class="w" style="display:flex;gap:20px;align-items:center"><span class="disc">${crest(t)}</span><div><h1 style="font-size:clamp(32px,7vw,52px)">${esc(e.n)}</h1>${pos ? `${pos}.º en ${LIGAS[e.l]} · ${A.todos.pts} puntos en ${A.todos.pj} partidos` : 'Esta temporada no está en las categorías de la app'}</div></div></div>
  <div class="w">${pos ? `<section><h2>Medias por partido</h2><div class="scroll"><table><thead><tr><th class="name" style="padding:8px 9px">2026/27</th><th style="padding:8px 9px">Total</th><th style="padding:8px 9px">Casa</th><th style="padding:8px 9px">Fuera</th></tr></thead><tbody>${[['Goles a favor', 'mgf', n2], ['Goles en contra', 'mgc', n2], ['Más de 2,5 goles', 'o25', pp], ['Marcan ambos', 'am', pp], ...(e.l > 2 ? [['Sin encajar', 'pc', pp], ['Sin marcar', 'sg', pp]] : [['Córners a favor', 'c', n1], ['Córners en contra', 'cc', n1], ['Amarillas', 'y', n1], ['Tiros', 's', n1], ['Tiros a puerta', 't', n1]])].map(([n, k, f]) => `<tr><td class="name">${n}</td><td><b>${f(A.todos[k])}</b></td><td>${f(A.casa[k])}</td><td>${f(A.fuera[k])}</td></tr>`).join('')}</tbody></table></div></section>${nx.length ? `<section><h2>Próximos partidos</h2>${nx.map(row).join('')}</section>` : ''}${(x => x.length ? `<section><h2>Goleadores</h2>${x.slice(0, 12).map(o => `<div class="b"><span>${esc(o.n)}</span><i style="--p:${o.g / x[0].g * 100}%"></i><b>${o.g}</b><span class="hd">${o.pen ? o.pen + ' pen.' : ''}</span></div>`).join('')}</section>` : '')(Jugadores.scorers(G, dateG, t, '9999').list)}<section><h2>Resultados</h2>${L.map(v => row(v.r)).join('')}</section>` : '<section><p>Sus partidos de temporadas anteriores sí cuentan para el modelo.</p></section>'}</div>`;
}

function vFiab() {
  const d = F[tier(liga)], z = d.mercado, L = LIGAS[liga].split(',')[0];
  main.innerHTML = `<div class="w"><h2>En ${L}, el modelo acierta el signo en ${pct(d.hit)} de los partidos</h2><p>Se ha puesto a prueba con ${d.n.toLocaleString('es-ES')} partidos, del ${fd(d.desde, { day: 'numeric', month: 'long', year: 'numeric' })} al ${fd(d.hasta, { day: 'numeric', month: 'long', year: 'numeric' })}. Cada uno se predijo usando solo los partidos anteriores.</p>
  <div class="kpi"><div><b>${nf(d.hitCasa * 100, 1)} %</b>Decir siempre que gana el local</div><div><b>${nf(d.hit * 100, 1)} %</b>Este modelo</div>${z ? `<div><b>${nf(z.hit * 100, 1)} %</b>Favorito de las casas de apuestas</div>` : ''}</div>
  <p>${tier(liga) === 3 ? 'Aquí el modelo no mejora la regla más simple: los equipos están muy igualados y solo hay una temporada y media de datos. Los porcentajes sirven como orientación, no más.' : tier(liga) === 4 ? 'El modelo mejora un poco la regla más simple. Es menos fino que en Primera y Segunda División, porque hay menos datos.' : 'El modelo mejora la regla más simple, pero las casas siguen siendo mejores. Úsalo para entender un partido.'}</p>
  <section><h2>¿Se cumple lo que dice?</h2><p>Se agrupan las predicciones por probabilidad y se mira cuántas veces ocurrió. Si es fiable, los dos porcentajes se parecen.</p><div class="b hd"><span>Predicho</span><span>Ocurrió</span><span></span><b>Casos</b></div>${d.bins.map(([p, w, n]) => `<div class="b"><span>${pct(p)}</span><i style="--p:${w * 100}%"></i><span>${pct(w)}</span><b>${n.toLocaleString('es-ES')}</b></div>`).join('')}</section>
  ${liga > 2 ? '' : `<section><h2>¿Y los goles de cada jugador?</h2><p>La misma comprobación, para Primera y Segunda División juntas, con ${FJ.n.toLocaleString('es-ES')} predicciones desde octubre.</p><div class="b hd"><span>Predicho</span><span>Marcó</span><span></span><b>Casos</b></div>${FJ.bins.map(([p, w, n]) => `<div class="b"><span>${pct(p)}</span><i style="--p:${w * 100}%"></i><span>${pct(w)}</span><b>${n.toLocaleString('es-ES')}</b></div>`).join('')}</section>`}
  <section><h2>Cómo se calcula</h2><p>Cada equipo tiene una fuerza de ataque y otra de defensa, según los goles que marca y encaja contra cada rival. Los partidos recientes pesan más: a los ${liga < 3 ? 400 : tier(liga) === 3 ? 150 : 200} días, la mitad. Jugar en casa suma.</p><p>Con eso se obtiene la probabilidad de cada marcador (modelo de Poisson con la corrección de Dixon y Coles). La cuota es solo otra forma de escribirla: 1 dividido entre la probabilidad. ${liga < 3 ? 'Córners y amarillas usan el mismo método, y ahí la mejora sobre la media de la liga es pequeña.' : ''}</p></section></div>`;
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'partidos', v = { partidos: vPartidos, clasificacion: vClas, medias: vMedias, fiabilidad: vFiab };
  let m;
  if (h.startsWith('p-')) { const [a, b, s] = h.slice(2).split('--'); if (id[a] && id[b] && a !== b && (!s || R.some(r => !r.nd && r.s === s && r.h === a && r.a === b))) { if (id[a].l && id[a].l === id[b].l) liga = id[a].l; m = () => vPartido(a, b, s); } }
  else if (h.startsWith('e-') && id[h.slice(2)]) { liga = id[h.slice(2)].l || liga; m = () => vEquipo(h.slice(2)); }
  (m || v[h] || vPartidos)();
  $('#lg').value = liga;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
const setL = l => { liga = l; store.set('cj-liga', l); if (/^#[pe]-/.test(location.hash)) location.hash = 'partidos'; else route(); };

// Buscador: "betis alaves", "Barça - Madrid", "depor"
const find = q => { q = norm(q); if (q.length < 2) return []; return T.filter(t => t.l).map(t => { const n = norm(t.n), k = NICK[t.id] || '', of = norm(t.k || ''); const sc = n === q ? 4 : k.split(' ').includes(q) || k === q ? 3 : n.startsWith(q) || norm(t.k || '').startsWith(q) ? 2 : (n + ' ' + k + ' ' + of).split(' ').some(w => w.startsWith(q)) ? 1 : 0; return [sc, t]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0] || tier(a[1].l) - tier(b[1].l) || a[1].l - b[1].l).map(x => x[1]); };
function suggest(q) {
  const out = [], add = (a, b) => { if (a.id === b.id || out.some(o => o.h === a.id && o.a === b.id)) return; const r = R.find(x => x.s === CUR && x.h === a.id && x.a === b.id); out.push({ h: a.id, a: b.id, r }); };
  let parts = q.split(/\s*[-–]\s*|\s+(?:vs?\.?|contra)\s+/i).filter(Boolean), pairs = [];
  if (parts.length === 2) pairs = [parts]; else { const w = q.trim().split(/\s+/); if (!find(q).length) for (let i = 1; i < w.length; i++) pairs.push([w.slice(0, i).join(' '), w.slice(i).join(' ')]); }
  for (const [x, y] of pairs) { const A = find(x).slice(0, 4), B = find(y).slice(0, 4); for (const a of A) for (const b of B) { add(a, b); add(b, a); } }
  out.sort((x, y) => !!y.r - !!x.r);
  const lab = o => { if (!o.r) return 'sin fecha'; const w = when(o.r); return w.ap ? 'aplazado' : o.r.hg != null ? `${o.r.hg}-${o.r.ag} · jugado` : fd(w.d, { day: 'numeric', month: 'short' }) + ' · ' + w.t; };
  const P = out.slice(0, 5).map(o => `<a href="#p-${o.h}--${o.a}">${crest(o.h)}${esc(id[o.h].n)} – ${esc(id[o.a].n)}${crest(o.a)}<small>${lab(o)}</small></a>`);
  if (!P.length) for (const t of find(q.replace(/\s*[-–]\s*$/, '')).slice(0, 3)) { P.push(`<a href="#e-${t.id}">${crest(t.id)}${esc(t.n)}<small>ver equipo</small></a>`); for (const r of R.filter(r => r.s === CUR && r.hg == null && (r.h === t.id || r.a === t.id)).slice(0, 2)) P.push(`<a href="${link(r)}">${crest(r.h)}${esc(id[r.h].n)} – ${esc(id[r.a].n)}${crest(r.a)}<small>${lab({ r })}</small></a>`); }
  return P.join('') || '<p>No encuentro ese equipo en estas ligas.</p>';
}
const q = $('#q'), sug = $('#sug'); let on = 0;
const mark = () => [...sug.querySelectorAll('a')].forEach((a, i) => a.classList.toggle('on', i === on));
q.oninput = () => { on = 0; sug.innerHTML = R && norm(q.value).length > 1 ? suggest(q.value) : ''; mark(); };
q.onfocus = q.oninput;
q.onkeydown = e => { const A = sug.querySelectorAll('a'); if (e.key === 'Escape') sug.innerHTML = ''; if (!A.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); on = (on + (e.key === 'ArrowDown' ? 1 : A.length - 1)) % A.length; mark(); } if (e.key === 'Enter') { e.preventDefault(); A[on].click(); } };
sug.onclick = e => { if (e.target.closest('a')) { q.value = ''; sug.innerHTML = ''; q.blur(); } };
document.addEventListener('click', e => { if (!e.target.closest('.find')) sug.innerHTML = ''; });

Promise.all(['partidos', 'equipos', 'fiabilidad', 'goles', 'fiabilidad_jugadores', 'goles_fed'].map(f => fetch(f + '.json').then(r => { if (!r.ok) throw Error(f); return r.json(); }))).then(([a, b, c, d, e, f]) => {
  R = a; T = b; F = c; G = d; FJ = e; G3 = f;
  for (const m of G) byG[m.h + '|' + m.a] = m; for (const x of R) if (x.s === CUR) dG[x.h + '|' + x.a] = x.d; for (const t of T) id[t.id] = t;
  last = R.filter(r => r.hg != null).at(-1).d; const x = parse(last); x.setDate(x.getDate() + 1); ref = iso(x);
  $('#src').textContent = `Resultados y estadísticas hasta el ${fd(last, { day: 'numeric', month: 'long', year: 'numeric' })}, de football-data.co.uk. Calendario y goleadores de fichajes.com. Primera y Segunda Federación: resultados de Wikipedia hasta el 20 de diciembre y calendario de la RFEF.`;
  $('#lg').onchange = e => setL(+e.target.value);
  addEventListener('hashchange', () => { route(); scrollTo(0, 0); }); route();
}).catch(e => { main.innerHTML = '<div class="w"><p>No se han podido cargar los datos. Recarga la página.</p></div>'; console.error(e); });
}
