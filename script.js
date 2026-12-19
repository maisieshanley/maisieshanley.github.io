const nav = document.querySelector('nav');
const menu = document.querySelector('button.menu');
const items = Array.from(document.querySelectorAll('details'));
const toggle = document.querySelector('.toggle');
const copy = document.querySelector('.copy');

function setMenu(open) {
  nav.classList.toggle('visible', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('visible')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('visible')) {
    setMenu(false);
    menu.focus();
  }
});
function updateToggle() {
  const all = items.every(item => item.open);
  toggle.querySelector('span').textContent = all ? toggle.dataset.close : toggle.dataset.open;
  toggle.classList.toggle('all', all);
}
toggle.addEventListener('click', () => {
  const open = !items.every(item => item.open);
  items.forEach(item => item.open = open);
});
items.forEach(item => item.addEventListener('toggle', updateToggle));
updateToggle();
toggle.hidden = false;
function revealProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.matches('details')) target.open = true;
}
revealProject();
window.addEventListener('hashchange', revealProject);
document.querySelectorAll('.credits a').forEach(link => link.addEventListener('click', () => {
  document.getElementById(link.hash.slice(1)).open = true;
}));
const sections = Array.from(nav.querySelectorAll('a'), link => [link,document.querySelector(link.hash)]);
function highlight() {
  const current = sections.filter(([,el]) => el.getBoundingClientRect().top <= 150).pop();
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  for (const [link,el] of sections) {
    if (bottom ? el.id === 'formacion' : current && current[0] === link) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});
window.addEventListener('resize',highlight);
highlight();
copy.hidden = false;
let clearMessage;
copy.addEventListener('click', async () => {
  const email = document.querySelector('.email a');
  const message = document.querySelector('.email [role=status]');
  try {
    await navigator.clipboard.writeText(email.textContent);
    message.textContent = copy.dataset.done;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    message.textContent = copy.dataset.fail;
  }
  clearTimeout(clearMessage);
  clearMessage = setTimeout(() => message.textContent = '', 3200);
});
const clock = document.querySelector('.time');
const start = performance.now();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let timer;
function tick() {
  const frames = Math.floor((performance.now() - start) / 40);
  clock.textContent = [Math.floor(frames/90000)%24, Math.floor(frames/1500)%60, Math.floor(frames/25)%60, frames%25]
    .map(value => String(value).padStart(2,'0')).join(':');
}
function setClock() {
  clearInterval(timer);
  if (!motion.matches && !document.hidden && document.querySelector('.portrait').getBoundingClientRect().bottom > 0)
    timer = setInterval(tick, 120);
}
motion.addEventListener('change',setClock);
document.addEventListener('visibilitychange',setClock);
new IntersectionObserver(setClock).observe(clock);
let openBeforePrint;
window.addEventListener('beforeprint', () => {
  openBeforePrint = items.map(el => el.open);
  items.forEach(el => el.open = true);
});
window.addEventListener('afterprint', () => items.forEach((el,i) => el.open = openBeforePrint[i]));

// Al abrir un HTML desde el disco, Chrome muestra el PDF en su visor.
if (location.protocol === 'file:') {
  document.querySelectorAll('.download-link').forEach(link => {
    link.removeAttribute('download');
    link.target = '_blank';
    link.rel = 'noopener';
    link.lastChild.textContent = document.documentElement.lang === 'es' ? 'Abrir CV' : 'View CV';
  });
}
