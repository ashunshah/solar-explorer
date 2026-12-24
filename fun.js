// The game "Name that world" and the space passport.
const LEVELS = {
  planets: ['Planets', 'The Sun, the Moon, Pluto and all eight planets', ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'], '#ff9d5c'],
  moons: ['Moons', 'Moons of six different worlds', ['io', 'europa', 'ganymede', 'callisto', 'titan', 'enceladus', 'mimas', 'iapetus', 'hyperion', 'triton', 'miranda', 'charon', 'phobos', 'moon'], '#c9d3df'],
  deep: ['Deep space', 'Galaxies, nebulae and a black hole', ['andromeda', 'milky-way', 'sombrero', 'cartwheel', 'antennae', 'orion-nebula', 'horsehead-nebula', 'butterfly-nebula', 'helix-nebula', 'ring-nebula', 'eagle-nebula', 'pleiades', 'cats-eye-nebula', 'betelgeuse', 'sagittarius-a'], '#b9a4ff'],
  stars: ['Constellations', 'Patterns in the stars', ['c-ori', 'c-uma', 'c-cas', 'c-leo', 'c-sco', 'c-cyg', 'c-gem', 'c-tau', 'c-cru', 'c-lyr', 'c-peg', 'c-sgr', 'c-crb', 'c-dra'], '#ffd27a']
};
const nameAny = id => id === 'moon' ? 'Moon' : SKY[id]?.n || DEEP[id]?.n || EARTHS[id]?.n || TRIPS[id]?.n || nameOf(id), picAny = id => SKY[id] ? skyPic(id) : DEEP[id] ? dpic(id) : EARTHS[id] ? ePic(id) : TRIPS[id] ? tripPic(id) : pic(id), hueAny = id => (SKY[id] || DEEP[id] || EARTHS[id] || TRIPS[id])?.c || colour(id), roundPic = id => !!(SKY[id] || DEEP[id] || EARTHS[id] || TRIPS[id]);
const mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]] } return L };
const playTabs = on => `<div class="bar" role="group" aria-label="Play">${[['quiz', 'Name that world'], ['passport', 'Space passport'], ['jump', 'Weight and jump'], ['build', 'Build a planet'], ['age', 'Your age in space'], ['bedtime', 'Bedtime mode'], ['app', 'Take it with you']].map(([h, n]) => `<a class="chip" href="#${h}"${h === on ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div>`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.8l3.1 6.7 7.3.9-5.4 5 1.4 7.2L12 18l-6.4 3.6L7 14.4l-5.4-5 7.3-.9z"/></svg>';
const ROUNDS = 10;

// ---------- birthday, shared by the age page and the Moon page; kept on the device only ----------
const birthday = () => { try { const d = JSON.parse(store.get('bday', 'null')); return d && d.d && d.m && d.y ? d : null } catch { return null } };
const dayPick = () => { const b = birthday() || {}, y = new Date().getFullYear(), opt = (L, v, n) => `<option value="">${n}</option>` + L.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join(''); return `<label>Day <select data-b="d">${opt([...Array(31)].map((_, i) => [i + 1, i + 1]), b.d, '–')}</select></label><label>Month <select data-b="m">${opt(MON_.map((m, i) => [i + 1, m]), b.m, '–')}</select></label><label>Year <select data-b="y">${opt([...Array(110)].map((_, i) => [y - i, y - i]), b.y, '–')}</select></label>` };
// calls back with { d, m, y }, or null until a real date in the past is picked
const wireDay = f => { const S = [...document.querySelectorAll('[data-b]')], go = () => { const v = Object.fromEntries(S.map(s => [s.dataset.b, +s.value])), t = new Date(v.y, v.m - 1, v.d), ok = v.d && v.m && v.y && t.getDate() === v.d && t <= new Date(); if (ok) store.set('bday', JSON.stringify(v)); f(ok ? v : null) }; S.forEach(s => s.onchange = go); go() };

PG.quiz = () => {
  const page = $('#page'), mine = {}; PG.quiz.on = mine; ['talk.mp3', 'say.mp3'].forEach(f => getPack(f).catch(() => {}));
  const here = () => PG.quiz.on === mine && page.querySelector('.quiz') && !page.hidden;
  const menu = () => {
    page.innerHTML = `<div class="band">${playTabs('quiz')}<h1>Name that world</h1><p class="lead">Listen to the name, then tap the right picture. Pick a set to start.</p><ul class="lv">${Object.entries(LEVELS).map(([k, [n, d, L, c]]) => `<li><button type="button" data-level="${k}" style="--c:${c}"><span class="pics">${L.slice(2, 5).map(i => `<img src="${picAny(i)}" alt=""${roundPic(i) ? ' class="r"' : ''}>`).join('')}</span><b>${n}</b><span>${d}</span><span class="best">${+store.get('best-' + k, 0) ? `Best score: ${store.get('best-' + k)} of ${ROUNDS}` : 'Not played yet'}</span></button></li>`).join('')}</ul></div>`;
    page.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { hush(); wake(); game(b.dataset.level) });
  };
  const game = level => {
    const [title, , ids, c] = LEVELS[level], ask = mix(ids).slice(0, ROUNDS), marks = []; let at = 0;
    // someone may leave the page or press another speaker while a sentence is being said
    const talk = async parts => { hush(); const me = turn; for (const p of parts) { try { if (!await (p[0] === ':' ? sayPhrase(p.slice(1)) : sayName(p))) return false } catch { return me === turn } } return me === turn };
    const score = () => ask.map((_, i) => `<li class="${marks[i] == null ? i === at ? 'cur' : '' : marks[i] ? 'got' : 'miss'}">${STAR}</li>`).join('');
    const round = () => {
      const id = ask[at], name = nameAny(id), four = mix([id, ...mix(ids.filter(i => i !== id)).slice(0, 3)]); let tries = 0, done = false;
      page.innerHTML = `<div class="band quiz" style="--c:${c}"><div class="qtop"><button type="button" class="btn" data-end>Stop</button><ol class="score" aria-label="Question ${at + 1} of ${ROUNDS}, ${marks.filter(Boolean).length} right so far">${score()}</ol></div><p role="status" class="tell">Can you find this one?</p><h1>${esc(name)}</h1><div class="say"><button type="button" data-again aria-label="Hear it again">${SPEAKER}<span>${esc(SAY[name]?.[0] || 'Hear it')}</span></button></div>
<div class="tiles">${four.map((i, k) => `<button type="button" data-pick="${i}" aria-label="Picture ${k + 1}"><img src="${picAny(i)}" alt=""${roundPic(i) ? ' class="r"' : ''}><b></b></button>`).join('')}</div></div>`;
      const again = page.querySelector('[data-again]'), tell = page.querySelector('.tell'), aloud = async parts => { again.classList.add('on'); const ok = await talk(parts); again.classList.remove('on'); return ok };
      page.querySelector('[data-end]').onclick = () => { hush(); menu() };
      again.onclick = () => aloud([':find', name]);
      page.querySelectorAll('[data-pick]').forEach(b => b.onclick = async () => {
        if (done || b.disabled) return; const i = b.dataset.pick, n = nameAny(i); b.querySelector('b').textContent = n; b.setAttribute('aria-label', n);
        if (i !== id) { tries++; b.disabled = true; b.classList.add('no'); tell.textContent = `That one is ${n}. Try again!`; aloud([':no1', n, ':try', ':find', name]); return }
        done = true; marks[at] = tries === 0; b.classList.add('yes'); page.querySelectorAll('[data-pick]').forEach(x => x.disabled = x !== b); page.querySelector('.score').innerHTML = score(); const w = 'yes' + (1 + Math.floor(Math.random() * 3)); tell.textContent = { yes1: 'Yes! That’s right!', yes2: 'You found it!', yes3: 'Well done!' }[w];
        const box = b.closest('.quiz'); await Promise.all([talk([':' + w, name]), wait(1600)]); await wait(500); if (!here() || !box.isConnected) return; at++; at < ROUNDS ? round() : end();
      });
      page.scrollTop = 0; aloud([':find', name]);
    };
    const end = () => {
      const n = marks.filter(Boolean).length, old = +store.get('best-' + level, 0), miss = ask.filter((_, i) => !marks[i]); if (n > old) store.set('best-' + level, n); at = -1;
      page.innerHTML = `<div class="band quiz" style="--c:${c}">${playTabs('quiz')}<h1>${n === ROUNDS ? 'Every single one!' : 'Great job!'}</h1><p class="lead">You got ${n} of ${ROUNDS} on the first try.${n > old && old ? ' That is your best score yet.' : ''}</p><ol class="score big" aria-hidden="true">${score()}</ol>
${miss.length ? `<h2>Practise these</h2><ul class="cl">${miss.map(i => `<li><a href="#${i}"><img src="${picAny(i)}" alt="" width="44" height="44"><span><b>${esc(nameAny(i))}</b>${esc(SAY[nameAny(i)]?.[0] || '')}</span></a>${saySmall(nameAny(i))}</li>`).join('')}</ul>` : ''}<div class="bar"><button type="button" class="btn" data-more>Play ${esc(title.toLowerCase())} again</button><button type="button" class="btn" data-menu>Choose another set</button></div></div>`;
      page.querySelector('[data-more]').onclick = () => { hush(); game(level) }; page.querySelector('[data-menu]').onclick = () => { hush(); menu() }; page.scrollTop = 0; talk([n === ROUNDS ? ':perfect' : ':done']);
    };
    round();
  };
  menu();
};

// ---------- passport ----------
let stamps; try { stamps = JSON.parse(store.get('stamps', '{}')) || {} } catch { stamps = {} }
const BOOK = [
  ['Worlds', () => ORDER], ['Our Earth', () => EORDER], ['Missions', () => TORDER],
  ['Moons', () => Object.keys(READ).filter(i => MOON[i])],
  ['Deep space', () => DORDER], ['Constellations', () => CORDER.map(k => 'c-' + k)]
];
const stampable = id => BOOK.some(([, L]) => L().includes(id));
let toastT = 0, visitT = 0;
// a stamp is given after a short stay, so flicking past doesn't count
const visit = id => { clearTimeout(visitT); if (!id || stamps[id] || !stampable(id) && !MOON[id]) return; visitT = setTimeout(() => {
  stamps[id] = new Date().toLocaleDateString('en-CA'); store.set('stamps', JSON.stringify(stamps)); if (!stampable(id)) return;
  const [set, L] = BOOK.find(([, L]) => L().includes(id)), full = L().every(i => stamps[i]), t = $('#toast');
  t.style.setProperty('--c', hueAny(id)); t.innerHTML = `<img src="${picAny(id)}" alt=""${roundPic(id) ? ' class="r"' : ''}><span><b>${full ? `${set}: complete!` : 'New stamp!'}</b>${esc(nameAny(id))}</span>`; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 5000) }, 2500) };
addEventListener('hashchange', () => { clearTimeout(visitT); $('#toast').hidden = true });

PG.passport = sub => {
  const page = $('#page'), sets = BOOK.map(([n, L]) => [n, L()]), all = sets.flatMap(s => s[1]), got = all.filter(i => stamps[i]).length, extra = Object.keys(stamps).filter(i => !all.includes(i)).length;
  const next = mix(all.filter(i => !stamps[i])).slice(0, 1)[0];
  page.innerHTML = `<div class="band">${playTabs('passport')}<h1>Space passport</h1><p class="lead">${got === 0 ? 'Visit a world, a moon, a galaxy or a constellation and stay for a moment. You get a stamp for each one.' : got === all.length ? 'You have been everywhere. Every stamp is here!' : `You have ${got} of ${all.length} stamps.`}${extra ? ` You also visited ${extra} tiny ${extra === 1 ? 'moon' : 'moons'} that ${extra === 1 ? 'has' : 'have'} no stamp.` : ''}</p>${next ? `<a class="btn" href="#${next}">Surprise trip</a>` : ''}</div><div class="band" id="gift" hidden></div>
${sets.map(([n, L]) => { const g = L.filter(i => stamps[i]).length; return `<div class="band"><h2>${n}</h2><p class="prog"><progress max="${L.length}" value="${g}" aria-label="${n}"></progress> <b>${g === L.length ? 'Complete!' : `${g} of ${L.length}`}</b></p><ul class="book">${L.map((i, k) => `<li><a href="#${i}" class="${stamps[i] ? 'got' : ''}" style="--w:${hueAny(i)};--t:${(k * 47 % 17) - 8}deg"><span class="st"><img src="${picAny(i)}" alt="" loading="lazy" width="84" height="84"${roundPic(i) ? ' class="r"' : ''}></span><b>${esc(nameAny(i))}</b><span class="vh">${stamps[i] ? 'Stamped' : 'Not visited yet'}</span></a></li>`).join('')}</ul></div>` }).join('')}
${backup(got)}<div class="band"><p>Stamps are kept only in this browser, on this device.</p><div class="bar" id="wipe"><button type="button" class="btn">Start a new passport</button></div></div>`;
  wireBackup(sub);
  $('#wipe button').onclick = () => { $('#wipe').innerHTML = '<p>Remove all stamps? This can’t be undone.</p><button type="button" class="btn" data-y>Remove them</button><button type="button" class="btn" data-n>Keep them</button>'; $('#wipe [data-y]').onclick = () => { stamps = {}; store.set('stamps', '{}'); PG.passport(); page.scrollTop = 0 }; $('#wipe [data-n]').onclick = () => { const y = page.scrollTop; PG.passport(); page.scrollTop = y } };
};
