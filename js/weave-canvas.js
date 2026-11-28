/**
 * ARKON CONSULTORIA — Motor Gráfico Paramétrico da Capa
 * Inspirado diretamente no "Padrão Gráfico" oficial da identidade visual:
 * feixes arquitetônicos de curvas paramétricas em Água Vivo (#149FA0),
 * Cobre Elegante (#B87333) e linhas de referência em cinza-gelo.
 */
(() => {
  const canvas = document.getElementById('hero-weave');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const heroSection = document.getElementById('topo');
  const modeButtons = document.querySelectorAll('[data-weave-mode]');
  const toggleBtn = document.getElementById('toggle-weave-motion');
  const toggleLabel = document.getElementById('toggle-weave-label');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isPaused = reducedMotionQuery.matches;
  let isVisible = true;
  let rafId = null;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Estado da topologia com interpolação suave entre modos
  const MODES = {
    flow: { label: 'TOPOLOGIA: FLUXO ESTRATÉGICO', flow: 1, mesh: 0, converge: 0 },
    mesh: { label: 'TOPOLOGIA: REDE INTEGRADA', flow: 0, mesh: 1, converge: 0 },
    converge: { label: 'TOPOLOGIA: CONVERGÊNCIA', flow: 0, mesh: 0, converge: 1 }
  };

  let activeMode = 'flow';
  const weights = { flow: 1, mesh: 0, converge: 0 };
  const targetWeights = { flow: 1, mesh: 0, converge: 0 };

  // Ponteiro normalizado (0..1) com amortecimento elástico
  const pointer = {
    x: 0.68,
    y: 0.44,
    tx: 0.68,
    ty: 0.44,
    active: false,
    energy: 0
  };

  let time = 0;
  let lastTimestamp = 0;

  // Configuração dos 3 feixes de curvas (42 filamentos no total)
  const BUNDLES = [
    {
      name: 'teal-primary',
      count: 16,
      color: [20, 159, 160],
      baseAlpha: 0.36,
      lineWidth: 1.15,
      orientation: 1,
      phaseOffset: 0.0
    },
    {
      name: 'copper-counter',
      count: 15,
      color: [196, 126, 62],
      baseAlpha: 0.34,
      lineWidth: 1.1,
      orientation: -1,
      phaseOffset: 2.15
    },
    {
      name: 'ice-structure',
      count: 11,
      color: [215, 241, 243],
      baseAlpha: 0.16,
      lineWidth: 0.85,
      orientation: 0.35,
      phaseOffset: 4.1
    }
  ];

  function resize() {
    const rect = heroSection.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(480, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Desenha imediatamente um frame nítido mesmo se pausado
    renderFrame(0);
  }

  /**
   * Calcula a coordenada (x, y) de um ponto ao longo de um filamento,
   * combinando as 3 topologias matemáticas com pesos contínuos.
   */
  function samplePoint(bundle, strandIndex, u, t) {
    const normIdx = strandIndex / Math.max(1, bundle.count - 1) - 0.5; // -0.5 .. 0.5
    const spread = normIdx;
    const ori = bundle.orientation;

    // 1) FLUXO ESTRATÉGICO: feixes cruzados inspirados no Padrão Gráfico da Arkon
    const flowX = width * (-0.08 + u * 1.16);
    const diagTilt = ori * (u - 0.5) * height * 0.62;
    const ribbonPinch = 0.36 + 0.64 * Math.pow(Math.abs(u - 0.58) * 1.65, 1.35);
    const waveA = Math.sin(u * 4.2 + t * 0.55 + bundle.phaseOffset + spread * 1.9) * height * 0.085;
    const waveB = Math.cos(u * 2.5 - t * 0.38 + spread * 3.1) * height * 0.045;
    const flowY = height * (0.48 + ori * 0.05) + diagTilt + spread * height * 0.44 * ribbonPinch + waveA + waveB;

    // 2) MALHA DE DADOS: ondas harmônicas estruturadas e camadas analíticas
    const meshX = width * (-0.05 + u * 1.1);
    const carrier = Math.sin(u * Math.PI * 3.0 + t * 0.7 + bundle.phaseOffset) * height * 0.065;
    const harmonic = Math.sin(u * Math.PI * 7.0 - t * 0.45 + spread * 4.5) * height * 0.018;
    const bandOffset = (ori > 0 ? -0.14 : ori < 0 ? 0.14 : 0) * height;
    const meshY = height * 0.5 + bandOffset + spread * height * 0.34 + carrier + harmonic;

    // 3) CONVERGÊNCIA: trajetórias orbitais/hiperbólicas fluindo para o foco estratégico
    const focusX = width * (0.64 + (pointer.x - 0.5) * 0.22);
    const focusY = height * (0.46 + (pointer.y - 0.5) * 0.2);
    const angleStart = (ori >= 0 ? -0.45 : 2.65) + spread * 1.15;
    const arcSweep = (u - 0.5) * Math.PI * 1.45;
    const radiusBase = Math.min(width, height) * (0.14 + Math.abs(spread) * 0.62 + Math.pow(u - 0.5, 2) * 0.95);
    const breathe = 1 + 0.06 * Math.sin(t * 0.8 + spread * 4 + bundle.phaseOffset);
    const convX = focusX + Math.cos(angleStart + arcSweep + t * 0.12 * (ori || 0.5)) * radiusBase * 1.35 * breathe;
    const convY = focusY + Math.sin(angleStart + arcSweep + t * 0.12 * (ori || 0.5)) * radiusBase * 0.72 * breathe;

    // Mistura suave entre as 3 topologias
    let x = flowX * weights.flow + meshX * weights.mesh + convX * weights.converge;
    let y = flowY * weights.flow + meshY * weights.mesh + convY * weights.converge;

    // Interação magnética sutil com o cursor (campo de tensão arquitetônica)
    const px = pointer.x * width;
    const py = pointer.y * height;
    const dx = x - px;
    const dy = y - py;
    const distSq = dx * dx + dy * dy;
    const influenceRadius = Math.min(width, height) * 0.34;
    const influenceSq = influenceRadius * influenceRadius;

    if (distSq < influenceSq && distSq > 1) {
      const dist = Math.sqrt(distSq);
      const falloff = Math.pow(1 - dist / influenceRadius, 2);
      const push = (26 + pointer.energy * 32) * falloff * (0.7 + Math.abs(spread) * 0.6);
      // Deflexão tangencial + repulsão sutil cria sensação de corda tensionada
      const nx = dx / dist;
      const ny = dy / dist;
      x += (nx * 0.45 - ny * 0.28 * ori) * push;
      y += (ny * 0.85 + nx * 0.22 * ori) * push;
    }

    return { x, y };
  }

  function renderFrame(dt) {
    // Atualiza interpolação de modos e ponteiro
    const lerpSpeed = Math.min(1, dt * 3.8 || 0.08);
    weights.flow += (targetWeights.flow - weights.flow) * lerpSpeed;
    weights.mesh += (targetWeights.mesh - weights.mesh) * lerpSpeed;
    weights.converge += (targetWeights.converge - weights.converge) * lerpSpeed;

    const ptrLerp = Math.min(1, dt * 6.5 || 0.12);
    const prevX = pointer.x;
    const prevY = pointer.y;
    pointer.x += (pointer.tx - pointer.x) * ptrLerp;
    pointer.y += (pointer.ty - pointer.y) * ptrLerp;

    const vel = Math.hypot(pointer.x - prevX, pointer.y - prevY) * 18;
    pointer.energy += (Math.min(1, vel) - pointer.energy) * 0.1;

    ctx.clearRect(0, 0, width, height);

    const segments = width < 768 ? 36 : 58;
    const intersectionSamples = [];

    for (let b = 0; b < BUNDLES.length; b++) {
      const bundle = BUNDLES[b];
      const [r, g, bl] = bundle.color;

      for (let s = 0; s < bundle.count; s++) {
        const centerFactor = 1 - Math.abs(s / Math.max(1, bundle.count - 1) - 0.5) * 1.45;
        const alpha = bundle.baseAlpha * (0.42 + Math.max(0, centerFactor) * 0.88);

        ctx.beginPath();
        let prevPt = null;

        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const pt = samplePoint(bundle, s, u, time);

          if (i === 0) {
            ctx.moveTo(pt.x, pt.y);
          } else {
            const mx = (prevPt.x + pt.x) * 0.5;
            const my = (prevPt.y + pt.y) * 0.5;
            ctx.quadraticCurveTo(prevPt.x, prevPt.y, mx, my);
          }

          // Guarda pontos estratégicos para nós de convergência discretos
          if (b < 2 && s % 4 === 0 && (i === Math.floor(segments * 0.56) || i === Math.floor(segments * 0.74))) {
            intersectionSamples.push({ x: pt.x, y: pt.y, isTeal: b === 0 });
          }

          prevPt = pt;
        }

        if (prevPt) {
          ctx.lineTo(prevPt.x, prevPt.y);
        }

        ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = bundle.lineWidth;
        ctx.stroke();
      }
    }

    // Nós arquitetônicos sutis nos cruzamentos principais (sem brilho neon artificial)
    for (let i = 0; i < intersectionSamples.length; i++) {
      const node = intersectionSamples[i];
      const distToPtr = Math.hypot(node.x - pointer.x * width, node.y - pointer.y * height);
      const proximity = Math.max(0, 1 - distToPtr / 240);
      const radius = 1.6 + proximity * 2.2;
      const nodeAlpha = 0.22 + proximity * 0.55;

      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = node.isTeal
        ? `rgba(20, 159, 160, ${nodeAlpha.toFixed(3)})`
        : `rgba(207, 136, 70, ${nodeAlpha.toFixed(3)})`;
      ctx.fill();
    }

    // Mira geométrica minimalista quando o cursor está ativo sobre a capa
    if (pointer.active && width > 820) {
      const cx = pointer.x * width;
      const cy = pointer.y * height;
      ctx.save();
      ctx.strokeStyle = 'rgba(230, 231, 232, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + pointer.energy * 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 8);
      ctx.strokeStyle = 'rgba(20, 159, 160, 0.55)';
      ctx.stroke();
      ctx.restore();
    }
  }

  function tick(timestamp) {
    if (isPaused || !isVisible) {
      rafId = null;
      return;
    }

    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    time += dt;

    renderFrame(dt);
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (isPaused || !isVisible || rafId !== null) return;
    lastTimestamp = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function updatePauseButton() {
    if (!toggleBtn || !toggleLabel) return;
    const icon = toggleBtn.querySelector('svg');
    if (isPaused) {
      toggleLabel.textContent = 'Retomar animação';
      if (icon) {
        icon.innerHTML = '<polygon points="2.5,1.5 10.5,6 2.5,10.5"/>';
      }
    } else {
      toggleLabel.textContent = 'Pausar animação';
      if (icon) {
        icon.innerHTML = '<rect x="2" y="1.5" width="2.8" height="9"/><rect x="7.2" y="1.5" width="2.8" height="9"/>';
      }
    }
  }

  // Troca de topologia na barra da capa
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.weaveMode;
      if (!MODES[mode]) return;

      activeMode = mode;
      targetWeights.flow = MODES[mode].flow;
      targetWeights.mesh = MODES[mode].mesh;
      targetWeights.converge = MODES[mode].converge;

      modeButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      if (isPaused) {
        weights.flow = targetWeights.flow;
        weights.mesh = targetWeights.mesh;
        weights.converge = targetWeights.converge;
        renderFrame(0);
      }
    });
  });

  // Botão acessível de pausa/retomada (WCAG 2.2.2)
  if (toggleBtn) {
    updatePauseButton();
    toggleBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      updatePauseButton();
      if (isPaused) {
        stopLoop();
      } else {
        startLoop();
      }
    });
  }

  // Rastreamento suave do ponteiro sobre a capa
  heroSection.addEventListener('pointermove', (event) => {
    const rect = heroSection.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    pointer.tx = nx;
    pointer.ty = ny;
    pointer.active = event.pointerType === 'mouse';

    if (isPaused) {
      pointer.x = nx;
      pointer.y = ny;
      renderFrame(0);
    }
  });

  heroSection.addEventListener('pointerleave', () => {
    pointer.active = false;
    pointer.tx = 0.68;
    pointer.ty = 0.44;
  });

  // Observa visibilidade da capa para economizar CPU/GPU fora de tela
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !isPaused) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else if (isVisible && !isPaused) {
      startLoop();
    }
  });

  if (reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', (e) => {
      isPaused = e.matches;
      updatePauseButton();
      if (isPaused) stopLoop();
      else startLoop();
    });
  }

  // ResizeObserver garante ajuste nítido sem distorção
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => resize());
    ro.observe(heroSection);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();
  if (!isPaused) {
    startLoop();
  }
})();
