'use strict';

const en = document.documentElement.lang === 'en';
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const expanded = (button) => button.getAttribute('aria-expanded') === 'true';

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(!expanded(menu)));
  if (expanded(menu)) nav.querySelector('a').focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && expanded(menu)) {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('focusin', (event) => {
  if (!nav.contains(event.target) && event.target !== menu) menu.setAttribute('aria-expanded', 'false');
});

// The demo never sends or stores the typed answer.
const panel = document.querySelector('.panel');
const form = panel.querySelector('form');
const input = form.querySelector('input');
const secret = panel.querySelector('.secret');
const mine = panel.querySelector('.you p');
const theirs = panel.querySelector('.partner p');
const statusText = panel.querySelector('.status');
const reset = panel.querySelector('.reset');

function startDemo() {
  input.value = '';
  mine.textContent = '';
  mine.hidden = theirs.hidden = reset.hidden = true;
  form.hidden = secret.hidden = false;
  panel.classList.remove('open');
  statusText.textContent = en ? 'Demo · Your partner replied. Your turn!' : 'Örnek tur · Partnerin cevapladı, sıra sende!';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  mine.textContent = value;
  input.value = '';
  form.hidden = secret.hidden = true;
  mine.hidden = theirs.hidden = reset.hidden = false;
  panel.classList.add('open');
  statusText.textContent = en ? 'Both answers revealed!' : 'İki cevap da açıldı!';
  const message = document.createElement('span');
  message.className = 'sr';
  message.textContent = (en ? 'Your partner said ' : 'Partnerinin cevabı ') + theirs.textContent;
  statusText.append(message);
  reset.focus({ preventScroll: true });
});
reset.addEventListener('click', () => {
  startDemo();
  input.focus({ preventScroll: true });
});
startDemo();
window.addEventListener('pagehide', startDemo);

// Keep native touch scrolling, with buttons for mouse and keyboard users.
const rail = document.querySelector('.rail');
const controls = document.querySelector('.controls');
const [back, next] = controls.querySelectorAll('button');
const decks = rail.querySelectorAll('.deck');
function updateControls() {
  back.disabled = rail.scrollLeft <= 1;
  next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 1;
}
function step(direction) {
  const distance = decks[1].offsetLeft - decks[0].offsetLeft;
  rail.scrollBy({ left: distance * direction });
}
back.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
rail.addEventListener('scroll', updateControls);
new ResizeObserver(updateControls).observe(rail);
controls.hidden = false;
document.body.classList.add('ready');
decks.forEach((card, index) => {
  card.addEventListener('click', () => {
    card.setAttribute('aria-expanded', String(!expanded(card)));
    card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  card.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    decks[index + (event.key === 'ArrowLeft' ? -1 : 1)]?.focus();
  });
});

const quiz = document.querySelector('.quiz');
const seasons = quiz.querySelector('.seasons');
const options = seasons.querySelectorAll('button');
const result = quiz.querySelector('.round-result');
const replay = result.querySelector('.replay');

function resetQuiz() {
  result.hidden = true;
  options.forEach((button) => {
    button.disabled = false;
    button.setAttribute('aria-pressed', 'false');
  });
}

options.forEach((choice) => {
  choice.addEventListener('click', () => {
    if (choice.disabled) return;
    choice.setAttribute('aria-pressed', 'true');
    options.forEach((button) => { button.disabled = true; });

    const correct = choice.hasAttribute('data-correct');
    const tr = correct ? 'Bildin!' : "Bilemedin — partnerin 'Yaz' yazmıştı.";
    const eng = correct ? 'You got it!' : 'Not quite — your partner wrote “Summer.”';
    result.querySelector('.verdict').textContent = en ? eng : tr;
    result.querySelector('.guess').textContent = choice.textContent;
    result.querySelector('.mark').textContent = en
      ? (correct ? 'Right' : 'Wrong')
      : (correct ? 'Doğru' : 'Yanlış');
    // In this sample the partner correctly guessed Spring, worth half the score.
    const percent = correct ? 100 : 50;
    result.querySelector('.match').textContent = en ? `${percent}% match` : `Uyumunuz %${percent}`;
    result.hidden = false;
    result.querySelector('[role=status]').focus({ preventScroll: true });
    result.scrollIntoView({ block: 'nearest' });
  });
});

replay.addEventListener('click', () => {
  resetQuiz();
  options[0].focus();
});
seasons.hidden = false;
resetQuiz();
window.addEventListener('pageshow', resetQuiz);
