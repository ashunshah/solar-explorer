// Everything that is spoken. say.js and say.mp3 hold the names, read.js and read-<n>.mp3 the short texts, talk.mp3 the quiz phrases.
const SPEAKER = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9z"/><path class="w1" d="M15 9q2 3 0 6"/><path class="w2" d="M17.6 6.2q4.4 5.8 0 11.6"/></svg>';
const canSay = n => Object.hasOwn(SAY, n);
// under a title: the icon with the sounded-out name
const sayBig = n => canSay(n) ? `<div class="say"><button type="button" data-say="${esc(n)}" aria-label="Hear how to say ${esc(n)}">${SPEAKER}<span>${esc(SAY[n][0] || 'Hear it')}</span></button><small aria-live="polite">${SAY[n][0] ? 'Tap to hear it' : ''}</small></div>` : '';
// in a list: the icon alone
const saySmall = n => canSay(n) ? `<button type="button" class="sayi" data-say="${esc(n)}" aria-label="Hear how to say ${esc(n)}">${SPEAKER}</button>` : '';

const sayer = new Audio(), packs = {}; let said = null, slowly = false, url = '', turn = 0, cut = null;
// each file is fetched once and kept
const getPack = f => packs[f] ||= fetch(f).then(r => { if (!r.ok) throw Error(r.status); return r.blob() }).then(b => packs[f].blob = b).catch(e => { delete packs[f]; throw e });
// fetched soon after the page opens, because an iPhone only plays a sound that starts right at the tap
addEventListener('load', () => setTimeout(() => getPack('say.mp3').catch(() => {}), 1500));
const hush = () => { turn++; cut?.(false); sayer.pause(); said?.classList.remove('on'); if (reading) stopReading() };
// one tap lets this element play later sounds too, so a silent moment starts right away while a file is still loading
const SILENCE = URL.createObjectURL(new Blob([new Uint8Array([82, 73, 70, 70, 100, 6, 0, 0, 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0, 1, 0, 1, 0, 64, 31, 0, 0, 64, 31, 0, 0, 1, 0, 8, 0, 100, 97, 116, 97, 64, 6, 0, 0, ...Array(1600).fill(128)])], { type: 'audio/wav' }));
const wake = () => { sayer.src = SILENCE; sayer.play().catch(() => {}) };
// plays one stretch of a file; true when it reached the end, false when something else took over
const playPart = async (file, from, to, speed = 1, start = 0) => {
  const me = turn, blob = packs[file]?.blob || await getPack(file); if (me !== turn) return false;
  URL.revokeObjectURL(url); sayer.src = url = URL.createObjectURL(blob.slice(from, to, 'audio/mpeg')); sayer.defaultPlaybackRate = sayer.playbackRate = speed;
  if (start > .2) sayer.addEventListener('loadedmetadata', () => { if (me === turn) sayer.currentTime = start }, { once: true });
  const over = new Promise(done => { cut = done; sayer.onended = () => done(true); sayer.onpause = () => { if (sayer.paused && !sayer.ended) done(false) } });
  try { await sayer.play() } catch (e) { if (me !== turn) return false; throw e }
  return await over && me === turn;
};
const sayName = (n, speed) => playPart('say.mp3', SAY[n][1], SAY[n][2], speed), sayPhrase = k => playPart('talk.mp3', ...TALK[k]);

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-say]'); if (!b) return; e.preventDefault(); hush();
  // the same button again says it slowly, then at normal speed, and so on
  slowly = b === said && !slowly; said = b; const note = b.parentNode.querySelector('small'), tell = t => { if (note) note.textContent = t }, me = turn; b.classList.add('on');
  try {
    if (!packs['say.mp3']?.blob) { tell('Loading…'); wake() }
    const p = sayName(b.dataset.say, slowly ? .6 : 1); if (packs['say.mp3']?.blob) tell(slowly ? 'Tap for normal speed' : 'Tap again for slow');
    await p; if (me === turn) { b.classList.remove('on'); tell(slowly ? 'Tap for normal speed' : 'Tap again for slow') }
  } catch { if (me !== turn) return; b.classList.remove('on'); said = null; tell(packs['say.mp3'] ? 'Tap again to hear it' : 'The sound didn’t load. Try again.') }
});
addEventListener('hashchange', () => { hush(); said = null });

// ---------- a story told along with a 3D scene: the voice sets the pace of the timeline T ----------
const narrate = async T => {
  hush(); said = null; const me = turn, mine = T.voice = {}, [n, from, to, , len] = READ[T.clip], file = `read-${n}.mp3`, start = T.t * len; if (!packs[file]?.blob) wake(); T.wait = true; T.live = false;
  try { await getPack(file); if (T.voice !== mine || me !== turn) return; const p = playPart(file, from, to, 1, start); T.live = () => sayer.currentTime >= start - .3 ? sayer.currentTime / len : T.t; T.wait = false; if (await p && T.voice === mine) T.t = 1; if (T.voice === mine) T.run = false }
  catch { }                                     // no sound: the story goes on by the clock
  finally { if (T.voice === mine) { T.wait = T.live = false; if (me !== turn) T.run = false } }
};

// ---------- "Read to me": a short text for children, with each sentence lit up as it is spoken ----------
let reading = null;
const readCard = id => Object.hasOwn(READ, id) ? `<section class="tale" data-tale="${id}"><button type="button" class="readb">${SPEAKER}<span>Read to me</span></button><p>${READ[id][3].map(([s]) => `<span>${esc(s)}</span>`).join(' ')}</p></section>` : '';
function stopReading() { const { box, tick } = reading; cancelAnimationFrame(tick); reading = null; box.querySelector('.readb').classList.remove('on'); box.querySelector('.readb span').textContent = 'Read to me'; box.querySelectorAll('p span').forEach(s => s.classList.remove('now')) }
document.addEventListener('click', async e => {
  const b = e.target.closest('.readb'); if (!b) return; const box = b.closest('.tale'), was = reading?.box === box; hush(); said = null; if (was) return;
  const id = box.dataset.tale, [n, from, to, lines] = READ[id], file = `read-${n}.mp3`, label = b.querySelector('span'), spans = box.querySelectorAll('p span'), mine = reading = { box }, me = turn;
  b.classList.add('on'); label.textContent = 'Loading…'; if (!packs[file]?.blob) wake();
  try {
    await getPack(file); if (me !== turn) return; label.textContent = 'Stop';
    const follow = () => { if (reading !== mine) return; const t = sayer.src === url ? sayer.currentTime : 0, k = lines.findLastIndex(l => t >= l[1] - .1); spans.forEach((s, i) => s.classList.toggle('now', i === Math.max(0, k))); mine.tick = requestAnimationFrame(follow) };
    const p = playPart(file, from, to); follow(); await p; if (reading === mine) stopReading();
  } catch { if (reading === mine) stopReading(); if (me === turn) label.textContent = packs[file] ? 'Tap again to hear it' : 'The sound didn’t load. Try again.' }
});
