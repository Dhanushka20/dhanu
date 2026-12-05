/* ==========================================================================
   Page-Specific Interactive Logic: Skills, Projects & Contact (Light + Dark)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'skills') {
    initSkillFilters();
    initSkillRadar();
  } else if (page === 'projects') {
    initProjectFilters();
    initProjectModal();
  } else if (page === 'contact') {
    initContactForm();
    initFaqAccordion();
  }
});

/* --------------------------------------------------------------------------
   SKILLS PAGE: Category Filtering & Interactive Hover Capability Radar
   -------------------------------------------------------------------------- */
function initSkillFilters() {
  const buttons = document.querySelectorAll('[data-skill-filter]');
  const cards = document.querySelectorAll('[data-skill-cat]');
  if (!buttons.length || !cards.length) return;

  const activeCls = ['bg-gradient-to-r', 'from-sky-500', 'to-violet-600', 'text-white', 'shadow-lg', 'shadow-sky-500/25', 'border-transparent'];
  const inactiveCls = ['glass-panel', 'text-slate-700', 'dark:text-slate-300', 'border-slate-300/80', 'dark:border-slate-700/60'];

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.skillFilter;

      buttons.forEach((b) => {
        b.classList.remove(...activeCls);
        b.classList.add(...inactiveCls);
      });

      btn.classList.remove(...inactiveCls);
      btn.classList.add(...activeCls);

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.skillCat === filter;
        if (match) {
          card.style.display = '';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            const activeFilter = document.querySelector('[data-skill-filter].from-sky-500')?.dataset.skillFilter;
            if (activeFilter !== 'all' && card.dataset.skillCat !== activeFilter) {
              card.style.display = 'none';
            }
          }, 180);
        }
      });
    });
  });
}

function initSkillRadar() {
  const canvas = document.getElementById('skill-radar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const metrics = [
    { label: 'Frontend / UI', value: 0.96 },
    { label: 'Backend APIs', value: 0.94 },
    { label: 'Databases', value: 0.9 },
    { label: 'Cloud & DevOps', value: 0.86 },
    { label: 'System Design', value: 0.91 },
    { label: '3D & Motion', value: 0.89 },
  ];

  let animProgress = 0;
  let pulseAngle = 0;
  let pointerPos = null;
  let hoveredIdx = -1;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.min(canvas.parentElement.clientWidth || 340, 380);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return size;
  }

  let size = resize();
  window.addEventListener('resize', () => {
    size = resize();
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerPos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });

  canvas.addEventListener('pointerleave', () => {
    pointerPos = null;
    hoveredIdx = -1;
  });

  function render() {
    const dark = document.documentElement.classList.contains('dark');
    animProgress = Math.min(1, animProgress + 0.025);
    pulseAngle += 0.02;

    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.34;
    const count = metrics.length;

    ctx.clearRect(0, 0, size, size);

    for (let ring = 1; ring <= 4; ring++) {
      const r = (maxR * ring) / 4;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = dark
        ? (ring === 4 ? 'rgba(0, 240, 255, 0.28)' : 'rgba(148, 163, 184, 0.14)')
        : (ring === 4 ? 'rgba(2, 132, 199, 0.32)' : 'rgba(15, 23, 42, 0.11)');
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.font = '600 11px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const x = cx + Math.cos(angle) * maxR;
      const y = cy + Math.sin(angle) * maxR;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.1)';
      ctx.stroke();

      const lx = cx + Math.cos(angle) * (maxR + 26);
      const ly = cy + Math.sin(angle) * (maxR + 22);
      ctx.fillStyle = hoveredIdx === i
        ? (dark ? '#00f0ff' : '#0284c7')
        : (dark ? '#cbd5e1' : '#334155');
      ctx.fillText(metrics[i].label, lx, ly);
    }

    const eased = 1 - Math.pow(1 - animProgress, 3);
    ctx.beginPath();
    const pts = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const pulse = Math.sin(pulseAngle + i) * 0.015;
      const r = maxR * (metrics[i].value + pulse) * eased;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      pts.push({ x, y });
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, dark ? 'rgba(0, 240, 255, 0.35)' : 'rgba(14, 165, 233, 0.28)');
    grad.addColorStop(1, dark ? 'rgba(139, 92, 246, 0.35)' : 'rgba(124, 58, 237, 0.26)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = dark ? '#00f0ff' : '#0284c7';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Detect closest vertex on hover
    hoveredIdx = -1;
    if (pointerPos) {
      let bestDist = 28;
      pts.forEach((p, idx) => {
        const d = Math.hypot(pointerPos.x - p.x, pointerPos.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          hoveredIdx = idx;
        }
      });
    }

    pts.forEach((p, i) => {
      const isHover = hoveredIdx === i;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHover ? 6.2 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = isHover ? (dark ? '#ffffff' : '#6d28d9') : (dark ? '#00f0ff' : '#0284c7');
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, isHover ? 13 : 8.5, 0, Math.PI * 2);
      ctx.fillStyle = dark ? 'rgba(0, 240, 255, 0.18)' : 'rgba(2, 132, 199, 0.15)';
      ctx.fill();
    });

    // Interactive Center Badge on Hover
    if (hoveredIdx >= 0) {
      const m = metrics[hoveredIdx];
      ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.roundRect(cx - 56, cy - 22, 112, 44, 12);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(0, 240, 255, 0.45)' : 'rgba(2, 132, 199, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '700 14px "Space Grotesk", sans-serif';
      ctx.fillStyle = dark ? '#00f0ff' : '#0284c7';
      ctx.fillText(`${Math.round(m.value * 100)}%`, cx, cy - 5);
      ctx.font = '500 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = dark ? '#cbd5e1' : '#334155';
      ctx.fillText(m.label, cx, cy + 12);
    }

    requestAnimationFrame(render);
  }
  render();
}

/* --------------------------------------------------------------------------
   PROJECTS PAGE: Filtering, Search & 3D Case Study Modal
   -------------------------------------------------------------------------- */
const PROJECTS_CASE_STUDIES = {
  novapulse: {
    title: 'NovaPulse AI — SaaS Analytics Command Center',
    category: 'SaaS / AI Platform',
    year: '2026',
    role: 'Lead Full Stack Architect',
    summary:
      'A multi-tenant real-time telemetry and predictive revenue intelligence platform processing 2.4M+ daily events with AI anomaly alerts and customizable 3D visualization widgets.',
    challenge:
      'Legacy dashboards lagged with high-frequency event streams and lacked role-based tenant isolation at scale.',
    solution:
      'Engineered an event-driven Next.js + Node.js microservice pipeline backed by PostgreSQL partitioning, Redis Streams, and WebSocket live state sync.',
    metrics: [
      { label: 'Query Latency', value: '38ms' },
      { label: 'Active Tenants', value: '420+' },
      { label: 'Uptime SLA', value: '99.98%' },
    ],
    stack: ['Next.js 15', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'Tailwind CSS', 'Docker'],
  },
  ceyloncart: {
    title: 'CeylonCart Pro — Multi-Vendor Commerce Engine',
    category: 'E-Commerce Ecosystem',
    year: '2026',
    role: 'Full Stack Web Developer',
    summary:
      'High-conversion headless marketplace built for Sri Lankan & global merchants featuring instant PayHere/Stripe checkout, live courier tracking, and vendor payout ledgers.',
    challenge:
      'Merchants needed sub-second storefront loads on mobile networks alongside real-time inventory locking during flash sales.',
    solution:
      'Built an edge-cached React storefront with atomic Redis inventory locks, Laravel/Node hybrid APIs, and automated webhook reconciliation.',
    metrics: [
      { label: 'Lighthouse Score', value: '99/100' },
      { label: 'Checkout Speed', value: '1.2s' },
      { label: 'Monthly GMV', value: '$180K+' },
    ],
    stack: ['React', 'Express.js', 'MongoDB', 'Redis', 'Stripe & PayHere', 'AWS S3'],
  },
  finvault: {
    title: 'FinVault Ledger — Digital Banking & Expense OS',
    category: 'Full Stack FinTech',
    year: '2025',
    role: 'Senior Full Stack Engineer',
    summary:
      'Zero-trust personal & SME treasury dashboard with double-entry ledger integrity, automated cashflow forecasting, and biometric-ready JWT session security.',
    challenge:
      'Preventing race conditions on concurrent transfers while giving finance teams instant visual audit trails.',
    solution:
      'Implemented serializable PostgreSQL transactions, idempotency keys on every mutation endpoint, and interactive Canvas cashflow graphs.',
    metrics: [
      { label: 'Tx Throughput', value: '1.8K/s' },
      { label: 'Audit Accuracy', value: '100%' },
      { label: 'Security Grade', value: 'A+' },
    ],
    stack: ['Vue 3', 'Node.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker'],
  },
  spatialverse: {
    title: 'SpatialVerse 3D — Interactive Architecture Studio',
    category: '3D & Creative Web',
    year: '2026',
    role: 'Creative Full Stack Developer',
    summary:
      'Browser-based 3D architectural showroom allowing buyers to orbit luxury villas in WebGL, swap interior finishes in real time, and book instant consultations.',
    challenge:
      'Delivering rich 3D WebGL lighting and interactive hotspots at 60 FPS across mid-range mobile devices.',
    solution:
      'Optimized Three.js geometry instancing, compressed textures, custom GLSL rim shaders, and synchronized HTML overlay annotations.',
    metrics: [
      { label: 'Frame Rate', value: '60 FPS' },
      { label: 'Lead Conversion', value: '+64%' },
      { label: 'Bundle Size', value: '142 KB' },
    ],
    stack: ['Three.js', 'WebGL', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Node.js'],
  },
  cloudsentinel: {
    title: 'CloudSentinel — Kubernetes & API Observability',
    category: 'SaaS / DevOps',
    year: '2025',
    role: 'Full Stack Developer',
    summary:
      'Unified infrastructure monitor displaying live pod health, API P95 response curves, SSL expiry alerts, and Slack/WhatsApp incident escalations.',
    challenge:
      'Engineering teams were juggling 4 separate tools to trace failed deployments and slow database queries.',
    solution:
      'Created a single-pane glassmorphic telemetry UI powered by Node collectors, TimescaleDB, and instant webhook rule engines.',
    metrics: [
      { label: 'MTTR Reduction', value: '-52%' },
      { label: 'Nodes Tracked', value: '1,200+' },
      { label: 'Alert Delay', value: '< 2s' },
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'TimescaleDB', 'Docker', 'Nginx'],
  },
  mediconnect: {
    title: 'MediConnect Hub — Telehealth & E-Channeling Suite',
    category: 'Full Stack Healthcare',
    year: '2025',
    role: 'Lead Full Stack Developer',
    summary:
      'End-to-end clinic management and encrypted video consultation platform featuring live doctor queue tracking, digital prescriptions, and SMS reminders.',
    challenge:
      'Patients faced long unpredictable clinic waits and fragmented medical history records across visits.',
    solution:
      'Developed a real-time WebRTC consultation room, Socket.io queue broadcaster, and encrypted PDF prescription generator.',
    metrics: [
      { label: 'Appointments', value: '35K+' },
      { label: 'Wait Time Drop', value: '-48%' },
      { label: 'Patient Rating', value: '4.9/5' },
    ],
    stack: ['Next.js', 'WebRTC', 'Socket.io', 'PostgreSQL', 'Tailwind CSS', 'AWS'],
  },
};

function initProjectFilters() {
  const buttons = document.querySelectorAll('[data-project-filter]');
  const searchInput = document.getElementById('project-search');
  const cards = document.querySelectorAll('[data-project-cat]');
  const emptyState = document.getElementById('projects-empty');
  if (!cards.length) return;

  const activeCls = ['bg-gradient-to-r', 'from-sky-500', 'to-violet-600', 'text-white', 'shadow-lg', 'shadow-sky-500/25', 'border-transparent'];
  const inactiveCls = ['glass-panel', 'text-slate-700', 'dark:text-slate-300', 'border-slate-300/80', 'dark:border-slate-700/60'];

  let currentFilter = 'all';
  let currentQuery = '';

  function applyFilters() {
    let visibleCount = 0;
    cards.forEach((card) => {
      const cat = card.dataset.projectCat || '';
      const keywords = (card.dataset.projectKeywords || '').toLowerCase();
      const matchesCat = currentFilter === 'all' || cat.includes(currentFilter);
      const matchesSearch = !currentQuery || keywords.includes(currentQuery);

      if (matchesCat && matchesSearch) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (emptyState) {
      emptyState.classList.toggle('hidden', visibleCount > 0);
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.projectFilter;
      buttons.forEach((b) => {
        b.classList.remove(...activeCls);
        b.classList.add(...inactiveCls);
      });
      btn.classList.remove(...inactiveCls);
      btn.classList.add(...activeCls);
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentQuery = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }
}

function initProjectModal() {
  const modal = document.getElementById('project-modal');
  if (!modal) return;

  const closeBtns = modal.querySelectorAll('[data-modal-close]');
  const triggers = document.querySelectorAll('[data-open-project]');

  const els = {
    category: document.getElementById('modal-category'),
    year: document.getElementById('modal-year'),
    title: document.getElementById('modal-title'),
    role: document.getElementById('modal-role'),
    summary: document.getElementById('modal-summary'),
    challenge: document.getElementById('modal-challenge'),
    solution: document.getElementById('modal-solution'),
    metrics: document.getElementById('modal-metrics'),
    stack: document.getElementById('modal-stack'),
  };

  function openModal(id) {
    const data = PROJECTS_CASE_STUDIES[id];
    if (!data) return;

    els.category.textContent = data.category;
    els.year.textContent = data.year;
    els.title.textContent = data.title;
    els.role.textContent = data.role;
    els.summary.textContent = data.summary;
    els.challenge.textContent = data.challenge;
    els.solution.textContent = data.solution;

    els.metrics.innerHTML = data.metrics
      .map(
        (m) => `
      <div class="rounded-xl bg-slate-100/90 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700/50 p-3.5 text-center">
        <div class="text-xl font-bold text-gradient-cyber">${m.value}</div>
        <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${m.label}</div>
      </div>`
      )
      .join('');

    els.stack.innerHTML = data.stack
      .map(
        (tech) =>
          `<span class="px-3 py-1 rounded-full text-xs font-medium bg-sky-500/10 text-sky-700 dark:text-cyan-300 border border-sky-500/25">${tech}</span>`
      )
      .join('');

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.openProject));
  });

  closeBtns.forEach((btn) => btn.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
}

/* --------------------------------------------------------------------------
   CONTACT PAGE: Interactive Form, WhatsApp Bridge & FAQ Accordion
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const servicePills = document.querySelectorAll('[data-service-pill]');
  const budgetPills = document.querySelectorAll('[data-budget-pill]');
  const serviceInput = document.getElementById('selected-service');
  const budgetInput = document.getElementById('selected-budget');
  const successBox = document.getElementById('form-success');
  const whatsappBtn = document.getElementById('send-whatsapp-btn');

  const sActive = ['border-sky-500', 'bg-sky-500/15', 'text-sky-700', 'dark:border-cyan-400', 'dark:text-cyan-300'];
  const sInactive = ['border-slate-300', 'bg-white/70', 'text-slate-700', 'dark:border-slate-700/60', 'dark:bg-slate-900/50', 'dark:text-slate-300'];

  servicePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      servicePills.forEach((p) => {
        p.classList.remove(...sActive);
        p.classList.add(...sInactive);
      });
      pill.classList.remove(...sInactive);
      pill.classList.add(...sActive);
      if (serviceInput) serviceInput.value = pill.dataset.servicePill;
    });
  });

  const bActive = ['border-violet-500', 'bg-violet-500/15', 'text-violet-700', 'dark:border-violet-400', 'dark:text-violet-200'];
  budgetPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      budgetPills.forEach((p) => {
        p.classList.remove(...bActive);
        p.classList.add(...sInactive);
      });
      pill.classList.remove(...sInactive);
      pill.classList.add(...bActive);
      if (budgetInput) budgetInput.value = pill.dataset.budgetPill;
    });
  });

  function buildWhatsappUrl() {
    const name = document.getElementById('contact-name')?.value.trim() || 'Client';
    const email = document.getElementById('contact-email')?.value.trim() || '';
    const service = serviceInput?.value || 'Full Stack Project';
    const budget = budgetInput?.value || 'Flexible';
    const message = document.getElementById('contact-message')?.value.trim() || '';
    const text = `Hi Dhanushka! I'm ${name}${email ? ` (${email})` : ''}.\nProject: ${service}\nBudget: ${budget}\n\nDetails: ${message}`;
    return `https://wa.me/94724320542?text=${encodeURIComponent(text)}`;
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      window.open(buildWhatsappUrl(), '_blank', 'noopener,noreferrer');
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name')?.value.trim();
    const email = document.getElementById('contact-email')?.value.trim();
    const message = document.getElementById('contact-message')?.value.trim();

    if (!name || !email || !message) {
      window.showToast('Please fill in your name, email, and project details.', 'error');
      return;
    }

    const submitBtn = document.getElementById('contact-submit-btn');
    const originalHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> Sending Inquiry...`;

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHtml;
      if (successBox) {
        successBox.classList.remove('hidden');
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      window.showToast('Inquiry received! Dhanushka will respond shortly.');
      form.reset();
    }, 850);
  });
}

function initFaqAccordion() {
  const items = document.querySelectorAll('[data-faq-btn]');
  items.forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const icon = btn.querySelector('[data-faq-icon]');
      const isOpen = !panel.classList.contains('hidden');

      panel.classList.toggle('hidden', isOpen);
      if (icon) {
        icon.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(45deg)';
      }
    });
  });
}
