// Three things to do: weight and jump (a page), Build a planet and Bedtime mode (3D scenes that plug into TRIPS).

// ---------- weight and jump ----------
const JW = [['mercury', '#8d857c', '#0a0a0e', '#1b1a1c', 'The Sun looks three times as big from here.'], ['venus', '#a5672c', '#c98a3a', '#e8bb6e', 'Pretend you have a very strong suit. The air is hotter than an oven.'], ['earth', '#5f8f4a', '#4d93d6', '#cfe6f5', 'This is the jump you know.'], ['moon', '#8f8d88', '#050507', '#101014', 'Astronauts hopped here like kangaroos, in big heavy suits.'], ['mars', '#a4512b', '#c08a62', '#e6bf98', 'You could jump over a small table.'], ['ceres', '#6f6b66', '#050507', '#121214', 'You would fly over a house, and have time to wave.'], ['jupiter', '#cfa67c', '#a97c56', '#ecd2ae', 'There is no ground here, only clouds, so you get a floating stage.'], ['saturn', '#d8bd8a', '#b79a66', '#f0ddb0', 'There is no ground here, only clouds, so you get a floating stage.'], ['titan', '#8a5d2a', '#b87a2e', '#dca24e', 'The air is so thick that you could fly with wings on your arms.'], ['uranus', '#a5d3d8', '#5aa3b0', '#cdeef0', 'There is no ground here, only clouds, so you get a floating stage.'], ['neptune', '#6d9fd6', '#2e5fa8', '#a8cdf0', 'There is no ground here, only clouds, so you get a floating stage.'], ['pluto', '#b9a48e', '#07080f', '#1c2333', 'You would have time to say the names of all the planets before you land.']];
const pull = id => WORLDS[id]?.g ?? { moon: 1.62, titan: 1.35 }[id], AS_HEAVY = [[.12, 'a hamster'], [.3, 'an apple'], [.8, 'a loaf of bread'], [1.6, 'a pineapple'], [3, 'a small rabbit'], [6, 'a cat'], [11, 'a car tyre'], [18, 'a full suitcase'], [30, 'a big dog'], [50, 'a sheep'], [80, 'a grown-up'], [130, 'a big pig'], [220, 'a gorilla'], [1e4, 'a horse']];
const onW = id => id === 'moon' ? 'the Moon' : nameOf(id), jumpTxt = m => miles ? m < .6 ? `${Math.round(m / .0254)} in` : `${(m / .3048).toFixed(m < 3 ? 1 : 0)} ft` : m < .995 ? `${Math.round(m * 100)} cm` : `${m.toFixed(1)} m`;
let JAT = 'moon';
PG.jump = () => {
  const page = $('#page'), U = miles ? 'lb' : 'kg', E = pull('earth');
  page.innerHTML = `<div class="band">${playTabs('jump')}<h1>Weight and jump</h1><p class="lead">Pick a world, then jump. See how high you go and how heavy you feel.</p></div>
<div class="band jumpb"><div class="jumpl"><canvas id="jc" role="img"></canvas><button type="button" class="btn" id="hop">Jump!</button></div><div class="jumpr"><h2 id="jn"></h2><dl id="js" aria-live="polite"></dl><p id="jt"></p></div></div>
<div class="band"><ul class="jw">${JW.map(([i]) => `<li><button type="button" data-w="${i}"><img src="${pic(i)}" alt="" width="64" height="64"><b>${nameAny(i)}</b><span></span></button></li>`).join('')}</ul>
<div class="jset"><label for="jkg">You weigh <input id="jkg" type="number" min="1" max="400" inputmode="numeric"> ${U} on Earth</label><label for="jh">On Earth you jump <b id="jhn"></b><input id="jh" type="range" min="10" max="60" step="5"></label></div>
<p class="fine">You push off just as hard on every world. Heavy space suits and thick air are left out.</p>${readCard('jump')}</div>`;
  const c = $('#jc'), g = c.getContext('2d'), kg = $('#jkg'), hi = $('#jh'); kg.value = store.get(U, miles ? 45 : 20); hi.value = store.get('hop', 25);
  let W, D = 1, H = 1, view = 3, goal = 3, t0 = 0, raf = 0, best = 0, blink = 0;
  const high = id => hi.value / 100 * E / pull(id), speed = () => Math.sqrt(2 * E * hi.value / 100), air = id => 2 * speed() / pull(id);
  const size = () => { D = Math.min(devicePixelRatio, 2); const r = c.getBoundingClientRect(); W = r.width; H = r.height; c.width = W * D; c.height = H * D };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill() };
  // a child in a space suit, 1.2 m tall, feet at (x, y); s = pixels in a metre
  const kid = (x, y, s, up, crouch) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; const b = crouch * .16; g.strokeStyle = '#f4f2ec'; g.lineWidth = .13; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * .09, -.42 + b); g.lineTo(k * (.1 + crouch * .12), -.22 + b * .5); g.lineTo(k * (.1 - up * .02), -.06); g.stroke(); g.beginPath(); g.moveTo(k * .15, -.72 + b); g.lineTo(k * (.3 + up * .06), -.6 - up * .22 + b); g.lineTo(k * (.3 + up * .08), -.45 - up * .55 + b); g.stroke() } g.fillStyle = '#ff9d5c'; for (const k of [-1, 1]) { rr(k * .1 - .085, -.1, .17, .1, .04); g.beginPath(); g.arc(k * (.3 + up * .08), -.43 - up * .58 + b, .07, 0, 7); g.fill() } g.fillStyle = '#d9d6ce'; rr(-.22, -.8 + b, .44, .38, .08); g.fillStyle = '#f4f2ec'; rr(-.18, -.84 + b, .36, .48, .12); g.fillStyle = '#ff9d5c'; rr(-.08, -.66 + b, .16, .1, .02); g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(0, -1 + b, .22, 0, 7); g.fill(); g.fillStyle = '#23314f'; g.beginPath(); g.ellipse(0, -1 + b, .165, .14, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(-.06, -1.05 + b, .05, .03, -.5, 0, 7); g.fill(); g.restore() };
  const draw = (y = 0, up = 0, crouch = 0) => {
    const [id, ground, a, b] = JW.find(w => w[0] === JAT), G = H * .86, s = (G - 14) / view, X = W * .4, dark = ['mercury', 'moon', 'ceres', 'pluto'].includes(id), ink = dark ? '#fff' : '#17130f', gas = /jupiter|saturn|uranus|neptune/.test(id); g.setTransform(D, 0, 0, D, 0, 0);
    const k = g.createLinearGradient(0, 0, 0, G); k.addColorStop(0, a); k.addColorStop(1, b); g.fillStyle = k; g.fillRect(0, 0, W, H);
    if (dark) { g.fillStyle = '#ffffffb0'; for (let i = 0; i < 60; i++) { const q = n => { const v = Math.sin(i * 12.9 + n * 78.2) * 43758.5; return v - Math.floor(v) }; g.fillRect(q(1) * W, q(2) * G, 1 + q(3), 1 + q(3)) } }
    // things to compare with: a door and a house
    g.globalAlpha = .5; const dx = W * .7; if (view > 6) { const w = 6 * s, x = W - w * .86, y0 = G - 4.6 * s; g.fillStyle = '#d8cdb8'; g.fillRect(x, y0, w, 4.6 * s); g.fillStyle = '#8c4a35'; g.beginPath(); g.moveTo(x - .5 * s, y0); g.lineTo(x + w / 2, G - 7 * s); g.lineTo(x + w + .5 * s, y0); g.fill(); g.fillStyle = '#3f5a78'; for (const [wx, wy] of [[.7, 3.9], [2.5, 3.9], [.7, 1.9]]) g.fillRect(x + wx * s, G - wy * s, 1.1 * s, 1.1 * s); g.fillStyle = '#6b3f2a'; g.fillRect(x + 2.6 * s, G - 2 * s, .9 * s, 2 * s) } else { g.fillStyle = '#6b3f2a'; g.fillRect(dx, G - 2 * s, .85 * s, 2 * s); g.fillStyle = '#8a573d'; g.fillRect(dx + .1 * s, G - 1.88 * s, .65 * s, .8 * s); g.fillRect(dx + .1 * s, G - .95 * s, .65 * s, .8 * s); g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(dx + .74 * s, G - 1 * s, .035 * s, 0, 7); g.fill() } g.globalAlpha = 1;
    if (gas) { g.fillStyle = ground; for (let i = 0; i < 9; i++) { g.globalAlpha = .55; g.beginPath(); g.ellipse(W * (i + .3) / 8.6, H * (.96 + (i % 3) * .02), W * .13, H * .07, 0, 0, 7); g.fill() } g.globalAlpha = 1; g.fillStyle = '#3a3d46'; rr(W * .08, G, W * .88, 12, 6); g.fillStyle = '#ff9d5c'; g.fillRect(W * .12, G + 12, W * .8, 3) } else { g.fillStyle = ground; g.fillRect(0, G, W, H - G); g.fillStyle = '#00000022'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(W * (i * .17 + .03), G + (H - G) * (.35 + (i * .37) % .5), 16 + i * 5 % 20, 5, 0, 0, 7); g.fill() } }
    // height marks
    const mark = (h, t, col, left) => { const y = G - h * s; g.strokeStyle = col; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(left ? 12 : X - 60, y); g.lineTo(X + 60, y); g.stroke(); g.setLineDash([]); g.font = '700 15px "Sofia Sans",sans-serif'; g.fillStyle = col; g.fillText(t, 12, y - 7) };
    if (best) { mark(high(id), jumpTxt(high(id)), ink, 1); if (id !== 'earth' && Math.abs(high(id) - high('earth')) * s > 22) mark(high('earth'), `Earth ${jumpTxt(high('earth'))}`, ink, 1) }
    g.fillStyle = '#00000040'; g.beginPath(); g.ellipse(X, G + 3, .28 * s / (1 + y * .25), 5, 0, 0, 7); g.fill(); kid(X, G - y * s, s, up, crouch);
    if (t0) { const T = Math.min(air(id), Math.max(0, (performance.now() - t0) / 1000 - .25)); g.font = '800 30px "Sofia Sans Extra Condensed",sans-serif'; g.fillStyle = ink; g.textAlign = 'right'; g.fillText(`${T.toFixed(1)} s`, W - 14, 34); g.textAlign = 'left' }
  };
  const loop = now => {
    raf = 0; if (!c.isConnected || page.hidden) return; view += (goal - view) * .14; let y = 0, up = 0, crouch = 0, on = Math.abs(goal - view) > .01;
    if (t0) { const t = (now - t0) / 1000 - .25, v = speed(), G = pull(JAT), T = air(JAT); on = true; if (t < 0) crouch = Math.sin((t + .25) / .25 * Math.PI) * .9 + .1; else if (t < T) { y = v * t - G * t * t / 2; up = Math.min(1, t * 6, (T - t) * 5 + .15); best = 1 } else { crouch = Math.max(0, 1 - (t - T) * 5) * .8; if (t > T + .25) { t0 = 0; $('#hop').textContent = 'Jump again!'; best = 1 } } }
    draw(y, up, crouch); if (on) raf = requestAnimationFrame(loop);
  }, run = () => raf ||= requestAnimationFrame(loop);
  const fill = () => {
    const G = pull(JAT), w = (+kg.value || 0) * G / E, real = w * (miles ? .4536 : 1), i = JW.find(x => x[0] === JAT); page.querySelectorAll('[data-w]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.w === JAT); b.querySelector('span').textContent = jumpTxt(high(b.dataset.w)) });
    $('#jhn').textContent = jumpTxt(hi.value / 100); $('#jn').innerHTML = `${esc(nameAny(JAT))}${saySmall(nameAny(JAT))}`; const k = G / E;
    $('#js').innerHTML = `<div><dt>You jump</dt><dd>${jumpTxt(high(JAT))}</dd></div><div><dt>You stay up for</dt><dd>${air(JAT).toFixed(1)} seconds</dd></div><div><dt>You feel as heavy as</dt><dd>${JAT === 'earth' ? 'you!' : AS_HEAVY.find(a => real <= a[0])?.[1] || 'an elephant'}<small>${w < 10 ? w.toFixed(1) : Math.round(w)} ${U}${JAT === 'earth' ? '' : k < .8 ? `, ${k < .1 ? Math.round(1 / k) : +(1 / k).toFixed(1)} times lighter` : k > 1.05 ? `, ${k.toFixed(1)} times heavier` : ', almost the same as at home'}</small></dd></div>`;
    $('#jt').textContent = i[4]; c.setAttribute('aria-label', `A child in a space suit jumps ${jumpTxt(high(JAT))} high on ${onW(JAT)}.`); goal = Math.max(2.5, (high(JAT) + 1.5) * 1.06);
  };
  const pick = id => { JAT = id; t0 = 0; best = 0; $('#hop').textContent = 'Jump!'; fill(); run() };
  page.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { pick(b.dataset.w); if (innerWidth <= 820) c.parentNode.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) });
  $('#hop').onclick = () => { t0 = performance.now(); best = 0; run() };
  kg.oninput = () => { store.set(U, kg.value); fill() }; hi.oninput = () => { store.set('hop', hi.value); t0 = 0; fill(); run() };
  size(); pick(JAT); view = goal; PG.resize = () => { size(); draw() }; document.fonts?.ready.then(() => c.isConnected && draw());
};

// ---------- Build a planet ----------
const lerpLog = (a, b, k) => a * (b / a) ** k, unLog = (a, b, v) => Math.log(v / a) / Math.log(b / a), R_ = [.25, 12], D_ = [.1, 40];
const NEAR = [['mercury', .383, .387], ['venus', .95, .723], ['earth', 1, 1], ['mars', .532, 1.524], ['jupiter', 11.2, 5.2], ['saturn', 9.4, 9.6], ['uranus', 4, 19.2], ['neptune', 3.9, 30], ['pluto', .25, 39.5]];
const BLANKET = [1, 1.02, 1.13, 1.9];                 // how much each kind of air warms the ground
let PLAN = (() => { const d = { r: .8, d: 2.4, air: 1, water: 1, moons: 1, rings: 0, seed: 3.7, name: '' }; try { const s = JSON.parse(store.get('planet', 'null')); return s && [s.r, s.d, s.air, s.water, s.moons, s.seed].every(Number.isFinite) ? { ...d, ...s } : d } catch { return d } })();
// a simple model: sunlight and air set the temperature, size and heat decide if the air stays
const judge = P => {
  const gas = P.r > 1.8, base = 255 / Math.sqrt(P.d), lost = !gas && P.air > 0 && 11.2 * P.r ** 1.3 < 8 * .0298 * Math.sqrt(base), air = gas ? 3 : lost ? 0 : P.air, T = Math.round(base * (gas ? 1.1 : BLANKET[air]) - 273), g = gas ? P.r < 5 ? .95 : .95 + (P.r - 5) / 6.2 * 1.6 : P.r ** 1.4, year = P.d ** 1.5 * 365.25, wet = !gas && P.water > 0;
  const sea = !wet ? 'none' : T < 0 ? 'ice' : air < 1 || T > (air === 3 ? 160 : air === 1 ? 10 : 95) ? 'steam' : 'water';
  let v = 0, say, tip;
  if (gas) { say = 'Nothing could stand here'; tip = 'A planet this big pulls in a thick coat of gas. There is no ground. Try a smaller size.' }
  else if (sea === 'water' && air === 2 && T <= 45) { v = 2; say = 'Life could live here!'; tip = 'Not too hot, not too cold, with air and water. Plants, animals and people could feel at home.' }
  else if (sea === 'water') { v = 1; say = 'Maybe tiny life'; tip = air === 3 ? 'The air is too thick for us, but tiny tough living things might like it.' : air === 1 ? 'There is too little air for us. Tiny living things might hide in the mud.' : 'It is too hot for us. Some tiny living things on Earth like hot water.' }
  else if (sea === 'ice' && P.water === 2) { v = 1; say = 'Maybe tiny life'; tip = 'It is frozen on top. A dark ocean could hide under the ice, like on the moon Europa.' }
  else if (sea === 'ice') { say = 'Too cold for life'; tip = P.air < 3 || lost ? `All the water is ice. Move it closer to the Sun, or ${lost ? 'make it bigger' : 'give it thicker air'}.` : 'All the water is ice. Move it closer to the Sun.' }
  else if (!wet && T >= 0 && T <= 45) { say = 'Too dry for life'; tip = 'It is nice and warm, but every living thing needs water. Add some!' }
  else if (T > 45) { say = 'Too hot for life'; tip = air === 3 ? 'The thick air is like ten blankets. Use thinner air, or move it away from the Sun.' : wet ? 'The water dried up. Move it away from the Sun.' : 'Move it away from the Sun, and add water.' }
  else if (sea === 'steam') { say = lost ? 'The air blew away' : 'No air, no life'; tip = lost ? 'This planet is too small and warm to hold on to its air. Make it bigger.' : 'Without air, water dries up into space. Give your planet some air.' }
  else { say = 'Too cold and dry'; tip = 'Move it closer to the Sun, and add water.' }
  if (lost && v < 2 && !/blew/.test(say)) tip = `It is too small to hold on to its air. ${tip}`;
  const like = NEAR.map(n => [n[0], Math.abs(Math.log(n[1] / P.r)) * 1.2 + Math.abs(Math.log(n[2] / P.d))]).sort((a, b) => a[1] - b[1])[0];
  return { gas, lost, air, T, g, year, sea, v, say, tip, like: like[1] < .75 ? like[0] : null };
};
const seg = (k, L) => `<div class="seg" role="group" aria-label="${k}">${L.map((n, i) => `<button type="button" data-set="${k}" data-v="${i}" aria-pressed="${PLAN[k] === i}">${n}</button>`).join('')}</div>`;
TRIPS.build = { n: 'Build a planet', c: '#8fd6a6', play: 1, pic: 'img/build.webp',
  panel: () => `<div class="crumb"><a href="#quiz">← Play</a><a href="#jump">Weight and jump →</a></div><div class="verdict" aria-live="polite"><b id="vb"></b><span id="vt"></span></div>
<header><h1 class="long" id="pname"></h1></header>
<section class="you maker"><label for="pr">Size <b id="prn"></b></label><input id="pr" type="range" min="0" max="1000" value="${Math.round(unLog(...R_, PLAN.r) * 1000)}"><div class="duo" aria-hidden="true"><span><i id="mine"></i>Yours</span><span><i id="ours"></i>Earth</span></div>
<label for="pd">Distance from the Sun <b id="pdn"></b></label><input id="pd" type="range" min="0" max="1000" value="${Math.round(unLog(...D_, PLAN.d) * 1000)}"><p class="ends"><span>Close</span><span>Far</span></p>
<h2>Air</h2>${seg('air', ['None', 'Thin', 'Like Earth', 'Very thick'])}<h2>Water</h2>${seg('water', ['None', 'Some', 'Lots'])}<h2>Moons</h2>${seg('moons', [0, 1, 2, 3, 4, 5])}<h2>Rings</h2>${seg('rings', ['No', 'Yes'])}
<label for="pn">Name</label><input id="pn" type="text" maxlength="16" autocomplete="off" placeholder="Give it a name" value="${esc(PLAN.name)}">
<button type="button" class="btn" id="mix">Surprise me</button></section>
<dl class="stats" id="pst"></dl><section id="plk"></section>${readCard('build')}
<section class="note"><p><b>How it works.</b> Sunlight and air set the temperature. Size and heat decide if the air stays. Real planets are more complicated, and nobody has found life beyond Earth yet.</p></section>`,
  wire: () => {
    const put = () => { store.set('planet', JSON.stringify(PLAN)); const J = judge(PLAN); $('#pname').textContent = PLAN.name || 'Build a planet'; $('#vb').textContent = J.say; $('#vt').textContent = J.tip; $('.verdict').dataset.v = J.v;
      const x = PLAN.r / 1; $('#prn').textContent = x < .97 ? `${x < .55 ? 'small' : 'a bit smaller than Earth'}` : x < 1.04 ? 'like Earth' : `${x < 10 ? x.toFixed(1) : Math.round(x)} times as wide as Earth`; $('#pdn').textContent = PLAN.d < .95 ? 'closer than Earth' : PLAN.d < 1.06 ? 'like Earth' : `${PLAN.d < 10 ? PLAN.d.toFixed(1) : Math.round(PLAN.d)} times as far as Earth`;
      const m = 64 / Math.max(1, x); $('#mine').style.cssText = `width:${m * x}px;height:${m * x}px`; $('#ours').style.cssText = `width:${m}px;height:${m}px`;
      const yr = J.year < 730 ? `${Math.round(J.year)} days` : `${Math.round(J.year / 365.25)} Earth years`;
      $('#pst').innerHTML = stat(J.gas ? 'In the clouds' : 'On the ground', prose(`[[${J.T}C]]`), J.T > 400 ? 'hotter than an oven' : J.T > 95 ? 'hot enough to boil water' : J.T > 45 ? 'too hot to play outside' : J.T >= 18 ? 'like a warm day' : J.T >= 0 ? 'like a cool day' : J.T > -50 ? 'freezing' : 'colder than anywhere on Earth in most winters') + stat('One year', yr, 'one trip around the Sun') + stat('You would feel', J.g < .93 ? `${(1 / J.g).toFixed(1)} times lighter` : J.g > 1.07 ? `${J.g.toFixed(1)} times heavier` : 'the same', 'than on Earth') + stat('Water', { none: 'None', ice: 'Frozen', water: 'Seas and rain', steam: 'Dried up' }[J.gas ? 'none' : J.sea]);
      $('#plk').innerHTML = J.like ? `<a class="btn" href="#${J.like}">It is a lot like ${WORLDS[J.like].n}</a>` : ''; TRIPS.build.show?.() };
    const slide = (id, k, r) => $(id).oninput = e => { PLAN[k] = +lerpLog(...r, e.target.value / 1000).toPrecision(3); put() }; slide('#pr', 'r', R_); slide('#pd', 'd', D_);
    const press = () => document.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', PLAN[b.dataset.set] === +b.dataset.v)); document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { PLAN[b.dataset.set] = +b.dataset.v; press(); put() });
    $('#pn').oninput = e => { PLAN.name = e.target.value.trim(); put() };
    $('#mix').onclick = () => { const any = n => Math.floor(Math.random() * n), A = ['Zo', 'Lu', 'Mi', 'Ka', 'Bo', 'Pi', 'Ta', 'No'], B = ['ra', 'lo', 'mu', 'pi', 'ri', 'na'], C = ['', 'x', 'n', 'ra', 'lla', 'to']; Object.assign(PLAN, { r: +lerpLog(...R_, Math.random() * (Math.random() < .7 ? .5 : 1)).toPrecision(3), d: +lerpLog(...D_, .15 + Math.random() * .6).toPrecision(3), air: any(4), water: any(3), moons: any(6), rings: any(3) ? 0 : 1, seed: Math.random() * 50, name: A[any(8)] + B[any(6)] + C[any(6)] }); $('#pn').value = PLAN.name; $('#pr').value = unLog(...R_, PLAN.r) * 1000; $('#pd').value = unLog(...D_, PLAN.d) * 1000; press(); put() };
    put();
  },
  scene: X => {
    const { THREE, cam, ctl, fitDist, ringMesh } = X, scene = new THREE.Scene(), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sunAt = v3(-.75, .28, .6).normalize(), globe = new THREE.Group(), map = new THREE.Group(), ball = new THREE.SphereGeometry(1, 96, 64); scene.add(globe, map); let far = false, dead = false, spin = 0;
    const VS = 'varying vec3 o,n,w;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
    const NOISE = `float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
     float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
     float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
    const mat = (o = {}) => new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { seed: { value: o.seed || 0 }, T: { value: 0 }, sea: { value: 0 }, wet: { value: 0 }, air: { value: 0 }, gas: { value: 0 }, live: { value: 0 }, big: { value: 0 }, t: { value: 0 }, sun: { value: sunAt }, tint: { value: new THREE.Color(o.tint || 0x8a857c) }, rim: { value: new THREE.Color() } }, fragmentShader: `uniform float seed,T,sea,wet,air,gas,live,big,t;uniform vec3 sun,tint,rim;varying vec3 o,n,w;${NOISE}
     void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w),p=normalize(o);float l=dot(N,sun),nv=max(dot(N,V),0.),lat=abs(p.y);vec3 q=p*2.1+seed,c;float spec=0.,glow=0.;
      if(gas>.5){float y=p.y*mix(5.,11.,big)+(fbm(p*vec3(3.,9.,3.)+seed+vec3(t*.02,0.,0.))-.5)*1.7,b=.5+.5*sin(y*2.2+seed),f=fbm(vec3(y*2.,p.xz*1.4+seed));
       vec3 a1=mix(vec3(.23,.42,.72),vec3(.55,.78,.84),b),a2=mix(vec3(.62,.40,.26),vec3(.94,.85,.70),b),a3=mix(vec3(.20,.07,.07),vec3(.62,.26,.13),b);
       c=mix(mix(a1,a2,smoothstep(-190.,-110.,T)),a3,smoothstep(250.,700.,T))*(.82+.36*f);glow=smoothstep(700.,1300.,T)*.35*b;
      }else{float e=fbm(q+fbm(q*1.7)*.55),d=fbm(q*6.);
       vec3 dry=mix(tint*.62,tint*1.25,d),hot=mix(vec3(.13,.10,.09),vec3(.30,.20,.15),d),grn=mix(vec3(.13,.30,.10),vec3(.50,.46,.24),smoothstep(.35,.7,d+lat*.2));
       vec3 land=mix(dry,hot,smoothstep(250.,520.,T));land=mix(land,grn,live*(1.-smoothstep(.62,.72,e)));land*=.62+.85*smoothstep(.3,.72,e);
       if(air<.5){float k=0.;for(int i=0;i<3;i++){vec3 g=p*(3.+float(i)*4.)+seed;float m=ns(g*1.3);k+=smoothstep(.72,.78,m)-1.4*smoothstep(.78,.9,m);}land*=1.+.22*k;}
       float s=wet>.5?smoothstep(sea+.006,sea-.006,e):0.;vec3 deep=mix(vec3(.015,.07,.20),vec3(.05,.27,.42),smoothstep(sea-.13,sea,e));
       float cold=smoothstep(26.,-16.,T+(1.-lat)*34.-12.+(d-.5)*16.);cold*=step(.5,wet);
       c=mix(land,deep,s);spec=s*(1.-cold);c=mix(c,mix(vec3(.80,.87,.93),vec3(.97),d)*mix(.86,1.,e),cold*mix(.92,1.,s));
       glow=smoothstep(480.,800.,T)*smoothstep(.09,.0,abs(fbm(q*3.)-.5))*(1.-s);
       float cv=fbm(p*vec3(2.6,4.2,2.6)+seed*2.+vec3(t*.012,0.,0.)+fbm(p*5.+seed)*.8),k=air<.5?0.:air<1.5?smoothstep(.72,.95,cv)*.5:air<2.5?smoothstep(.56-.05*wet,.78,cv)*.9:.55+.45*smoothstep(.3,.7,cv);
       c=mix(c,air>2.5?mix(vec3(.93,.78,.52),vec3(.90,.92,.95),smoothstep(90.,-20.,T))*(.8+.3*cv):vec3(.96),k);spec*=1.-k;glow*=1.-k;}
      float lit=smoothstep(-.05-.06*air,1.,l)*1.05+max(l,0.)*.3;if(gas>.5)lit*=.5+.5*sqrt(nv);vec3 H=normalize(sun+V);
      vec3 u=c*(lit+.018)+spec*pow(max(dot(N,H),0.),60.)*vec3(1.,.9,.7)*.7+glow*vec3(1.,.32,.06)*1.5;u+=rim*pow(1.-nv,2.6)*smoothstep(-.25,.6,l)*(.35+.28*air);gl_FragColor=vec4(u,1.);
      #include <colorspace_fragment>
     }` });
    const body = new THREE.Mesh(ball, mat()), U = body.material.uniforms, tilt = new THREE.Group(); tilt.rotation.z = -.35; tilt.add(body); globe.add(tilt); const ring = ringMesh(); tilt.add(ring);
    const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.16, '#fff'); r.addColorStop(.24, 'rgba(255,225,160,.55)'); r.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })(), star = s => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); m.scale.setScalar(s); return m };
    const sun = star(1); sun.position.copy(sunAt).multiplyScalar(60); globe.add(sun);
    const moons = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(ball, mat({ seed: 4 + i * 7.3, tint: [0xa09a90, 0xb08a62, 0x8f9aa6, 0xc0b8a0, 0x86736a][i] })); m.r = [2, 2.55, 1.62, 3, 3.4][i]; m.a = i * 2.4 + 1; m.scale.setScalar([.2, .13, .07, .16, .1][i]); globe.add(m); return m });
    // the map of where it is
    const at = d => .7 + Math.log10(d / .1) * 2.05, line = (r, c, o) => { const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([...Array(160)].map((_, i) => v3(Math.cos(i / 80 * Math.PI) * r, 0, Math.sin(i / 80 * Math.PI) * r))), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o })); l.frustumCulled = false; return l };
    const zone = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x4fc27a, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })), path = line(1, 0x8fd6a6, 1), me = new THREE.Mesh(ball, mat()); map.add(star(1.9), zone, path, me); let zoneR = 0;
    const others = NEAR.filter(n => n[0] !== 'pluto').map(([id, r, d], i) => { const m = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: WORLDS[id].c })); const a = [2.2, .5, 5.2, 3.9, .9, 2.7, 4.6, 5.9][i]; m.position.set(Math.cos(a) * at(d), 0, Math.sin(a) * at(d)); m.scale.setScalar(.05 + .07 * r ** .4); map.add(m, line(at(d), WORLDS[id].c, .25)); return { id, m } });
    const set = () => { if (dead) return; const J = judge(PLAN); for (const u of [U, me.material.uniforms]) { u.seed.value = PLAN.seed; u.T.value = J.T; u.sea.value = PLAN.water === 2 ? .58 : .47; u.wet.value = J.sea === 'water' || J.sea === 'ice' ? 1 : 0; u.air.value = J.air; u.gas.value = J.gas ? 1 : 0; u.live.value = J.v === 2 ? 1 : 0; u.big.value = Math.min(1, PLAN.r / 8); u.tint.value.setHSL(.05 + (PLAN.seed * .137 % 1) * .07, .32, .42); u.rim.value.set(J.gas ? J.T < -120 ? 0x7ab8e8 : 0xe8c79a : J.air === 3 ? 0xf0cf90 : J.air ? 0x5fa8f0 : 0) }
      ring.visible = !!PLAN.rings; moons.forEach((m, i) => { m.visible = i < PLAN.moons; m.off = PLAN.rings ? .95 : 0 }); sun.scale.setScalar(Math.min(60, 13 / PLAN.d ** .6)); const r = at(PLAN.d); path.scale.setScalar(r); me.position.set(Math.cos(1.45) * r, 0, Math.sin(1.45) * r); me.scale.setScalar(.09 + .09 * PLAN.r ** .4);
      const f = J.gas ? 0 : BLANKET[J.air]; zone.visible = f > 0; if (f && f !== zoneR) { zoneR = f; zone.geometry.dispose(); zone.geometry = new THREE.RingGeometry(at((255 * f / 318) ** 2), at((255 * f / 273) ** 2), 128); zone.geometry.rotateX(-Math.PI / 2) } };
    const W = { scene, deep: true, hush: true, light: 0, speed: 1, min: 1.5, max: 14, lift: 1, labels: [], pick: () => null, tl: null, tick(dt) { spin += dt; body.rotation.y += dt * .09; U.t.value = spin; moons.forEach((m, i) => { const a = m.a + spin * .5 / m.r ** 1.5, r = m.r + (m.off || 0); m.position.set(Math.cos(a) * r, Math.sin(a) * r * .16 * (i % 2 ? 1 : -1), Math.sin(a) * r) }) }, end() { dead = true; TRIPS.build.show = null; ctl.target.set(0, 0, 0) },
      start() { globe.visible = !far; map.visible = far; ctl.target.set(0, 0, 0); cam.position.set(...(far ? [0, 1, .62] : [.12, .22, 1])).setLength(W.home()) }, home: () => fitDist(far ? 6.2 : PLAN.rings ? 2.5 : 1.85), fit() { X.shift(); if (!W.touched) cam.position.setLength(W.home()) } };
    const go = f => () => { far = f; W.touched = false; W.start() }; W.views = [['Your planet', go(false)], ['Where it is', go(true)]];
    W.labels = [...others.map(({ id, m }) => ({ id, n: WORLDS[id].n, sm: 1, at: () => m.position, hide: () => !far })), { id: '', n: 'Your planet', at: () => me.position.clone().add(v3(0, .25, 0)), hide: () => !far }, { id: '', n: 'Good for water', sm: 1, at: () => v3(at((255 * zoneR / 293) ** 2), 0, 0).applyAxisAngle(v3(0, 1, 0), -2.9), hide: () => !far || !zone.visible }];
    TRIPS.build.show = () => { const was = ring.visible; set(); if (was !== ring.visible && !far && !W.touched) cam.position.setLength(W.home()) }; set(); return W;
  } };

// ---------- Bedtime mode ----------
const BED = ['Get cosy', 'The Moon', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Only stars', 'Home', 'Good night'];
const bedOff = () => { document.documentElement.classList.remove('bed', 'dark'); document.getElementById('night')?.remove(); dispatchEvent(new Event('resize')) };
TRIPS.bedtime = { n: 'Bedtime mode', c: '#8fa3d9', play: 1, pic: 'img/bedtime.webp',
  panel: () => `<div class="crumb"><a href="#age">← Your age</a><a href="#app">Take it with you →</a></div>
<header><p class="kind">A quiet trip</p><h1 class="long">Bedtime mode</h1><p>A slow, dim trip past the planets, with a calm voice and soft music. It lasts about ${Math.round(READ.bedtime[4] / 60 * 2) / 2} minutes. Then the screen goes dark by itself.</p><button type="button" class="btn" data-tell>${SPEAKER}<span>Start</span></button></header>
<section class="tale steps"><ol>${BED.map((s, i) => `<li><button type="button" data-step="${i}"><b>${s}</b>${esc(READ.bedtime[3][i][0])}</button></li>`).join('')}</ol></section>
<section class="note"><p><b>For grown-ups.</b> Turn the sound down low before you start. The screen gets darker all the way through and stays dark at the end, until someone taps it. The planets and the ring are real maps, shown closer together than they are.</p></section>`,
  scene: X => {
    const { THREE, cam, ctl, fitDist, tex, ringMesh, mat, small } = X, scene = new THREE.Scene(), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), READB = READ.bedtime, T = { t: 0, run: false, dur: READB[4], clip: 'bedtime', stops: BED.map((s, i) => [i ? (READB[3][i][1] - 2.5) / READB[4] : 0, s, READB[3][i][0]]) }, sun = v3(-.7, .25, .65).normalize(); let dead = false, was = false, lock = null, stop = -1;
    const globe = (id, o = {}) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), mat({ gas: o.gas, atm: o.atm, amb: .02 })), U = m.material.uniforms; U.sun.value.copy(o.sun || sun); tex(`tex/${id}.webp`).then(t => { if (!dead) U.map.value = t }).catch(() => {}); if (id === 'earth') { tex('tex/earth-night.webp').then(t => { if (!dead) { const l = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial({ uniforms: { m: { value: t } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 u;void main(){vec3 c=pow(texture2D(m,u).rgb,vec3(.4545));gl_FragColor=vec4(vec3(1.,.72,.38)*smoothstep(.1,.5,c.r)*1.3,1.);}', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); l.scale.setScalar(1.002); m.add(l) } }).catch(() => {}); tex('tex/earth-clouds.webp', 1).then(t => { if (!dead) { U.cloud.value = t; U.hasCloud.value = 1 } }).catch(() => {}) } m.rotation.y = o.turn || 0; g.add(m); g.ball = m; g.rotation.z = o.tilt || 0; if (o.ring) g.add(ringMesh()); g.visible = false; g.r = o.r || 1.7; scene.add(g); return g };
    const S = [null, globe('moon'), globe('mars', { atm: '#c98a5a' }), globe('jupiter', { gas: 1 }), globe('saturn', { gas: 1, ring: 1, tilt: -.42, r: 2.5 }), globe('uranus', { gas: 1, atm: '#9fd8e0', tilt: 1.5 }), globe('neptune', { gas: 1, atm: '#6fa8e8' }), null, globe('earth', { atm: '#4a8ae0', sun: v3(.86, .25, -.5).normalize(), turn: -.35 }), null], gl = $('#gl');
    // the picture fades out and in between two worlds, and gets darker all the way through
    const light = () => { const i = Math.max(0, stop), a = T.stops[i][0], b = T.stops[i + 1]?.[0] ?? 1, s = (T.t - a) * T.dur, e = (b - T.t) * T.dur; return Math.max(0, Math.min(1, (s + .4) / 3, e / (i === 9 ? 16 : 2.5))) * (i === 8 ? .95 : 1 - .55 * T.t) };
    const finish = () => { if (document.getElementById('night')) return; document.documentElement.classList.add('dark'); const n = document.createElement('button'); n.type = 'button'; n.id = 'night'; n.innerHTML = '<span>Good night</span>'; n.onclick = () => { bedOff(); T.t = 0; T.run = false }; document.body.append(n) };
    const keep = async on => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null } } catch {} };
    const W = { scene, deep: true, hush: true, free: 1, light: 0, tl: T, labels: [], views: [], speed: 1, min: 1.4, max: 20, pick: () => null,
      tick(dt) { const i = T.stops.findLastIndex(s => T.t >= s[0]), on = T.run; if (i !== stop) { stop = i; S.forEach((g, k) => g && (g.visible = k === i)); W.place() } if (on !== was) { was = on; if (on) { document.getElementById('night')?.remove(); document.documentElement.classList.remove('dark'); document.documentElement.classList.add('bed'); keep(true) } else { keep(false); if (T.t >= .995) finish(); else bedOff() } }
        const g = S[i], a = T.stops[i][0], b = T.stops[i + 1]?.[0] ?? 1, f = (T.t - a) / (b - a); if (g) { g.ball.rotation.y += dt * .035 } if (on) { const th = -.35 + .7 * f, d = fitDist(g ? g.r : 2) * (1.12 - .2 * f); cam.position.set(Math.sin(th) * d, d * (.12 + .06 * f), Math.cos(th) * d) } gl.style.opacity = on ? light().toFixed(3) : 1 },
      place() { const g = S[Math.max(0, stop)]; cam.position.set(-.33, .13, .94).setLength(fitDist(g ? g.r : 2) * 1.1) },
      start() { stop = -1; ctl.target.set(0, 0, 0); W.tick(0) }, fit() { cam.clearViewOffset(); const w = $('#stage').clientWidth, h = $('#stage').clientHeight; if (!T.run) w > 700 ? cam.setViewOffset(w, h, -w * .12, 0, w, h) : cam.setViewOffset(w, h, 0, -h * .05, w, h); W.place() },
      end() { dead = true; if (T.live || T.wait) hush(); keep(false); bedOff(); ctl.target.set(0, 0, 0) } };
    return W;
  } };
