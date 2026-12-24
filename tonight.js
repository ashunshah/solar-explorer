// Tonight's sky: what is up after dark for a place the visitor picks. Everything is worked out in the browser, and the place is stored only on the device.
const CITIES = `Accra|5.6|-.2|Africa/Accra
Addis Ababa|9|38.7|Africa/Addis_Ababa
Amsterdam|52.4|4.9|Europe/Amsterdam
Anchorage|61.2|-149.9|America/Anchorage
Athens|38|23.7|Europe/Athens
Atlanta|33.7|-84.4|America/New_York
Auckland|-36.8|174.8|Pacific/Auckland
Bangkok|13.8|100.5|Asia/Bangkok
Beijing|39.9|116.4|Asia/Shanghai
Berlin|52.5|13.4|Europe/Berlin
Bogotá|4.7|-74.1|America/Bogota
Boston|42.4|-71.1|America/New_York
Brisbane|-27.5|153|Australia/Brisbane
Buenos Aires|-34.6|-58.4|America/Argentina/Buenos_Aires
Cairo|30|31.2|Africa/Cairo
Calgary|51|-114.1|America/Edmonton
Cape Town|-33.9|18.4|Africa/Johannesburg
Chennai|13.1|80.3|Asia/Kolkata
Chicago|41.9|-87.6|America/Chicago
Colombo|6.9|79.9|Asia/Colombo
Copenhagen|55.7|12.6|Europe/Copenhagen
Delhi|28.6|77.2|Asia/Kolkata
Denver|39.7|-105|America/Denver
Dhaka|23.8|90.4|Asia/Dhaka
Dubai|25.2|55.3|Asia/Dubai
Dublin|53.3|-6.3|Europe/Dublin
Halifax|44.6|-63.6|America/Halifax
Helsinki|60.2|24.9|Europe/Helsinki
Hong Kong|22.3|114.2|Asia/Hong_Kong
Honolulu|21.3|-157.9|Pacific/Honolulu
Houston|29.8|-95.4|America/Chicago
Istanbul|41|29|Europe/Istanbul
Jakarta|-6.2|106.8|Asia/Jakarta
Jerusalem|31.8|35.2|Asia/Jerusalem
Johannesburg|-26.2|28|Africa/Johannesburg
Karachi|24.9|67|Asia/Karachi
Kathmandu|27.7|85.3|Asia/Kathmandu
Kyiv|50.5|30.5|Europe/Kyiv
Lagos|6.5|3.4|Africa/Lagos
Lima|-12|-77|America/Lima
Lisbon|38.7|-9.1|Europe/Lisbon
London|51.5|-.1|Europe/London
Los Angeles|34.1|-118.2|America/Los_Angeles
Madrid|40.4|-3.7|Europe/Madrid
Manila|14.6|121|Asia/Manila
Melbourne|-37.8|145|Australia/Melbourne
Mexico City|19.4|-99.1|America/Mexico_City
Miami|25.8|-80.2|America/New_York
Montreal|45.5|-73.6|America/Toronto
Moscow|55.8|37.6|Europe/Moscow
Mumbai|19.1|72.9|Asia/Kolkata
Nairobi|-1.3|36.8|Africa/Nairobi
New York|40.7|-74|America/New_York
Oslo|59.9|10.8|Europe/Oslo
Paris|48.9|2.4|Europe/Paris
Perth|-32|115.9|Australia/Perth
Phoenix|33.4|-112.1|America/Phoenix
Reykjavík|64.1|-21.9|Atlantic/Reykjavik
Rio de Janeiro|-22.9|-43.2|America/Sao_Paulo
Riyadh|24.7|46.7|Asia/Riyadh
Rome|41.9|12.5|Europe/Rome
Santiago|-33.4|-70.7|America/Santiago
São Paulo|-23.6|-46.6|America/Sao_Paulo
Seoul|37.6|127|Asia/Seoul
Singapore|1.4|103.8|Asia/Singapore
St. John’s|47.6|-52.7|America/St_Johns
Stockholm|59.3|18.1|Europe/Stockholm
Sydney|-33.9|151.2|Australia/Sydney
Tehran|35.7|51.4|Asia/Tehran
Tokyo|35.7|139.7|Asia/Tokyo
Toronto|43.7|-79.4|America/Toronto
Vancouver|49.3|-123.1|America/Vancouver
Warsaw|52.2|21|Europe/Warsaw
Winnipeg|49.9|-97.1|America/Winnipeg`.split('\n').map(l => { const [n, la, lo, tz] = l.split('|'); return { n, la: +la, lo: +lo, tz } });

// ---------- where things are ----------
const TN = (() => {
  const R = Math.PI / 180, EPS = 23.4392911 * R, { sin, cos, asin, atan2, floor, hypot } = Math, mod = (a, n) => (a % n + n) % n;
  const dir = (l, b) => [cos(b * R) * cos(l * R), cos(b * R) * sin(l * R), sin(b * R)], toEq = v => [v[0], v[1] * cos(EPS) - v[2] * sin(EPS), v[1] * sin(EPS) + v[2] * cos(EPS)], unit = v => { const l = hypot(...v); return v.map(x => x / l) };
  const day = t => t / 864e5 + 2440587.5, spin = (j, lo) => mod(360 * (.779057273264 + 1.00273781191135448 * (j - 2451545)) + lo, 360) * R;
  // the Moon, main terms only (Meeus): good to about a third of a degree
  const moonAt = j => { const T = (j - 2451545) / 36525, L = 218.3164 + 481267.8812 * T, D = (297.8502 + 445267.1114 * T) * R, S = (357.5291 + 35999.0503 * T) * R, M = (134.9634 + 477198.8675 * T) * R, F = (93.2721 + 483202.0175 * T) * R;
    const l = L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + .658 * sin(2 * D) + .214 * sin(2 * M) - .186 * sin(S) - .114 * sin(2 * F) + .059 * sin(2 * D - 2 * M) + .057 * sin(2 * D - S - M) + .053 * sin(2 * D + M) + .046 * sin(2 * D - S) - .041 * sin(S - M) - .035 * sin(D) - .031 * sin(S + M);
    const b = 5.128 * sin(F) + .281 * sin(M + F) + .278 * sin(M - F) + .173 * sin(2 * D - F) + .055 * sin(2 * D + F - M) + .046 * sin(2 * D - F - M) + .033 * sin(2 * D + F), km = 385001 - 20905 * cos(M) - 3699 * cos(2 * D - M) - 2956 * cos(2 * D) - 570 * cos(2 * M);
    return toEq(dir(l - 1.397 * T, b)).map(x => x * km / 6378.14) };           // in Earth radii, for the shift below
  // direction from Earth as [x, y, z] on the J2000 equator
  const where = (id, j) => { if (id === 'moon') return moonAt(j); const e = helio('earth', j); if (id === 'sun') return unit(toEq(e.map(x => -x))); let p = helio(id, j); const d = hypot(...p.map((x, k) => x - e[k])); p = helio(id, j - d * .0057755); return unit(toEq(p.map((x, k) => x - e[k]))) };
  // height above the horizon and compass bearing, in degrees
  const local = (v, t, at) => { const th = spin(day(t), at.lo), f = at.la * R; if (hypot(...v) > 2) v = unit([v[0] - cos(f) * cos(th), v[1] - cos(f) * sin(th), v[2] - sin(f)]);
    const c = v[0] * cos(th) + v[1] * sin(th), east = -v[0] * sin(th) + v[1] * cos(th), up = v[2] * sin(f) + c * cos(f), north = v[2] * cos(f) - c * sin(f); return { alt: asin(up) / R, az: mod(atan2(east, north) / R, 360), v: [east, up, -north] } };
  const see = (id, t, at) => local(where(id, day(t)), t, at), star = (ra, de) => dir(ra, de);
  // how far the Sun must be down before you can pick each planet out by eye
  const EYE = { venus: -3, jupiter: -6, mercury: -7, mars: -8, saturn: -9 }, GLASS = { uranus: -15, neptune: -15 };
  const STEP = 5 * 6e4, COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const side = az => COMPASS[Math.round(az / 45) % 8], high = a => a > 75 ? 'almost overhead' : a > 45 ? 'high' : a > 20 ? 'halfway up' : 'low', put = p => p.alt > 75 ? 'almost overhead' : `${high(p.alt)} in the ${side(p.az)}`;
  // the night under way, or the next one: from sunset to sunrise
  const night = (at, now) => {
    const noonAfter = Date.UTC(...(d => [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()])(new Date(now))) + (12 - at.lo / 15) * 36e5; let noon = noonAfter; while (noon > now) noon -= 864e5; while (noon <= now - 864e5) noon += 864e5;
    const run = n => { let a = null, b = null, was = see('sun', n, at).alt; for (let t = n + STEP; t <= n + 864e5; t += STEP) { const s = see('sun', t, at).alt; const x = t - STEP * (s + .83) / (s - was); if (was > -.83 && s <= -.83) a ??= x; if (was <= -.83 && s > -.83) b = x; was = s } return [a, b] };
    let [a, b] = run(noon); if (b && now > b) { noon += 864e5; [a, b] = run(noon) }
    const mid = noon + 432e5, lit = see('sun', mid, at).alt > -.83, dark = !lit && a == null; return { from: a ?? mid - (dark ? 8 : 3) * 36e5, to: b ?? mid + (dark ? 8 : 3) * 36e5, mid, lit, dark } };
  // how much of the Moon is lit, and what that shape is called
  const moonLook = t => { const f = t => { const m = unit(where('moon', day(t))), s = where('sun', day(t)); return (1 - m[0] * s[0] - m[1] * s[1] - m[2] * s[2]) / 2 }, k = f(t), up = f(t + 36e5) > k; return { lit: k, up, phase: k < .02 ? 'New Moon' : k > .98 ? 'Full Moon' : Math.abs(k - .5) < .06 ? (up ? 'First quarter' : 'Last quarter') : (up ? 'Waxing ' : 'Waning ') + (k < .5 ? 'crescent' : 'gibbous') } };
  const all = (at, now) => {
    const N = night(at, now), T = []; for (let t = N.from; t <= N.to; t += STEP) T.push(t); const sun = T.map(t => see('sun', t, at).alt), list = [];
    for (const id of [...Object.keys(EYE), ...Object.keys(GLASS)]) { const P = T.map(t => see(id, t, at)), ok = P.map((p, i) => p.alt > 6 && sun[i] < (EYE[id] ?? GLASS[id])), a = ok.indexOf(true), b = ok.lastIndexOf(true); if (b - a < 3 || a < 0) { list.push({ id, up: false, glass: id in GLASS }); continue }
      let best = a; for (let i = a; i <= b; i++) if (P[i].alt > P[best].alt) best = i; list.push({ id, up: true, glass: id in GLASS, from: T[a], to: T[b], t: T[best], p: P[best], first: a === 0 || sun[a - 1] >= (EYE[id] ?? GLASS[id]), last: b === T.length - 1 || sun[b + 1] >= (EYE[id] ?? GLASS[id]) }) }
    const M = T.map(t => see('moon', t, at).alt), rise = M.findIndex((x, i) => i && x > 0 && M[i - 1] <= 0), set = M.findIndex((x, i) => i && x <= 0 && M[i - 1] > 0), { lit: k, phase } = moonLook(N.mid);
    // two hours into the night, or now if it is already dark
    const eve = now > N.from + 36e5 && now < N.to - 36e5 ? now : Math.min(N.from + 72e5, N.mid);
    return { ...N, list, eve, moon: { lit: k, phase, rise: rise > 0 ? T[rise] : 0, set: set > 0 ? T[set] : 0, up: M.some(x => x > 6), best: T[M.indexOf(Math.max(...M))] } } };
  return { all, moonLook, see, local, star, spin, day, where, put, side, dir };
})();

// ---------- the chosen place ----------
const here = () => { let p; try { p = JSON.parse(store.get('place', 'null')) } catch {} if (p && Number.isFinite(p.la) && Number.isFinite(p.lo)) return p; const c = CITIES.find(c => c.n === p?.n); if (c) return c;
  // nothing chosen yet: a city that shares the browser's time zone, or at least its clock
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, off = z => { try { return new Date().toLocaleString('en-US', { timeZone: z }) } catch { return '' } }, big = { 'America/New_York': 'New York', 'America/Chicago': 'Chicago', 'Asia/Kolkata': 'Delhi', 'Asia/Calcutta': 'Delhi', 'America/Toronto': 'Toronto', 'America/Sao_Paulo': 'São Paulo', 'Africa/Johannesburg': 'Johannesburg' }[tz];
  return CITIES.find(c => c.n === big) || CITIES.find(c => c.tz === tz) || CITIES.find(c => off(c.tz) === off(tz)) || CITIES.find(c => c.n === 'London') };
const clock = (t, at) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: at.tz }).replace(' AM', ' am').replace(' PM', ' pm');
// patterns that are easy to find, and those from which a beginner can learn others
const EASY = ['ori', 'uma', 'cas', 'cru', 'sco', 'leo', 'cyg', 'lyr', 'tau', 'gem', 'cma', 'peg', 'sgr', 'cen', 'boo', 'aql', 'vir', 'and', 'per', 'aur', 'car', 'umi', 'crb', 'psa', 'gru', 'del'];
const andList = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const HINT = { venus: 'By far the brightest “star” in the sky. It is white and steady.', jupiter: 'Very bright and creamy white. It hardly twinkles.', mars: 'Looks like an orange star.', saturn: 'A steady, pale yellow star.', mercury: 'Small and close to the horizon. You need a clear view.', uranus: 'You need binoculars and a star map.', neptune: 'You need a telescope.' };
let TNOW = null;                                 // the 3D view, once it is on screen: show(id, time) turns it towards something

function tonightPanel() {
  const at = here(), N = TN.all(at, Date.now()), C = t => clock(t, at), up = N.list.filter(p => p.up && !p.glass), glass = N.list.filter(p => p.up && p.glass), no = N.list.filter(p => !p.up && !p.glass), d = new Date(N.from).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: at.tz });
  up.sort((a, b) => a.from - b.from || a.t - b.t);
  const when = p => p.first && p.last ? 'All night' : p.first ? `From dusk until ${C(p.to)}` : p.last ? `From ${C(p.from)} until dawn` : `${C(p.from)} to ${C(p.to)}`, best = p => `${TN.put(p.p)} at ${C(p.t)}`;
  const row = p => `<li><img src="${pic(p.id)}" alt="" width="56" height="56"><div><h3><a href="#${p.id}">${WORLDS[p.id].n}</a>${saySmall(WORLDS[p.id].n)}</h3><p><b>${when(p)}</b>. Best ${best(p)}. ${HINT[p.id]}</p><button type="button" class="btn" data-look="${p.id}" data-t="${p.t}">Show me</button></div></li>`;
  const con = EASY.map(k => ({ k, p: TN.local(TN.star(...SKYD[k].c), N.eve, at) })).filter(c => c.p.alt > 25).slice(0, 9).sort((a, b) => b.p.alt - a.p.alt), m = N.moon;
  const moon = m.lit < .02 ? 'The Moon is too close to the Sun to see, so the night is extra dark.' : !m.up ? 'It does not climb into tonight’s sky.' : `${m.rise && m.set ? (m.rise < m.set ? `It rises at ${C(m.rise)} and sets at ${C(m.set)}.` : `It sets at ${C(m.set)} and rises again at ${C(m.rise)}.`) : m.rise ? `It rises at ${C(m.rise)}.` : m.set ? `It is up after sunset and sets at ${C(m.set)}.` : 'It is up all night.'} ${Math.round(m.lit * 100)}% of its face is lit.`;
  return `<div class="crumb"><a href="#constellations">← Constellations</a><a href="#quiz">Play →</a></div>
<header><p class="kind">Look up</p><h1 class="long">Tonight’s sky</h1><p>${d}, seen from ${esc(at.n)}.</p></header>
<section class="you"><h2>Where are you?</h2><div class="bday"><label>Nearest city <select id="city">${at.la != null && !CITIES.some(c => c.n === at.n) ? `<option selected>${esc(at.n)}</option>` : ''}${CITIES.map(c => `<option${c.n === at.n ? ' selected' : ''}>${c.n}</option>`).join('')}</select></label></div><button type="button" class="btn" id="locate">Use my location</button><p id="locnote" role="status">Your place stays on this device.</p></section>
<dl class="stats">${N.lit ? stat('Sunset', 'None', 'the Sun stays up all night here') : N.dark ? stat('Sunrise', 'None', 'the Sun stays down all day here') : stat('Sunset', C(N.from)) + stat('Sunrise', C(N.to))}${stat('The Moon', m.phase, Math.round(m.lit * 100) + '% lit')}</dl>
<section><h2>Planets to find</h2>${up.length ? `<ul class="find-l">${up.map(row).join('')}</ul>` : `<p>${N.lit ? 'The sky is too bright for planets tonight.' : 'No planet is easy to see tonight. Try the constellations below.'}</p>`}${glass.length ? `<p class="also">${andList(glass.map(p => `<a href="#${p.id}">${WORLDS[p.id].n}</a>`))} ${glass.length > 1 ? 'are' : 'is'} up too, but you need binoculars or a telescope.</p>` : ''}${no.length && !N.lit ? `<p class="also">${andList(no.map(p => WORLDS[p.id].n))} ${no.length > 1 ? 'are' : 'is'} hiding tonight, too close to the Sun or below the horizon.</p>` : ''}</section>
<section><h2>The Moon</h2><p>${moon}</p>${m.up && m.lit >= .02 ? `<button type="button" class="btn" data-look="moon" data-t="${m.best}">Show me</button>` : ''}</section>
${N.lit ? '' : `<section><h2>Constellations at ${C(N.eve)}</h2><ul class="find-c">${con.map(c => `<li><button type="button" data-look="c-${c.k}" data-t="${N.eve}"><img src="${CLINE[c.k]}" alt="" width="52" height="52"><span><b>${CON[c.k][0]}</b>${CON[c.k][1]}, ${TN.put(c.p)}</span></button>${saySmall(CON[c.k][0])}</li>`).join('')}</ul></section>`}
<section class="you"><h2>How to look</h2><p>Go outside with a grown-up after dark. Wait ten minutes so your eyes get used to it. Planets shine steadily and stars twinkle. Bright planets can be seen even from a city.</p></section>
<section class="note"><p><b>What you’re looking at.</b> The sky above ${esc(at.n)}, with the real ground hidden by made-up hills. The Moon is drawn about eight times too large, so that you can see its shape. Times are worked out in your browser and are good to a few minutes. Hills, buildings and clouds can hide things that are low.</p></section>`;
}
function wireTonight() {
  const city = $('#city'), note = $('#locnote'); city.onchange = () => { if (CITIES.some(c => c.n === city.value)) { store.set('place', JSON.stringify({ n: city.value })); refresh() } };
  $('#locate').onclick = () => { if (!navigator.geolocation) return note.textContent = 'This browser can’t share a location. Pick a city instead.'; note.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(p => { const r = x => Math.round(x * 10) / 10; store.set('place', JSON.stringify({ n: 'your place', la: r(p.coords.latitude), lo: r(p.coords.longitude), tz: Intl.DateTimeFormat().resolvedOptions().timeZone })); if (location.hash === '#tonight') refresh() }, () => note.textContent = 'Your location isn’t available here. Pick a city instead.', { timeout: 15000, maximumAge: 36e5 }) };
  document.querySelectorAll('[data-look]').forEach(b => b.onclick = () => { TNOW?.show(b.dataset.look, +b.dataset.t); if (innerWidth <= 820) $('#panel').scrollTop = 0 });
}

// ---------- the view ----------
// D3 is the sky dome from sky.js: a group in star-map axes with the stars, lines and Milky Way
function tonightScene(W, X, D3) {
  const { THREE, cam, ctl, size, look, tex, dpr, mat, small } = X, at = here(), now = Date.now(), N = TN.all(at, now), RAD = Math.PI / 180, R = 100, v3 = (x, y, z) => new THREE.Vector3(x, y, z), C = t => clock(t, at), phone = innerWidth < 700, scene = W.scene, dome = D3.group;
  const span = N.to - N.from, time = () => N.from + W.tl.t * span, pos = v => v3(...v).multiplyScalar(R * .98);
  // colours of the air: day blue, dusk, night
  const air = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: { s: { value: v3(0, -1, 0) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 s;varying vec3 d;void main(){vec3 n=normalize(d);float h=degrees(asin(clamp(s.y,-1.,1.))),day=smoothstep(-9.,3.,h),low=exp(-max(n.y,0.)*4.5),near=.5+.5*dot(normalize(n.xz+1e-4),normalize(s.xz+1e-4));
    vec3 c=vec3(.004,.005,.011)+vec3(.009,.011,.02)*low;c+=mix(vec3(.02,.05,.14),vec3(.16,.3,.52),smoothstep(-5.,4.,h))*day;float dusk=smoothstep(-17.,-5.,h)*(1.-smoothstep(2.,9.,h)*.7);c+=vec3(.85,.34,.1)*dusk*low*pow(near,3.)*.75+vec3(.1,.07,.16)*dusk*low;gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); air.renderOrder = -2; scene.add(air);
  // made-up hills
  const hill = a => 1.4 + 1.1 * Math.sin(a * 3 + 1) + .8 * Math.sin(a * 7 + 2) + .5 * Math.sin(a * 17) + .25 * Math.sin(a * 41 + 1), G = [], I = [], n = 360; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, e = hill(a) * RAD; G.push(Math.sin(a) * Math.cos(e) * 95, Math.sin(e) * 95, -Math.cos(a) * Math.cos(e) * 95, Math.sin(a) * 60, -80, -Math.cos(a) * 60); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) } const c0 = G.length / 3; G.push(0, -90, 0); for (let i = 0; i < n; i++) I.push(i * 2 + 1, c0, i * 2 + 3);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(G, 3)); gg.setIndex(I); const land = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: 0x10161a, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true })); land.renderOrder = 6; land.frustumCulled = false; scene.add(land);
  // planets as bright dots, the Moon as a lit ball
  const LOOK = { venus: [30, '#fff8e4'], jupiter: [26, '#ffeacb'], mars: [20, '#ff9a5e'], saturn: [18, '#ffe2a0'], mercury: [15, '#e8dccb'], uranus: [9, '#a9e6ee'], neptune: [8, '#8fb0ff'] }, P = Object.keys(LOOK).map(id => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(LOOK[id][1]) }, k: { value: 1 }, o: { value: 1 } }, vertexShader: 'uniform float k;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=k;}', fragmentShader: 'uniform vec3 c;uniform float o;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c*(smoothstep(.36,.24,d)+exp(-d*d*8.)*.5-.001),o);}' })); m.frustumCulled = false; m.renderOrder = 4; m.onBeforeRender = () => m.material.uniforms.k.value = LOOK[id][0] * dpr(); scene.add(m); return { id, m, see: N.list.find(x => x.id === id), glass: LOOK[id][0] < 12 } });
  const moon = new THREE.Mesh(small, mat({ amb: .05 })); moon.material.transparent = true; moon.scale.setScalar(R * .036); moon.renderOrder = 5; tex('sm/moon.webp').then(t => moon.material.uniforms.map.value = t).catch(() => {}); scene.add(moon);
  // the sky of one moment
  const X_ = v3(1, 0, 0), Y_ = v3(0, 1, 0), Z_ = v3(0, 0, 1), sun = v3(0, -1, 0); let last = -1, night = 1;
  const set = () => { const t = time(); if (t === last) return; last = t; const th = TN.spin(TN.day(t), at.lo), f = at.la * RAD, c = Math.cos, s = Math.sin;
    X_.set(-s(th), c(f) * c(th), s(f) * c(th)); Y_.set(c(th), c(f) * s(th), s(f) * s(th)).negate(); Z_.set(0, s(f), -c(f)); dome.matrixAutoUpdate = false; dome.matrix.makeBasis(X_, Z_, Y_); dome.matrixWorldNeedsUpdate = true;
    const h = TN.see('sun', t, at); sun.set(...h.v); air.material.uniforms.s.value.copy(sun); night = Math.min(1, Math.max(0, (-h.alt - 3) / 11)); D3.fade(night);
    for (const p of P) { const q = TN.see(p.id, t, at); p.p = q; p.m.position.copy(pos(q.v)); p.m.material.uniforms.o.value = p.glass ? night * .8 : Math.min(1, Math.max(0, (-h.alt + 1) / 6)) }
    const m = TN.see('moon', t, at); moon.position.copy(pos(m.v)); moon.p = m; moon.rotation.y = Math.atan2(-m.v[2], m.v[0]) + Math.PI; moon.material.uniforms.sun.value.copy(sun) };
  // a line about each half hour for the slider
  const slots = []; for (let t = Math.ceil(N.from / 18e5) * 18e5; t < N.to; t += 18e5) slots.push(t); if (slots[0] - N.from > 3e5) slots.unshift(N.from);
  W.tl = { t: 0, run: false, dur: 45, stops: slots.map((t, i) => { const h = TN.see('sun', t, at).alt, up = N.list.filter(p => p.up && !p.glass && t >= p.from && t <= p.to).map(p => WORLDS[p.id].n); if (N.moon.lit > .02 && TN.see('moon', t, at).alt > 2) up.push('the Moon'); const s = andList(up); return [i ? (t - N.from) / span : 0, C(t), `${s ? `${s[0].toUpperCase() + s.slice(1)} ${up.length > 1 ? 'are' : 'is'} up. ` : ''}${h > -.8 ? '' : h > -9 ? 'The sky is still glowing.' : s ? '' : 'Only stars are up.'}`] }) };
  W.tl.t = Math.min(1, Math.max(0, (N.eve - N.from) / span));
  W.hush = W.free = true; W.labels = [...P.map(p => ({ id: p.id, n: WORLDS[p.id].n, at: () => p.m.position, off: () => LOOK[p.id][0] / 3 + 3, hide: () => p.p.alt < 1.5 || p.m.material.uniforms.o.value < .3 })), { id: 'moon', n: 'Moon', at: () => moon.position, off: () => R * .036 / R / Math.tan(cam.fov / 2 * RAD) * size.h / 2 + 5, hide: () => moon.p.alt < 0 },
    ...['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'].map((n, i) => { const a = i * 45 * RAD, p = v3(Math.sin(a) * 95, -3, -Math.cos(a) * 95); return { id: '', n, at: () => p, off: () => -n.length * 4 } }), ...D3.labels(() => night < .35)];
  const face = (alt, az) => { const a = Math.min(alt, 84) * RAD, b = az * RAD; return v3(Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a)).negate() }, far = phone ? 3 : 2.9, base = phone ? 11 : 20, frame = a => Math.max(base, a - 22);
  W.min = 1; W.max = 3.3; W.start = () => { set(); const up = N.list.filter(p => p.up && !p.glass).map(p => TN.see(p.id, time(), at)).filter(p => p.alt > 5).sort((a, b) => b.alt - a.alt)[0]; ctl.target.set(0, 0, 0); cam.position.copy(face(frame(up ? up.alt : 0), up ? up.az : at.la > 0 ? 180 : 0)).setLength(far) }; W.fit = () => cam.clearViewOffset();
  W.views = [['North', 0], ['East', 90], ['South', 180], ['West', 270]].map(([n, a]) => [n, () => look(face(base, a), far)]); W.views.push(['Straight up', () => look(face(84, at.la > 0 ? 180 : 0), far)]);
  W.tick = () => { cam.fov = 24 * cam.position.length(); ctl.rotateSpeed = -cam.fov / 360; set() };
  W.pick = (x, y) => { const m = v3(x / size.w * 2 - 1, 1 - y / size.h * 2, .5).unproject(cam).sub(cam.position).normalize(); let b = .9985, r = null; for (const l of W.labels) { if (!l.id || l.id.startsWith('c-') || l.hide()) continue; const d = l.at().clone().normalize().dot(m); if (d > b) { b = d; r = { id: l.id, n: l.n, at: l.at() } } } return r || (night > .35 && m.y > .03 ? D3.pick(m) : null) };
  const end = W.end; W.end = () => { TNOW = null; end() };
  TNOW = { show(id, t) { W.tl.run = false; W.tl.t = Math.min(1, Math.max(0, (t - N.from) / span)); const p = id.startsWith('c-') ? TN.local(TN.star(...SKYD[id.slice(2)].c), t, at) : TN.see(id, t, at); W.touched = true; look(face(frame(p.alt), p.az), far); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', false)); if (id.startsWith('c-')) D3.light(id.slice(2)) } };
}
