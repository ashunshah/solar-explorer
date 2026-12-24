// Your age on other planets, the passport backup code, and the page about installing the site as an app.

// ---------- age ----------
const DAY = 864e5, AGE_NOTE = { mercury: 'It races around the Sun, so birthdays come fast.', venus: 'It turns so slowly that one spin takes longer than its year.', mars: 'A year here is almost two Earth years.', jupiter: 'One year here is almost twelve Earth years.', saturn: 'Half a year here is about as long as your whole time at school.', uranus: 'One year here is a whole lifetime on Earth.', neptune: 'It has been around the Sun only once since people found it.', pluto: 'It has not finished one trip around the Sun since people found it.' };
PG.age = () => {
  $('#page').innerHTML = `<div class="band">${playTabs('age')}<h1>Your age in space</h1><p class="lead">A year is one trip around the Sun. Each planet has its own year, so you have a different age on every one.</p><section class="you day" style="--c:#ffd27a;--k:#141417"><h2>When were you born?</h2><div class="pick">${dayPick()}</div><p id="agesum" aria-live="polite"></p></section></div><div class="band" id="ages"></div><div class="band"><p>Your birthday is kept only in this browser, on this device.</p></div>`;
  const when = (t, far) => new Date(t).toLocaleDateString('en-GB', far ? { year: 'numeric' } : { day: 'numeric', month: 'long', year: 'numeric' });
  wireDay(v => {
    const L = ORDER.filter(i => AGE_NOTE[i] || i === 'earth');
    if (!v) { $('#agesum').textContent = 'Pick a day, a month and a year.'; $('#ages').innerHTML = ''; return }
    const now = new Date(), born = new Date(v.y, v.m - 1, v.d), days = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(v.y, v.m - 1, v.d)) / DAY);
    const R = L.map(i => {
      const Y = WORLDS[i].year; let n, next, part;
      if (i === 'earth') { n = now.getFullYear() - v.y; const on = y => new Date(y, v.m - 1, v.d); if (on(v.y + n) > now) n--; next = on(v.y + n + 1); const last = on(v.y + n); part = (now - last) / (next - last) }
      else { n = Math.floor(days / Y); part = days / Y - n; next = new Date(+born + (n + 1) * Y * DAY + DAY / 2) }
      return { i, n, part, next, left: Math.max(1, Math.ceil((next - now) / DAY)) };
    });
    const soon = R.filter(r => r.i !== 'earth').sort((a, b) => a.left - b.left)[0], today = R.find(r => r.i === 'earth' && now.getMonth() === v.m - 1 && now.getDate() === v.d && r.n > 0);
    $('#agesum').innerHTML = `${today ? 'Happy birthday! ' : ''}You have been on Earth for <b>${days.toLocaleString('en')}</b> ${days === 1 ? 'day' : 'days'}. Your next space birthday is on ${WORLDS[soon.i].n}, in ${soon.left.toLocaleString('en')} ${soon.left === 1 ? 'day' : 'days'}.`;
    $('#ages').innerHTML = `<ul class="ages">${R.map(({ i, n, part, next }) => `<li style="--c:${colour(i)}"><img src="${pic(i)}" alt="" width="96" height="96"><div><h2><a href="#${i}">${WORLDS[i].n}</a>${saySmall(WORLDS[i].n)}</h2><p class="yrs"><b>${n}</b> ${n === 1 ? 'year' : 'years'} old</p><progress max="1" value="${part.toFixed(3)}" aria-label="Way to the next birthday"></progress><p>${n ? 'Next' : 'First'} birthday: ${when(next, next - now > 40 * 365 * DAY)}</p>${AGE_NOTE[i] ? `<p class="sm">${AGE_NOTE[i]}</p>` : ''}</div></li>`).join('')}</ul>`;
  });
};

// ---------- passport backup code ----------
// The code is one bit for each id below, in this order. Never reorder or remove an id; add new ones at the end.
const SEALS = 'sun mercury venus earth mars ceres jupiter saturn uranus neptune pluto haumea makemake eris earth-inside earth-plates earth-air earth-weather earth-water earth-seasons earth-shield earth-story earth-moon earth-eclipse mission-apollo mission-voyager mission-rover moon phobos deimos io europa ganymede callisto amalthea thebe metis adrastea himalia valetudo mimas enceladus tethys dione rhea titan hyperion iapetus phoebe janus epimetheus pan daphnis atlas prometheus pandora telesto calypso helene miranda ariel umbriel titania oberon puck triton proteus nereid larissa hippocamp neso charon nix hydra kerberos styx dysnomia hiiaka namaka black-hole gaia-bh27 cygnus-x1 sagittarius-a m87-star ton-618 supernova white-dwarf-supernova betelgeuse sn-1987a crab-nebula veil-nebula rcw-86 vela-pencil nebula orion-nebula eagle-nebula carina-nebula trifid-nebula rosette-nebula horsehead-nebula pleiades ring-nebula helix-nebula cats-eye-nebula butterfly-nebula milky-way andromeda triangulum large-magellanic-cloud m83 spanish-dancer black-eye sombrero messier-87 centaurus-a antennae cartwheel c-and c-ant c-aps c-aqr c-aql c-ara c-ari c-aur c-boo c-cae c-cam c-cnc c-cvn c-cma c-cmi c-cap c-car c-cas c-cen c-cep c-cet c-cha c-cir c-col c-com c-cra c-crb c-crv c-crt c-cru c-cyg c-del c-dor c-dra c-equ c-eri c-for c-gem c-gru c-her c-hor c-hya c-hyi c-ind c-lac c-leo c-lmi c-lep c-lib c-lup c-lyn c-lyr c-men c-mic c-mon c-mus c-nor c-oct c-oph c-ori c-pav c-peg c-per c-phe c-pic c-psc c-psa c-pup c-pyx c-ret c-sge c-sgr c-sco c-scl c-sct c-ser c-sex c-tau c-tel c-tri c-tra c-tuc c-uma c-umi c-vel c-vir c-vol c-vul mission-iss'.split(' ');
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', check = s => { let h = 7; for (const c of s) h = (h * 33 + c.charCodeAt(0)) % 1021; return B32[h >> 5] + B32[h & 31] };
const makeCode = () => { let b = SEALS.map(i => stamps[i] ? 1 : 0).join('').replace(/0+$/, ''); b = b.padEnd(Math.ceil(b.length / 5) * 5, '0'); const s = '1' + (b.match(/.{5}/g) || []).map(x => B32[parseInt(x, 2)]).join(''); return (s + check(s)).match(/.{1,4}/g).join('-') };
// returns the ids in a code or a whole link, or null when it was mistyped
const readCode = t => { const s = String(t).split('passport-').pop().toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''), a = s.slice(0, -2); if (a.length < 2 || a[0] !== '1' || /U/.test(s) || check(a) !== s.slice(-2)) return null; const b = [...a.slice(1)].map(c => B32.indexOf(c).toString(2).padStart(5, '0')).join(''); return SEALS.filter((_, k) => b[k] === '1') };
const addStamps = L => { const fresh = L.filter(i => !stamps[i]), d = new Date().toLocaleDateString('en-CA'); fresh.forEach(i => stamps[i] = d); if (fresh.length) store.set('stamps', JSON.stringify(stamps)); return fresh.length };
const many = n => `${n} ${n === 1 ? 'stamp' : 'stamps'}`;
const INFRAME = (() => { try { return self !== top } catch { return true } })();
const backup = got => `<div class="band" id="keep"><h2>Backup code</h2><p>${got ? 'This code holds all your stamps. Keep it somewhere safe, like a note or a message to yourself. Type it in here to get your stamps back, on any phone or computer.' : 'When you have stamps, a code to save them shows up here. If you already have a code, type it in.'} No account needed.</p>${got ? `<p class="code" id="code">${makeCode()}</p><div class="bar"><button type="button" class="btn" data-copy>Copy the code</button>${INFRAME ? '' : '<button type="button" class="btn" data-send>Share a link</button>'}</div><p id="copied" role="status"></p>` : ''}<form class="restore"><label for="back">Get stamps back</label><div class="bar"><input id="back" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Backup code"><button class="btn">Restore</button></div><p id="backmsg" role="status"></p></form></div>`;
const wireBackup = sub => {
  const done = (n, all) => { const y = $('#page').scrollTop; PG.passport(); $('#page').scrollTop = y; $('#backmsg').textContent = n ? `${many(n)} added. Welcome back!` : `You already have all ${many(all)} from that code.` };
  const code = $('#code'); if (code) {
    const say = t => $('#copied').textContent = t, pick = () => { const r = document.createRange(); r.selectNodeContents(code); getSelection().removeAllRanges(); getSelection().addRange(r) };
    $('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(code.textContent); say('Copied. Now paste it somewhere safe.') } catch { pick(); say('The code is selected. Copy it from there.') } };
    const send = $('[data-send]'); if (send) send.onclick = async () => { const url = location.href.split('#')[0] + '#passport-' + code.textContent.replace(/-/g, ''); try { if (navigator.share) return void await navigator.share({ title: 'My space passport', url }) } catch (e) { if (e.name === 'AbortError') return } try { await navigator.clipboard.writeText(url); say('Link copied. Open it on the other device.') } catch { say('This browser can’t share. Copy the code instead.') } };
  }
  $('.restore').onsubmit = e => { e.preventDefault(); const L = readCode($('#back').value); if (L) done(addStamps(L), L.length); else $('#backmsg').textContent = $('#back').value.trim() ? 'That code isn’t right. Check each letter and number.' : 'Type or paste your code first.' };
  if (sub) { const L = readCode(sub), box = $('#gift'); box.hidden = false; box.innerHTML = L ? `<h2>This link holds ${many(L.length)}</h2><button type="button" class="btn">Add them to this passport</button>` : '<h2>This link is not complete</h2><p>Ask for the link again, or type in the code below.</p>'; if (L) box.querySelector('button').onclick = () => { const n = addStamps(L); history.replaceState(null, '', '#passport'); PG.passport(); $('#gift').hidden = false; $('#gift').innerHTML = `<h2>${n ? `${many(n)} added` : 'You already had all of them'}</h2>` } }
};

// ---------- the site as an app, and offline ----------
const HOME = 'https://ashunshah.github.io/solar-explorer/', hosted = !INFRAME && isSecureContext && 'serviceWorker' in navigator && !/claude/.test(location.hostname);
const standing = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let installer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (location.hash === '#app') PG.app() });
const askWorker = async m => { const r = await navigator.serviceWorker.ready; return new Promise((ok, no) => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data); r.active.postMessage(m, [c.port2]); setTimeout(no, 15000) }) };
let saving = false;
PG.app = () => {
  const here = standing(), steps = L => `<ol class="how">${L.map(s => `<li>${s}</li>`).join('')}</ol>`;
  $('#page').innerHTML = `<div class="band">${playTabs('app')}<h1>Take it with you</h1><p class="lead">${here ? 'You are using the app. Save everything once, and it works without internet, even in the car or on a plane.' : 'Put this site on your home screen like an app. It gets its own icon, fills the screen and works without internet.'}</p></div>
${here ? '' : !hosted ? `<div class="band"><h2>Start from the public site</h2><p>This copy can’t be installed. Open the public site, then follow the steps there.</p><a class="btn" href="${HOME}#app" target="_blank" rel="noopener">Open the public site</a></div>` : `<div class="band"><h2>${IOS ? 'On your iPhone or iPad' : 'Install it'}</h2>${installer ? '<button type="button" class="btn" id="inst">Install the app</button>' : IOS ? steps(['Open this page in Safari.', 'Tap the Share button. If you don’t see it, tap the button with three dots first.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Leave <b>Open as Web App</b> on, then tap <b>Add</b>.', 'Open the app from its new icon, and come back to this page there to save it for offline.']) : steps(['On an iPhone or iPad, open this page in Safari, tap Share, then <b>Add to Home Screen</b>.', 'On Android, open the menu in Chrome and tap <b>Add to Home screen</b> or <b>Install app</b>.', 'On a computer, look for the install button at the end of the address bar.'])}${Object.keys(stamps).some(stampable) ? '<p class="note">On an iPhone the app starts with an empty passport. <a href="#passport">Copy your backup code</a> first, then type it in inside the app.</p>' : ''}</div>`}
${hosted ? '<div class="band" id="off"><h2>Use it without internet</h2><p id="offmsg" role="status">Checking what is saved.</p><progress id="offbar" max="1" value="0" aria-label="Saved" hidden></progress><div class="bar"><button type="button" class="btn" id="offgo" hidden>Save for offline</button></div></div>' : ''}`;
  const b = $('#inst'); if (b) b.onclick = async () => { const p = installer; installer = null; await p.prompt(); PG.app() };
  if (hosted) offline().catch(() => { const m = $('#offmsg'); if (m) m.textContent = 'This browser can’t save the site right now. Reload the page and try again.' });
};
const offline = async () => {
  const mb = L => Math.max(1, Math.round(L.reduce((a, f) => a + f[1], 0) / 1e6)), el = i => document.getElementById(i), msg = t => { if (el('offmsg')) el('offmsg').textContent = t }, draw = async () => {
    const L = await askWorker('list'), miss = L.filter(f => !f[2]), go = el('offgo'); if (!go || saving) return;
    if (!miss.length) { go.hidden = el('offbar').hidden = true; msg('Everything is saved. It works without internet now.'); return }
    msg(`${miss.length < L.length / 2 ? 'Most of it is saved already. ' : ''}The rest is about ${mb(miss)} MB, so use Wi-Fi.`); go.hidden = false; go.textContent = 'Save for offline'; go.onclick = () => save(miss, draw);
  };
  await draw();
};
const save = async (miss, draw) => {
  if (saving) return; saving = true; const el = i => document.getElementById(i), all = miss.reduce((a, f) => a + f[1], 0), left = [...miss]; let got = 0, bad = 0;
  const show = () => { const b = el('offbar'); if (!b) return; el('offgo').hidden = true; b.hidden = false; b.value = got / all; el('offmsg').textContent = `Saving: ${Math.floor(got / all * 100)}%. Keep this page open.` };
  show(); navigator.storage?.persist?.().catch(() => {});
  await Promise.all([...Array(6)].map(async () => { for (let f; f = left.shift();) { try { await askWorker({ save: f[0] }).then(ok => { if (!ok) throw 0 }); got += f[1] } catch { bad++; if (bad > 12) left.length = 0 } show() } }));
  saving = false; await draw(); if (bad && el('offmsg')) { el('offbar').hidden = true; el('offmsg').textContent = 'Some parts did not arrive. Check the internet connection, then tap again to get the rest.' }
};
// The worker keeps the site's files. A new version is fetched in the background and takes over the next time the site is opened.
if (hosted) addEventListener('load', async () => { try {
  const sw = navigator.serviceWorker, r = await sw.register('sw.js', { updateViaCache: 'none' });
  if (r.waiting && sw.controller) { sw.addEventListener('controllerchange', () => location.reload(), { once: true }); r.waiting.postMessage('take') }
} catch {} });
