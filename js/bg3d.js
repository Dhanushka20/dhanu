/* ==========================================================================
   3D WebGL Interactive Background (Light-First + Live Dark Theme Sync)
   ========================================================================== */

(function () {
  const canvas = document.getElementById('bg-3d-canvas');
  if (!canvas) return;

  const pageType = document.body.dataset.page || 'home';
  const isDarkMode = () => document.documentElement.classList.contains('dark');

  function initFallback2D3D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let mouseX = 0;
    let mouseY = 0;

    const stars = Array.from({ length: 130 }, () => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1200,
      z: Math.random() * 1000 + 100,
      pick: Math.random(),
      size: Math.random() * 2.2 + 0.9,
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / w - 0.5) * 80;
      mouseY = (e.clientY / h - 0.5) * 80;
    });

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const dark = isDarkMode();
      const cx = w / 2;
      const cy = h / 2;
      const focal = 420;

      for (const s of stars) {
        s.z -= 1.0;
        if (s.z <= 20) s.z = 1100;
        const scale = focal / s.z;
        const px = cx + (s.x - mouseX) * scale;
        const py = cy + (s.y - mouseY) * scale;
        if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
        const alpha = Math.min(0.8, (1100 - s.z) / 900);
        ctx.beginPath();
        ctx.arc(px, py, s.size * scale, 0, Math.PI * 2);
        ctx.fillStyle = dark
          ? (s.pick > 0.5 ? '#00f0ff' : '#8b5cf6')
          : (s.pick > 0.5 ? '#0284c7' : '#7c3aed');
        ctx.globalAlpha = alpha * (dark ? 0.65 : 0.42);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }
    draw();
  }

  if (typeof THREE === 'undefined') {
    initFallback2D3D();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    initFallback2D3D();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 18;

  const particleCount = pageType === 'home' ? 900 : 620;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const particleSeeds = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 48;
    positions[i3 + 1] = (Math.random() - 0.5) * 34;
    positions[i3 + 2] = (Math.random() - 0.5) * 32 - 4;
    particleSeeds[i] = Math.random();
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.1,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  const centerpiece = new THREE.Group();
  const isHome = pageType === 'home';
  centerpiece.position.set(isHome ? 5.2 : 6.2, isHome ? 0.3 : 1.0, isHome ? -2.5 : -5.5);
  scene.add(centerpiece);

  const icoGeo = new THREE.IcosahedronGeometry(isHome ? 4.1 : 3.4, 1);
  const icoWire = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    wireframe: true,
    transparent: true,
    opacity: isHome ? 0.16 : 0.1,
  });
  const icoMesh = new THREE.Mesh(icoGeo, icoWire);
  centerpiece.add(icoMesh);

  const knotGeo = new THREE.TorusKnotGeometry(isHome ? 2.15 : 1.8, 0.42, 110, 16);
  const knotMat = new THREE.MeshBasicMaterial({
    color: 0x7c3aed,
    wireframe: true,
    transparent: true,
    opacity: isHome ? 0.18 : 0.11,
  });
  const knotMesh = new THREE.Mesh(knotGeo, knotMat);
  centerpiece.add(knotMesh);

  const ringGeo1 = new THREE.TorusGeometry(isHome ? 5.4 : 4.5, 0.025, 16, 120);
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: isHome ? 0.24 : 0.14,
  });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.x = Math.PI / 2.6;
  ring1.rotation.y = 0.35;
  centerpiece.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(isHome ? 6.2 : 5.2, 0.018, 12, 120);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: isHome ? 0.18 : 0.1,
  });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.z = 0.5;
  centerpiece.add(ring2);

  const octGeo = new THREE.OctahedronGeometry(1.6, 0);
  const octMat = new THREE.MeshBasicMaterial({
    color: 0x059669,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
  });
  const octMesh = new THREE.Mesh(octGeo, octMat);
  octMesh.position.set(-8.5, -3.5, -4.5);
  scene.add(octMesh);

  function syncThemeColors() {
    const dark = isDarkMode();
    const c1 = new THREE.Color(dark ? '#00f0ff' : '#0284c7');
    const c2 = new THREE.Color(dark ? '#8b5cf6' : '#6d28d9');
    const c3 = new THREE.Color(dark ? '#cbd5e1' : '#38bdf8');

    const colAttr = particleGeo.getAttribute('color');
    for (let i = 0; i < particleCount; i++) {
      const pick = particleSeeds[i];
      const col = pick < 0.42 ? c1 : pick < 0.82 ? c2 : c3;
      colAttr.setXYZ(i, col.r, col.g, col.b);
    }
    colAttr.needsUpdate = true;

    particleMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    particleMat.opacity = dark ? 0.78 : 0.52;
    particleMat.size = dark ? 0.085 : 0.105;
    particleMat.needsUpdate = true;

    icoWire.color.set(dark ? 0x00f0ff : 0x0284c7);
    icoWire.opacity = isHome ? (dark ? 0.14 : 0.15) : 0.09;
    knotMat.color.set(dark ? 0x8b5cf6 : 0x7c3aed);
    knotMat.opacity = isHome ? (dark ? 0.2 : 0.17) : 0.1;
    ringMat1.color.set(dark ? 0x38bdf8 : 0x0284c7);
    ringMat2.color.set(dark ? 0xa78bfa : 0x6366f1);
    octMat.color.set(dark ? 0x10b981 : 0x059669);
  }

  syncThemeColors();
  window.addEventListener('theme-changed', syncThemeColors);

  let targetX = 0;
  let targetY = 0;
  let scrollFactor = 0;
  let clickPulse = 0;

  window.addEventListener('pointermove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('pointerdown', () => {
    clickPulse = 1.0;
  });

  window.addEventListener('scroll', () => {
    scrollFactor = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  let extraSpin = 0;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (clickPulse > 0.01) {
      extraSpin += clickPulse * 0.045;
      clickPulse *= 0.92;
    }

    camera.position.x += (targetX * 1.45 - camera.position.x) * 0.045;
    camera.position.y += (-targetY * 1.15 - scrollFactor * 2.4 - camera.position.y) * 0.045;
    camera.lookAt(0, -scrollFactor * 1.2, 0);

    particles.rotation.y = t * 0.028 + targetX * 0.09 + extraSpin * 0.15;
    particles.rotation.x = t * 0.014 - targetY * 0.07;

    icoMesh.rotation.y = t * 0.16 + extraSpin;
    icoMesh.rotation.x = t * 0.09;

    knotMesh.rotation.y = -t * 0.24 - extraSpin * 1.2;
    knotMesh.rotation.z = t * 0.15;
    const pulseScale = 1 + clickPulse * 0.08;
    centerpiece.scale.set(pulseScale, pulseScale, pulseScale);

    ring1.rotation.z = t * 0.18 + extraSpin * 0.5;
    ring2.rotation.y = -t * 0.14;

    centerpiece.position.y = (isHome ? 0.3 : 1.0) + Math.sin(t * 0.9) * 0.28;

    octMesh.rotation.x = t * 0.3;
    octMesh.rotation.y = t * 0.22 + extraSpin;
    octMesh.position.y = -3.5 + Math.cos(t * 0.8) * 0.35;

    renderer.render(scene, camera);
  }

  animate();
})();
