// Text side of the site: number formatting, the fact panel, the moon catalogue, the size comparison and the outer-reaches page.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get: (k, d) => { try { return localStorage.getItem('sse-' + k) ?? d } catch { return d } }, set: (k, v) => { try { localStorage.setItem('sse-' + k, v) } catch {} } };
let miles = store.get('unit', 'km') === 'mi';
const nf = (x, d = 0) => x.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const sig = (x, n = 3) => { const p = 10 ** (Math.floor(Math.log10(Math.abs(x) || 1)) - n + 1); return Math.round(x / p) * p };
const auto = x => nf(x, x >= 100 ? 0 : x >= 10 ? 1 : 2);
const big = x => x >= 1e9 ? nf(x / 1e9, 2) + ' billion' : x >= 1e6 ? nf(x / 1e6, x < 1e8 ? 1 : 0) + ' million' : auto(x);
const dist = km => big(miles ? km * .621371 : km) + (miles ? ' mi' : ' km');
const temp = c => nf(miles ? c * 1.8 + 32 : c).replace('-', '−') + (miles ? '°F' : '°C');
const prose = s => esc(s).replace(/\[\[(-?[\d.]+)(C|kmh)?\]\]/g, (_, v, t) => { v = +v; const k = miles ? v * .621371 : v;
  if (t === 'C') return Math.abs(v) >= 1e6 ? big(sig(miles ? v * 1.8 : v, 2)) + (miles ? '°F' : '°C') : temp(v);
  if (!t && v > 0 && v < 1) return miles ? nf(sig(v * 3280.84, 3), 0) + ' feet' : nf(v * 1000, 0) + ' metres';
  const r = miles ? sig(k, 2) : k; return (r >= 1e6 ? big(r) : nf(r, r < 10 ? 1 : 0)) + (t ? (miles ? ' mph' : ' km/h') : (miles ? ' miles' : ' km')); });
const span = d => { d = Math.abs(d); return d < 3 ? nf(d * 24, 1) + ' hours' : d < 1000 ? nf(d, d < 100 ? 1 : 0) + ' days' : nf(d / 365.25, d < 36525 ? 1 : 0) + ' years' };

let CAT = [], MOON = {};                       // filled from moons.json
const isMoon = id => !!MOON[id];
const hasMap = id => !!(WORLDS[id] || (MOONS[id] && (MOONS[id].see || MOONS[id].map)));
const pic = id => `img/${hasMap(id) ? (MOONS[id]?.map || id) : 'rock'}.webp`;
const nameOf = id => WORLDS[id]?.n || (id === 'moon' ? 'The Moon' : MOON[id]?.n);
const radius = id => WORLDS[id]?.R || MOON[id]?.r || MOONS[id]?.rad;
const colour = id => WORLDS[id]?.c || WORLDS[MOON[id]?.p]?.c || '#ddd';
const moonsOf = p => CAT.filter(m => m.p === p);
const axisKm = m => m.o ? m.o[0] : MOONS[m.id]?.dist;
const period = m => m.o ? m.o[6] : MOONS[m.id]?.per;
const gravity = id => { const w = WORLDS[id]; if (w) return w.g; const m = MOON[id]; return m?.gm && m.r ? m.gm / m.r ** 2 * 1000 : null };
const sizeTxt = id => { const r = radius(id); return r ? (MOON[id]?.est ? 'about ' : '') + dist(r * 2) : MOONS[id]?.size ? prose(MOONS[id].size).replace(/^A/, 'a').replace(' across', '') : 'Not measured' };

const stat = (k, v, s) => v == null ? '' : `<div><dt>${k}</dt><dd>${v}${s ? `<small>${s}</small>` : ''}</dd></div>`;
const factList = f => `<ul class="facts">${f.map(([h, t]) => `<li><h3>${esc(h)}</h3><p>${prose(t)}</p></li>`).join('')}</ul>`;
const airBar = a => a ? `<section><h2>${esc(a[0])}</h2><div class="air">${a[1].map(x => `<i style="flex:${Math.max(x[1], 1.5)}"></i>`).join('')}</div><p class="airkey">${a[1].map(x => `<span><b>${x[1]}%</b> ${esc(x[0])}</span>`).join('')}</p></section>` : '';
const you = (id, g, yr) => g ? `<section class="you"><label for="kg">If you weigh <input id="kg" type="number" min="1" max="999" inputmode="numeric" data-g="${g}"> <span id="kgu"></span> on Earth</label><p id="felt" aria-live="polite"></p>${yr ? `<label for="age" style="margin-top:16px">If you are <input id="age" type="number" min="1" max="120" inputmode="numeric" data-y="${yr}"> years old on Earth</label><p id="aged" aria-live="polite"></p>` : ''}</section>` : '';
function wireYou(id) {
  const kg = $('#kg'), age = $('#age'); if (!kg) return;
  const name = id === 'moon' ? 'the Moon' : id === 'sun' ? 'the Sun' : nameOf(id);
  const run = () => { const v = +kg.value || 0; $('#felt').innerHTML = `scales on ${esc(name)} would read <b>${auto(v * kg.dataset.g / 9.82)} ${miles ? 'lb' : 'kg'}</b>`;
    if (age) $('#aged').innerHTML = `you would be <b>${auto((+age.value || 0) * 365.256 / age.dataset.y)}</b> in ${esc(name)} years`; };
  $('#kgu').textContent = miles ? 'lb' : 'kg'; kg.value = store.get(miles ? 'lb' : 'kg', miles ? 150 : 70); if (age) age.value = store.get('age', 30);
  kg.oninput = () => { store.set(miles ? 'lb' : 'kg', kg.value); run() }; if (age) age.oninput = () => { store.set('age', age.value); run() }; run();
}
const tile = m => `<li><a href="#${m.id}"><img src="${pic(m.id)}" alt="" loading="lazy">${esc(m.n)}<small>${sizeTxt(m.id)}</small></a></li>`;
const step = (id, list) => { const i = list.indexOf(id), a = list[i - 1], b = list[i + 1]; return [a, b] };

function panel(id) {
  if (WORLDS[id]) {
    const w = WORLDS[id], ms = moonsOf(id), known = ms.filter(m => MOONS[m.id]).sort((a, b) => (radius(b.id) || 0) - (radius(a.id) || 0)), [a, b] = step(id, ORDER);
    const au = w.el ? w.el[0][0] : w.kep?.[0], lt = au && au * 499.005;
    return `<div class="crumb">${a ? `<a href="#${a}">← ${WORLDS[a].n}</a>` : '<span></span>'}${b ? `<a href="#${b}">${WORLDS[b].n} →</a>` : ''}</div>
<header><p class="kind">${w.kind}</p><h1${w.n.length > 7 ? ' class="long"' : ''}>${w.n}</h1>${sayBig(w.n)}<p>${esc(w.line)}</p></header>
<dl class="stats">
${stat('Diameter', dist(w.R * 2), id === 'earth' ? '' : `${auto(w.R / 6371)} × Earth`)}
${stat('Moons', id === 'sun' ? null : ms.length || 'None')}
${stat('Distance from the Sun', au && dist(au * AU), au && id !== 'earth' && `${auto(au)} × Earth’s, on average`)}
${stat('Sunlight takes', lt && (lt < 3600 ? nf(lt / 60, 1) + ' min' : nf(lt / 3600, 1) + ' hours'))}
${stat('One year', w.year && span(w.year), w.year > 1000 && w.year < 1e5 ? nf(w.year) + ' Earth days' : '')}
${stat(id === 'sun' ? 'Turns once in' : 'One full turn', span(w.rot / 24), id === 'sun' ? 'at mid latitudes' : [w.rot < 0 ? 'backwards' : '', w.sol && Math.abs(w.sol - Math.abs(w.rot)) > 5 ? `sunrise to sunrise: ${span(w.sol / 24)}` : ''].filter(Boolean).join('; '))}
${stat(w.tl || 'Average temperature', temp(w.temp), w.lo != null ? `from ${temp(w.lo)} to ${temp(w.hi)}` : '')}
${stat('Gravity', w.g && auto(w.g / 9.82) + ' g', w.g && `${w.g} m/s²`)}
${stat('Mass', w.mass > .01 ? auto(w.mass) + ' × Earth' : `1/${nf(sig(1 / w.mass, 2))} of Earth`)}
${stat('Axis tilt', w.tilt == null ? null : auto(w.tilt) + '°')}
${stat('Density', w.den && w.den + ' g/cm³', 'water is 1')}
${stat('Escape speed', w.esc && nf(miles ? w.esc * .621371 : w.esc, 2) + (miles ? ' mi/s' : ' km/s'))}
</dl>
${id === 'earth' ? '<section><h2>Explore Earth</h2><p>Go inside the planet, watch its plates and winds, and see its whole story.</p><a class="btn" href="#earth-inside">Open the Earth tab</a></section>' : ''}
${factList(w.facts)}
${ms.length ? `<section><h2>${ms.length === 1 ? 'Its moon' : `Its ${ms.length} moons`}</h2><ul class="mg">${known.map(tile).join('')}</ul>${ms.length > known.length ? `<a class="btn" href="#moons-${id}">See all ${ms.length} moons</a>` : ''}</section>` : ''}
${airBar(w.air)}${you(id, w.g, w.year)}
${w.trips.length ? `<section><h2>Visitors</h2><ul class="trips">${w.trips.map(t => `<li><time>${t[0]}</time><p><b>${esc(t[1])}</b> ${prose(t[2])}.</p></li>`).join('')}</ul></section>` : ''}
<section class="note"><p><b>What you’re looking at.</b> ${esc(w.see)} Image: ${esc(w.src)}.</p>${id === 'earth' ? '' : `<a class="btn" href="#compare" data-vs="${id}">Compare with Earth</a>`}</section>`;
  }
  const m = MOON[id], x = MOONS[id] || {}, P = WORLDS[m.p], g = gravity(id), r = radius(id), G = GROUPS[m.g] || GROUPS.none, sib = moonsOf(m.p).filter(k => axisKm(k)).sort((a, b) => axisKm(a) - axisKm(b)).map(k => k.id), [a, b] = step(id, sib);
  const back = m.o && m.o[4] > 90, T = period(m), a0 = axisKm(m), rp = P.R;
  const f = [...(x.f || [])]; if (G && !['major'].includes(m.g) && id !== 'moon') f.push([G[0], G[1]]);
  if (!x.f && back) f.push(['It goes the other way', `This moon circles ${P.n} in the opposite direction to the planet’s spin, a sign that it was captured.`]);
  if (!x.f && r) f.push(['How big is that?', r < 3 ? 'You could walk around it in a day.' : r < 12 ? 'About as wide as a large city.' : r < 60 ? 'Roughly the size of a small country or large island.' : 'Large, but still not heavy enough to pull itself into a ball.']);
  if (m.why && id !== 'moon') f.push(['The name', m.why]);
  return `<div class="crumb"><a href="#${m.p}">← ${P.n}</a><span>${a ? `<a href="#${a}" aria-label="Next moon in: ${esc(MOON[a].n)}">Inner</a>` : ''}${b ? `<a href="#${b}" aria-label="Next moon out: ${esc(MOON[b].n)}">Outer</a>` : ''}</span></div>
<header><p class="kind">Moon of ${P.n}</p><h1${m.n.length > 6 ? ' class="long"' : ''}>${esc(m.n)}</h1>${sayBig(m.n)}<p>${esc(x.line || `One of ${P.n}’s ${moonsOf(m.p).length} moons, ${m.g === 'inner' ? 'close in near the rings' : 'far out in the outer swarm'}.`)}</p></header>
<dl class="stats">
${stat('Diameter', sizeTxt(id), r && r > 100 && id !== 'moon' ? `${auto(r / 1737.4)} × our Moon` : r ? '' : m.o && !x.size ? 'too small and faint to measure' : '')}
${stat(`Distance from ${P.n}`, a0 && dist(a0), a0 && `${auto(a0 / rp)} × ${P.n}’s radius`)}
${stat('One orbit', T && span(T), back ? 'backwards' : '')}
${stat('Found', id === 'moon' ? 'Always known' : m.y, m.by && esc(m.by.length > 90 ? m.by.split(',')[0] + ' and others' : m.by))}
${stat('Gravity', g && (g < .0982 ? 'under 0.01 g' : auto(g / 9.82) + ' g'), g && `${g < .1 ? sig(g, 2).toFixed(4).replace(/0+$/, '') : nf(g, 2)} m/s²`)}
${stat('Orbit tilt', m.o && nf(back ? 180 - m.o[4] : m.o[4], 1) + '°')}
${stat('Official number', m.num && `${P.n} ${m.num}`)}
${stat('First label', m.d && esc(m.d))}
</dl>
${f.length ? factList(f) : ''}${airBar(x.air)}${g > .05 ? you(id, g) : ''}
<section class="note"><p><b>What you’re looking at.</b> ${x.see ? `${esc(x.see)} Image: ${esc(x.src)}.` : 'An illustration. No spacecraft has photographed this moon closely enough to map it.'}</p></section>`;
}

// ---------- pages ----------
const PG = {};
PG.moons = host => {
  const n = CAT.filter(m => PLANETS.includes(m.p) || m.p === 'pluto').length;
  $('#page').innerHTML = `<div class="band"><h1>Every known moon</h1><p class="lead">${n} recognized moons orbit the planets and Pluto. Here they all are, plus ${CAT.length - n} that circle other dwarf planets. Most of the small ones have never been seen as more than a speck of light.</p>
<div class="bar" role="group" aria-label="Planet"><button class="chip" data-p="">All ${CAT.length}</button>${['earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].map(p => `<button class="chip" data-p="${p}">${WORLDS[p].n} ${moonsOf(p).length}</button>`).join('')}</div>
<div class="bar"><input id="mq" type="search" placeholder="Name, discoverer or year" aria-label="Filter moons"><label>Sort by <select id="ms"><option value="size">Largest first</option><option value="near">Closest to its planet</option><option value="new">Newest found</option><option value="old">First found</option><option value="name">Name</option></select></label></div>
<p id="count" role="status"></p>
<table id="cat"><thead><tr><th>Moon</th><th>Orbits</th><th class="num">Diameter</th><th class="num">Distance</th><th class="num">One orbit</th><th class="num">Found</th></tr></thead><tbody></tbody></table></div>`;
  let cur = host || '';
  const key = { size: m => -(radius(m.id) || 0), near: m => axisKm(m) || 1e12, new: m => -(m.y || 0), old: m => m.y || 0, name: m => m.n };
  const draw = () => {
    const q = $('#mq').value.trim().toLowerCase(), k = key[$('#ms').value];
    const L = CAT.filter(m => (!cur || m.p === cur) && (!q || `${m.n} ${m.d || ''} ${m.by || ''} ${m.y || ''} ${WORLDS[m.p].n} ${(GROUPS[m.g] || [''])[0]}`.toLowerCase().includes(q))).sort((a, b) => { const x = k(a), y = k(b); return x < y ? -1 : x > y ? 1 : 0 });
    document.querySelectorAll('.chip[data-p]').forEach(c => c.setAttribute('aria-pressed', c.dataset.p === cur));
    $('#count').textContent = L.length ? `Showing ${L.length} moon${L.length > 1 ? 's' : ''}` : 'No moon matches that. Try a shorter word or another planet.';
    $('#cat').hidden = !L.length;
    $('#cat tbody').innerHTML = L.map(m => `<tr style="--w:${colour(m.id)}"><td><a href="#${m.id}">${hasMap(m.id) ? `<img src="${pic(m.id)}" alt="" loading="lazy">` : '<span class="dot"></span>'}${esc(m.n)}</a></td><td data-l="Orbits"><span class="own">${WORLDS[m.p].n}</span></td><td class="num" data-l="Diameter">${sizeTxt(m.id)}</td><td class="num" data-l="Distance">${axisKm(m) ? dist(axisKm(m)) : 'Unknown'}</td><td class="num" data-l="One orbit">${period(m) ? span(period(m)) : 'Unknown'}</td><td class="num" data-l="Found">${m.y || 'Always known'}</td></tr>`).join('');
  };
  document.querySelectorAll('.chip[data-p]').forEach(c => c.onclick = () => { cur = c.dataset.p; history.replaceState(null, '', cur ? '#moons-' + cur : '#moons'); draw() });
  $('#mq').oninput = draw; $('#ms').onchange = draw; draw();
};

let VS = ['earth', 'jupiter'], metric = 'size';
const METRICS = {
  size: ['Diameter', id => radius(id) * 2, v => dist(v)], dist: ['Distance from the Sun', id => WORLDS[id].el[0][0] * AU, v => dist(v)], mass: ['Mass', id => WORLDS[id].mass, v => auto(v) + ' × Earth'], g: ['Gravity', id => gravity(id), v => auto(v / 9.82) + ' g'],
  day: ['Length of a turn', id => Math.abs(WORLDS[id].rot) / 24, v => span(v)], year: ['Length of a year', id => WORLDS[id].year, v => span(v)], moons: ['Moons', id => moonsOf(id).length, v => v || 'None'], tilt: ['Axis tilt', id => WORLDS[id].tilt, v => auto(v) + '°'], den: ['Density', id => WORLDS[id].den, v => v + ' g/cm³']
};
PG.compare = () => {
  const mapped = CAT.filter(m => hasMap(m.id) && radius(m.id)).sort((a, b) => radius(b.id) - radius(a.id));
  const opts = s => `<optgroup label="Star and planets">${ORDER.filter(i => WORLDS[i].kind !== 'Dwarf planet').map(i => `<option value="${i}"${i === s ? ' selected' : ''}>${WORLDS[i].n}</option>`)}</optgroup><optgroup label="Dwarf planets">${ORDER.filter(i => WORLDS[i].kind === 'Dwarf planet').map(i => `<option value="${i}"${i === s ? ' selected' : ''}>${WORLDS[i].n}</option>`)}</optgroup><optgroup label="Moons">${mapped.map(m => `<option value="${m.id}"${m.id === s ? ' selected' : ''}>${esc(m.n)}</option>`)}</optgroup>`;
  $('#page').innerHTML = `<div class="band" style="padding-bottom:28px"><h1>Side by side</h1><p class="lead">Pick any two worlds. They are drawn to the same scale.</p>
<div class="pick"><select id="va" aria-label="First world">${opts(VS[0])}</select><button class="chip" id="swap">Swap</button><select id="vb" aria-label="Second world">${opts(VS[1])}</select></div></div>
<div class="vs"><figure id="fa"></figure><figure id="fb"></figure></div>
<div class="band"><p class="say" id="say"></p><table class="vstab"><tbody></tbody></table></div>
<div class="band" style="padding-top:0"><h2>How the planets rank</h2><div class="bar" role="group" aria-label="Measure">${Object.entries(METRICS).map(([k, v]) => `<button class="chip" data-m="${k}">${v[0]}</button>`).join('')}</div><div class="rank" id="rank"></div></div>`;
  const draw = () => {
    const [A, B] = VS, ra = radius(A), rb = radius(B), box = $('.vs').getBoundingClientRect(), max = Math.min(box.width / 2 * .86, box.height * .7);
    [[A, ra, '#fa'], [B, rb, '#fb']].forEach(([id, r, el]) => { const s = Math.max(3, max * r / Math.max(ra, rb)) / .96; $(el).innerHTML = `<img src="${pic(id)}" width="${s}" height="${s}" alt="${esc(nameOf(id))}"><figcaption><b>${esc(nameOf(id))}</b>${sizeTxt(id)}</figcaption>` });
    const [s, l] = ra < rb ? [A, B] : [B, A], q = Math.max(ra, rb) / Math.min(ra, rb), the = i => i === 'sun' ? 'the Sun' : i === 'moon' ? 'the Moon' : nameOf(i), cap = t => t[0].toUpperCase() + t.slice(1);
    $('#say').textContent = A === B ? 'That is the same world twice.' : q < 1.05 ? `${cap(the(l))} and ${the(s)} are almost the same size.` : `${cap(the(l))} is ${auto(q)} times as wide as ${the(s)}. ${q < 1.26 ? '' : `By volume, about ${big(sig(q ** 3, 3))} would fit inside.`}`;
    const row = (n, f) => { const a = f(A), b = f(B); return a == null && b == null ? '' : `<tr><th scope="row">${n}</th><td>${a ?? 'Not known'}</td><td>${b ?? 'Not known'}</td></tr>` }, W = i => WORLDS[i], M = i => MOON[i];
    $('.vstab tbody').innerHTML = row('Diameter', sizeTxt) + row('Gravity', i => gravity(i) && (gravity(i) < .0982 ? 'under 0.01 g' : auto(gravity(i) / 9.82) + ' g')) + row('Average temperature', i => W(i) ? temp(W(i).temp) : null) + row('One turn', i => W(i) ? span(W(i).rot / 24) : null) + row('One orbit', i => W(i) ? W(i).year && span(W(i).year) : period(M(i)) && span(period(M(i)))) + row('Moons', i => W(i) && i !== 'sun' ? String(moonsOf(i).length || 'None') : null);
  };
  const rank = () => { const [, f, t] = METRICS[metric], L = PLANETS.map(i => [i, f(i)]).sort((a, b) => b[1] - a[1]), m = L[0][1];
    document.querySelectorAll('[data-m]').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === metric));
    $('#rank').innerHTML = L.map(([i, v]) => `<a href="#${i}" style="--w:${WORLDS[i].c}"><span>${WORLDS[i].n}</span><div><i style="width:calc((100% - 9.5em) * ${v / m})"></i><em>${t(v)}</em></div></a>`).join('') };
  $('#va').onchange = e => { VS[0] = e.target.value; draw() }; $('#vb').onchange = e => { VS[1] = e.target.value; draw() };
  $('#swap').onclick = () => { VS.reverse(); $('#va').value = VS[0]; $('#vb').value = VS[1]; draw() };
  document.querySelectorAll('[data-m]').forEach(c => c.onclick = () => { metric = c.dataset.m; rank() });
  PG.resize = draw; draw(); rank();
};

PG.beyond = () => {
  const L = [['Mercury', .387, 'mercury'], ['Earth', 1, 'earth'], ['Asteroid belt', 2.7, 'ceres'], ['Jupiter', 5.2, 'jupiter'], ['Neptune', 30.1, 'neptune'], ['Kuiper Belt', 44, 'pluto'], ['Edge of the solar wind', 120, 'sun'], ['Voyager 1', 173, 'saturn'], ['Inner Oort cloud', 2000, 'uranus'], ['Outer Oort cloud', 100000, 'neptune'], ['Nearest star', 268000, 'mars']];
  const lt = au => { const s = au * 499.005; return s < 5400 ? nf(s / 60) + ' minutes' : s < 172800 ? nf(s / 3600, 1) + ' hours' : s < 3.2e7 ? nf(s / 86400) + ' days' : nf(s / 3.156e7, 1) + ' years' };
  $('#page').innerHTML = `<div class="band"><h1>Beyond the planets</h1><p class="lead">The planets are only the bright middle. Rock, ice and the Sun’s own wind reach thousands of times further out.</p></div>
<div class="band hue" style="--c:#f0b455"><h2>How long light takes to get there</h2><p class="lead" style="margin:0">Leaving the Sun at 299,792 kilometres (186,282 miles) a second. The bars are squeezed: each equal step to the right is ten times further than the last.</p>
<ul class="scale">${L.map(([n, a]) => `<li style="--w:#0d0c0b"><span><b>${n}</b><span>${lt(a)}</span></span><i style="width:${(Math.log10(a) + .7) / 6.15 * 100}%"></i></li>`).join('')}</ul></div>
<div class="band"><h2>What’s out there</h2><div class="two">
<div><span class="big">1.5 million</span><h3>Asteroids found so far, roughly</h3><p>Most circle between Mars and Jupiter. The gaps are huge, so spacecraft cross the belt without dodging anything. All of it together weighs only about 3% as much as our Moon. <a href="#ceres">Visit Ceres</a>, the largest.</p></div>
<div><span class="big">30–50×</span><h3>The Kuiper Belt</h3><p>A wide ring of icy bodies between 30 and 50 times Earth’s distance from the Sun. <a href="#pluto">Pluto</a>, <a href="#haumea">Haumea</a> and <a href="#makemake">Makemake</a> live here. <a href="#eris">Eris</a> swings even further out.</p></div>
<div><span class="big">76 years</span><h3>Halley’s Comet comes back in 2061</h3><p>Comets are lumps of ice and dust. Near the Sun they boil off gas and dust into tails that can stretch for millions of kilometres. You can see Halley’s long orbit on the <a href="#orbits">orbits map</a>.</p></div>
<div><span class="big">1 light-day</span><h3>Where Voyager 1 is now</h3><p>Launched in 1977, it became the first spacecraft to be one full light-day from Earth in November 2026. It left the Sun’s protective bubble in 2012, and Voyager 2 followed in 2018.</p></div>
<div><span class="big">4.6 billion</span><h3>Years since it all began</h3><p>A cloud of gas and dust collapsed under its own gravity. The centre became the Sun and the leftover disc clumped into planets, moons and everything else.</p></div>
<div><span class="big">8 or 9?</span><h3>Is there another planet?</h3><p>Some distant icy bodies have oddly lined-up orbits, which could be the pull of an unseen giant. Nobody has found one, and other astronomers think the pattern is a trick of where we have looked.</p></div></div></div>
<div class="band hue" style="--c:#aee3e4"><h2>Why the number of moons keeps changing</h2><p class="lead" style="margin:0">Big telescopes keep finding rocks a few kilometres wide around the giant planets. Each has to be tracked for years before its orbit is confirmed. Saturn gained 128 in one announcement in March 2025 and Jupiter gained 18 during spring 2026. The count here is ${CAT.length - 4} around the planets and Pluto, matching NASA’s total for October 2026.</p><a class="btn" href="#moons">Browse every moon</a></div>
<div class="band hue" style="--c:#ff9d3c"><h2>Keep going</h2><p class="lead" style="margin:0">Past the last comet are black holes, exploding stars, glowing nebulae and other galaxies.</p><a class="btn" href="#deep">Explore deep space</a> <a class="btn" href="#constellations">See the constellations</a></div>
<div class="band"><h2>How this was made</h2><ul class="cred">
<li><b>Moons:</b> orbits, sizes, discoverers and years from NASA/JPL Solar System Dynamics, read in November 2026 through the open-source <a href="https://github.com/johnmorrisdotca/wakusei-planets">Wakusei Planets</a> package (MIT). Diameters marked “about” are estimates from brightness.</li>
<li><b>Planets:</b> <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/">NASA NSSDC planetary fact sheets</a>. Positions use JPL’s approximate orbital elements, good to a small fraction of a degree. Small moons can be several degrees off.</li>
<li><b>Moon counts:</b> <a href="https://science.nasa.gov/solar-system/moons/facts/">NASA Science, Moons: Facts</a>.</li>
<li><b>Recent news:</b> <a href="https://eos.org/research-and-developments/bepicolombo-arrives-at-mercury">BepiColombo at Mercury</a>, <a href="https://www.nasa.gov/news-release/nasas-artemis-ii-crew-eclipses-record-for-farthest-human-spaceflight">Artemis II</a>, <a href="https://www.jpl.nasa.gov/news/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/">Voyager 1</a>.</li>
<li><b>Space Station:</b> NASA’s model from its <a href="https://github.com/nasa/NASA-3D-Resources">3D Resources</a>, made smaller for this site.</li>
<li><b>Globes:</b> each world’s page names its image source. Maps come from NASA, JPL and USGS missions, <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (CC BY 4.0), NestaEric (CC BY 4.0), and the <a href="https://github.com/CelestiaProject/CelestiaContent">Celestia</a> project’s contributors Askaniy Anpilogov (CC BY 3.0) and ItzImcool (CC BY 4.0). Some were resized, brightened or tinted.</li>
<li><b>Not photographs:</b> Haumea, Makemake, Eris, Dysnomia and every moon without a map are illustrations. Parts of Pluto, Triton and the moons of Uranus that no spacecraft has seen are filled in.</li>
<li><b>Sky:</b> 3,249 real stars from the Yale Bright Star Catalogue. 3D drawing by <a href="https://threejs.org">three.js</a> (MIT).</li>
<li><b>Black holes, supernovae, nebulae and galaxies:</b> sources and photo credits are on the <a href="#deep">Deep space</a> page and each object’s own page.</li>
<li>NASA, ESA and the image authors do not endorse this site.</li></ul></div>`;
};
