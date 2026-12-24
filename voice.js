// The speaker buttons. say.js gives [how it sounds, first byte, last byte] for each name; say.mp3 holds all the recordings.
const SPEAKER = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9z"/><path class="w1" d="M15 9q2 3 0 6"/><path class="w2" d="M17.6 6.2q4.4 5.8 0 11.6"/></svg>';
const canSay = n => Object.hasOwn(SAY, n);
// under a title: the icon with the sounded-out name
const sayBig = n => canSay(n) ? `<div class="say"><button type="button" data-say="${esc(n)}" aria-label="Hear how to say ${esc(n)}">${SPEAKER}<span>${esc(SAY[n][0] || 'Hear it')}</span></button><small aria-live="polite">${SAY[n][0] ? 'Tap to hear it' : ''}</small></div>` : '';
// in a list: the icon alone
const saySmall = n => canSay(n) ? `<button type="button" class="sayi" data-say="${esc(n)}" aria-label="Hear how to say ${esc(n)}">${SPEAKER}</button>` : '';
const sayer = new Audio(); let said = null, slowly = false, sounds = null, pack = null;
const hush = () => { sayer.pause(); said?.classList.remove('on') };
// fetched soon after the page opens, because an iPhone only plays a sound that starts right at the tap
const getSounds = () => sounds ||= fetch('say.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.blob() }).then(b => pack = b).catch(e => { sounds = null; throw e });
addEventListener('load', () => setTimeout(() => getSounds().catch(() => {}), 1500));
let url = '';
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-say]'); if (!b) return; e.preventDefault(); hush();
  // the same button again says it slowly, then at normal speed, and so on
  slowly = b === said && !slowly; said = b; const note = b.parentNode.querySelector('small'), tell = t => { if (note) note.textContent = t }; b.classList.add('on');
  try {
    if (!pack) { tell('Loading…'); await getSounds(); if (said !== b) return }
    const [, from, to] = SAY[b.dataset.say]; URL.revokeObjectURL(url); sayer.src = url = URL.createObjectURL(pack.slice(from, to, 'audio/mpeg'));
    sayer.defaultPlaybackRate = sayer.playbackRate = slowly ? .6 : 1; await sayer.play(); tell(slowly ? 'Tap for normal speed' : 'Tap again for slow');
  } catch (x) { if (x.name === 'AbortError' || said !== b) return; b.classList.remove('on'); said = null; tell(pack ? 'Tap again to hear it' : 'The sound didn’t load. Try again.') }
});
sayer.onended = () => said?.classList.remove('on');
addEventListener('hashchange', () => { hush(); said = null });
