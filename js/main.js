/* ==========================================================================
   Dhanushka Lakruwan Portfolio — Core Interactive UI/UX, Theme & 3D Tilt Engine
   ========================================================================== */

(function applyInitialTheme() {
  const saved = localStorage.getItem('dl-theme');
  if (saved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initScrollProgress();
  initMobileNav();
  initNavbarScroll();
  initCursorGlow();
  init3DTiltCards();
  initButtonRipples();
  initMagneticButtons();
  initScrollReveals();
  initCounters();
  initTypewriter();
  initCopyButtons();
});

/* --------------------------------------------------------------------------
   Interactive Light / Dark Theme Switcher (Default: Light)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const btns = document.querySelectorAll('[data-theme-toggle]');
  if (!btns.length) return;

  function updateIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    btns.forEach((btn) => {
      const sun = btn.querySelector('.icon-sun');
      const moon = btn.querySelector('.icon-moon');
      const label = btn.querySelector('.theme-label');
      if (sun && moon) {
        sun.classList.toggle('hidden', !isDark);
        moon.classList.toggle('hidden', isDark);
      }
      if (label) {
        label.textContent = isDark ? 'Light' : 'Dark';
      }
      btn.setAttribute('aria-label', isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme');
    });
  }

  updateIcons();

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const html = document.documentElement;
      const nextDark = !html.classList.contains('dark');
      html.classList.toggle('dark', nextDark);
      localStorage.setItem('dl-theme', nextDark ? 'dark' : 'light');
      updateIcons();
      window.dispatchEvent(new CustomEvent('theme-changed', { detail: { dark: nextDark } }));
      if (window.showToast) {
        window.showToast(nextDark ? 'Switched to Obsidian Dark Mode' : 'Switched to Luminous Light Mode');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Top Scroll Progress Bar
   -------------------------------------------------------------------------- */
function initScrollProgress() {
  let bar = document.getElementById('scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.prepend(bar);
  }
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, (window.scrollY / max) * 100);
    bar.style.width = `${pct.toFixed(1)}%`;
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* --------------------------------------------------------------------------
   Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const isHidden = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !isHidden);
    btn.setAttribute('aria-expanded', String(isHidden));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   Navbar Scroll Elevation
   -------------------------------------------------------------------------- */
function initNavbarScroll() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  const updateNav = () => {
    if (window.scrollY > 24) {
      nav.classList.add('shadow-lg', 'shadow-slate-900/5', 'dark:shadow-black/40');
    } else {
      nav.classList.remove('shadow-lg', 'shadow-slate-900/5', 'dark:shadow-black/40');
    }
  };
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
}

/* --------------------------------------------------------------------------
   Ambient Cursor Spotlight
   -------------------------------------------------------------------------- */
function initCursorGlow() {
  const glow = document.querySelector('.cursor-glow');
  if (!glow || window.matchMedia('(pointer: coarse)').matches) {
    if (glow) glow.style.display = 'none';
    return;
  }

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  function loop() {
    cx += (mx - cx) * 0.14;
    cy += (my - cy) * 0.14;
    glow.style.left = `${cx}px`;
    glow.style.top = `${cy}px`;
    requestAnimationFrame(loop);
  }
  loop();
}

/* --------------------------------------------------------------------------
   3D Perspective Tilt + Specular Glare Engine
   -------------------------------------------------------------------------- */
function init3DTiltCards() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = document.querySelectorAll('.tilt-card, .profile-card-3d');
  cards.forEach((card) => {
    const maxTilt = parseFloat(card.dataset.tiltMax || '10');
    let glare = card.querySelector('.tilt-glare');
    if (!glare && card.classList.contains('tilt-card')) {
      glare = document.createElement('div');
      glare.className = 'tilt-glare';
      card.appendChild(glare);
    }

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;

      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);

      card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;

      if (glare) {
        const isDark = document.documentElement.classList.contains('dark');
        glare.style.background = isDark
          ? `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(0, 240, 255, 0.22), rgba(139, 92, 246, 0.08) 38%, transparent 68%)`
          : `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 255, 255, 0.85), rgba(14, 165, 233, 0.14) 38%, transparent 68%)`;
      }
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  });
}

/* --------------------------------------------------------------------------
   Interactive Click Ripple on Primary Buttons
   -------------------------------------------------------------------------- */
function initButtonRipples() {
  document.querySelectorAll('.btn-cyber').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const dot = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      dot.className = 'ripple-dot';
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - rect.left - size / 2}px`;
      dot.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(dot);
      setTimeout(() => dot.remove(), 650);
    });
  });
}

/* --------------------------------------------------------------------------
   Interactive Magnetic Hover Pull
   -------------------------------------------------------------------------- */
function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}

/* --------------------------------------------------------------------------
   Scroll Reveal & Animated Skill Bars
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  const revealEls = document.querySelectorAll('.reveal');
  const barEls = document.querySelectorAll('.skill-bar-fill[data-width]');

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('revealed'));
    barEls.forEach((bar) => (bar.style.width = bar.dataset.width));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));

  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const targetWidth = entry.target.dataset.width;
          requestAnimationFrame(() => {
            entry.target.style.width = targetWidth;
          });
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  barEls.forEach((bar) => {
    bar.style.width = '0%';
    barObserver.observe(bar);
  });
}

/* --------------------------------------------------------------------------
   Animated Number Counters
   -------------------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const animateCount = (el) => {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    const decimals = (el.dataset.counter.split('.')[1] || '').length;
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = current.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCount);
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((c) => obs.observe(c));
}

/* --------------------------------------------------------------------------
   Dynamic Typewriter Effect
   -------------------------------------------------------------------------- */
function initTypewriter() {
  const el = document.querySelector('[data-typewriter]');
  if (!el) return;

  let phrases;
  try {
    phrases = JSON.parse(el.dataset.typewriter);
  } catch {
    return;
  }
  if (!phrases.length) return;

  let pIdx = 0;
  let cIdx = 0;
  let deleting = false;

  function tick() {
    const current = phrases[pIdx];
    if (!deleting) {
      cIdx++;
      el.textContent = current.slice(0, cIdx);
      if (cIdx === current.length) {
        deleting = true;
        setTimeout(tick, 1850);
        return;
      }
      setTimeout(tick, 58);
    } else {
      cIdx--;
      el.textContent = current.slice(0, cIdx);
      if (cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        setTimeout(tick, 320);
        return;
      }
      setTimeout(tick, 32);
    }
  }
  tick();
}

/* --------------------------------------------------------------------------
   Copy to Clipboard + Global Toast Notification
   -------------------------------------------------------------------------- */
window.showToast = function (message, type = 'success') {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className =
      'toast-banner fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl glass-panel border border-sky-500/30 text-sm font-medium text-slate-900 dark:text-white shadow-2xl';
    document.body.appendChild(toast);
  }

  const iconColor = type === 'error' ? 'text-rose-500 dark:text-rose-400' : 'text-sky-600 dark:text-cyan-400';
  const iconSvg =
    type === 'error'
      ? `<svg class="w-5 h-5 ${iconColor} shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
      : `<svg class="w-5 h-5 ${iconColor} shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  toast.classList.add('show');

  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
};

function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.copyLabel || value;
      try {
        await navigator.clipboard.writeText(value);
        window.showToast(`Copied ${label} to clipboard!`);
      } catch {
        const tmp = document.createElement('input');
        tmp.value = value;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
        window.showToast(`Copied ${label} to clipboard!`);
      }
    });
  });
}
