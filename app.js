// Brin, site de démonstration Noviz
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Lien du planning de rendez-vous Google Agenda du salon (à coller ici)
const BOOKING_URL = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2eTk_4OCPwQOTWJhCNhdEe-Ilm4nIUzxjHMRrGxwWgwjUl4RNwSuT6-uAOhHkfc22l5b-6x0bd?gv=true';

// Menu déroulant
const menu = $('#menu');
const menuBtn = $('.menu-btn');
const setMenu = (open) => {
  menu.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  $('.menu-label', menuBtn).textContent = open ? 'Fermer' : 'Menu';
  document.body.classList.toggle('menu-open', open);
};
menuBtn.addEventListener('click', () => setMenu(menu.hidden));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false); });

// Onglets des tarifs
const tabs = $$('[role="tab"]');
const selectTab = (tab) => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

// Avant / après
const ba = $('.ba');
$('.ba-range').addEventListener('input', (e) => ba.style.setProperty('--pos', e.target.value + '%'));

// Jour d'aujourd'hui dans les horaires
const today = $(`.hours tr[data-day="${new Date().getDay()}"]`);
if (today && !today.classList.contains('closed')) today.classList.add('today');

// Itinéraire : ouvre l'application de navigation par défaut de l'appareil
const ua = navigator.userAgent;
const isApple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
$$('.route').forEach((a) => {
  const dest = encodeURIComponent(a.dataset.dest);
  if (isApple) a.href = `https://maps.apple.com/?daddr=${dest}`;
  else if (isAndroid) a.href = `geo:0,0?q=${dest}`;
  else { a.target = '_blank'; a.rel = 'noopener'; }
});

// Planning de rendez-vous Google intégré
const frame = $('.booking-frame');
if (BOOKING_URL) {
  frame.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.src = BOOKING_URL;
  iframe.title = 'Réserver un rendez-vous chez Brin';
  iframe.loading = 'lazy';
  frame.append(iframe);
}
