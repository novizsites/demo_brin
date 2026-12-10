// Brin, site de démonstration Noviz
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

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

// Agenda de démonstration : aucun rendez-vous n'est envoyé ni enregistré
const days = $('.demo-days'), slots = $('.demo-slots'), ok = $('.demo-ok'), msg = $('.demo-msg');
const fmt = (d) => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const HOURS = ['9:00', '9:45', '10:30', '11:15', '14:00', '14:45', '15:30', '16:15'];
let pick = {};
const choose = (box, btn) => { $$('button', box).forEach((b) => b.setAttribute('aria-pressed', String(b === btn))); };
const openDays = [];
for (let d = new Date(); openDays.length < 5; ) { d.setDate(d.getDate() + 1); if (d.getDay() >= 2) openDays.push(new Date(d)); }
openDays.forEach((d, i) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: fmt(d) });
  b.addEventListener('click', () => { choose(days, b); pick = { day: fmt(d) }; ok.disabled = true; msg.textContent = '';
    slots.replaceChildren(...HOURS.map((h, j) => {
      const s = Object.assign(document.createElement('button'), { type: 'button', textContent: h, disabled: (i + j) % 3 === 0 });
      s.addEventListener('click', () => { choose(slots, s); pick.hour = h; ok.disabled = false; });
      return s;
    }));
  });
  days.append(b);
});
ok.addEventListener('click', () => {
  msg.textContent = `Démo : sur le site d’un vrai salon, le rendez-vous du ${pick.day} à ${pick.hour} arriverait dans son agenda. Ici, rien n’a été réservé.`;
  ok.disabled = true;
});
days.firstChild.click();
