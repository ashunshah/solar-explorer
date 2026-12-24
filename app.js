// 3D side of the site: routing, time, the orbit map and the globes. Lengths in the orbit map are display units; around a globe 1 unit = that world's radius.
(async () => {
const RAD = Math.PI / 180, DAY = 864e5, J2000 = 2451545;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const [moons, stars, sky3] = await Promise.all(['moons.json', 'stars.json', 'sky.json'].map(f => fetch(f).then(r => r.json()).catch(() => []))); skyReady(sky3);
CAT = moons; moons.forEach(m => MOON[m.id] = m);

let dockOf = null; const dock = deep => { if (dockOf === deep) return; dockOf = deep; $('#dock').classList.toggle('far', !!deep); $('#dock').classList.toggle('wide', deep === 'sky'); $('#dock').innerHTML = deep === 'trips' ? TORDER.map(i => `<a href="#${i}" style="--w:${TRIPS[i].c}"><img class="r" src="${tripPic(i)}" alt="">${TRIPS[i].short || TRIPS[i].n}</a>`).join('') : deep === 'earth' ? EORDER.map(i => `<a href="#${i}" style="--w:${EARTHS[i].c}"><img class="r" src="${ePic(i)}" alt="">${EARTHS[i].short}</a>`).join('') : deep === 'sky' ? ['constellations', ...CORDER.map(k => 'c-' + k)].map(i => `<a href="#${i}" style="--w:${SKY[i].c}"><img class="r" src="${skyPic(i)}" alt="">${esc(i === 'constellations' ? 'All 88' : SKY[i].n)}</a>`).join('') : deep ? DORDER.map(i => `<a href="#${i}" style="--w:${DEEP[i].c}"><img class="r" src="${dpic(i)}" alt="">${esc(DEEP[i].short || DEEP[i].n)}</a>`).join('') : ORDER.map(i => `<a href="#${i}" style="--w:${WORLDS[i].c}"><img src="${pic(i)}" alt="">${WORLDS[i].n}</a>`).join('') };
dock(false);

// ---------- time ----------
let sim = Date.now(), playing = !calm, rate = 1;                 // rate: simulated days per real second
const jd = () => sim / DAY + 2440587.5;
const RMIN = .002, RMAX = 200, toRate = v => RMIN * (RMAX / RMIN) ** (v / 100), toV = r => 100 * Math.log(r / RMIN) / Math.log(RMAX / RMIN);
const icon = () => { $('#play').innerHTML = playing ? '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M3 1l11 7-11 7z"/></svg>'; $('#play').setAttribute('aria-label', playing ? 'Pause time' : 'Run time') };
const setRate = r => { rate = r; $('#speed').value = toV(r) };
$('#play').onclick = () => { playing = !playing; icon() }; $('#speed').oninput = e => { rate = toRate(+e.target.value); shown = ''; if (!playing) { playing = true; icon() } }; $('#today').onclick = () => { sim = Date.now(); shown = '' };
let shown = '';
const showDate = () => { const t = new Date(sim).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); const s = rate < 1 / 24 ? nf(rate * 1440) + ' min a second' : rate < 1 ? nf(rate * 24, 1) + ' hours a second' : nf(rate, rate < 10 ? 1 : 0) + ' days a second'; const k = t + s; if (k !== shown) { shown = k; $('#date').innerHTML = `${t}<small>${s}</small>` } };
icon();

// ---------- orbits ----------
const kepler = (M, e) => { M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; let E = e > .8 ? Math.PI * Math.sign(M || 1) : M + e * Math.sin(M); for (let k = 0; k < 12; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-7) break } return E };
const place = (a, e, i, O, w, E) => { const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
  return [(cw * cO - sw * sO * ci) * x + (-sw * cO - cw * sO * ci) * y, (cw * sO + sw * cO * ci) * x + (-sw * sO + cw * cO * ci) * y, sw * si * x + cw * si * y] };
const elems = (id, j) => { const w = WORLDS[id]; if (w.el) { const T = (j - J2000) / 36525, [a, e, i, L, p, O] = w.el[0].map((v, k) => v + w.el[1][k] * T); return { a, e, i: i * RAD, O: O * RAD, w: (p - O) * RAD, M: (L - p) * RAD } }
  const [a, e, i, O, p, M, n] = w.kep; return { a, e, i: i * RAD, O: O * RAD, w: p * RAD, M: (M + n * (j - 2461200.5)) * RAD } };
WORLDS.halley = { n: 'Halley’s Comet', c: '#bfe6ff', kep: [17.928635, .967936, 162.19053, 59.098947, 112.241431, 0, .0129833] };
{ const h = WORLDS.halley.kep; h[5] = (2461200.5 - 2446469.97) * h[6] }
const helio = (id, j) => { const o = elems(id, j); return place(o.a, o.e, o.i, o.O, o.w, kepler(o.M, o.e)) };
// planet-equator frames: basis vectors in ecliptic coordinates
const eq = (ra, de) => { const a = ra * RAD, d = de * RAD, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d), c = .9174821, s = .3977772; return [x, y * c + z * s, -y * s + z * c] };
const basis = (ra, de) => { const z = eq(ra, de), x = eq(ra + 90, 0), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return [x, y, z] };
const moonOrbit = (m, t) => { const o = m.o, ci = Math.cos(o[4] * RAD), dw = o[7] ? Math.sign(5 * ci * ci - 1) * 360 / (o[7] * 365.25) : 0, dn = o[8] ? -Math.sign(ci) * 360 / (o[8] * 365.25) : 0, n = 360 / o[6] - dw - dn; return { w: (o[2] + dw * t) * RAD, O: (o[5] + dn * t) * RAD, M: (o[3] + n * t) * RAD } };
const moonAt = (m, j, E) => { let p; if (!m.o) { const x = MOONS[m.id], a = 2 * Math.PI * (j / x.per); p = [x.dist * Math.cos(a), x.dist * Math.sin(a), 0]; if (E != null) p = [x.dist * Math.cos(E), x.dist * Math.sin(E), 0]; const w = WORLDS[m.p]; m.b ||= basis(w.ra, w.dec) } else { const q = moonOrbit(m, j - 2461041.5); p = place(m.o[0], m.o[1], m.o[4] * RAD, q.O, q.w, E ?? kepler(q.M, m.o[1])); if (m.pole) m.b ||= basis(...m.pole) }
  const b = m.b; return b ? [0, 1, 2].map(k => p[0] * b[0][k] + p[1] * b[1][k] + p[2] * b[2][k]) : p };

// ---------- 3D set-up ----------
let THREE, OrbitControls, R3;
try { THREE = await import('three'); ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
  R3 = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }) } catch (e) { console.warn('3D is unavailable', e); R3 = null }
let G = null;
if (R3) G = scene3d();

function scene3d() {
  const V = (p, s = 1) => new THREE.Vector3(p[0] * s, p[2] * s, -p[1] * s);      // ecliptic → screen axes
  const el = $('#stage'), cam = new THREE.PerspectiveCamera(35, 1, .01, 1e5), ctl = new OrbitControls(cam, $('#gl'));
  R3.setPixelRatio(Math.min(devicePixelRatio, 2)); R3.setClearColor(0x060608);
  ctl.enablePan = false; ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.rotateSpeed = .6;
  const maxTex = Math.min(R3.capabilities.maxTextureSize, innerWidth < 700 ? 2048 : 4096);

  const cache = new Map();
  const tex = (url, data) => { if (cache.has(url)) return cache.get(url); const p = fetch(url).then(r => { if (!r.ok) throw Error(url); return r.blob() }).then(async b => {
      let t; try { let bm = await createImageBitmap(b, { imageOrientation: 'flipY' }); if (bm.width > maxTex) { const s = await createImageBitmap(bm, { resizeWidth: maxTex, resizeHeight: Math.round(bm.height * maxTex / bm.width), resizeQuality: 'high' }); bm.close(); bm = s } t = new THREE.Texture(bm); t.flipY = false }
      catch { const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); t = new THREE.Texture(im) }          // older browsers
      t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t });
    cache.set(url, p); p.catch(() => cache.delete(url)); return p };
  const drop = url => { const p = cache.get(url); cache.delete(url); p?.then(t => { t.image.close?.(); t.dispose() }) };
  const px = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t }, grey = px(120, 115, 108), none = px(0, 0, 0);

  const VS_ = `varying vec2 vUv;varying vec3 vN,vP;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FS_ = `uniform sampler2D map,night,cloud,ring;uniform vec3 sun,atm,pole,centre;uniform float hasNight,hasCloud,hasRing,sunny,shift,gas,amb,t,size;varying vec2 vUv;varying vec3 vN,vP;
  void main(){vec3 N=normalize(vN),W=normalize(cameraPosition-vP);float nv=max(dot(N,W),0.),l=dot(N,sun);
   if(sunny>.5){vec2 q=vec2(sin(vUv.y*31.+t*.5)+sin(vUv.x*37.7-t*.4),cos(vUv.x*31.4+t*.45))*.0016;vec3 c=texture2D(map,vUv+q).rgb;c=c*(.75+.7*nv)+vec3(.55,.2,.02)*pow(1.-nv,2.5);gl_FragColor=vec4(c,1.);
   }else{vec3 c=texture2D(map,vUv).rgb;float cl=0.;if(hasCloud>.5){cl=texture2D(cloud,vUv+vec2(shift,0.)).r;c=mix(c,vec3(.95),cl*.9);}
    float d=smoothstep(-.06,1.,l)*1.02+max(l,0.)*.35;if(gas>.5)d*=.55+.45*pow(nv,.5);
    if(hasRing>.5){vec3 q=vP-centre;float h=dot(q,pole),k=-h/dot(sun,pole);if(k>0.){float r=length(q+sun*k)/size;float a=(r-1.241)/(2.2737-1.241);if(a>0.&&a<1.)d*=1.-.8*texture2D(ring,vec2(a,.5)).a;}}
    vec3 o=c*(d*1.02+amb);if(hasNight>.5)o+=pow(texture2D(night,vUv).rgb,vec3(1.5))*vec3(1.6,1.25,.8)*smoothstep(.08,-.16,l)*(1.-cl*.7);
    o+=atm*pow(1.-nv,3.)*smoothstep(-.2,.6,l)*.75;gl_FragColor=vec4(o,1.);}
   #include <colorspace_fragment>
  }`;
  const mat = o => new THREE.ShaderMaterial({ vertexShader: VS_, fragmentShader: FS_, uniforms: { map: { value: grey }, night: { value: none }, cloud: { value: none }, ring: { value: none }, sun: { value: new THREE.Vector3(1, 0, 0) }, atm: { value: new THREE.Color(o.atm || 0) }, pole: { value: new THREE.Vector3(0, 1, 0) }, centre: { value: new THREE.Vector3() }, hasNight: { value: 0 }, hasCloud: { value: 0 }, hasRing: { value: 0 }, sunny: { value: o.sunny ? 1 : 0 }, shift: { value: 0 }, gas: { value: o.gas ? 1 : 0 }, amb: { value: o.amb ?? .012 }, t: { value: 0 }, size: { value: 1 } } });
  const ball = new THREE.SphereGeometry(1, 128, 64), small = new THREE.SphereGeometry(1, 40, 20);
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, 'rgba(255,214,130,1)'); r.addColorStop(.3, 'rgba(255,160,50,.42)'); r.addColorStop(.6, 'rgba(255,110,20,.1)'); r.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c) })();
  const halo = s => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); m.scale.setScalar(s); return m };
  const dotMat = (size, opt = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: size }, o: { value: opt.o ?? 1 } }, vertexShader: `attribute vec3 color;attribute float s;varying vec3 c;uniform float k;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*k;}`, fragmentShader: `varying vec3 c;uniform float o;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.32,d);gl_FragColor=vec4(c,a*o);}` });
  const points = (pos, col, siz, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); g.setAttribute('s', new THREE.BufferAttribute(new Float32Array(siz), 1)); const p = new THREE.Points(g, m); p.frustumCulled = false; return p };

  // sky: real stars, coloured by B−V
  const sky = new THREE.Scene(); const dpr = R3.getPixelRatio();
  { const p = [], c = [], s = []; for (const [ra, de, mag, bv] of stars) { const v = V(eq(ra, de), 50); p.push(v.x, v.y, v.z); const b = Math.pow(2.512, -(mag - 1.2) * .42), k = Math.min(1, .16 + b * .75), h = Math.max(-.2, Math.min(1.7, bv)); c.push(k * Math.min(1, .72 + h * .3), k * (.86 - Math.abs(h - .5) * .12), k * Math.min(1, 1.02 - h * .32)); s.push(Math.min(4.2, 1.1 + b * 1.7)) } if (p.length) sky.add(points(p, c, s, dotMat(dpr))) }

  let W = null;                                  // the scene on show: {scene, tick, pick, labels, ...}
  const lab = $('#labels'); let labels = [];
  const setLabels = L => { lab.innerHTML = ''; labels = L.map(l => { const a = document.createElement('a'); a.href = '#' + l.id; a.textContent = l.n; a.tabIndex = -1; if (l.sm) a.className = 'sm'; if (l.id === 'halley' || !l.id) a.removeAttribute('href'); if (l.c) { a.style.borderLeft = '10px solid ' + l.c; a.className += ' key' } lab.append(a); return { ...l, a, w: 0 } }); labels.forEach(l => l.w = l.a.offsetWidth) };
  const tip = document.createElement('a'); tip.className = 'tip';
  const v3 = new THREE.Vector3(), size = { w: 1, h: 1 };
  const project = p => { v3.copy(p).project(cam); return { x: (v3.x + 1) / 2 * size.w, y: (1 - v3.y) / 2 * size.h, on: v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02 } };
  let introBox = [0, 0], capBox = [0, 0]; function placeLabels() { const used = []; for (const l of labels) { const s = project(l.at()), ok = s.on && !(l.hide && l.hide()) && !(l.intro && s.x < introBox[0] && s.y < introBox[1]) && !(W.free && s.x < capBox[0] && s.y < capBox[1]), x = s.x + (l.off ? l.off() : 8), y = s.y - 15, hit = ok && used.some(u => x < u.x + u.w && x + l.w > u.x && Math.abs(y - u.y) < (l.c ? 13 : 20)); if (ok && !hit) { used.push({ x, y, w: l.w }); l.a.style.transform = `translate(${x}px,${y}px)`; l.a.style.visibility = 'visible' } else l.a.style.visibility = 'hidden' } }
  const resize = () => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return; size.w = r.width; size.h = r.height; const ib = $('#intro'); introBox = [ib.offsetLeft + ib.offsetWidth, ib.offsetTop + ib.offsetHeight + 12]; R3.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); W?.fit?.() };
  new ResizeObserver(resize).observe(el);
  const under = () => size.w < 700 ? 62 : 70, shift = () => cam.setViewOffset(size.w, size.h, 0, under() / 2, size.w, size.h);
  const fitDist = r => { const v = Math.tan(35 / 2 * RAD) * (1 - (W?.lift ? under() / size.h : 0)), h = Math.tan(35 / 2 * RAD) * cam.aspect; return r / Math.min(v, h) };
  let fly = null; const flyTo = (d, ms = 900) => { fly = calm ? null : { a: cam.position.distanceTo(ctl.target), b: d, t: 0, ms }; if (calm) cam.position.sub(ctl.target).setLength(d).add(ctl.target) };
  const look = (dir, d) => { if (!dir) return flyTo(d, 1100); const a = cam.position.clone().sub(ctl.target).normalize(), b = dir.normalize(); if (calm) { cam.position.copy(b).setLength(d).add(ctl.target); return } fly = { a: cam.position.distanceTo(ctl.target), b: d, t: 0, ms: 1400, from: a, to: b } };
  $('#gl').addEventListener('pointerdown', () => fly = null); $('#gl').addEventListener('wheel', () => { fly = null; W && (W.touched = true) }, { passive: true });

  // ---------- the orbit map ----------
  function orbitMap() {
    const scene = new THREE.Scene(), ids = [...ORDER.slice(1), 'halley'], bodies = {}, f = { k: 0, to: 0 };
    const warp = r => Math.pow(r, .5 + .5 * f.k) * (6 + (1.1 - 6) * f.k), put = p => { const r = Math.hypot(...p); return V(p, warp(r) / r) }, sz = () => 1 - .86 * f.k;
    const sun = new THREE.Mesh(ball, mat({ sunny: 1 })); tex('sm/sun.webp').then(t => sun.material.uniforms.map.value = t); const h = halo(8); scene.add(sun, h);
    for (const id of ids) { const w = WORLDS[id], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(257 * 3), 3)); const dwarf = !PLANETS.includes(id);
      const line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: w.c, transparent: true, opacity: dwarf ? .2 : .5 })); line.frustumCulled = false; scene.add(line);
      let m = null, r = .12; if (id !== 'halley') { r = .4 * (w.R / 6371) ** .42; m = new THREE.Mesh(small, mat({ amb: .3, atm: w.atm })); tex(`sm/${id}.webp`).then(t => m.material.uniforms.map.value = t); if (w.dec != null) m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V(eq(w.ra, w.dec)).normalize()); scene.add(m) }
      else { m = points([0, 0, 0], [.8, .95, 1], [7], dotMat(dpr)); scene.add(m) }
      if (id === 'saturn') { const ring = ringMesh(); m.add(ring) }
      bodies[id] = { id, m, line, r, dwarf, p: new THREE.Vector3() } }
    const belt = (n, a, b, hgt, col, o) => { const P = []; for (let i = 0; i < n; i++) { let r; do r = a + (b - a) * Math.random(); while (b < 4 && [2.5, 2.82, 2.95].some(k => Math.abs(r - k) < .025)); const t = Math.random() * 7, z = (Math.random() + Math.random() - 1) * hgt * r; P.push([r * Math.cos(t), r * Math.sin(t), z]) } const m = points(P.flat(), P.flatMap(() => { const k = .5 + Math.random() * .5; return col.map(x => x * k) }), P.map(() => 1 + Math.random() * .9), dotMat(dpr, { o })); m.userData = P; scene.add(m); return m };
    const belts = [belt(3200, 2.1, 3.3, .16, [.75, .66, .55], .55), belt(4200, 38, 49, .14, [.55, .66, .78], .42)];
    const shape = () => { const j = jd(); for (const id of ids) { const o = elems(id, j), at = bodies[id].line.geometry.attributes.position; for (let i = 0; i <= 256; i++) { const v = put(place(o.a, o.e, o.i, o.O, o.w, i / 256 * 2 * Math.PI)); at.setXYZ(i, v.x, v.y, v.z) } at.needsUpdate = true }
      for (const b of belts) { const at = b.geometry.attributes.position; b.userData.forEach((p, i) => { const v = put(p); at.setXYZ(i, v.x, v.y, v.z) }); at.needsUpdate = true } sun.scale.setScalar(1.35 * sz() * (1 - .45 * f.k)); h.scale.setScalar(8 * sz() * (1 - .45 * f.k)) };
    shape();
    const home = () => fitDist(35.5) * (cam.aspect < 1 ? .74 : .7);
    const L = [{ id: 'sun', n: 'Sun', at: () => sun.position, off: () => off(sun.position, 1.4 * sz()) }, ...[...PLANETS, 'pluto', 'ceres', 'eris', 'haumea', 'makemake', 'halley'].map(id => ({ id, n: WORLDS[id].n, intro: 1, sm: !PLANETS.includes(id), at: () => bodies[id].p, off: () => off(bodies[id].p, bodies[id].r * sz()) }))];
    const off = (p, r) => r / Math.tan(17.5 * RAD) / Math.max(.1, cam.position.distanceTo(p)) * size.h / 2 + 3;
    return { scene, labels: L, speed: 4, min: 2, max: 400, start: () => { const d = home(); cam.position.set(.25, .62, .75).setLength(d); ctl.target.set(0, 0, 0) }, fit() { const on = cam.aspect > 1.1; on ? cam.setViewOffset(size.w, size.h, -size.w * .055, -size.h * .02, size.w, size.h) : cam.setViewOffset(size.w, size.h, 0, -size.h * .07, size.w, size.h); if (!this.touched) cam.position.setLength(home()) },
      views: [['Easy to see', () => { f.to = 0 }], ['True distances', () => { f.to = 1 }]],
      tick(dt) { if (f.k !== f.to) { f.k = calm ? f.to : f.to > f.k ? Math.min(1, f.k + dt * .9) : Math.max(0, f.k - dt * .9); shape() } const j = jd(); sun.rotation.y = 2 * Math.PI * (j % 25.38) / 25.38; sun.material.uniforms.t.value += dt;
        for (const b of Object.values(bodies)) { b.p.copy(put(helio(b.id, j))); b.m.position.copy(b.p); if (b.id !== 'halley') { b.m.scale.setScalar(b.r * sz()); b.m.material.uniforms.sun.value.copy(b.p).negate().normalize() } } },
      pick(x, y) { let best = null, bd = 26; for (const l of L) { if (l.id === 'halley') continue; const s = project(l.at()), rr = l.off() - 3, d = Math.hypot(s.x - x, s.y - y) - rr; if (s.on && d < bd) { bd = d; best = l } } return best && { id: best.id, n: best.n, at: best.at() } } };
  }

  function ringMesh(cb) { const g = new THREE.RingGeometry(1.241, 2.2737, 180, 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 1.241) / 1.0327, .5);
    const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { map: { value: none }, sun: { value: new THREE.Vector3(1, 0, 0) }, on: { value: 0 }, flat_: { value: .902 }, dye: { value: new THREE.Color() }, dyed: { value: 0 } }, vertexShader: `varying vec2 vUv;varying vec3 vP;void main(){vUv=uv;vP=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D map;uniform vec3 sun,dye;uniform float on,dyed;varying vec2 vUv;varying vec3 vP;void main(){vec4 c=texture2D(map,vUv);c.rgb=mix(c.rgb,dye*(.35+1.3*dot(c.rgb,vec3(.33))),dyed);float k=dot(vP,sun);vec3 q=vP-sun*k;float s=k<0.?smoothstep(.93,1.,length(q)):1.;gl_FragColor=vec4(c.rgb*(.06+.94*mix(1.,s,on)),c.a);
      #include <colorspace_fragment>
      }` });
    tex('tex/saturn-ring.png').then(t => { m.uniforms.map.value = t; cb?.(t) }); const r = new THREE.Mesh(g, m); r.rotation.x = -Math.PI / 2; return r }

  const lump = seed => { const g = new THREE.SphereGeometry(1, 96, 48), p = g.attributes.position, r = i => { const s = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; return s - Math.floor(s) }, B = [...Array(9)].map((_, i) => [new THREE.Vector3(r(i) - .5, r(i + 20) - .5, r(i + 40) - .5).normalize(), .1 + r(i + 60) * .16, r(i + 80) > .5 ? 1 : -1, 2 + r(i + 7) * 5]), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let k = 1; for (const b of B) k += b[2] * b[1] * Math.exp((v.dot(b[0]) - 1) * b[3]) * .8; p.setXYZ(i, v.x * k * 1.12, v.y * k * .86, v.z * k * .96) } g.computeVertexNormals();
    const n = g.attributes.normal; for (let y = 0; y <= 48; y++) { const a = y * 97, b = a + 96; const s = v.fromBufferAttribute(n, a).add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, s.x, s.y, s.z); n.setXYZ(b, s.x, s.y, s.z) } return g };

  // ---------- one world and its moons ----------
  const FACE = { earth: -20, jupiter: -45, pluto: 175, mars: -75, io: 40, iapetus: 45, mimas: -110, europa: 90, ganymede: 170, neptune: 150, ceres: -120, miranda: 60, charon: 0, dione: 60, venus: 60 };   // longitude shown first
  function world(id) {
    const scene = new THREE.Scene(), w = WORLDS[id], m = MOON[id], x = MOONS[id] || {}, P = w || WORLDS[m.p], hostId = w ? id : m.p, mapped = hasMap(id), file = mapped ? x.map || id : 'rock', big = [], isSun = id === 'sun';
    const mt = mat({ sunny: isSun, atm: w?.atm || x.atm, gas: ['jupiter', 'saturn', 'uranus', 'neptune'].includes(id), amb: .014 });
    const seed = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 997;
    const body = new THREE.Mesh(mapped ? ball : lump(seed), mt), sh = w?.sh || x.sh; let flat = 1;
    if (sh) { const g = ball.clone(), p = g.attributes.position, n = g.attributes.normal, k = Math.cbrt(sh[0] * sh[1] * sh[2]), s = w ? sh : sh.map(q => q / k), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) * s[0], p.getY(i) * s[1], p.getZ(i) * s[2]); v.set(n.getX(i) / s[0], n.getY(i) / s[1], n.getZ(i) / s[2]).normalize(); n.setXYZ(i, v.x, v.y, v.z) } body.geometry = g; flat = Math.max(...s) }
    const holder = new THREE.Group(), pole = V(eq(P.ra ?? 0, P.dec ?? 90)).normalize(); holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pole); holder.add(body); scene.add(holder);
    const U = mt.uniforms; U.pole.value.copy(pole);
    if (isSun) scene.add(halo(7.5));
    const urls = [`tex/${file}.webp`], note = $('#load'); note.textContent = `Loading ${nameOf(id)}…`; let dead = false;
    tex(`sm/${file}.webp`).then(t => { if (!dead && U.map.value === grey) U.map.value = t }).catch(() => {});
    tex(urls[0]).then(t => { if (!dead) { U.map.value = t; note.textContent = '' } }).catch(() => { if (!dead) note.textContent = 'The detailed map did not load. Showing a simpler one.' });
    if (id === 'earth') { urls.push('tex/earth-night.webp', 'tex/earth-clouds.webp'); tex(urls[1]).then(t => { U.night.value = t; U.hasNight.value = 1 }).catch(() => {}); tex(urls[2], 1).then(t => { U.cloud.value = t; U.hasCloud.value = 1 }).catch(() => {}) }
    let ring = null;
    if (id === 'saturn') { ring = ringMesh(t => { U.ring.value = t; U.hasRing.value = 1 }); ring.material.uniforms.on.value = 1; holder.add(ring) }
    const thin = { uranus: [[41840, 60, .3], [42235, 60, .35], [42575, 60, .3], [44720, 60, .4], [45660, 60, .4], [47175, 60, .35], [47625, 60, .4], [48300, 60, .4], [51150, 110, .8]], neptune: [[41900, 1600, .06], [53220, 130, .4], [55200, 3600, .05], [62935, 130, .5]], jupiter: [[126000, 5600, .1]] }[id];
    for (const [r, wd, o] of thin || []) { const g = new THREE.Mesh(new THREE.RingGeometry((r - wd) / w.Req, (r + wd) / w.Req, 200), new THREE.MeshBasicMaterial({ color: id === 'uranus' ? 0xb8c4c6 : 0xb9a99a, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false })); g.rotation.x = -Math.PI / 2; holder.add(g) }
    if (hostId === 'haumea' && w) { const g = new THREE.Mesh(new THREE.RingGeometry(2252 / 798, 2322 / 798, 200), new THREE.MeshBasicMaterial({ color: 0xcfd3da, transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false })); g.rotation.x = -Math.PI / 2; holder.add(g) }
    // moons, at true distances and sizes
    const list = w ? moonsOf(id).filter(k => k.o || MOONS[k.id]?.dist) : [], rp = w?.Req || w?.R, main = [], col = new THREE.Color(P.c); let pts = null, faint = null, L = [];
    if (list.length) {
      const star = list.filter(k => MOONS[k.id]).sort((a, b) => (radius(b.id) || 0) - (radius(a.id) || 0)), hot = new Set(star.map(k => k.id)), j = jd(), seg = [];
      for (const k of list) { const N = hot.has(k.id) ? 180 : 64, q = []; for (let i = 0; i <= N; i++) q.push(V(moonAt(k, j, i / N * 2 * Math.PI), 1 / rp)); if (hot.has(k.id) && (radius(k.id) > 100 || list.length < 30)) { const g = new THREE.BufferGeometry().setFromPoints(q), l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: P.c, transparent: true, opacity: .5 })); l.frustumCulled = false; scene.add(l); big.push(l) } else for (let i = 0; i < N; i++) seg.push(q[i].x, q[i].y, q[i].z, q[i + 1].x, q[i + 1].y, q[i + 1].z) }
      if (seg.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(seg), 3)); faint = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: P.c, transparent: true, opacity: .1, depthWrite: false })); faint.frustumCulled = false; scene.add(faint) }
      pts = points(list.flatMap(() => [0, 0, 0]), list.flatMap(k => hot.has(k.id) ? [1, 1, 1] : [col.r * .8 + .2, col.g * .8 + .2, col.b * .8 + .2]), list.map(k => { const r = radius(k.id) || 1; return r > 1000 ? 9 : r > 150 ? 7 : r > 30 ? 5 : 3.2 }), dotMat(dpr)); scene.add(pts);
      list.forEach((k, i) => { k.v = new THREE.Vector3(); if (hasMap(k.id) && radius(k.id)) { const b = new THREE.Mesh(small, mat({ amb: .04 })); b.scale.setScalar(radius(k.id) / rp); tex(`sm/${MOONS[k.id].map || k.id}.webp`).then(t => b.material.uniforms.map.value = t).catch(() => {}); scene.add(b); main.push([k, b]) } });
      L = star.slice(0, 26).map(k => ({ id: k.id, n: k.n, at: () => k.v, sm: (radius(k.id) || 0) < 180, off: () => 8, hide: () => { const d = cam.position.length(); if (k.o && d > axisKm(k) / rp * 30) return true; return d < near() * 1.35 && list.length > 1 || behind(k.v) } }));
      L.unshift({ id, n: w.n, at: () => scene.position, off: () => Math.max(8, 1 / Math.tan(17.5 * RAD) / cam.position.length() * size.h / 2 + 4), hide: () => cam.position.length() < 40 });
    }
    const behind = p => { const o = cam.position, d = v3.copy(p).sub(o), len = d.length(); d.divideScalar(len); const b = -o.dot(d); return b > 0 && b < len && o.lengthSq() - b * b < 1 };
    const sunAt = () => { if (isSun) return new THREE.Vector3(1, 0, 0); return V(helio(hostId, jd())).negate().normalize() };
    const wide = id === 'saturn' ? 2.35 : flat, near = () => fitDist(wide) * (id === 'saturn' ? .92 : 1.24);
    const majors = list.filter(k => (radius(k.id) || 0) > (id === 'mars' ? 1 : id === 'pluto' || w?.kind === 'Dwarf planet' ? 1 : 190) && k.id !== 'nereid'), out = a => Math.max(...a.map(k => axisKm(k))) / rp;
    const views = [['Globe', () => flyTo(near())]]; if (majors.length) views.push([list.length > 5 ? 'Big moons' : list.length > 1 ? 'Moons' : 'Moon', () => flyTo(fitDist(out(majors)) * 1.12)]); if (list.length > 8) views.push([`All ${moonsOf(id).length} moons`, () => flyTo(fitDist(out(list)) * 1.0)]);
    const T = Math.abs(w ? w.rot / 24 : m.o ? m.o[6] : x.per), dir = id === 'venus' || id === 'uranus' ? -1 : 1; let spun = 0, last = jd();
    return { scene, labels: L, views, speed: Math.min(20, T / 90), min: flat * 1.25, max: list.length ? fitDist(out(list)) * 2.2 : 30, near,
      start() { const s = sunAt(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3().crossVectors(up, s).normalize(); const d = s.clone().multiplyScalar(.74).addScaledVector(side, .62); d.y = 0; d.normalize(); d.y = id === 'saturn' ? .62 : .2; cam.position.copy(d).setLength(near() * (calm ? 1 : 1.9)); ctl.target.set(0, 0, 0); const c = cam.position.clone().applyQuaternion(holder.quaternion.clone().invert()); spun = Math.atan2(-c.z, c.x) - (FACE[id] ?? 0) * RAD; if (!calm) flyTo(near(), 1300) },
      lift: 1, fit() { shift(); if (!this.touched && !fly) cam.position.setLength(near()) },
      tick(dt) { const j = jd(); let dj = j - last; last = j; spun = (spun + dir * 2 * Math.PI * dj / T) % (2 * Math.PI); body.rotation.y = spun; const s = sunAt(); U.sun.value.copy(s); U.t.value += dt; U.shift.value = (U.shift.value + dj * .02) % 1; if (ring) ring.material.uniforms.sun.value.copy(s);
        const d = cam.position.length(), f = Math.min(1, Math.max(0, (d / near() - 1.25) / 1.2)); big.forEach(l => l.material.opacity = .55 * f); if (faint) faint.material.opacity = (list.length > 200 ? .07 : list.length > 100 ? .1 : .22) * (majors.length ? Math.min(1, Math.max(0, (d / fitDist(out(majors)) - 1.25) / 1.5)) : f);
        if (pts) { const a = pts.geometry.attributes.position; list.forEach((k, i) => { const p = moonAt(k, j); k.v.set(p[0] / rp, p[2] / rp, -p[1] / rp); a.setXYZ(i, k.v.x, k.v.y, k.v.z) }); a.needsUpdate = true; pts.material.uniforms.o.value = .15 + .85 * f; for (const [k, b] of main) { b.position.copy(k.v); b.material.uniforms.sun.value.copy(s) } } },
      pick(px_, py) { let best = null, bd = 16; if (cam.position.length() < near() * 1.35 && list.length > 1) return null; for (const k of list) { const q = project(k.v), d = Math.hypot(q.x - px_, q.y - py); if (q.on && d < bd && !behind(k.v)) { bd = d; best = k } } return best && { id: best.id, n: best.n, at: best.v } },
      end() { dead = true; urls.forEach(drop); if (body.geometry !== ball) body.geometry.dispose() } };
  }

  // ---------- pointer ----------
  let down = null, hover = null; const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  $('#gl').addEventListener('pointerdown', e => down = at(e));
  $('#gl').addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; hover = at(e) }); $('#gl').addEventListener('pointerleave', () => { hover = null; tip.remove() });
  $('#gl').addEventListener('pointerup', e => { const p = at(e); if (down && Math.hypot(p[0] - down[0], p[1] - down[1]) < 6) { const h = W?.pick(...p); if (h) location.hash = h.id } down = null });
  $('#gl').addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], o = cam.position.clone().sub(ctl.target), s = new THREE.Spherical().setFromVector3(o); if (k) { s.theta += k[0] * .15; s.phi = Math.min(3, Math.max(.1, s.phi + k[1] * .12)) } else if (e.key === '+' || e.key === '=') s.radius = Math.max(ctl.minDistance, s.radius * .85); else if (e.key === '-') s.radius = Math.min(ctl.maxDistance, s.radius * 1.18); else return; e.preventDefault(); fly = null; W.touched = true; cam.position.copy(ctl.target).add(o.setFromSpherical(s)) });

  // glowing dust adds up far past white, so those scenes are drawn in high range first and then toned down
  let hdr = null; const tone = { s: new THREE.Scene(), c: new THREE.Camera(), m: new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { map: { value: null }, k: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D map;uniform float k;varying vec2 u;void main(){vec3 c=max(vec3(0.),texture2D(map,u).rgb)*k;float l=max(dot(c,vec3(.3,.5,.2)),1e-5),t=1.-exp(-l);c*=t/l;c=mix(c,vec3(t),smoothstep(.55,1.,t)*.55)+vec3(.0018,.0018,.0024);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` }) }; { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), tone.m); q.frustumCulled = false; tone.s.add(q) }
  const canHdr = R3.extensions.has('EXT_color_buffer_float') || R3.extensions.has('EXT_color_buffer_half_float');
  const target = () => { const v = R3.getDrawingBufferSize(new THREE.Vector2()); if (!hdr) hdr = new THREE.WebGLRenderTarget(v.x, v.y, { type: THREE.HalfFloatType, samples: 4 }); if (hdr.width !== v.x || hdr.height !== v.y) hdr.setSize(v.x, v.y); return hdr };

  // ---------- step-by-step stories ----------
  const tl = $('#tl'), tb = $('#tplay'), tr = $('#tpos'); let told = -1, ran = false;
  const PLAY = '<svg viewBox="0 0 16 16"><path d="M3 1l11 7-11 7z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
  tb.onclick = () => { const T = W.tl; if (!T.run && T.t >= .999) T.t = 0; T.run = !T.run; told = -1; if (T.clip) T.run ? narrate(T) : hush() }; tr.oninput = () => { if (W.tl.clip) hush(); W.tl.t = tr.value / 1000; W.tl.run = false; told = -1 };
  document.addEventListener('click', e => { const T = W?.tl, b = e.target.closest('[data-step]'); if (!T || !T.clip) return; if (e.target.closest('[data-tell]')) return tb.onclick(); if (b) { hush(); T.t = T.stops[+b.dataset.step][0] + .0005; T.run = false; tb.onclick(); if (innerWidth <= 820) $('#panel').scrollTop = 0 } });
  const story = dt => { const T = W.tl; if (T.run && T.live) T.t = Math.min(1, T.live()); else if (T.run && !T.wait) { T.t = Math.min(1, T.t + dt / T.dur); if (T.t >= 1) { T.run = false; told = -1 } } if (ran !== T.run) { ran = T.run; told = -1 } tr.value = T.t * 1000; const i = T.stops.findLastIndex(s => T.t >= s[0]); if (i !== told) { told = i; $('#cap').innerHTML = `<b>${T.stops[i][1]}</b> ${T.stops[i][2]}`; { const c = $('#cap'); capBox = [c.offsetLeft + c.offsetWidth, c.offsetTop + c.offsetHeight + 16] } tb.innerHTML = T.run ? PAUSE : PLAY; tb.setAttribute('aria-label', T.run ? 'Pause' : 'Play'); tr.setAttribute('aria-valuetext', T.stops[i][1]); if (T.clip) { document.querySelectorAll('[data-step]').forEach(b => b.classList.toggle('now', +b.dataset.step === i)); const b = $('[data-tell] span'); if (b) b.textContent = T.run ? 'Pause' : 'Play the story' } if (!W.hush || W.follow) [...$('#views').children].forEach((c, k) => { c.setAttribute('aria-pressed', k === i); if (k === i) $('#views').scrollTo({ left: c.offsetLeft - 60 }) }) } };

  function show(make) {
    W?.end?.(); fly = null; tip.remove(); $('#load').textContent = ''; const old = W; W = make(); W.touched = false; setRate(W.speed); shown = '';
    ctl.minDistance = W.min; ctl.maxDistance = W.max; cam.clearViewOffset(); resize(); W.start(); W.fit(); ctl.update(); setLabels(W.labels); told = -1; tl.hidden = $('#cap').hidden = !W.tl; $('#time').hidden = !!W.deep; $('#stage').classList.toggle('deep', !!W.deep); $('#stage').classList.toggle('told', !!W.tl); $('#stage').classList.toggle('stage-in', !!W.inset); $('#stage').classList.toggle('trip', !!W.tl?.clip); ctl.autoRotate = !!W.auto && !calm; ctl.autoRotateSpeed = W.auto || 0; ctl.enableRotate = !W.still; const pr = Math.min(devicePixelRatio, W.light ? (size.w < 700 ? 1.25 : 1) : 2); if (R3.getPixelRatio() !== pr) { R3.setPixelRatio(pr); resize() } slow = 0;
    old?.scene.traverse(o => { if (o.material && !o.isSprite) o.material.dispose(); if (o.geometry && o.geometry !== ball && o.geometry !== small) o.geometry.dispose() });
    const V_ = $('#views'); V_.innerHTML = ''; const act = W; W.views.length > 1 && W.views.forEach(([n, f], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', i === 0 && !W.free); b.onclick = () => { act.touched = true; f(); told = -1; [...V_.children].forEach(c => c.setAttribute('aria-pressed', c === b)); if (WORLDS[route] && i) setRate(i === 2 ? 10 : .4); else setRate(act.speed); shown = '' }; V_.append(b) });
    $('#gl').style.opacity = 0; requestAnimationFrame(() => requestAnimationFrame(() => $('#gl').style.opacity = 1));
  }
  let prev = performance.now(), slow = 0;
  function frame(now) {
    const raw = now - prev, dt = Math.min(.05, raw / 1000); prev = now; if (W && $('#page').hidden) {
      if (W.light && raw < 1000 && document.visibilityState === 'visible') { slow = raw > 45 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14 && R3.getPixelRatio() > .5) { R3.setPixelRatio(Math.max(.45, R3.getPixelRatio() * .75)); resize(); slow = 0 } }      // ray tracing is heavy: draw fewer pixels on slow devices
      if (playing && !W.deep) sim += dt * rate * DAY; if (W.tl) story(dt);
      if (fly) { fly.t += dt * 1000 / fly.ms; const t = Math.min(1, fly.t), e = 1 - (1 - t) ** 3, d = fly.a * (fly.b / fly.a) ** e; if (fly.from) { const k = t * t * (3 - 2 * t); cam.position.copy(fly.from).lerp(fly.to, k).setLength(d).add(ctl.target) } else cam.position.sub(ctl.target).setLength(d).add(ctl.target); if (t >= 1) fly = null }
      W.tick(dt); ctl.update(); const d = cam.position.distanceTo(ctl.target); cam.near = Math.max(.002, (d - 1.05) * .05); cam.far = d * 12 + 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const H = canHdr && W.deep && !W.light && !W.hush; R3.autoClear = false; R3.setRenderTarget(H ? target() : null); if (H) R3.setClearColor(0); R3.clear(); const p = cam.position.clone(), n = cam.near, f = cam.far; cam.position.set(0, 0, 0); cam.near = .1; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (!W.noSky && !W.light) R3.render(sky, cam); cam.position.copy(p); cam.near = n; cam.far = f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R3.clearDepth(); R3.render(W.scene, cam); if (H) { R3.setRenderTarget(null); R3.setClearColor(0x060608); tone.m.uniforms.map.value = hdr.texture; tone.m.uniforms.k.value = W.exp || 1; R3.render(tone.s, tone.c) } W.after?.();
      placeLabels(); if (hover) { const h = W.pick(...hover); $('#gl').style.cursor = h ? 'pointer' : ''; if (h) { const s = project(h.at); tip.textContent = h.n; if (!tip.isConnected) lab.append(tip); tip.style.transform = `translate(${s.x + 10}px,${s.y - 15}px)` } else tip.remove() }
      showDate();
    } requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { trip: id => show(() => (TRIPS[id].scene ? x => TRIPS[id].scene(x) : x => tripScene(id, x))({ THREE, R3, mat, small, cam, ctl, size, fitDist, look, tex, shift, calm, eq, V, helio, ringMesh, dpr: () => R3.getPixelRatio() })), orbits: () => show(orbitMap), world: id => show(() => world(id)), own: id => show(() => earthScene(id, { THREE, R3, cam, ctl, size, fitDist, look, tex, shift, calm, dpr: () => R3.getPixelRatio() })), sky: id => show(() => skyScene(id, { THREE, cam, ctl, size, fitDist, look, tex, shift, stars, calm, mat, small, dpr: () => R3.getPixelRatio() })), deep: id => show(() => deepScene(id, { THREE, cam, ctl, size, fitDist, look, tex, drop, shift, stars, eq, V, calm, maxTex, dpr: () => R3.getPixelRatio() })), state: () => ({ pr: R3.getPixelRatio(), t: W?.tl?.t, run: n => { for (let i = 0; i < n * 30; i++) W.tick(1 / 30) }, set: v => { W.tl.t = v; W.tl.run = false }, d: cam.position.length(), calls: R3.info.render.calls }) };
}

// ---------- routing ----------
let route = null;
function go(force) {
  const h = decodeURIComponent(location.hash.slice(1)), pg = h.split('-')[0], isPage = Object.hasOwn(PG, pg) && !MOON[h] && pg !== 'resize', star = !isPage && !!SKY[h] && !!(h === 'constellations' || window.SKYD?.ori), own_ = !isPage && !!EARTHS[h], trip = !isPage && !!TRIPS[h], deep = !isPage && !!DEEP[h] || star || own_ || trip, id = deep || WORLDS[h] && h !== 'halley' || MOON[h] ? h : null, key = isPage ? h : id || 'orbits';
  if (key === route && force !== true && force !== 'scene') return; const again = key === route; route = key; PG.resize = null;
  document.querySelectorAll('#top nav a').forEach(a => { const k = a.getAttribute('href').slice(1); k === (isPage ? ['passport', 'age', 'app', 'jump'].includes(pg) ? 'quiz' : pg : h === 'tonight' && star ? h : star ? 'constellations' : own_ ? 'earth-inside' : trip ? TRIPS[id].play ? 'quiz' : 'missions' : deep ? 'deep' : id && !WORLDS[id] ? 'moons' : id ? '' : 'orbits') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') }); { const n = $('#top nav'), a = n.querySelector('[aria-current]'); if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.offsetLeft - (n.clientWidth - a.offsetWidth) / 2 }
  dock(star ? 'sky' : own_ ? 'earth' : trip && !TRIPS[id].play || pg === 'missions' && isPage ? 'trips' : deep && !trip || pg === 'deep' && isPage); const own = id && (deep || WORLDS[id] ? id : MOON[id].p); document.querySelectorAll('#dock a').forEach(a => { const on = !isPage && a.hash.slice(1) === own; on ? a.setAttribute('aria-current', deep || WORLDS[id] ? 'page' : 'true') : a.removeAttribute('aria-current'); if (on) a.parentNode.scrollTo({ left: a.offsetLeft - a.parentNode.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }) });
  visit(isPage ? null : id); $('#dock').hidden = isPage && pg === 'quiz'; $('#page').hidden = !isPage; const sc = again ? $('#panel').scrollTop : 0;
  if (isPage) { $('#page').scrollTop = 0; $('#page').innerHTML = ''; PG[pg](pg === 'deep' || pg === 'passport' || WORLDS[h.slice(pg.length + 1)] ? h.slice(pg.length + 1) : ''); return }
  const c = trip ? TRIPS[id].c : own_ ? EARTHS[id].c : star ? SKY[id].c : deep ? DEEP[id].c : id ? colour(id) : '#f1d596'; document.documentElement.style.setProperty('--c', c);
  $('#intro').hidden = !!id; $('#panel').hidden = !id; $('main').classList.toggle('split', !!id);
  if (id) { $('#panel').innerHTML = trip ? (TRIPS[id].panel || tripPanel)(id) : own_ ? earthPanel(id) : star ? skyPanel(id) : deep ? deepPanel(id) : panel(id); $('#panel header').insertAdjacentHTML('afterend', TRIPS[id]?.play ? '' : readCard(id)); $('#panel').scrollTop = sc; trip ? TRIPS[id].wire?.() : own_ ? wireEarth(id) : star ? wireSky() : deep ? wireDeep() : wireYou(id); $('#panel').querySelector('[data-vs]')?.addEventListener('click', e => VS = ['earth', e.target.dataset.vs]) }
  if (!G) { $('#stage .still')?.remove(); $('#time').hidden = true; const im = new Image(); im.className = 'still'; im.src = trip ? tripPic(id) : own_ ? ePic(id) : star ? skyPic(id) : deep ? (DEEP[id].ph ? `deep/${DEEP[id].ph}.webp` : dpic(id)) : pic(id || 'saturn'); im.alt = trip ? TRIPS[id].n : own_ ? EARTHS[id].n : star ? SKY[id].n : deep ? DEEP[id].n : nameOf(id || 'saturn'); $('#stage').append(im); $('#load').textContent = 'This browser can’t show the 3D view, so here is a still image.'; return }
  if (!again || force === 'scene') trip ? G.trip(id) : own_ ? G.own(id) : star ? G.sky(id) : deep ? G.deep(id) : id ? G.world(id) : G.orbits();
}
window.helio = helio; window.refresh = () => go('scene');
addEventListener('hashchange', go); addEventListener('resize', () => PG.resize?.());
const unit = () => $('#unit').textContent = miles ? 'miles' : 'km'; unit();
$('#unit').onclick = () => { miles = !miles; store.set('unit', miles ? 'mi' : 'km'); unit(); go(true) };

// ---------- search ----------
const ALL = [...ORDER.map(i => ({ id: i, n: WORLDS[i].n, s: WORLDS[i].kind, r: WORLDS[i].R + 1e7 })), ...CAT.map(m => ({ id: m.id, n: m.n, s: 'Moon of ' + WORLDS[m.p].n, r: m.r || 0, d: m.d })), ...DORDER.map(i => ({ id: i, n: DEEP[i].n, s: DEEP[i].kind, r: 1e6, img: dpic(i), d: DEEP[i].alt || '' })), ...TORDER.map(i => ({ id: i, n: TRIPS[i].n, s: 'Space mission', r: 3e6, img: tripPic(i), d: (i === 'mission-iss' ? 'iss home cupola canadarm ' : '') + 'mission rocket astronaut spacecraft ' + TRIPS[i].kind })), ...EORDER.map(i => ({ id: i, n: EARTHS[i].n, s: 'Earth', r: 2e6, img: ePic(i), d: 'earth ' + EARTHS[i].kind + ' ' + EARTHS[i].facts.map(f => f[0]).join(' ') + ({ 'earth-inside': ' crust layers', 'earth-plates': ' earthquakes volcanoes tectonics crust', 'earth-air': ' sky climate ozone', 'earth-weather': ' climate hurricane thunder clouds', 'earth-water': ' sea ocean rain', 'earth-shield': ' northern lights magnet', 'earth-moon': ' full moon crescent', 'earth-eclipse': ' solar lunar blood moon' }[i] || '') })), ...Object.keys(SKY).map(i => ({ id: i, n: SKY[i].n, s: i === 'tonight' ? 'What to see' : i === 'constellations' ? 'All 88' : 'Constellation', r: 9e5, img: skyPic(i), d: (SKY[i].alt || '') + (i === 'constellations' ? ' zodiac star signs' : '') + (i === 'c-uma' ? ' Big Dipper Plough' : i === 'c-cru' ? ' Southern Cross' : '') })), { id: 'quiz', n: 'Name that world', s: 'Game', r: 8e5, img: 'img/saturn.webp', d: 'quiz play game' }, { id: 'passport', n: 'Space passport', s: 'Your stamps', r: 8e5, img: 'img/earth.webp', d: 'stamps play' }, ...[['jump', 'Weight and jump', 'moon', 'gravity heavy play'], ['build', 'Build a planet', 0, 'make create life play'], ['age', 'Your age in space', 'mars', 'birthday play'], ['bedtime', 'Bedtime mode', 0, 'sleep night calm story'], ['app', 'Take it with you', 'saturn', 'install offline home screen']].map(([id, n, i, d]) => ({ id, n, s: 'Play', r: 8e5, img: i ? pic(i) : TRIPS[id].pic, d }))]; let sel = 0;
const hits = $('#hits'), find = $('#find'), close = () => { hits.hidden = true; find.setAttribute('aria-expanded', 'false') };
const search = () => { const q = find.value.trim().toLowerCase(); if (!q) return close(); const rank = o => o.n.toLowerCase().startsWith(q) ? 0 : 1, L = ALL.filter(o => (o.n + ' ' + (o.d || '')).toLowerCase().includes(q)).sort((a, b) => rank(a) - rank(b) || b.r - a.r).slice(0, 8); sel = 0;
  hits.innerHTML = L.length ? L.map((o, i) => `<li role="option" aria-selected="${i === 0}"><a href="#${o.id}" tabindex="-1"><img src="${o.img || pic(o.id)}" alt="">${esc(o.n)}<small>${esc(o.s)}</small></a></li>`).join('') : '<li style="padding:10px">Nothing by that name</li>'; hits.hidden = false; find.setAttribute('aria-expanded', 'true') };
find.oninput = search; find.onfocus = search;
find.onkeydown = e => { const L = [...hits.querySelectorAll('[role=option]')]; if (e.key === 'Escape') return close(); if (e.key === 'Enter' && L[sel]) { location.hash = L[sel].firstChild.hash; find.value = ''; close(); find.blur() } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % (L.length || 1); L.forEach((l, i) => l.setAttribute('aria-selected', i === sel)); L[sel]?.scrollIntoView({ block: 'nearest' }) } };
hits.onclick = () => { find.value = ''; close() }; document.addEventListener('pointerdown', e => { if (!e.target.closest('.find')) close() });
go(); window.__sse = () => G?.state();
})();
