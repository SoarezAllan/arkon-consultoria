/**
 * ARKON CONSULTORIA — Interatividade, Radar de Maturidade & Acessibilidade
 */
(() => {
  document.documentElement.classList.add('js-ready');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP_NUMBER = '5581998370961';

  // Ano automático no rodapé
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     1. BARRA DE PROGRESSO (Fallback JS apenas se CSS scroll() não existir)
     ======================================================================== */
  if (!CSS.supports('animation-timeline', 'scroll()') && !reducedMotion) {
    const progressEl = document.getElementById('scroll-progress');
    if (progressEl) {
      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        progressEl.style.transform = `scaleX(${ratio})`;
      };
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
    }
  }

  /* ========================================================================
     2. CABEÇALHO FIXO & INDICAÇÃO DE SEÇÃO ATIVA
     ======================================================================== */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));

  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  if ('IntersectionObserver' in window && navLinks.length) {
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ========================================================================
     3. REVELAÇÃO DISCRETA ON-SCROLL
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ========================================================================
     4. FALLBACK DE LIGHT-DISMISS PARA <dialog closedby="any"> (Safari)
     ======================================================================== */
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
        pressedOutside = false;
      });
    });
  }

  // Garante reset de returnValue em todos os dialogs ao fechar
  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  });

  /* ========================================================================
     5. MENU MOBILE EM <dialog> NATIVO
     ======================================================================== */
  const mobileNavDialog = document.getElementById('mobile-nav-dialog');
  const openMobileNavBtn = document.getElementById('open-mobile-nav');

  if (mobileNavDialog && openMobileNavBtn) {
    openMobileNavBtn.addEventListener('click', () => {
      openMobileNavBtn.setAttribute('aria-expanded', 'true');
      mobileNavDialog.showModal();
    });

    mobileNavDialog.addEventListener('close', () => {
      openMobileNavBtn.setAttribute('aria-expanded', 'false');
    });

    mobileNavDialog.querySelectorAll('[data-drawer-link]').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNavDialog.close();
      });
    });
  }

  /* ========================================================================
     6. ÁREAS DE ATUAÇÃO INTERATIVAS (4 TABS ACESSÍVEIS + TECLADO)
     ======================================================================== */
  const pillarTabs = Array.from(document.querySelectorAll('.pillar-tab'));
  const pillarPanels = Array.from(document.querySelectorAll('.pillar-panel'));

  function activatePillar(pillarKey, moveFocus = false) {
    pillarTabs.forEach((tab) => {
      const isMatch = tab.dataset.pillar === pillarKey;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
      tab.tabIndex = isMatch ? 0 : -1;
      if (isMatch && moveFocus) tab.focus();
    });

    pillarPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${pillarKey}`;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });
  }

  pillarTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activatePillar(tab.dataset.pillar));

    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = pillarTabs[(idx + 1) % pillarTabs.length];
        activatePillar(next.dataset.pillar, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = pillarTabs[(idx - 1 + pillarTabs.length) % pillarTabs.length];
        activatePillar(prev.dataset.pillar, true);
      }
    });
  });

  // Links do rodapé que saltam direto para um pilar específico
  document.querySelectorAll('[data-jump-pillar]').forEach((link) => {
    link.addEventListener('click', () => {
      activatePillar(link.dataset.jumpPillar);
    });
  });

  // Links dentro dos pilares que pré-selecionam a frente no formulário
  document.querySelectorAll('[data-prefill-pillar]').forEach((link) => {
    link.addEventListener('click', () => {
      const select = document.getElementById('frente');
      if (select) {
        select.value = link.dataset.prefillPillar;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  /* ========================================================================
     7. SIMULADOR INTERATIVO — RADAR DE MATURIDADE EMPRESARIAL
     ======================================================================== */
  const simState = {
    stage: 'crescimento',
    stageLabel: 'Em Crescimento',
    focus: 'estrategia',
    focusLabel: 'Estratégia & Direção',
    est: 5,
    proc: 4,
    mkt: 4,
    tech: 3
  };

  const TRACKS = {
    estrategia: {
      title: 'Plano de Direção Estratégica & Prioridades',
      selectValue: 'Estratégia Empresarial',
      steps: [
        'Mapeamento de metas prioritárias e definição dos indicadores centrais do negócio',
        'Revisão de posicionamento da oferta, margens e rotina de decisão da liderança',
        'Plano trimestral objetivo com responsáveis e entregas acompanhadas de perto'
      ]
    },
    processos: {
      title: 'Organização de Processos & Rotina Operacional',
      selectValue: 'Processos & Gestão',
      steps: [
        'Mapeamento dos fluxos críticos de atendimento, entrega, vendas e financeiro',
        'Definição clara de papéis, prazos e pontos de controle para eliminar retrabalho',
        'Criação de playbooks simples e rituais objetivos de acompanhamento da equipe'
      ]
    },
    marketing: {
      title: 'Posicionamento de Marca & Estruturação de Demanda',
      selectValue: 'Marketing & Posicionamento',
      steps: [
        'Definição clara de proposta de valor, público-alvo e diferenciais do negócio',
        'Organização dos canais digitais, comunicação institucional e jornadas de contato',
        'Alinhamento entre ações de marketing, atendimento comercial e acompanhamento de resultados'
      ]
    },
    tecnologia: {
      title: 'Modernização Digital, Ferramentas & Automação',
      selectValue: 'Tecnologia & Digital',
      steps: [
        'Diagnóstico das ferramentas atuais para reduzir retrabalho manual e custos soltos',
        'Integração de sistemas, automação de tarefas repetitivas e organização de dados',
        'Criação de painéis práticos para apoiar decisões rápidas do dia a dia'
      ]
    }
  };

  const stageButtons = document.querySelectorAll('[data-stage]');
  const focusButtons = document.querySelectorAll('[data-focus]');
  const sliderEst = document.getElementById('slider-est');
  const sliderProc = document.getElementById('slider-proc');
  const sliderMkt = document.getElementById('slider-mkt');
  const sliderTech = document.getElementById('slider-tech');

  const outEst = document.getElementById('out-est');
  const outProc = document.getElementById('out-proc');
  const outMkt = document.getElementById('out-mkt');
  const outTech = document.getElementById('out-tech');

  const radarCurrent = document.getElementById('radar-current');
  const radarTarget = document.getElementById('radar-target');
  const resIndex = document.getElementById('res-index');
  const resStage = document.getElementById('res-stage');
  const resLever = document.getElementById('res-lever');
  const resLeverNote = document.getElementById('res-lever-note');
  const resHorizon = document.getElementById('res-horizon');
  const resTrackTitle = document.getElementById('res-track-title');
  const resTrackSteps = document.getElementById('res-track-steps');

  // Converte 5 notas (1..10) em coordenadas de pentágono SVG centrado em (140, 126)
  function buildRadarPoints(values) {
    const cx = 140;
    const cy = 126;
    const maxR = 96;
    return values
      .map((val, i) => {
        const angle = (-90 + i * 72) * (Math.PI / 180);
        const r = (Math.max(1.2, Math.min(10, val)) / 10) * maxR;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  function updateSimulator() {
    if (!radarCurrent || !radarTarget) return;

    const avg = (simState.est + simState.proc + simState.mkt + simState.tech) / 4;
    const indexScore = Math.round(avg * 10);

    // 5 eixos: Estratégia, Processos, Tecnologia, Marketing, Gestão (média de Estratégia + Processos)
    const gestaoScore = (simState.est + simState.proc) / 2;
    const currentScores = [simState.est, simState.proc, simState.tech, simState.mkt, gestaoScore];
    const targetScores = currentScores.map((v) => Math.min(9.5, v + (10 - v) * 0.62 + 0.6));

    radarCurrent.setAttribute('points', buildRadarPoints(currentScores));
    radarTarget.setAttribute('points', buildRadarPoints(targetScores));

    // Identifica automaticamente o ponto de maior espaço de ganho
    const dimensions = [
      { name: 'Estratégia & Metas', val: simState.est },
      { name: 'Processos & Rotina', val: simState.proc },
      { name: 'Marketing & Vendas', val: simState.mkt },
      { name: 'Tecnologia & Automação', val: simState.tech }
    ].sort((a, b) => a.val - b.val);

    const lowest = dimensions[0];

    let stageText = 'Momento: Estrutura Madura';
    let horizonText = '30 a 60 dias';
    if (indexScore < 40) {
      stageText = 'Momento: Base em Estruturação';
      horizonText = '60 a 90 dias';
    } else if (indexScore < 62) {
      stageText = 'Momento: Operação em Evolução';
      horizonText = '60 a 90 dias';
    } else if (indexScore < 80) {
      stageText = 'Momento: Pronta para Escalar';
      horizonText = '45 a 75 dias';
    }

    if (outEst) outEst.textContent = `${simState.est} / 10`;
    if (outProc) outProc.textContent = `${simState.proc} / 10`;
    if (outMkt) outMkt.textContent = `${simState.mkt} / 10`;
    if (outTech) outTech.textContent = `${simState.tech} / 10`;

    if (resIndex) resIndex.textContent = `${indexScore} / 100`;
    if (resStage) resStage.textContent = stageText;
    if (resLever) resLever.textContent = lowest.name;
    if (resLeverNote) {
      resLeverNote.textContent = `Nota atual ${lowest.val}/10. Frente com maior oportunidade imediata.`;
    }
    if (resHorizon) resHorizon.textContent = horizonText;

    const track = TRACKS[simState.focus];
    if (track && resTrackTitle && resTrackSteps) {
      resTrackTitle.textContent = track.title;
      resTrackSteps.innerHTML = track.steps.map((s) => `<li>${s}</li>`).join('');
    }
  }

  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      simState.stage = btn.dataset.stage;
      simState.stageLabel = btn.textContent.trim();
      stageButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', String(active));
      });
      updateSimulator();
    });
  });

  focusButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      simState.focus = btn.dataset.focus;
      simState.focusLabel = btn.textContent.trim();
      focusButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', String(active));
      });
      updateSimulator();
    });
  });

  [
    [sliderEst, 'est'],
    [sliderProc, 'proc'],
    [sliderMkt, 'mkt'],
    [sliderTech, 'tech']
  ].forEach(([slider, key]) => {
    if (!slider) return;
    slider.addEventListener('input', () => {
      simState[key] = Number(slider.value);
      updateSimulator();
    });
  });

  updateSimulator();

  // Anexar diagnóstico simulado ao formulário de contato
  const transferBtn = document.getElementById('transfer-diagnostic-btn');
  const attachedBox = document.getElementById('attached-diagnostic');
  const attachedSummary = document.getElementById('attached-diagnostic-summary');
  const clearDiagBtn = document.getElementById('clear-diagnostic-btn');
  const diagPayload = document.getElementById('diagnostico-payload');

  if (transferBtn) {
    transferBtn.addEventListener('click', () => {
      const track = TRACKS[simState.focus];
      const summary = `Momento: ${simState.stageLabel} | Foco: ${simState.focusLabel} | Índice: ${resIndex?.textContent} | Notas (Estratégia ${simState.est}/10, Processos ${simState.proc}/10, Marketing ${simState.mkt}/10, Tecnologia ${simState.tech}/10) | Trilha: ${track.title}`;

      if (diagPayload) diagPayload.value = summary;
      if (attachedSummary) attachedSummary.textContent = summary;
      if (attachedBox) attachedBox.hidden = false;

      const select = document.getElementById('frente');
      if (select && track.selectValue) {
        select.value = track.selectValue;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const contactSection = document.getElementById('contato');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      setTimeout(() => {
        document.getElementById('nome')?.focus();
      }, 450);
    });
  }

  if (clearDiagBtn) {
    clearDiagBtn.addEventListener('click', () => {
      if (diagPayload) diagPayload.value = '';
      if (attachedBox) attachedBox.hidden = true;
    });
  }

  /* ========================================================================
     8. CENÁRIOS & SOLUÇÕES EM <dialog> NATIVO
     ======================================================================== */
  const SCENARIOS = {
    'cenario-estrategia': {
      code: 'CENÁRIO 01 // ESTRATÉGIA',
      sector: 'Planejamento, Metas & Direcionamento de Negócio',
      title: 'Empresa em crescimento que precisa profissionalizar metas, prioridades e rotina de gestão',
      duration: 'Imersão inicial + acompanhamento mensal ou por projeto',
      kpis: [
        { val: 'Clareza', label: 'Metas trimestrais bem definidas' },
        { val: 'Foco', label: 'Priorização de projetos e recursos' },
        { val: 'Cadência', label: 'Rotina objetiva de indicadores' }
      ],
      challenge:
        'Muito comum em empresas que cresceram pela força dos sócios: o volume de demandas aumenta, as decisões ficam centralizadas e falta um plano claro conectando metas financeiras, comercial e rotina do time.',
      actions: [
        'Diagnóstico estratégico do modelo de negócio, portfólio e estrutura de receitas e custos.',
        'Construção de planejamento trimestral objetivo, com metas claras e responsáveis definidos.',
        'Implantação de um painel simples de acompanhamento gerencial e reuniões periódicas de revisão.'
      ],
      artifacts: [
        'Diagnóstico Estratégico',
        'Plano de Metas & Prioridades',
        'Painel de Indicadores (KPIs)',
        'Ritual de Gestão Executiva'
      ],
      pillar: 'Estratégia Empresarial'
    },
    'cenario-processos': {
      code: 'CENÁRIO 02 // PROCESSOS',
      sector: 'Organização Interna, Fluxos & Eficiência Operacional',
      title: 'Operação sobrecarregada por retrabalho, falhas de comunicação e rotinas informais',
      duration: 'Projeto estruturado de mapeamento e implantação assistida',
      kpis: [
        { val: 'Fluidez', label: 'Menos gargalos entre áreas' },
        { val: 'Padrão', label: 'Processos documentados e claros' },
        { val: 'Autonomia', label: 'Menor dependência de improvisos' }
      ],
      challenge:
        'Quando cada pessoa executa a rotina de um jeito diferente, a empresa perde tempo com correções, atrasa entregas e tem dificuldade para treinar novos colaboradores ou expandir a operação.',
      actions: [
        'Mapeamento ponta a ponta dos principais fluxos da empresa (comercial, atendimento, entrega e financeiro).',
        'Redesenho prático eliminando etapas duplicadas e definindo responsabilidades claras.',
        'Criação de playbooks acessíveis e acompanhamento junto à equipe na virada das rotinas.'
      ],
      artifacts: [
        'Mapa de Fluxos Críticos',
        'Matriz de Responsabilidades',
        'Playbooks Operacionais',
        'Checklists de Qualidade'
      ],
      pillar: 'Processos & Gestão'
    },
    'cenario-marketing': {
      code: 'CENÁRIO 03 // MARKETING',
      sector: 'Posicionamento, Presença Digital & Aquisição Comercial',
      title: 'Marca com bom produto ou serviço, mas sem posicionamento claro nem funil previsível',
      duration: 'Diagnóstico de marca + plano de posicionamento e aquisição',
      kpis: [
        { val: 'Posição', label: 'Proposta de valor diferenciada' },
        { val: 'Canal', label: 'Presença digital consistente' },
        { val: 'Conversão', label: 'Integração marketing e vendas' }
      ],
      challenge:
        'Muitos negócios entregam ótima qualidade, mas dependem quase exclusivamente de indicações ou investem em ações soltas de marketing sem clareza de público, mensagem ou retorno comercial.',
      actions: [
        'Revisão do posicionamento, proposta de valor e perfil ideal de cliente.',
        'Estruturação da presença digital, diretrizes de conteúdo e jornada de captação de contatos.',
        'Alinhamento prático entre geração de oportunidades, atendimento inicial e funil comercial.'
      ],
      artifacts: [
        'Diretriz de Posicionamento',
        'Plano de Canais & Conteúdo',
        'Estrutura de Funil Comercial',
        'Indicadores de Aquisição'
      ],
      pillar: 'Marketing & Posicionamento'
    },
    'cenario-tecnologia': {
      code: 'CENÁRIO 04 // TECNOLOGIA',
      sector: 'Ferramentas Digitais, Automação & Inteligência',
      title: 'Negócio travado em controles manuais, sistemas desconectados e baixa maturidade digital',
      duration: 'Diagnóstico tecnológico + implementação orientada',
      kpis: [
        { val: 'Integração', label: 'Ferramentas trabalhando juntas' },
        { val: 'Agilidade', label: 'Automação de tarefas repetitivas' },
        { val: 'Visão', label: 'Dados organizados para decidir' }
      ],
      challenge:
        'Planilhas paralelas, informações espalhadas em mensagens e sistemas subutilizados consomem horas produtivas da equipe e dificultam enxergar o desempenho real da empresa.',
      actions: [
        'Levantamento das ferramentas atuais para identificar sobreposições, custos desnecessários e lacunas.',
        'Desenho e implantação de integrações, CRM, automações práticas e organização dos dados.',
        'Treinamento da equipe para adoção real das soluções no cotidiano, incluindo uso prático de IA.'
      ],
      artifacts: [
        'Diagnóstico de Ferramentas',
        'Plano de Automação & Integração',
        'Painéis de Acompanhamento',
        'Guia de Uso para a Equipe'
      ],
      pillar: 'Tecnologia & Digital'
    }
  };

  const caseDialog = document.getElementById('case-dialog');
  const caseDialogCode = document.getElementById('case-dialog-code');
  const caseDialogSector = document.getElementById('case-dialog-sector');
  const caseDialogTitle = document.getElementById('case-dialog-title');
  const caseDialogKpis = document.getElementById('case-dialog-kpis');
  const caseDialogChallenge = document.getElementById('case-dialog-challenge');
  const caseDialogActions = document.getElementById('case-dialog-actions');
  const caseDialogArtifacts = document.getElementById('case-dialog-artifacts');
  const caseDialogDuration = document.getElementById('case-dialog-duration');
  const caseDialogCta = document.getElementById('case-dialog-cta');

  let activeCaseKey = null;

  document.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openCase;
      const data = SCENARIOS[key];
      if (!data || !caseDialog) return;

      activeCaseKey = key;
      caseDialogCode.textContent = data.code;
      caseDialogSector.textContent = data.sector;
      caseDialogTitle.textContent = data.title;
      caseDialogChallenge.textContent = data.challenge;
      caseDialogDuration.textContent = data.duration;

      caseDialogKpis.innerHTML = data.kpis
        .map((k) => `<div><strong>${k.val}</strong><span>${k.label}</span></div>`)
        .join('');
      caseDialogActions.innerHTML = data.actions.map((a) => `<li>${a}</li>`).join('');
      caseDialogArtifacts.innerHTML = data.artifacts.map((a) => `<li>${a}</li>`).join('');

      caseDialog.showModal();
    });
  });

  if (caseDialogCta && caseDialog) {
    caseDialogCta.addEventListener('click', () => {
      const data = activeCaseKey ? SCENARIOS[activeCaseKey] : null;
      caseDialog.close();
      if (data) {
        const select = document.getElementById('frente');
        const contexto = document.getElementById('contexto');
        if (select) {
          select.value = data.pillar;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (contexto && !contexto.value.trim()) {
          contexto.value = `Tenho interesse em conversar sobre o ${data.code}: ${data.title}.`;
        }
      }
      document.getElementById('contato')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      setTimeout(() => document.getElementById('nome')?.focus(), 400);
    });
  }

  /* ========================================================================
     9. COMO TRABALHAMOS — SELEÇÃO INTERATIVA DE FASES
     ======================================================================== */
  const methodCards = Array.from(document.querySelectorAll('.method-card'));
  methodCards.forEach((card) => {
    const activate = () => {
      methodCards.forEach((c) => c.classList.toggle('is-highlighted', c === card));
    };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  /* ========================================================================
     10. ACCORDION NATIVO (<details>) — EXPANDIR / RECOLHER TODAS
     ======================================================================== */
  const faqAccordion = document.getElementById('arkon-faq-accordion');
  const faqToggleAll = document.getElementById('faq-toggle-all');

  if (faqAccordion && faqToggleAll) {
    const syncToggleButton = () => {
      const items = faqAccordion.querySelectorAll(':scope > details');
      const allOpen = Array.prototype.every.call(items, (d) => d.open);
      faqToggleAll.setAttribute('aria-expanded', String(allOpen));
    };

    faqToggleAll.addEventListener('click', () => {
      const expand = faqToggleAll.getAttribute('aria-expanded') !== 'true';
      faqAccordion.querySelectorAll(':scope > details').forEach((d) => {
        d.open = expand;
      });
      syncToggleButton();
    });

    faqAccordion.addEventListener(
      'toggle',
      (e) => {
        if (e.target.matches('#arkon-faq-accordion > details')) {
          syncToggleButton();
        }
      },
      { capture: true }
    );

    syncToggleButton();
  }

  /* ========================================================================
     11. FORMULÁRIO — VALIDAÇÃO APÓS INTERAÇÃO & ARIA SYNC
     ======================================================================== */
  const form = document.getElementById('consultation-form');
  const formSuccess = document.getElementById('form-success');
  const formSuccessText = document.getElementById('form-success-text');
  const formSuccessSummary = document.getElementById('form-success-summary');
  const sendWhatsappBtn = document.getElementById('send-whatsapp-btn');
  const copyBriefingBtn = document.getElementById('copy-briefing-btn');
  const resetFormBtn = document.getElementById('reset-form-btn');

  if (form) {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);

    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute('aria-label')}: `);
      });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 500);
    };

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    const syncField = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea') || el.type === 'hidden') return;

      let isInvalid = false;
      if (supportsUserInvalid) {
        isInvalid = el.matches(':user-invalid');
      } else {
        const st = dirtyState.get(el);
        const shouldEvaluate = Boolean(st && st.hasInteracted && st.hasBlurred);
        isInvalid = shouldEvaluate && !el.validity.valid;
        el.classList.toggle('user-invalid-fallback', isInvalid);
        el.classList.toggle('user-valid-fallback', shouldEvaluate && el.validity.valid);
      }

      if (isInvalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach((el) => {
      el.setAttribute('aria-invalid', 'false');
    });

    form.addEventListener(
      'blur',
      (e) => {
        const el = e.target;
        if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
          const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
          st.hasBlurred = true;
          dirtyState.set(el, st);
        }
        syncField(el, true);
      },
      true
    );

    form.addEventListener('input', (e) => {
      const el = e.target;
      if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
        const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(el, st);
      }
      if (el.hasAttribute?.('aria-invalid')) syncField(el);
    });

    form.addEventListener(
      'change',
      (e) => {
        const el = e.target;
        if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
          dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        }
        syncField(el, true);
      },
      true
    );

    form.addEventListener(
      'invalid',
      (e) => {
        const el = e.target;
        if (!supportsUserInvalid) {
          dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        }
        announced.add(el);
        syncField(el);
      },
      true
    );

    let lastBriefingText = '';

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        form.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach((el) => {
          if (!supportsUserInvalid) {
            dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
          }
          if (!el.validity.valid) {
            el.classList.add('user-invalid-fallback');
            el.setAttribute('aria-invalid', 'true');
            linkError(el, true);
            flagged.add(el);
          }
        });
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const fd = new FormData(form);
      const nome = String(fd.get('nome') || '').trim();
      const cargo = String(fd.get('cargo') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const empresa = String(fd.get('empresa') || '').trim();
      const frente = String(fd.get('frente') || '').trim();
      const contexto = String(fd.get('contexto') || '').trim();
      const diag = String(fd.get('diagnostico_payload') || '').trim();

      const lines = [
        `Olá, Arkon Consultoria! Segue meu briefing de contato:`,
        `Nome: ${nome} (${cargo})`,
        `Empresa: ${empresa} • ${email}`,
        `Frente prioritária: ${frente}`
      ];
      if (contexto) lines.push(`Contexto: ${contexto}`);
      if (diag) lines.push(`Radar Arkon: ${diag}`);

      lastBriefingText = lines.join('\n');

      if (formSuccessText) {
        formSuccessText.textContent = `Obrigado, ${nome.split(' ')[0]}. Você pode enviar este resumo direto para o nosso WhatsApp ou aguardar nosso retorno no e-mail ${email}.`;
      }
      if (formSuccessSummary) {
        formSuccessSummary.textContent = lastBriefingText;
      }
      if (sendWhatsappBtn) {
        sendWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lastBriefingText)}`;
      }

      form.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.focus();
      }
    });

    if (copyBriefingBtn) {
      copyBriefingBtn.addEventListener('click', async () => {
        if (!lastBriefingText) return;
        try {
          await navigator.clipboard.writeText(lastBriefingText);
          copyBriefingBtn.textContent = 'Resumo copiado';
          setTimeout(() => {
            copyBriefingBtn.textContent = 'Copiar resumo';
          }, 2200);
        } catch {
          copyBriefingBtn.textContent = 'Selecione e copie acima';
        }
      });
    }

    if (resetFormBtn) {
      resetFormBtn.addEventListener('click', () => {
        form.reset();
        form.querySelectorAll('input:not([type="hidden"]), select, textarea').forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
        });
        if (diagPayload) diagPayload.value = '';
        if (attachedBox) attachedBox.hidden = true;
        if (formSuccess) formSuccess.hidden = true;
        form.hidden = false;
        document.getElementById('nome')?.focus();
      });
    }
  }
})();
