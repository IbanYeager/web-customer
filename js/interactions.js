// ── INTERACTIONS v1 ──
// Ripple, parallax, counter, scroll-progress, pull-to-refresh feel

(function () {

  // 1. RIPPLE on buttons & menu items
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('button, .btn-red, .btn-dark, .btn-outline, .btn-white, .menu-item, .filter-btn, .filter-pill, .nav-item');
    if (!el) return;
    const r = document.createElement('span');
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    r.style.cssText = `position:absolute;width:${size}px;height:${size}px;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px;background:rgba(255,255,255,0.28);border-radius:50%;transform:scale(0);opacity:1;pointer-events:none;z-index:99;animation:_ripple .55s ease-out forwards`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(r);
    setTimeout(() => r.remove(), 600);
  });

  // 2. SCROLL PROGRESS BAR
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;width:0%;background:linear-gradient(90deg,#2563eb,#3b82f6,#ef4444);z-index:9999;transition:width .1s linear;border-radius:0 3px 3px 0;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });

  // 3. ANIMATED COUNTERS (hero-stat b elements)
  function animateCount(el) {
    const raw = el.textContent.replace(/[^0-9.]/g, '');
    const suffix = el.textContent.replace(/[0-9.]/g, '');
    const target = parseFloat(raw);
    if (!target) return;
    const dur = 1200, step = 16;
    let start = null;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = target * ease;
      el.textContent = (Number.isInteger(target) ? Math.round(val) : val.toFixed(1)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCount(e.target);
        counterObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('.hero-stat b').forEach(el => counterObs.observe(el));

  // 4. CARD TILT on hover (desktop only)
  if (window.matchMedia('(hover:hover)').matches) {
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.car-grid .car-card, .testimonial-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
      card.style.transform = `translateY(-6px) rotateX(${y}deg) rotateY(${x}deg)`;
      card.style.transition = 'transform .1s ease';
    });
    document.addEventListener('mouseleave', (e) => {
      const card = e.target.closest('.car-grid .car-card, .testimonial-card');
      if (!card) return;
      card.style.transform = '';
      card.style.transition = 'transform .4s ease';
    }, true);
  }

  // 5. (dihapus) — dulu menyorot nav berdasarkan hash #id saat scroll;
  // menu nav memakai href halaman (index.html dst), jadi logika itu
  // malah mencopot class .active dari semua item. Penyorotan halaman
  // aktif kini ditangani layout.js.

  // 6. SMOOTH image lazy-load fade-in
  document.querySelectorAll('img[loading="lazy"], img:not([loading])').forEach(img => {
    img.style.opacity = '0';
    img.style.transition = 'opacity .4s ease';
    if (img.complete) { img.style.opacity = '1'; return; }
    img.addEventListener('load', () => img.style.opacity = '1');
    img.setAttribute('loading', 'lazy');
  });

  // 7. INJECT keyframe for ripple
  const style = document.createElement('style');
  style.textContent = '@keyframes _ripple{to{transform:scale(1);opacity:0}}';
  document.head.appendChild(style);

})();
