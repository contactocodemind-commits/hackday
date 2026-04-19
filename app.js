// ── CANVAS CIRCUIT BACKGROUND ──
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let nodes = [], particles = [];
let W, H;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  initNodes();
}

function initNodes() {
  nodes = [];
  const count = Math.floor((W * H) / 18000);
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      pulse: Math.random() * Math.PI * 2
    });
  }
}

function drawCanvas(t) {
  ctx.clearRect(0, 0, W, H);

  // Update
  nodes.forEach(n => {
    n.x += n.vx; n.y += n.vy; n.pulse += 0.02;
    if (n.x < 0 || n.x > W) n.vx *= -1;
    if (n.y < 0 || n.y > H) n.vy *= -1;
  });

  // Connections
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140) {
        const alpha = (1 - dist / 140) * 0.4;
        ctx.strokeStyle = `rgba(0,102,255,${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  // Dots
  nodes.forEach(n => {
    const a = 0.4 + 0.3 * Math.sin(n.pulse);
    ctx.fillStyle = `rgba(0,170,255,${a})`;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  });

  requestAnimationFrame(drawCanvas);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(drawCanvas);

// ── NAV SCROLL ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ── HAMBURGER ──
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');
const overlay = document.getElementById('nav-overlay');
hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  overlay.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  });
});
overlay.addEventListener('click', () => {
  navLinks.classList.remove('open');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
});

// ── COUNTDOWN ──
const eventDate = new Date('2026-05-29T09:00:00');
function updateCountdown() {
  const now = new Date();
  const diff = eventDate - now;
  if (diff <= 0) {
    document.getElementById('days').textContent = '00';
    document.getElementById('hours').textContent = '00';
    document.getElementById('mins').textContent = '00';
    document.getElementById('secs').textContent = '00';
    return;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('days').textContent = String(d).padStart(2, '0');
  document.getElementById('hours').textContent = String(h).padStart(2, '0');
  document.getElementById('mins').textContent = String(m).padStart(2, '0');
  document.getElementById('secs').textContent = String(s).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ── SCROLL REVEAL ──
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => observer.observe(el));

// ── HEX ANIMATION ──
const hexes = document.querySelectorAll('.hex');
let hexIdx = 0;
setInterval(() => {
  hexes.forEach(h => h.classList.remove('active'));
  const active = [hexIdx % hexes.length, (hexIdx + 2) % hexes.length, (hexIdx + 5) % hexes.length, (hexIdx + 8) % hexes.length];
  active.forEach(i => hexes[i].classList.add('active'));
  hexIdx++;
}, 1800);

// ── EMAILJS CONFIG ─────────────────────────────────────────────
// Reemplaza estos 3 valores con los tuyos de emailjs.com
const EMAILJS_PUBLIC_KEY  = 'Noxu0dIJ0wVUCKvDI';   // Account → Public Key
const EMAILJS_SERVICE_ID  = 'service_6e03q3n';   // Email Services → Service ID
const EMAILJS_TEMPLATE_ID = 'template_j040cbc';  // Email Templates → Template ID
// ───────────────────────────────────────────────────────────────

emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

// ── FORM ──
document.getElementById('regForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const btn    = document.getElementById('formSubmitBtn');
  const errBox = document.getElementById('formError');
  errBox.style.display = 'none';

  // Datos del formulario
  const templateParams = {
    nombre:      document.getElementById('nombre').value.trim(),
    correo:      document.getElementById('correo').value.trim(),
    carrera:     document.getElementById('carrera').value.trim() || '—',
    universidad: document.getElementById('universidad').value.trim(),
    perfil:      document.getElementById('perfil').value || '—',
    fecha:       new Date().toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' })
  };

  // Estado de carga
  btn.disabled = true;
  btn.classList.add('loading');
  btn.textContent = 'Enviando...';

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);

    // Éxito
    this.style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';
    document.getElementById('register').scrollIntoView({ behavior: 'smooth', block: 'center' });

  } catch (error) {
    // Error
    console.error('EmailJS error:', error);
    errBox.style.display = 'block';
    btn.disabled = false;
    btn.classList.remove('loading');
    btn.textContent = 'Registrarme al evento →';
  }
});

// ── SMOOTH ACTIVE SECTION ──
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navAnchors.forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--cyan)' : '';
  });
}, { passive: true });