'use strict';

// Mobile menu, same behaviour as the home page (site.js).
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const expanded = () => menu.getAttribute('aria-expanded') === 'true';
const close = () => menu.setAttribute('aria-expanded', 'false');

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(!expanded()));
  if (expanded()) nav.querySelector('a').focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && expanded()) {
    close();
    menu.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) close();
});
document.addEventListener('focusin', (event) => {
  if (!nav.contains(event.target) && event.target !== menu) close();
});

// Table of contents, built from the headings.
const lang = document.documentElement.lang;
const title = lang === 'en' ? 'Contents' : 'İçindekiler';
const toc = document.createElement('nav');
toc.className = 'toc';
toc.setAttribute('aria-label', title);
const label = document.createElement('p');
label.textContent = title;
const list = document.createElement('ul');
toc.append(label, list);

const headings = document.querySelectorAll('.legal h2, .legal h3');
let section;
headings.forEach((heading) => {
  heading.id = heading.textContent
    .toLocaleLowerCase(lang)
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const link = document.createElement('a');
  link.href = `#${heading.id}`;
  link.textContent = heading.textContent;
  const item = document.createElement('li');
  item.append(link);

  if (heading.tagName === 'H3' && section) {
    if (!section.querySelector('ul')) section.append(document.createElement('ul'));
    section.querySelector('ul').append(item);
  } else {
    section = item;
    list.append(item);
  }
});
if (headings.length) headings[0].before(toc);

// The ids did not exist when the browser first looked for the address anchor.
if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
