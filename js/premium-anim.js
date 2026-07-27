// ── PREMIUM ANIMATIONS v2 ──
(function () {

  // 1. PARTICLE CANVAS — floating dots di background
  const canvas = document.createElement('canvas');
  canvas.id = 'particle-canvas';
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.45;';
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 2.2 + 0.4;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = (Math.random() - 0.5) * 0.35;
      this.alpha = Math.random() * 0.5 + 0.15;
      this.color = Math.random() > 0.5 ? '37,99,235' : '239,68,68';
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
      ctx.fill();
    }
  }

  const COUNT = Math.min(60, Math.floor(W * H / 18000));
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // draw connecting lines between nearby particles
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(37,99,235,${0.12 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }
  loop();

  // 2. MAGNETIC CURSOR (desktop only)
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const cursor = document.createElement('div');
    cursor.id = 'mag-cursor';
    cursor.style.cssText = 'position:fixed;width:18px;height:18px;border-radius:50%;background:rgba(37,99,235,0.7);pointer-events:none;z-index:99999;transform:translate(-50%,-50%);transition:width .2s,height .2s,background .2s,opacity .2s;mix-blend-mode:screen;';
    document.body.appendChild(cursor);

    const trail = document.createElement('div');
    trail.style.cssText = 'position:fixed;width:36px;height:36px;border-radius:50%;border:1.5px solid rgba(37,99,235,0.35);pointer-events:none;z-index:99998;transform:translate(-50%,-50%);transition:left .12s ease,top .12s ease,width .2s,height .2s;';
    document.body.appendChild(trail);

    let mx = -100, my = -100;
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
      trail.style.left = mx + 'px'; trail.style.top = my + 'px';
    });

    document.addEventListener('mouseover', e => {
      const t = e.target.closest('button,.btn-red,.btn-dark,.menu-item,.filter-btn,.nav-item,.car-card,.used-car-card');
      if (t) {
        cursor.style.width = '48px'; cursor.style.height = '48px';
        cursor.style.background = 'rgba(239,68,68,0.5)';
        trail.style.width = '60px'; trail.style.height = '60px';
      } else {
        cursor.style.width = '18px'; cursor.style.height = '18px';
        cursor.style.background = 'rgba(37,99,235,0.7)';
        trail.style.width = '36px'; trail.style.height = '36px';
      }
    });
  }

  // 3. PARALLAX SCROLL — hero headline & orbs
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const headline = document.querySelector('.hero-headline');
      if (headline) headline.style.transform = `translateY(${y * 0.18}px)`;
      const sub = document.querySelector('.hero-sub');
      if (sub) sub.style.transform = `translateY(${y * 0.1}px)`;
      ticking = false;
    });
    ticking = true;
  }, { passive: true });

  // 4. SPOTLIGHT — mouse glow follows cursor on cards
  document.addEventListener('mousemove', e => {
    const card = e.target.closest('.car-grid .car-card, .testimonial-card, .menu-item');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1);
    const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1);
    card.style.background = `radial-gradient(circle at ${x}% ${y}%, var(--bg-card-hover) 0%, var(--bg-card) 65%)`;
  });
  document.addEventListener('mouseleave', e => {
    const card = e.target.closest('.car-grid .car-card, .testimonial-card, .menu-item');
    if (card) card.style.background = '';
  }, true);

  // 5. SECTION ENTRANCE — stagger children on scroll
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const children = entry.target.children;
      [...children].forEach((el, i) => {
        el.style.animationDelay = `${i * 80}ms`;
        el.classList.add('v5-enter');
      });
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.car-slider, .car-grid, .menu-grid, .news-list, .testimonial-slider, .hero-stats').forEach(el => obs.observe(el));

  // inject v5-enter keyframe
  const s = document.createElement('style');
  s.textContent = `.v5-enter{animation:v5FloatIn .6s cubic-bezier(.22,1,.36,1) both}@keyframes v5FloatIn{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}`;
  document.head.appendChild(s);

})();
