/* ─── SHARED UTILITIES ─── */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const pad2 = (n) => String(n).padStart(2, '0');

/* Every animated element uses the same .visible class, so revealing is
   one helper regardless of whether it is triggered by timer or scroll. */
const reveal = (el) => el.classList.add('visible');
const revealAfter = (el, delay) => setTimeout(() => reveal(el), delay);

function revealOnScroll(elements, delayFor) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) revealAfter(target, delayFor(target));
    });
  }, { threshold: 0.1 });
  elements.forEach((el) => observer.observe(el));
}

/* ─── 1. SEQUENTIAL REVEAL ─── */
$$('.anim').forEach((el) => revealAfter(el, Number(el.dataset.delay)));
revealOnScroll($$('.detail-row'), (el) => Number(el.dataset.delay) - 1400);

/* ─── 2. NAME TYPING ─── */
function typeLetters(elId, text, baseDelay) {
  const el = document.getElementById(elId);
  [...text].forEach((ch, i) => {
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = ch === ' ' ? '\u00A0' : ch;
    el.appendChild(letter);
    revealAfter(letter, baseDelay + i * 80);
  });
}
typeLetters('name1', 'Ashwin', 800);
typeLetters('name2', 'Vathchala', 1200);

/* ─── 3. COUNTDOWN ─── */
const weddingDate = new Date('July 12, 2026 10:30:00').getTime();
const COUNTDOWN_UNITS = [
  { id: 'days', ms: 86400000 },
  { id: 'hours', ms: 3600000 },
  { id: 'minutes', ms: 60000 },
  { id: 'seconds', ms: 1000 },
];

function updateTimer() {
  let remaining = weddingDate - Date.now();
  if (remaining < 0) return;
  COUNTDOWN_UNITS.forEach(({ id, ms }) => {
    document.getElementById(id).innerText = pad2(Math.floor(remaining / ms));
    remaining %= ms;
  });
}
setInterval(updateTimer, 1000);
updateTimer();

/* ─── 4. FLOATING LEAVES & HEARTS (CANVAS) ─── */
const canvas = $('#petal-canvas');
const ctx = canvas.getContext('2d');
let W = 0;
let H = 0;

const SHAPES = {
  leaf: {
    colors: ['#4a634a', '#2d5a27', '#a3bfa3', '#b8965a'],
    size: [2, 6],
    draw(r) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  heart: {
    colors: ['rgba(212, 76, 76, 0.2)', 'rgba(184, 150, 90, 0.2)'],
    size: [3, 6],
    draw(r) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r, -r, -r * 2, r / 2, 0, r * 2);
      ctx.bezierCurveTo(r * 2, r / 2, r, -r, 0, 0);
      ctx.fill();
    },
  },
};

class FloatingShape {
  constructor(type) {
    this.shape = SHAPES[type];
    this.init();
  }
  init() {
    this.x = Math.random() * W;
    this.y = -50;
    this.r = rand(...this.shape.size);
    this.dy = rand(0.6, 1.8);
    this.dx = rand(-0.75, 0.75);
    this.color = pick(this.shape.colors);
    this.angle = Math.random() * 360;
    this.rotationSpeed = rand(-1, 1);
  }
  update() {
    this.y += this.dy;
    this.x += this.dx;
    this.angle += this.rotationSpeed;
    if (this.y > H + 50) this.init();
  }
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = this.color;
    this.shape.draw(this.r);
    ctx.restore();
  }
}

function resizeCanvas() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const items = [
  ...Array.from({ length: 20 }, () => new FloatingShape('leaf')),
  ...Array.from({ length: 10 }, () => new FloatingShape('heart')),
];

function loop() {
  ctx.clearRect(0, 0, W, H);
  items.forEach((item) => { item.update(); item.draw(); });
  requestAnimationFrame(loop);
}
loop();
