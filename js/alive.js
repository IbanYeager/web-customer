// ── ALIVE v1 — Interactive "living web" layer ──
// Partikel reaktif cursor, click burst, magnetic button, 3D tilt + glare,
// gyro parallax, scroll inertia, bell wiggle, greeting toast, haptic,
// letter-reveal hero, logo easter egg. Hormati prefers-reduced-motion.

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer:coarse)').matches;
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

  // ═══════════════════════════════════════════
  // 1. LIVING PARTICLE FIELD — reacts to cursor / touch
  // ═══════════════════════════════════════════
  if (!reduceMotion) {
    const canvas = document.createElement('canvas');
    canvas.id = 'alive-canvas';
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;';
    document.body.insertBefore(canvas, document.body.firstChild);
    const ctx = canvas.getContext('2d');

    let W, H, dpr;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // pointer state (mouse / touch) — particles react to this
    const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, lx: -9999, ly: -9999 };
    function trackPtr(x, y) {
      if (ptr.lx > -9000) { ptr.vx = x - ptr.lx; ptr.vy = y - ptr.ly; }
      ptr.x = x; ptr.y = y; ptr.lx = x; ptr.ly = y;
    }
    window.addEventListener('pointermove', e => trackPtr(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; ptr.lx = ptr.ly = -9999; }, { passive: true });
    window.addEventListener('touchmove', e => {
      if (e.touches[0]) trackPtr(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('touchend', () => { ptr.x = ptr.y = -9999; ptr.lx = ptr.ly = -9999; }, { passive: true });

    const PALETTE = ['37,99,235', '59,130,246', '239,68,68', '139,92,246'];
    const particles = [];
    const bursts = [];   // click-burst confetti particles

    class Dot {
      constructor() { this.spawn(true); }
      spawn(anywhere) {
        this.x = Math.random() * W;
        this.y = anywhere ? Math.random() * H : (Math.random() > 0.5 ? -8 : H + 8);
        this.hx = this.x; this.hy = this.y;                 // home position (drift target)
        this.r = Math.random() * 2 + 0.6;
        this.a = Math.random() * Math.PI * 2;               // drift angle
        this.sp = Math.random() * 0.25 + 0.06;              // drift speed
        this.alpha = Math.random() * 0.4 + 0.15;
        this.c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        this.ox = 0; this.oy = 0;                           // offset from cursor push
      }
      update() {
        // slow organic drift
        this.a += (Math.random() - 0.5) * 0.08;
        this.hx += Math.cos(this.a) * this.sp;
        this.hy += Math.sin(this.a) * this.sp;
        if (this.hx < -12 || this.hx > W + 12 || this.hy < -12 || this.hy > H + 12) this.spawn(false), this.hx = this.x, this.hy = this.y;

        // cursor repulsion — hidup: partikel "menghindar" dari jari/cursor
        const dx = this.x - ptr.x, dy = this.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        const R = 130;
        if (d2 < R * R && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 3.2;
          this.ox += (dx / d) * f;
          this.oy += (dy / d) * f;
          // dorongan searah gerak cursor → efek "arus"
          this.ox += ptr.vx * 0.05 * (1 - d / R);
          this.oy += ptr.vy * 0.05 * (1 - d / R);
        }
        // spring back home
        this.ox *= 0.90; this.oy *= 0.90;
        this.x = this.hx + this.ox;
        this.y = this.hy + this.oy;
      }
      draw() {
        const excited = Math.min(Math.hypot(this.ox, this.oy) / 20, 1); // brighten near cursor
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r + excited * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.c},${Math.min(this.alpha + excited * 0.45, 0.9)})`;
        ctx.fill();
      }
    }

    const COUNT = Math.min(70, Math.floor(W * H / 16000));
    for (let i = 0; i < COUNT; i++) particles.push(new Dot());

    // click / tap burst — percikan partikel dari titik sentuh
    window.addEventListener('pointerdown', e => {
      const n = 14 + Math.floor(Math.random() * 8);
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
        const sp = Math.random() * 4 + 1.5;
        bursts.push({
          x: e.clientX, y: e.clientY,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
          r: Math.random() * 2.5 + 1, life: 1,
          c: PALETTE[Math.floor(Math.random() * PALETTE.length)]
        });
      }
      if (bursts.length > 220) bursts.splice(0, bursts.length - 220);
    }, { passive: true });

    const lineAlpha = () => isDark() ? 0.16 : 0.10;

    let visible = !document.hidden;
    document.addEventListener('visibilitychange', () => {
      visible = !document.hidden;
      if (visible) requestAnimationFrame(loop);
    });

    function loop() {
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);

      particles.forEach(p => { p.update(); p.draw(); });

      // connecting lines (constellation)
      const la = lineAlpha();
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 10000) {
            const d = Math.sqrt(d2);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(37,99,235,${la * (1 - d / 100)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
        // line to cursor when near — jaring "menempel" ke cursor
        const dx = particles[i].x - ptr.x, dy = particles[i].y - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 19600) {
          const d = Math.sqrt(d2);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(ptr.x, ptr.y);
          ctx.strokeStyle = `rgba(239,68,68,${0.22 * (1 - d / 140)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      // bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx; b.y += b.vy;
        b.vy += 0.10;                // gravity
        b.vx *= 0.985;
        b.life -= 0.022;
        if (b.life <= 0) { bursts.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${b.c},${b.life})`;
        ctx.fill();
      }

      // pointer velocity decay
      ptr.vx *= 0.9; ptr.vy *= 0.9;

      requestAnimationFrame(loop);
    }
    loop();
  }

  // ═══════════════════════════════════════════
  // 2. MAGNETIC BUTTONS — tombol "tertarik" ke cursor (desktop)
  // ═══════════════════════════════════════════
  if (!reduceMotion && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const MAG_SEL = '.btn-premium, .btn-red, .btn-dark, .btn-outline, .btn-white, .bell-icon';
    document.addEventListener('mousemove', e => {
      const el = e.target.closest(MAG_SEL);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.28;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.transition = 'transform .12s ease-out';
      el.__magnet = true;
    });
    document.addEventListener('mouseout', e => {
      const el = e.target.closest(MAG_SEL);
      if (!el || !el.__magnet || el.contains(e.relatedTarget)) return;
      el.style.transform = '';
      el.style.transition = 'transform .35s cubic-bezier(.22,1.6,.36,1)'; // springy snap-back
      el.__magnet = false;
    });
  }

  // ═══════════════════════════════════════════
  // 3. 3D TILT + GLARE on cards
  // ═══════════════════════════════════════════
  if (!reduceMotion && window.matchMedia('(hover:hover)').matches) {
    const TILT_SEL = '.car-card, .used-car-card, .testimonial-card, .promo-card, .merch-card, .news-item';
    document.addEventListener('mousemove', e => {
      const card = e.target.closest(TILT_SEL);
      if (!card) return;
      if (!card.__glare) {
        const g = document.createElement('div');
        g.className = 'alive-glare';
        g.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:5;opacity:0;transition:opacity .25s;';
        if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
        card.style.overflow = 'hidden';
        card.appendChild(g);
        card.__glare = g;
      }
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (py - 0.5) * -9;
      const ry = (px - 0.5) * 11;
      card.style.transform = `perspective(700px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) translateY(-4px) scale(1.015)`;
      card.style.transition = 'transform .08s linear';
      card.style.willChange = 'transform';
      card.__glare.style.opacity = '1';
      card.__glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(0)}% ${(py * 100).toFixed(0)}%, rgba(255,255,255,${isDark() ? 0.10 : 0.35}) 0%, transparent 55%)`;
      card.__tilted = true;
    });
    document.addEventListener('mouseout', e => {
      const card = e.target.closest(TILT_SEL);
      if (!card || !card.__tilted || card.contains(e.relatedTarget)) return;
      card.style.transform = '';
      card.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
      if (card.__glare) card.__glare.style.opacity = '0';
      card.__tilted = false;
    });
  }

  // ═══════════════════════════════════════════
  // 4. GYRO PARALLAX — HP dimiringkan, layar ikut "bernafas" (mobile)
  // ═══════════════════════════════════════════
  if (!reduceMotion && isTouch && 'DeviceOrientationEvent' in window) {
    let gx = 0, gy = 0, applied = false;
    window.addEventListener('deviceorientation', e => {
      if (e.beta === null) return;
      gx += ((e.gamma || 0) / 45 - gx) * 0.1;   // kiri-kanan
      gy += (((e.beta || 0) - 45) / 45 - gy) * 0.1; // depan-belakang
      if (!applied) { applied = true; tickGyro(); }
    }, { passive: true });
    function tickGyro() {
      const hero = document.querySelector('.hero-welcome');
      if (hero) hero.style.transform = `translate(${(gx * 8).toFixed(1)}px, ${(gy * 6).toFixed(1)}px)`;
      document.querySelectorAll('.banner-orb').forEach((o, i) => {
        const m = i % 2 ? -1 : 1;
        o.style.translate = `${(gx * 14 * m).toFixed(1)}px ${(gy * 10 * m).toFixed(1)}px`;
      });
      requestAnimationFrame(tickGyro);
    }
  }

  // ═══════════════════════════════════════════
  // 5. SCROLL INERTIA — konten "mengambang" halus mengikuti scroll
  //    (pengganti skew: tanpa distorsi/miring, hanya offset vertikal kecil)
  // ═══════════════════════════════════════════
  if (!reduceMotion) {
    let lastY = window.scrollY, drift = 0, raf = null;
    const targets = () => document.querySelectorAll('.car-slider, .menu-grid, .news-list');
    window.addEventListener('scroll', () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      // maksimal 6px, arah berlawanan scroll → kesan inersia natural
      drift = Math.max(-6, Math.min(6, drift + dy * 0.06));
      if (!raf) raf = requestAnimationFrame(applyDrift);
    }, { passive: true });
    function applyDrift() {
      raf = null;
      drift *= 0.82;
      if (Math.abs(drift) > 0.1) {
        targets().forEach(el => {
          el.style.transform = `translateY(${(-drift).toFixed(2)}px)`;
          el.style.transition = 'none';
        });
        raf = requestAnimationFrame(applyDrift);
      } else {
        drift = 0;
        targets().forEach(el => {
          el.style.transition = 'transform .35s cubic-bezier(.22,1,.36,1)';
          el.style.transform = '';
        });
      }
    }
  }

  // ═══════════════════════════════════════════
  // 6. HAPTIC — getar halus tiap tap tombol (HP yang support)
  // ═══════════════════════════════════════════
  if (isTouch && 'vibrate' in navigator) {
    document.addEventListener('pointerdown', e => {
      if (e.target.closest('button, a, .menu-item, .nav-item, .filter-btn, .filter-pill')) {
        try { navigator.vibrate(8); } catch (_) { /* ignored */ }
      }
    }, { passive: true });
  }

  // ═══════════════════════════════════════════
  // 7. BELL WIGGLE — lonceng "minta perhatian" tiap ±12 detik
  // ═══════════════════════════════════════════
  if (!reduceMotion) {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes aliveBellRing {
        0%,100% { transform: rotate(0); }
        12% { transform: rotate(16deg); } 24% { transform: rotate(-14deg); }
        36% { transform: rotate(10deg); } 48% { transform: rotate(-8deg); }
        60% { transform: rotate(4deg); }  72% { transform: rotate(-2deg); }
      }
      .alive-bell-ring i { animation: aliveBellRing 1s ease-in-out; transform-origin: top center; display:inline-block; }
      @keyframes aliveToastIn { from { opacity:0; transform: translate(-50%, 18px) scale(.95); } to { opacity:1; transform: translate(-50%, 0) scale(1); } }
      @keyframes aliveWave { 0%,100%{transform:rotate(0)} 20%{transform:rotate(16deg)} 40%{transform:rotate(-8deg)} 60%{transform:rotate(12deg)} 80%{transform:rotate(-4deg)} }
      .alive-wave { display:inline-block; animation: aliveWave 1.6s ease-in-out .6s 2; transform-origin: 70% 70%; }
    `;
    document.head.appendChild(style);

    const bell = document.querySelector('.bell-icon');
    if (bell) {
      setInterval(() => {
        bell.classList.add('alive-bell-ring');
        setTimeout(() => bell.classList.remove('alive-bell-ring'), 1100);
      }, 12000 + Math.random() * 6000);
    }
  }

  // ═══════════════════════════════════════════
  // 8. GREETING TOAST — sapaan sesuai jam, sekali per sesi
  // ═══════════════════════════════════════════
  if (!sessionStorage.getItem('alive_greeted') && /index\.html$|\/$|customer_pov\/?$/.test(location.pathname)) {
    sessionStorage.setItem('alive_greeted', '1');
    const h = new Date().getHours();
    const sapa = h < 4 ? 'Selamat malam' : h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
    const toast = document.createElement('div');
    toast.innerHTML = `<span class="alive-wave">👋</span> ${sapa}! Ada mobil impian yang ingin dilihat hari ini?`;
    toast.style.cssText = `position:fixed;bottom:96px;left:50%;transform:translate(-50%,0);z-index:9000;
      background:var(--bg-card,#fff);color:var(--text-primary,#0f172a);border:1px solid var(--border-color,#e2e8f0);
      padding:12px 18px;border-radius:16px;font-size:13px;font-weight:600;font-family:inherit;
      box-shadow:0 12px 32px rgba(2,6,23,.18);animation:aliveToastIn .5s cubic-bezier(.22,1,.36,1) both;
      max-width:82%;text-align:center;`;
    setTimeout(() => {
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.style.transition = 'opacity .4s, transform .4s';
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, 14px)';
        setTimeout(() => toast.remove(), 450);
      }, 4200);
    }, 1200);
  }

  // ═══════════════════════════════════════════
  // 9. HERO LETTER REVEAL — headline muncul huruf per huruf
  // ═══════════════════════════════════════════
  if (!reduceMotion) {
    const headline = document.querySelector('.hero-headline');
    if (headline && !headline.dataset.aliveDone) {
      headline.dataset.aliveDone = '1';
      const walk = (node) => {
        [...node.childNodes].forEach(child => {
          if (child.nodeType === 3) {
            const frag = document.createDocumentFragment();
            [...child.textContent].forEach(ch => {
              const s = document.createElement('span');
              s.textContent = ch;
              s.style.cssText = 'display:inline-block;opacity:0;transform:translateY(0.6em) rotate(6deg);white-space:pre;';
              frag.appendChild(s);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
        });
      };
      walk(headline);
      const spans = headline.querySelectorAll('span');
      spans.forEach((s, i) => {
        setTimeout(() => {
          s.style.transition = 'opacity .45s ease, transform .55s cubic-bezier(.22,1.4,.36,1)';
          s.style.opacity = '1';
          s.style.transform = 'none';
        }, 150 + i * 38);
      });
    }
  }

  // ═══════════════════════════════════════════
  // 10. EASTER EGG — tap logo 5x → hujan konfeti + pesan
  // ═══════════════════════════════════════════
  (function () {
    const logo = document.querySelector('.header-customer .brand');
    if (!logo) return;
    let taps = 0, timer = null;
    logo.addEventListener('pointerdown', () => {
      taps++;
      clearTimeout(timer);
      timer = setTimeout(() => taps = 0, 1600);
      if (taps < 5) return;
      taps = 0;
      // konfeti jatuh dari atas
      const colors = ['#2563eb', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6'];
      for (let i = 0; i < 60; i++) {
        const c = document.createElement('div');
        const size = Math.random() * 8 + 5;
        c.style.cssText = `position:fixed;top:-14px;left:${Math.random() * 100}vw;width:${size}px;height:${size * 0.55}px;
          background:${colors[i % colors.length]};z-index:99990;pointer-events:none;border-radius:2px;
          transform:rotate(${Math.random() * 360}deg);`;
        document.body.appendChild(c);
        const fall = c.animate([
          { transform: c.style.transform + ' translateY(0)', opacity: 1 },
          { transform: `rotate(${Math.random() * 720 - 360}deg) translateY(${window.innerHeight + 40}px) translateX(${Math.random() * 120 - 60}px)`, opacity: 0.7 }
        ], { duration: 2200 + Math.random() * 1800, easing: 'cubic-bezier(.3,.4,.6,1)' });
        fall.onfinish = () => c.remove();
      }
      if ('vibrate' in navigator) { try { navigator.vibrate([15, 40, 15]); } catch (_) {} }
      if (typeof window.showToast === 'function') window.showToast('🎉 Terima kasih sudah setia bersama Tunas Toyota!');
    }, { passive: true });
  })();

})();
