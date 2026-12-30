const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
$('#year').textContent = new Date().getFullYear();

/* ================= DANE ================= */
const tasks = ['Opróżnienie lokalu','Demontaż mebli i AGD','Demontaż łazienki','Skuwanie płytek','Skuwanie tynków','Skuwanie wylewek','Zrywanie podłóg','Usuwanie tapet i kasetonów','Demontaż drzwi i ościeżnic','Rozbiórka ścian działowych','Demontaż pieca kaflowego','Rozbiórka obiektu','Usuwanie betonu na zewnątrz','Rozbiórka ogrodzenia','Wyniesienie i wywóz odpadów','Sprzątanie końcowe','Inne prace','Usuwanie starej farby','Usuwanie kleju i lepiku','Demontaż sufitów podwieszanych','Malowanie wewnętrzne','Malowanie zewnętrzne'];
const jobs = [
  ['Opróżnianie<br>i demontaż','Przygotowujemy mieszkania, domy, piwnice i lokale użytkowe. Przed rozpoczęciem oznaczamy wyposażenie, które ma zostać.',[
    'Wynoszenie mebli, tekstyliów, sprzętu AGD i RTV oraz pozostałej zawartości.','Demontaż szaf wnękowych, zabudów kuchennych, drzwi i ościeżnic.','Demontaż wanny, kabiny, WC i umywalki po zabezpieczeniu instalacji.','Załadunek, wywóz uzgodnionych rzeczy i sprzątanie.'],'Wynoszenie wyposażenia, demontaż kuchni i łazienek.'],
  ['Skuwanie<br>i wyburzenia','Usuwamy stare warstwy ze ścian i posadzek. Możesz zamówić prace w jednym pomieszczeniu albo w całym lokalu.',[
    'Skuwanie glazury, terakoty, gresu, kleju i tynków.','Usuwanie jastrychu, wylewek i podkładów betonowych.','Rozbiórka ścian działowych po sprawdzeniu warunków technicznych.','Demontaż pieców kaflowych oraz wynoszenie gruzu.'],'Płytki, tynki, wylewki i ściany działowe.'],
  ['Podłogi<br>i tapety','Odsłaniamy podłoże pod nowe warstwy wykończeniowe. Wskaż, czy do usunięcia są też listwy, podkłady i resztki kleju.',[
    'Zrywanie paneli, parkietu, desek i wykładzin.','Usuwanie listew, podkładów i wykładziny PVC.','Zdejmowanie tapet, kasetonów sufitowych i boazerii.','Demontaż lekkich zabudów i sufitów podwieszanych.'],'Usuwanie parkietu, paneli, wykładzin i tapet.'],
  ['Rozbiórki<br>zewnętrzne','Zakres prac dobieramy do konstrukcji, dostępu dla sprzętu i bliskości sąsiednich obiektów. Uzgadniamy, co ma zostać na działce.',[
    'Rozbiórki altan, wiat, garaży i budynków gospodarczych.','Skuwanie tarasów, schodów, płyt i podjazdów betonowych.','Rozbiórki murków, fundamentów, ogrodzeń i podmurówek.','Segregacja, załadunek, wywóz gruzu i uporządkowanie terenu.'],'Garaże, altany, betonowe tarasy i ogrodzenia.']
];

/* ================= PRELOADER ================= */
(() => {
  const loader = $('#loader'), num = $('#loadNum'), bar = $('.loader-bar i');
  let shown = 0, target = 30, loaded = false;
  const imgs = ['assets/remont.webp','assets/przed.webp','assets/po.webp'];
  let done = 0;
  imgs.forEach(src => { const i = new Image(); i.onload = i.onerror = () => { done++; target = 30 + done / imgs.length * 70; }; i.src = src; });
  addEventListener('load', () => loaded = true);
  setTimeout(() => { target = 100; loaded = true; }, 3500); // bezpiecznik
  const start = performance.now();
  (function tick(now) {
    const minTime = clamp((now - start) / 1400);
    shown = lerp(shown, Math.min(target, minTime * 100), .12);
    const v = Math.round(shown);
    num.textContent = v;
    bar.style.setProperty('--p', shown / 100);
    if (v >= 99 && loaded && minTime >= 1) {
      num.textContent = 100;
      loader.classList.add('done');
      document.body.classList.remove('loading');
      setTimeout(() => document.body.classList.add('ready'), 250);
      setTimeout(() => loader.remove(), 1300);
      return;
    }
    requestAnimationFrame(tick);
  })(start);
})();

/* ================= KURSOR ================= */
if (fine && !reduce) {
  document.body.classList.add('has-cursor');
  const c = $('#cursor'), d = $('#cursorDot'), label = c.querySelector('span');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; d.style.transform = `translate(${mx}px,${my}px)`; });
  (function loop() { cx = lerp(cx, mx, .16); cy = lerp(cy, my, .16); c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('[data-cursor],a,button,summary,label');
    c.classList.remove('big', 'hover');
    if (!t) return;
    if (t.dataset.cursor) { label.textContent = t.dataset.cursor; c.classList.add('big'); }
    else c.classList.add('hover');
  });
  document.addEventListener('mouseleave', () => c.style.opacity = 0);
  document.addEventListener('mouseenter', () => c.style.opacity = 1);
}

/* ================= MAGNETYCZNE PRZYCISKI ================= */
if (fine && !reduce) all('[data-magnetic]').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * .3, y = (e.clientY - r.top - r.height / 2) * .4;
    el.style.transform = `translate(${x}px,${y}px)`;
  });
  el.addEventListener('mouseleave', () => el.style.transform = '');
});

/* ================= SCRAMBLE W NAWIGACJI ================= */
const glyphs = 'ABCDEFGHIJKLMNOPRSTUWZ#%&*/<>';
all('[data-scramble]').forEach(a => {
  const orig = a.textContent; let timer;
  a.addEventListener('mouseenter', () => {
    let f = 0; clearInterval(timer);
    timer = setInterval(() => {
      a.textContent = orig.split('').map((ch, i) => i < f / 2 || ch === ' ' ? ch : glyphs[Math.random() * glyphs.length | 0]).join('');
      if (++f > orig.length * 2) { clearInterval(timer); a.textContent = orig; }
    }, 28);
  });
});

/* ================= MENU MOBILNE ================= */
const menu = $('#menu'), nav = $('#nav');
const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

/* ================= PODZIAŁ NAGŁÓWKÓW NA LITERY ================= */
all('.split-h').forEach(h => {
  let n = 0;
  h.innerHTML = h.textContent.split(' ').map(w =>
    '<span class="wd">' + [...w].map(ch => `<span class="ch" style="transition-delay:${(n++) * 22}ms">${ch}</span>`).join('') + '</span>'
  ).join(' ');
});

/* ================= MANIFEST – SŁOWA ================= */
const manifest = $('#manifest');
const highlight = ['czyste', 'konto.', 'zera,'];
manifest.innerHTML = manifest.textContent.trim().split(/\s+/).map(w => `<span class="w${highlight.includes(w) ? ' hl' : ''}">${w}</span>`).join(' ');
const words = all('#manifest .w');

/* ================= MARQUEE ================= */
const marqueeItems = ['Opróżnianie mieszkań', 'Skuwanie płytek', 'Zrywanie podłóg', 'Usuwanie tapet', 'Demontaż łazienek', 'Wywóz gruzu', 'Malowanie', 'Rozbiórki ścian działowych', 'Sprzątanie końcowe'];
const tracks = all('.track').map((t, k) => {
  const list = k ? [...marqueeItems].reverse() : marqueeItems;
  const html = list.map(s => `<span>${s}</span>`).join('');
  t.innerHTML = html + html + html;
  return { el: t, dir: +t.dataset.speed, x: 0 };
});

/* ================= KARTY USŁUG ================= */
const cardsBox = $('.cards');
jobs.forEach(([title, , , note], i) => {
  const b = document.createElement('button');
  b.className = 'card';
  b.dataset.cursor = 'Zobacz';
  b.style.transitionDelay = i * 90 + 'ms';
  b.setAttribute('aria-label', title.replace('<br>', ' ') + '. ' + note);
  b.innerHTML = `<img src="assets/karta${i}.webp" alt=""><span class="glare"></span><span class="num">0${i + 1}</span><span class="plus" aria-hidden="true">+</span><h3>${title}</h3><span class="note">${note}</span>`;
  b.onclick = () => service(i);
  if (fine && !reduce) {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      b.classList.add('tilting'); b.style.transitionDelay = '0ms';
      b.style.transform = `rotateY(${(px - .5) * 14}deg) rotateX(${(.5 - py) * 12}deg) translateZ(10px)`;
      b.style.setProperty('--gx', px * 100 + '%'); b.style.setProperty('--gy', py * 100 + '%');
    });
    b.addEventListener('mouseleave', () => { b.classList.remove('tilting'); b.style.transform = ''; });
  }
  cardsBox.append(b);
});
const outside = document.createElement('div');
outside.className = 'outside'; outside.hidden = true;
outside.innerHTML = '<h3>Prace na posesji</h3><ul>' + jobs[3][2].map(t => '<li>' + t + '</li>').join('') + '</ul><a class="btn" data-mail href="mailto:kontakt@revserwis.pl">Napisz e-mail</a>';
cardsBox.append(outside);

const pill = $('.filters .pill'), fBtns = all('.filters button');
const movePill = b => { pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; };
fBtns.forEach((b, i) => b.onclick = () => {
  fBtns.forEach(el => el.setAttribute('aria-pressed', el === b));
  movePill(b);
  all('.card').forEach((el, j) => {
    el.hidden = i === 1 ? j === 3 : i === 2 ? j !== 3 : false;
    if (!el.hidden) { el.classList.remove('in'); el.style.transitionDelay = '0ms'; requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); }
  });
  outside.hidden = i !== 2;
  cardsBox.dataset.filter = i;
});
const initPill = () => movePill(fBtns.find(b => b.getAttribute('aria-pressed') === 'true'));
document.fonts.ready.then(initPill); addEventListener('resize', initPill);

/* ================= OBSERWATOR WEJŚĆ ================= */
const counters = new Set();
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target;
  el.classList.add('in');
  if (el.dataset.count !== undefined) countUp(el);
  io.unobserve(el);
}), { threshold: .2, rootMargin: '0px 0px -8% 0px' });
all('.card, .step, .split-h, [data-count]').forEach(el => io.observe(el));

function countUp(el) {
  const to = +el.dataset.count, from = +(el.dataset.from || 0), suf = el.dataset.suffix || '';
  const t0 = performance.now(), dur = 1800;
  (function f(now) {
    const p = clamp((now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.textContent = Math.round(from + (to - from) * e) + suf;
    if (p < 1) requestAnimationFrame(f);
  })(t0);
}

/* ================= FAQ – PŁYNNE ROZWIJANIE ================= */
all('details').forEach(d => {
  const s = d.querySelector('summary'), body = d.querySelector('.ans');
  s.addEventListener('click', e => {
    e.preventDefault();
    if (reduce) { d.open = !d.open; return; }
    if (d.open) {
      const a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
      a.onfinish = () => { d.open = false; };
    } else {
      all('details[open]').forEach(o => o !== d && o.querySelector('summary').click());
      d.open = true;
      body.animate([{ height: '0px', opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  });
});

/* ================= PYŁ W HERO (CANVAS) ================= */
const canvas = $('#dust'), ctx = canvas.getContext('2d');
let W, H, DPR, parts = [], heroVisible = true, mouse = { x: -999, y: -999 };
function sizeDust() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const n = Math.round(clamp(W * H / 9000, 40, 170));
  parts = Array.from({ length: n }, () => makePart(true));
}
function makePart(rand) {
  // więcej pyłu w smudze światła po prawej (jak na zdjęciu)
  const beam = Math.random() < .65;
  return {
    x: beam ? W * (.45 + Math.random() * .5) : Math.random() * W,
    y: rand ? Math.random() * H : H + 10,
    r: Math.random() * 2.1 + .3,
    vx: (Math.random() - .3) * .25, vy: -(Math.random() * .35 + .06),
    a: Math.random() * .6 + .15, tw: Math.random() * Math.PI * 2, ts: .01 + Math.random() * .03
  };
}
canvas.parentElement.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
canvas.parentElement.addEventListener('mouseleave', () => mouse.x = mouse.y = -999);
new IntersectionObserver(([e]) => heroVisible = e.isIntersecting).observe($('.hero'));
function drawDust() {
  if (heroVisible) {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.hypot(dx, dy);
      if (dist < 140) { const f = (140 - dist) / 140 * .9; p.vx += dx / dist * f * .12; p.vy += dy / dist * f * .12; }
      p.vx *= .985; p.vy = lerp(p.vy, -.15, .01);
      p.x += p.vx + Math.sin(p.tw) * .15; p.y += p.vy; p.tw += p.ts;
      if (p.y < -10 || p.x < -20 || p.x > W + 20) Object.assign(p, makePart(false));
      const alpha = p.a * (.55 + Math.sin(p.tw) * .45);
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,${200 + (p.r * 20 | 0)},120,${alpha})`;
      ctx.shadowBlur = p.r * 6; ctx.shadowColor = 'rgba(255,200,90,.8)';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  requestAnimationFrame(drawDust);
}
if (!reduce) { sizeDust(); drawDust(); addEventListener('resize', sizeDust); }

/* ================= SILNIK SCROLLA ================= */
const header = $('#top'), progress = $('#progress'), heroBg = $('.hero-bg'), heroIn = $('.hero-in');
const tSec = $('.transform'), tFrame = $('.t-frame'), tPct = $('#tPct'), tBar = $('#tBar');
const pSec = $('.process'), pTrack = $('#pTrack'), pBar = $('#pBar');
const fills = all('[data-fill]'), giant = all('.giant span'), foot = $('footer');
const navLinks = all('nav a'), sections = navLinks.map(a => $(a.getAttribute('href')));
let lastY = scrollY, vel = 0;

function layoutProcess() {
  if (innerWidth <= 720) { pSec.style.height = ''; return; }
  const extra = pTrack.scrollWidth - innerWidth + innerWidth * .05;
  pSec.style.height = innerHeight + extra + 'px';
}
addEventListener('resize', layoutProcess);
document.fonts.ready.then(layoutProcess); layoutProcess();

const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

function frame() {
  const y = scrollY, vh = innerHeight;
  vel = lerp(vel, y - lastY, .2);
  // pasek postępu + header
  progress.style.transform = `scaleX(${y / (document.documentElement.scrollHeight - vh)})`;
  header.classList.toggle('solid', y > 40);
  if (!nav.classList.contains('open')) header.classList.toggle('hide', y > lastY + 2 && y > vh * .8);
  if (y < lastY - 2) header.classList.remove('hide');
  lastY = y;

  if (!reduce) {
    // hero parallax
    if (y < vh * 1.2) {
      heroBg.style.transform = `translate3d(${hm.x}px,${y * .35 + hm.y}px,0)`;
      heroIn.style.transform = `translate3d(0,${y * .18}px,0)`;
      heroIn.style.opacity = 1 - clamp(y / (vh * .75));
    }
    // marquee zależne od prędkości scrolla
    tracks.forEach(t => {
      const w = t.el.scrollWidth / 3;
      t.x -= (1.1 + Math.abs(vel) * .25) * t.dir;
      if (t.x <= -w) t.x += w; if (t.x > 0) t.x -= w;
      t.el.style.transform = `translate3d(${t.x}px,0,0) skewX(${clamp(vel * -.4, -12, 12)}deg)`;
    });
  }

  // manifest – podświetlanie słów
  const mr = manifest.getBoundingClientRect();
  const mp = clamp((vh * .82 - mr.top) / (mr.height + vh * .3));
  words.forEach((w, i) => w.classList.toggle('on', reduce || i / words.length < mp));

  // przed/po – przypięta sekcja
  const tp = clamp((prog(tSec) - .08) / .8);
  const te = tp < .5 ? 4 * tp ** 3 : 1 - Math.pow(-2 * tp + 2, 3) / 2;
  tFrame.style.setProperty('--tp', te.toFixed(4));
  tPct.textContent = Math.round(te * 100) + '%';
  tBar.style.transform = `scaleX(${te})`;

  // proces – poziomy scroll
  if (innerWidth > 720) {
    const pp = prog(pSec);
    const max = pTrack.scrollWidth - innerWidth + innerWidth * .05;
    pTrack.style.transform = `translate3d(${-pp * max}px,0,0)`;
    pBar.style.transform = `scaleX(${pp})`;
  }

  // CTA – wypełnianie liter
  fills.forEach(s => { const r = s.getBoundingClientRect(); s.style.setProperty('--f', clamp((vh * .85 - r.top) / (vh * .5)).toFixed(3)); });

  // wielkie logo w stopce
  const fr = foot.getBoundingClientRect();
  const fp = clamp((vh - fr.top) / fr.height);
  giant.forEach((g, i) => g.style.setProperty('--gy', (1 - fp) * (40 + i * 25) + '%'));

  // aktywny link
  let act = -1;
  sections.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < vh * .45 && r.bottom > vh * .45) act = i; });
  navLinks.forEach((a, i) => a.classList.toggle('active', i === act));

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ================= PORÓWNYWARKA ================= */
all('.compare input').forEach(ctrl => ctrl.oninput = () => ctrl.parentElement.style.setProperty('--x', ctrl.value + '%'));
function showDialog(d) { d.showModal(); d.scrollTop = 0; }
all('[data-gallery]').forEach(btn => btn.onclick = () => {
  showDialog($('#gallery'));
  // krótka animacja "pokazowa" suwaka
  if (reduce) return;
  const input = $('#gallery input'), box = input.parentElement, t0 = performance.now();
  (function sweep(now) {
    const p = clamp((now - t0) / 1600), v = 50 + Math.sin(p * Math.PI * 2) * 30 * (1 - p);
    input.value = v; box.style.setProperty('--x', v + '%');
    if (p < 1) requestAnimationFrame(sweep);
  })(t0);
});

/* ================= E-MAIL Z LISTĄ PRAC ================= */
const EMAIL = 'kontakt@revserwis.pl';
const checks = tasks.map(() => ({ checked: false })); // wybrane prace, checks[i] odpowiada tasks[i]
function mailHref(ids, extra = []) {
  const body = ['Dzień dobry,', ids.length ? 'proszę o wycenę następujących prac:' : 'proszę o wycenę. Zakres prac:', ...ids.map(i => '• ' + tasks[i]), ...extra, '', 'Miejscowość: ', 'Powierzchnia: ', 'Piętro i winda: ', 'Termin: '];
  return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('PustyLokal – prośba o wycenę') + '&body=' + encodeURIComponent(body.join('\r\n'));
}
const detail = $('#detail');
function service(i) {
  const [title, intro, points] = jobs[i];
  $('#jobTitle').textContent = title.replace('<br>', ' ');
  $('#detail img').src = 'assets/karta' + i + '.webp';
  $('#detail p').textContent = intro;
  $('#detail ul').innerHTML = points.map(t => '<li>' + t + '</li>').join('');
  $('#jobMail').href = mailHref([], ['• ' + title.replace('<br>', ' ')]);
  showDialog(detail);
}
all('[data-set]').forEach(a => a.href = mailHref(a.dataset.set.split(',')));
all('.close').forEach(b => b.onclick = () => b.closest('dialog').close());
all('dialog').forEach(d => d.addEventListener('click', e => {
  const r = d.getBoundingClientRect();
  if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
}));
$('#copyMail').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(EMAIL); b.textContent = 'Skopiowano'; } catch { b.textContent = 'Zaznacz adres i skopiuj'; }
  setTimeout(() => b.textContent = 'Kopiuj adres', 2500);
};

/* =====================================================
   v2 – NOWE EFEKTY
   ===================================================== */

/* ---------- paralaksa tła hero za myszką ---------- */
const hm = { x: 0, y: 0, tx: 0, ty: 0 };
if (fine && !reduce) {
  $('.hero').addEventListener('mousemove', e => { hm.tx = (e.clientX / innerWidth - .5) * -28; hm.ty = (e.clientY / innerHeight - .5) * -18; });
  (function heroLoop() { hm.x = lerp(hm.x, hm.tx, .06); hm.y = lerp(hm.y, hm.ty, .06); requestAnimationFrame(heroLoop); })();
}

/* ---------- litery hero reagują na najechanie ---------- */
(() => {
  const h1 = $('.hero-title');
  const split = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      [...n.textContent].forEach(ch => {
        if (ch === ' ') return frag.append(' ');
        const s = document.createElement('span'); s.className = 'hc'; s.textContent = ch; frag.append(s);
      });
      n.replaceWith(frag);
    } else split(n);
  });
  all('.hero-title .line > span').forEach(split);
  if (reduce) return;
  h1.addEventListener('mouseover', e => {
    const c = e.target.closest('.hc');
    if (!c || c.classList.contains('hit')) return;
    c.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1) + 'deg');
    c.classList.add('hit');
    c.addEventListener('animationend', () => c.classList.remove('hit'), { once: true });
  });
  const wait = setInterval(() => { if (document.body.classList.contains('ready')) { clearInterval(wait); setTimeout(() => h1.classList.add('settled'), 1700); } }, 200);
})();

/* ---------- odłamki po kliknięciu ---------- */
if (!reduce) {
  const chipColors = ['#ffd044', '#ffb800', '#d9cbb0', '#9b8a6c', '#5e5446'];
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('dialog, input, textarea, .play-stage')) return;
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('i');
      s.className = 'chip';
      const size = 4 + Math.random() * 7;
      Object.assign(s.style, { left: e.clientX + 'px', top: e.clientY + 'px', width: size + 'px', height: size + 'px', background: chipColors[Math.random() * chipColors.length | 0] });
      document.body.append(s);
      const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 70;
      s.animate([
        { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .6 - 30}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .45 },
        { transform: `translate(${Math.cos(a) * d * 1.3}px,${Math.sin(a) * d * .6 + 70}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ], { duration: 800 + Math.random() * 400, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => s.remove();
    }
  });
}

/* ---------- płynne (inercyjne) przewijanie na desktopie ---------- */
if (fine && !reduce) {
  document.documentElement.style.scrollBehavior = 'auto';
  let target = scrollY, cur = scrollY, running = false;
  const maxS = () => document.documentElement.scrollHeight - innerHeight;
  const step = () => {
    cur = lerp(cur, target, .1);
    if (Math.abs(target - cur) < .5) { cur = target; running = false; }
    scrollTo(0, cur);
    if (running) requestAnimationFrame(step);
  };
  const go = () => { if (!running) { running = true; cur = scrollY; requestAnimationFrame(step); } };
  addEventListener('wheel', e => {
    if (e.ctrlKey || document.querySelector('dialog[open]') || e.target.closest('textarea, dialog')) return;
    e.preventDefault();
    target = clamp((running ? target : scrollY) + e.deltaY * (e.deltaMode === 1 ? 40 : 1), 0, maxS());
    go();
  }, { passive: false });
  addEventListener('scroll', () => { if (!running) target = cur = scrollY; }, { passive: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault();
    target = clamp(a.getAttribute('href') === '#start' ? 0 : el.getBoundingClientRect().top + scrollY - 70, 0, maxS());
    go();
  });
}

/* ---------- odsłanianie maską ---------- */
const clipIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); clipIO.unobserve(e.target); } }), { threshold: .15 });
all('.reveal-clip').forEach(el => clipIO.observe(el));
all('.split-h:not(.in)').forEach(el => io.observe(el)); // nagłówek w nowej sekcji

/* ---------- przycisk „do góry” z pierścieniem ---------- */
(() => {
  const btn = $('#toTop'), ring = btn.querySelector('.val');
  (function loop() {
    const p = scrollY / (document.documentElement.scrollHeight - innerHeight || 1);
    ring.style.strokeDashoffset = 132 * (1 - p);
    btn.classList.toggle('show', scrollY > innerHeight * 1.2);
    requestAnimationFrame(loop);
  })();
  if (!(fine && !reduce)) btn.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
})();

/* ---------- INTERAKTYWNE SKUWANIE ---------- */
(() => {
  const stage = $('.play-stage'), cv = $('#scratch'), rc = $('#rubble');
  const pct = $('#playPct'), bar = $('#playBar');
  const cx = cv.getContext('2d'), rx = rc.getContext('2d');
  const probe = document.createElement('canvas'); probe.width = probe.height = 60;
  const px = probe.getContext('2d', { willReadFrequently: true });
  const pal = ['#8a5a3a', '#c9a97a', '#6b4a2f', '#d9cbb0', '#a07850', '#7d6a55', '#e8dcc4'];
  const img = new Image(); img.src = 'assets/stare.webp';
  let w = 0, h = 0, r = 36, bits = [], last = null, finished = false, dirty = false, down = false, visible = false, shakeT;

  function paint(force) {
    const nw = stage.clientWidth;
    if (!force && nw === w) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = nw; h = stage.clientHeight; r = Math.max(26, w * .065);
    $('#cursor').style.setProperty('--b', r * 2.1 + 'px');
    [cv, rc].forEach(c => { c.width = w * dpr; c.height = h * dpr; });
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); rx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.globalCompositeOperation = 'source-over';
    const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
    cx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    finished = false; stage.classList.remove('is-done', 'touched');
    cv.style.transition = 'none'; cv.style.opacity = 1;
    setPct(0);
  }
  const setPct = p => { pct.textContent = Math.round(p * 100) + '%'; bar.style.transform = `scaleX(${p})`; };
  img.onload = () => paint(true);
  addEventListener('resize', () => img.complete && paint(false));

  function blob(x, y) {
    cx.beginPath();
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2, rr = r * (.65 + Math.random() * .45);
      const X = x + Math.cos(a) * rr, Y = y + Math.sin(a) * rr;
      k ? cx.lineTo(X, Y) : cx.moveTo(X, Y);
    }
    cx.closePath(); cx.fill();
  }
  function erase(x, y) {
    cx.globalCompositeOperation = 'destination-out';
    const n = last ? Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / (r * .35))) : 1;
    for (let i = 1; i <= n; i++) blob(last ? last.x + (x - last.x) * i / n : x, last ? last.y + (y - last.y) * i / n : y);
    const moved = last ? Math.hypot(x - last.x, y - last.y) : r;
    last = { x, y }; dirty = true;
    const count = Math.min(6, 1 + moved / 12 | 0);
    for (let i = 0; i < count; i++) bits.push({
      x: x + (Math.random() - .5) * r, y: y + (Math.random() - .5) * r,
      vx: (Math.random() - .5) * 7, vy: -Math.random() * 6 - 1,
      s: 2 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - .5) * .5,
      c: pal[Math.random() * pal.length | 0], life: 1
    });
    if (bits.length > 450) bits.splice(0, bits.length - 450);
    stage.classList.add('touched');
    if (!reduce) { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); clearTimeout(shakeT); shakeT = setTimeout(() => stage.classList.remove('shake'), 130); }
  }
  const pos = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * w / b.width, y: (e.clientY - b.top) * h / b.height }; };
  cv.addEventListener('pointerdown', e => { if (finished) return; down = true; last = null; cv.setPointerCapture(e.pointerId); const p = pos(e); erase(p.x, p.y); });
  cv.addEventListener('pointermove', e => { if (finished || !(down || e.pointerType === 'mouse')) return; const p = pos(e); erase(p.x, p.y); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { down = false; last = null; }));

  // kursor jako „pędzel”
  const cur = $('#cursor');
  stage.addEventListener('mouseenter', () => cur.classList.add('brush'));
  stage.addEventListener('mouseleave', () => cur.classList.remove('brush'));

  // pomiar postępu
  setInterval(() => {
    if (!dirty || finished) return; dirty = false;
    px.clearRect(0, 0, 60, 60); px.drawImage(cv, 0, 0, 60, 60);
    const d = px.getImageData(0, 0, 60, 60).data; let c = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 50) c++;
    const p = c / 3600;
    setPct(Math.min(p / .72, 1) * (p >= .72 ? 1 : .99));
    if (p >= .72) finish();
  }, 200);

  function finish() {
    finished = true; setPct(1);
    cv.style.transition = 'opacity 1s ease'; cv.style.opacity = 0;
    stage.classList.add('is-done');
    for (let i = 0; i < 140; i++) bits.push({
      x: w / 2 + (Math.random() - .5) * 80, y: h * .55,
      vx: (Math.random() - .5) * 18, vy: -Math.random() * 16 - 4,
      s: 4 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - .5) * .6,
      c: ['#ffd044', '#ffb800', '#12130f', '#ffffff'][Math.random() * 4 | 0], life: 1.6, confetti: true
    });
  }
  $('#playReset').onclick = () => { bits = []; paint(true); };

  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(stage);
  (function loop() {
    if (visible && h) {
      rx.clearRect(0, 0, w, h);
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.vy += b.confetti ? .32 : .45; b.vx *= b.confetti ? .985 : .99;
        b.x += b.vx; b.y += b.vy; b.a += b.va;
        if (b.y > h - b.s && !b.confetti) { b.y = h - b.s; b.vy *= -.3; b.vx *= .7; b.va *= .7; }
        b.life -= b.confetti ? .009 : .012;
        if (b.life <= 0 || b.y > h + 30) { bits.splice(i, 1); continue; }
        rx.save(); rx.globalAlpha = Math.min(1, b.life); rx.translate(b.x, b.y); rx.rotate(b.a);
        rx.fillStyle = b.c;
        if (b.confetti) rx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        else { rx.beginPath(); rx.moveTo(-b.s / 2, -b.s / 3); rx.lineTo(b.s / 2, -b.s / 2); rx.lineTo(b.s / 3, b.s / 2); rx.lineTo(-b.s / 2, b.s / 3); rx.closePath(); rx.fill(); }
        rx.restore();
      }
    }
    requestAnimationFrame(loop);
  })();
})();

/* =====================================================
   v3 – PLAN MIESZKANIA, LISTA PRAC, PASEK KONTAKTU
   ===================================================== */
// klucz: [nazwa, numery prac z tablicy `tasks`]
const rooms = {
  pokoj: ['Pokój', [0, 1, 6, 7]],
  kuchnia: ['Kuchnia', [1, 3, 4]],
  lazienka: ['Łazienka', [2, 3, 4]],
  przedpokoj: ['Przedpokój', [1, 6, 8, 9]],
  maly: ['Mały pokój', [1, 6, 7, 10]],
  dzialka: ['Działka', [11, 12, 13]]
};
const picked = Object.fromEntries(Object.keys(rooms).map(k => [k, new Set()]));
let room = 'pokoj';
const tick = id => `<label><input type="checkbox" value="${id}"><span>${tasks[id]}</span></label>`;

$('.tabs').innerHTML = Object.entries(rooms).map(([k, [n]]) => `<button data-room="${k}">${n}</button>`).join('');
$('#endTasks').innerHTML = [14, 20, 15].map(tick).join('');

function openRoom(k) {
  room = k;
  $('#roomName').textContent = rooms[k][0];
  $('#roomTasks').innerHTML = rooms[k][1].map(tick).join('');
  sync();
}
function setRoomTask(k, id, on) {
  picked[k][on ? 'add' : 'delete'](id);
  checks[id].checked = on || Object.values(picked).some(s => s.has(id));
}
// `checks` jest źródłem prawdy; plan, lista, pasek i linki e-mail tylko je pokazują
function sync() {
  for (const k in rooms) {
    picked[k].forEach(id => { if (!checks[id].checked) picked[k].delete(id); });
    const g = $(`.room[data-room=${k}]`), full = picked[k].size === rooms[k][1].length;
    g.classList.toggle('on', k === room);
    g.classList.toggle('is-empty', full);
    g.querySelectorAll('.it').forEach(el => el.classList.toggle('gone', picked[k].has(+el.dataset.t)));
    const tab = $(`.tabs [data-room=${k}]`);
    tab.setAttribute('aria-pressed', k === room);
    tab.classList.toggle('some', picked[k].size > 0);
    if (k === room) $('#roomAll').textContent = full ? 'Przywróć to pomieszczenie' : 'Zaznacz wszystko tutaj';
  }
  all('#roomTasks input').forEach(x => x.checked = picked[room].has(+x.value));
  all('#endTasks input').forEach(x => x.checked = checks[x.value].checked);
  all('.add').forEach(b => {
    const on = checks[b.dataset.task].checked;
    b.setAttribute('aria-pressed', on);
    b.firstElementChild.textContent = on ? 'Dodano' : 'Dodaj';
  });
  const n = checks.filter(c => c.checked).length;
  const few = n % 10 > 1 && n % 10 < 5 && (n < 12 || n > 14);
  $('#dockCount').textContent = n ? `${n} ${n === 1 ? 'praca' : few ? 'prace' : 'prac'} na liście` : '';
  const ids = [...tasks.keys()].filter(i => checks[i].checked), href = mailHref(ids, roomLines());
  all('[data-mail]').forEach(a => a.href = href);
  $('#dock .btn').textContent = n ? 'Wyślij' : 'Napisz';
  document.body.classList.toggle('has-picks', n > 0);
}
function roomLines() {
  const lines = Object.keys(rooms).map(k => {
    const ids = [...picked[k]].filter(id => checks[id].checked);
    return ids.length && `– ${rooms[k][0]}: ${ids.map(id => tasks[id].toLowerCase().replace('agd', 'AGD')).join(', ')}`;
  }).filter(Boolean);
  return lines.length ? ['Podział na pomieszczenia:', ...lines] : [];
}
all('.room, .tabs button').forEach(el => el.addEventListener('click', () => openRoom(el.dataset.room)));
$('#roomTasks').addEventListener('change', e => { setRoomTask(room, +e.target.value, e.target.checked); sync(); });
$('#endTasks').addEventListener('change', e => { checks[e.target.value].checked = e.target.checked; sync(); });
$('#roomAll').onclick = () => {
  const ids = rooms[room][1], on = picked[room].size < ids.length;
  ids.forEach(id => setRoomTask(room, id, on)); sync();
};
all('.add').forEach(b => b.onclick = () => { const c = checks[b.dataset.task]; c.checked = !c.checked; sync(); });
openRoom('pokoj');

// ciemny kursor na żółtym tle
const planSec = $('.plan');
planSec.addEventListener('mouseenter', () => document.body.classList.add('on-yellow'));
planSec.addEventListener('mouseleave', () => document.body.classList.remove('on-yellow'));
// pasek kontaktu: po hero, chowa się przy panelu planu, sekcji kontaktowej i stopce
let pastHero = false; const ends = new Set();
const dockState = () => $('#dock').classList.toggle('show', pastHero && !ends.size);
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; dockState(); }).observe($('.hero'));
const endIO = new IntersectionObserver(es => { es.forEach(e => ends[e.isIntersecting ? 'add' : 'delete'](e.target)); dockState(); });
[$('.plan-panel'), $('.cta'), foot].forEach(el => endIO.observe(el));
