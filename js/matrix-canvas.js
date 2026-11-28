/**
 * ARKON CONSULTORIA — Painel Gráfico Animado Interativo (Seção 01 — Matriz Arkon)
 * Rede dinâmica HiDPI mostrando a convergência contínua entre
 * Estratégia, Processos, Marketing e Tecnologia & IA.
 */
(() => {
  const container = document.getElementById('matrix-stage');
  const canvas = document.getElementById('matrix-canvas');
  if (!container || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const nodeButtons = Array.from(container.querySelectorAll('[data-matrix-node]'));
  const captionEl = document.getElementById('matrix-live-caption');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const NODES = [
    {
      id: 'estrategia',
      label: '01 ESTRATÉGIA',
      caption: 'Direção, prioridades e metas orientando cada investimento do negócio.',
      angle: -Math.PI * 0.75,
      color: [20, 159, 160]
    },
    {
      id: 'processos',
      label: '02 PROCESSOS',
      caption: 'Fluxos enxutos que eliminam retrabalho e dão ritmo constante à equipe.',
      angle: -Math.PI * 0.25,
      color: [207, 136, 70]
    },
    {
      id: 'marketing',
      label: '03 MARKETING',
      caption: 'Posicionamento claro e canais digitais gerando demanda qualificada.',
      angle: Math.PI * 0.75,
      color: [207, 136, 70]
    },
    {
      id: 'tecnologia',
      label: '04 TECNOLOGIA & IA',
      caption: 'Automação, integração de sistemas e IA aplicada à produtividade diária.',
      angle: Math.PI * 0.25,
      color: [20, 159, 160]
    }
  ];

  // Partículas/pulsos viajando entre os 4 nós e o núcleo central
  const pulses = [];
  for (let i = 0; i < 24; i++) {
    pulses.push({
      fromIdx: i % 4,
      toCenter: i % 2 === 0,
      targetIdx: (i + 1) % 4,
      t: Math.random(),
      speed: 0.16 + Math.random() * 0.18,
      isTeal: i % 2 === 0
    });
  }

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let activeIdx = 0;
  let autoCycleTimer = 0;
  let pointer = { x: 0.5, y: 0.5, inside: false };
  let time = 0;
  let lastTs = 0;
  let isVisible = true;
  let rafId = null;

  function setActiveNode(idx, resetCycle = true) {
    activeIdx = idx;
    if (resetCycle) autoCycleTimer = 0;
    nodeButtons.forEach((btn, i) => {
      const isAct = i === idx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    if (captionEl && NODES[idx]) {
      captionEl.textContent = NODES[idx].caption;
    }
    if (reducedMotion) render(0);
  }

  nodeButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => setActiveNode(idx, true));
    btn.addEventListener('mouseenter', () => setActiveNode(idx, true));
  });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(260, Math.floor(rect.width));
    height = Math.max(280, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render(0);
  }

  function quadPoint(p0, cp, p1, u) {
    const inv = 1 - u;
    return {
      x: inv * inv * p0.x + 2 * inv * u * cp.x + u * u * p1.x,
      y: inv * inv * p0.y + 2 * inv * u * cp.y + u * u * p1.y
    };
  }

  function render(dt) {
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5 + (pointer.inside ? (pointer.x - 0.5) * 14 : 0);
    const cy = height * 0.5 + (pointer.inside ? (pointer.y - 0.5) * 14 : 0);
    const minDim = Math.min(width, height);
    const rx = width * 0.34;
    const ry = height * 0.31;

    // 1. Grade de coordenadas muito sutil
    ctx.save();
    ctx.strokeStyle = 'rgba(230, 231, 232, 0.05)';
    ctx.lineWidth = 1;
    const step = Math.max(36, Math.floor(minDim / 8));
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Anéis orbitais concêntricos em rotação suave
    ctx.save();
    ctx.translate(cx, cy);
    for (let ring = 0; ring < 3; ring++) {
      const r = minDim * (0.16 + ring * 0.115);
      ctx.save();
      ctx.rotate(time * (ring % 2 === 0 ? 0.12 : -0.09) + ring * 1.1);
      ctx.beginPath();
      ctx.setLineDash(ring === 1 ? [5, 7] : [2, 0]);
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        ring === 0
          ? 'rgba(20, 159, 160, 0.42)'
          : ring === 1
          ? 'rgba(207, 136, 70, 0.34)'
          : 'rgba(230, 231, 232, 0.12)';
      ctx.lineWidth = ring === 0 ? 1.2 : 1;
      ctx.stroke();

      // Pequeno marcador orbital
      const ox = Math.cos(ring * 2) * r;
      const oy = Math.sin(ring * 2) * r;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(ox, oy, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = ring === 1 ? 'rgba(207, 136, 70, 0.8)' : 'rgba(20, 159, 160, 0.8)';
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 3. Posições animadas dos 4 nós (flutuação orgânica discreta)
    const pts = NODES.map((n, i) => {
      const drift = reducedMotion ? 0 : Math.sin(time * 0.9 + i * 1.6) * 6;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.75 + i * 1.3) * 6;
      const x = cx + Math.cos(n.angle) * rx + drift;
      const y = cy + Math.sin(n.angle) * ry + driftY;
      return { ...n, x, y };
    });

    // 4. Feixes paramétricos múltiplos ligando cada nó ao núcleo e aos vizinhos
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const next = pts[(i + 1) % pts.length];
      const isFocused = i === activeIdx;
      const [r, g, b] = p.color;

      // Curva dupla entre nós adjacentes
      const midPerimX = (p.x + next.x) * 0.5 + (cx - (p.x + next.x) * 0.5) * 0.25;
      const midPerimY = (p.y + next.y) * 0.5 + (cy - (p.y + next.y) * 0.5) * 0.25;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.quadraticCurveTo(midPerimX, midPerimY, next.x, next.y);
      ctx.strokeStyle = isFocused
        ? `rgba(${r}, ${g}, ${b}, 0.55)`
        : 'rgba(230, 231, 232, 0.14)';
      ctx.lineWidth = isFocused ? 1.4 : 0.9;
      ctx.stroke();

      // Feixe de 4 filamentos curvos ligando o nó ao centro ARKON
      for (let s = -1.5; s <= 1.5; s += 1) {
        const perpX = -(p.y - cy) * 0.18 * (s / 1.5);
        const perpY = (p.x - cx) * 0.18 * (s / 1.5);
        const wave = reducedMotion ? 0 : Math.sin(time * 1.4 + i + s) * 8;
        const cpX = (p.x + cx) * 0.5 + perpX + wave;
        const cpY = (p.y + cy) * 0.5 + perpY - wave * 0.6;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(cpX, cpY, cx, cy);
        const alpha = isFocused ? 0.58 - Math.abs(s) * 0.12 : 0.24 - Math.abs(s) * 0.05;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${Math.max(0.08, alpha).toFixed(3)})`;
        ctx.lineWidth = isFocused && Math.abs(s) < 0.6 ? 1.6 : 0.95;
        ctx.stroke();
      }
    }

    // 5. Pulsos luminosos percorrendo as conexões
    for (let i = 0; i < pulses.length; i++) {
      const pulse = pulses[i];
      if (!reducedMotion) {
        pulse.t = (pulse.t + pulse.speed * dt) % 1;
      }

      const pStart = pts[pulse.fromIdx];
      const pEnd = pulse.toCenter ? { x: cx, y: cy } : pts[pulse.targetIdx];
      const cp = {
        x: (pStart.x + pEnd.x) * 0.5 + (pulse.isTeal ? 18 : -18),
        y: (pStart.y + pEnd.y) * 0.5 + (pulse.isTeal ? -14 : 14)
      };

      const pos = quadPoint(pStart, cp, pEnd, pulse.t);
      const isHighlighted = pulse.fromIdx === activeIdx;
      const radius = isHighlighted ? 2.8 : 1.9;
      const alpha = Math.sin(pulse.t * Math.PI) * (isHighlighted ? 0.95 : 0.55);

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = pulse.isTeal
        ? `rgba(31, 181, 182, ${alpha.toFixed(3)})`
        : `rgba(207, 136, 70, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    // 6. Núcleo central ARKON (pulso respiratório sutil)
    const corePulse = reducedMotion ? 0 : Math.sin(time * 2.2) * 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 28 + corePulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 159, 160, 0.12)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fillStyle = '#071E2B';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#B87333';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 8.5px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARKON', cx, cy + 0.5);

    // 7. Nós dos 4 pilares + rótulos nítidos no canvas
    pts.forEach((p, i) => {
      const isFocused = i === activeIdx;
      const [r, g, b] = p.color;

      if (isFocused) {
        const haloR = 16 + (reducedMotion ? 0 : Math.sin(time * 3) * 3);
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.2)`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, isFocused ? 7.5 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#071E2B';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(p.x, p.y, isFocused ? 2.8 : 2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      // Rótulo elegante acima/abaixo do nó
      const labelY = p.y < cy ? p.y - 18 : p.y + 20;
      ctx.font = `${isFocused ? '600' : '500'} 10px Montserrat, sans-serif`;
      ctx.fillStyle = isFocused ? '#FFFFFF' : 'rgba(230, 231, 232, 0.72)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, p.x, labelY);
    });
  }

  function tick(ts) {
    if (!isVisible || reducedMotion) {
      rafId = null;
      return;
    }
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    time += dt;

    // Alterna suavemente o destaque a cada 4.5s quando o usuário não está interagindo
    if (!pointer.inside) {
      autoCycleTimer += dt;
      if (autoCycleTimer > 4.5) {
        autoCycleTimer = 0;
        setActiveNode((activeIdx + 1) % NODES.length, false);
      }
    }

    render(dt);
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (reducedMotion || !isVisible || rafId !== null) return;
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointer.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    pointer.inside = true;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);
  }

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  setActiveNode(0, false);
  resize();
  start();
})();
