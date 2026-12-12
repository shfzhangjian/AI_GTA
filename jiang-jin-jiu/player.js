'use strict';

const film = document.querySelector('video');
const start = document.querySelector('.start');
const statusText = document.querySelector('#status');
const follow = document.querySelector('.follow');
const verses = document.querySelector('#verses');
const strip = document.querySelector('#shots');
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [
  [1, '江月', '0069'], [145, '天水', '0256'], [337, '青丝', '0435'],
  [505, '举杯', '0615'], [673, '长风', '0758'], [841, '倾酒', '0892'],
  [945, '三百杯', '0977'], [1009, '冰弦', '1020'], [1153, '檐铃', '1212'],
  [1249, '长醉', '1302'], [1345, '寂寞', '1432'], [1513, '平乐', '1665'],
  [1681, '天灯', '1720'], [1777, '换酒', '1811'], [1849, '万古愁', '1947']
];
const two = n => String(n).padStart(2, '0');
const motion = () => reducedMotion.matches ? 'instant' : 'smooth';
let following = true;
let pendingTime = null;
let lastCue = -1;
let lastShot = -1;

function scrollVerse(el) {
  if (!el) return;
  const host = verses.getBoundingClientRect();
  const row = el.getBoundingClientRect();
  verses.scrollBy({top: row.top - host.top - (host.height - row.height) / 2, behavior: motion()});
}

function setFollow(value) {
  following = value;
  follow.setAttribute('aria-pressed', String(value));
  if (value) scrollVerse(cues[lastCue]);
}

function showError() {
  start.hidden = true;
  film.controls = true;
  statusText.textContent = '视频暂时无法播放，请尝试下载影片。';
  statusText.hidden = false;
}

function playFrom(t) {
  statusText.hidden = true;
  start.hidden = true;
  film.controls = true;
  if (film.error) film.load();
  pendingTime = film.readyState ? null : t;
  if (pendingTime === null) film.currentTime = t;
  film.play().catch(error => {
    if (error.name === 'NotAllowedError') {
      statusText.textContent = '请轻触播放器中的播放键。';
      statusText.hidden = false;
    } else if (error.name !== 'AbortError') showError();
  });
  const stage = film.getBoundingClientRect();
  if (stage.top < 0 || stage.bottom > innerHeight) {
    film.scrollIntoView({block: 'start', behavior: motion()});
  }
}

const cues = Array.from(verses.querySelectorAll('[data-time]'));
for (const el of cues) {
  el.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    playFrom(+el.dataset.time);
  });
}
const shots = chapters.map(([frame, name, image]) => {
  const t = (frame - 1) / 24;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'shot';
  button.dataset.time = t;
  const still = document.createElement('img');
  still.src = 'media/stills/' + image + '.jpg';
  still.alt = '';
  const time = document.createElement('span');
  time.className = 'time';
  time.textContent = two(Math.floor(t / 60)) + ':' + two(Math.floor(t % 60));
  button.append(still, name, time);
  button.addEventListener('click', () => playFrom(t));
  strip.append(button);
  return button;
});
function mark(items, oldIndex, index) {
  if (oldIndex >= 0) items[oldIndex].removeAttribute('aria-current');
  if (index >= 0) items[index].setAttribute('aria-current', 'true');
}
function indexAt(items, t) {
  let index = items.length - 1;
  while (index >= 0 && +items[index].dataset.time > t + .001) index--;
  return index;
}
function syncPlayback() {
  const t = film.currentTime;
  const cue = indexAt(cues, t);
  const shot = indexAt(shots, t);
  if (cue !== lastCue) {
    mark(cues, lastCue, cue);
    lastCue = cue;
    if (following) scrollVerse(cues[cue] || cues[0]);
  }
  if (shot !== lastShot) {
    mark(shots, lastShot, shot);
    lastShot = shot;
    document.querySelector('#scene-no').textContent = two(shot + 1) + ' / ' + chapters.length;
    const thumb = shots[shot].getBoundingClientRect();
    const track = strip.getBoundingClientRect();
    if (thumb.left < track.left || thumb.right > track.right) {
      strip.scrollBy({left: thumb.left - track.left, behavior: motion()});
    }
  }
}
function updateArrows() {
  prev.disabled = strip.scrollLeft <= 2;
  next.disabled = strip.scrollWidth - strip.clientWidth - strip.scrollLeft < 3;
}
function step(sign) {
  const width = shots[1].offsetLeft - shots[0].offsetLeft;
  const count = Math.max(1, Math.floor((strip.clientWidth + 5) / width));
  strip.scrollBy({left: sign * count * width, behavior: motion()});
}
prev.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
strip.addEventListener('scroll', updateArrows, {passive: true});
window.addEventListener('resize', updateArrows);
follow.addEventListener('click', () => setFollow(!following));
verses.addEventListener('wheel', () => setFollow(false), {passive: true});
verses.addEventListener('touchmove', () => setFollow(false), {passive: true});
film.addEventListener('loadedmetadata', () => {
  if (pendingTime !== null) {
    film.currentTime = pendingTime;
    pendingTime = null;
  }
});
film.addEventListener('play', () => { statusText.hidden = true; start.hidden = true; film.controls = true; });
film.addEventListener('ended', () => {
  start.querySelector('span').lastChild.textContent = '重新播放';
  start.hidden = false;
  film.controls = false;
});
film.addEventListener('error', showError);
for (const ev of ['timeupdate', 'seeking', 'seeked']) film.addEventListener(ev, syncPlayback);
start.addEventListener('click', () => playFrom(0));
follow.hidden = false;
document.querySelector('.reel').hidden = false;
film.controls = false;
start.hidden = false;
if (film.error) showError();
updateArrows();
syncPlayback();
