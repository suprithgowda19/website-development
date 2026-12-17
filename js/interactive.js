(function initTwinfoldStudio() {
  // 1. Mobile Full-Screen Editorial Drawer
  const navToggle = document.querySelector('.nav__toggle');
  const drawer = document.getElementById('mobile-drawer');
  const setDrawer = (open) => {
    if (!navToggle || !drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.inert = !open;
    navToggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
  };
  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
    window.matchMedia('(max-width: 768px)').addEventListener('change', (event) => {
      if (!event.matches) setDrawer(false);
    });
    document.addEventListener('keydown', (e) => {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        setDrawer(false);
        navToggle.focus();
      }
      if (e.key === 'Tab') {
        const lastLink = drawer.querySelector('.mobile-drawer__cta');
        if (e.shiftKey && document.activeElement === navToggle) {
          e.preventDefault();
          lastLink?.focus();
        } else if (!e.shiftKey && document.activeElement === lastLink) {
          e.preventDefault();
          navToggle.focus();
        }
      }
    });
  }

  // =========================================================================
  // 2. Section 03: Compact, Bespoke Capabilities Stage (7 Disciplines)
  // =========================================================================
  const stageCode = document.getElementById('exp-stage-code');
  const stageTitle = document.getElementById('exp-stage-title');
  const stageGhost = document.getElementById('exp-stage-ghost');
  const stageBar = document.getElementById('exp-stage-bar');
  const stageViewport = document.getElementById('exp-stage-viewport');
  const stageSummary = document.getElementById('exp-stage-summary');
  const svcRows = Array.from(document.querySelectorAll('[data-svc]'));
  const svcList = document.querySelector('.exp-services__list');
  const compactServices = window.matchMedia('(max-width: 960px)');
  const servicePanel = document.getElementById('exp-stage');
  const setServiceOrientation = () => svcList?.setAttribute('aria-orientation', compactServices.matches ? 'horizontal' : 'vertical');
  compactServices.addEventListener('change', setServiceOrientation);
  setServiceOrientation();

  const CAPABILITIES = {
    website: {
      code: '01 / 07',
      title: 'Website Development',
      summary: 'Websites with clear navigation, responsive layouts and purposeful motion.',
      render(root) {
        let step = 3;
        const copy = {
          1: { head: 'Structural Grid', box: 'GRID ARCH' },
          2: { head: 'Typography Hierarchy', box: 'SF PRO DISPLAY' },
          3: { head: 'We Build. Connected.', box: 'WEBGL READY' },
        };
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${step === 1 ? 'is-active' : ''}" data-ws="1">Grid</button>
              <button type="button" class="stage-tab ${step === 2 ? 'is-active' : ''}" data-ws="2">Typography</button>
              <button type="button" class="stage-tab ${step === 3 ? 'is-active' : ''}" data-ws="3">Live Motion</button>
            </div>
            <div class="demo-browser">
              <div class="demo-browser__dots"><span></span><span></span><span></span></div>
              <div class="demo-browser__hero">
                <div class="demo-browser__headline">${copy[step].head}</div>
                <div class="demo-browser__block">${copy[step].box}</div>
              </div>
            </div>`;
          root.querySelectorAll('[data-ws]').forEach((b) => {
            b.addEventListener('click', () => { step = Number(b.getAttribute('data-ws')); draw(); });
          });
        };
        draw();
      },
    },
    payments: {
      code: '02 / 07',
      title: 'Payment Integration',
      summary: 'Take payments with Razorpay, PayU, Stripe or UPI and send receipts automatically.',
      render(root) {
        let stage = 0;
        const pct = stage === 0 ? 18 : stage === 1 ? 62 : 100;
        const labels = ['Ready — Simulate Checkout Settlement', 'Authorizing Payment Token...', '✓ Settled ₹24,000 · Instant Confirmation (Demo)'];
        const draw = () => {
          const width = stage === 0 ? 18 : stage === 1 ? 62 : 100;
          root.innerHTML = `
            <div class="demo-pay-card">
              <div>
                <span class="eyebrow-tag">CHECKOUT DEPOSIT</span>
                <div class="demo-pay-amount">&#8377;24,000</div>
              </div>
              <button type="button" class="btn btn--blue btn--sm" id="exp-pay-run">${stage === 1 ? 'Settling...' : 'Run Payment'}</button>
              <div class="demo-pay-bar"><div class="demo-pay-fill" style="width:${width}%"></div></div>
            </div>
            <span class="eyebrow-tag" style="color:${stage === 2 ? 'var(--blue-bright)' : 'var(--ink-light-muted)'}">${labels[stage]}</span>`;
          const btn = root.querySelector('#exp-pay-run');
          if (btn) {
            btn.addEventListener('click', () => {
              stage = 1;
              draw();
              setTimeout(() => { stage = 2; draw(); }, 520);
            });
          }
        };
        void pct;
        draw();
      },
    },
    forms: {
      code: '03 / 07',
      title: 'Dynamic Forms',
      summary: 'Guide customers through a brief and turn their answers into a client record.',
      render(root) {
        root.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <input class="stage-input" id="exp-fm-name" type="text" value="Aarav Nair" aria-label="Demo client name">
            <select class="stage-input" id="exp-fm-type" aria-label="Demo project type">
              <option>Flagship Site + Payments</option>
              <option>Workflow Automation</option>
              <option>Custom Client Portal</option>
            </select>
          </div>
          <div class="stage-record" id="exp-fm-out"></div>`;
        const nameEl = root.querySelector('#exp-fm-name');
        const typeEl = root.querySelector('#exp-fm-type');
        const outEl = root.querySelector('#exp-fm-out');
        const sync = () => {
          const val = nameEl.value.trim();
          outEl.textContent = `Client: ${val || '—'} · Track: ${typeEl.value} · Status: ${val.length >= 2 ? 'Verified Record ✓' : 'Min 2 chars required'}`;
        };
        nameEl.addEventListener('input', sync);
        typeEl.addEventListener('change', sync);
        sync();
      },
    },
    apis: {
      code: '04 / 07',
      title: 'API Integrations',
      summary: 'Keep your storefront, stock and business tools in sync without manual exports.',
      render(root) {
        let mode = 'order';
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${mode === 'order' ? 'is-active' : ''}" data-ap="order">Order Event</button>
              <button type="button" class="stage-tab ${mode === 'stock' ? 'is-active' : ''}" data-ap="stock">Inventory Sync</button>
            </div>
            <div class="stage-rail">
              <span class="sr-node is-on">Website</span>
              <span class="sr-wire"></span>
              <span class="sr-node is-on">Pathway</span>
              <span class="sr-wire"></span>
              <span class="sr-node is-on">CRM &amp; ERP</span>
            </div>
            <span class="eyebrow-tag" style="color:var(--blue-bright)">${mode === 'order' ? '✓ Paid order synced cleanly across systems (Demo)' : '✓ Live inventory reconciled automatically (Demo)'}</span>`;
          root.querySelectorAll('[data-ap]').forEach((b) => {
            b.addEventListener('click', () => { mode = b.getAttribute('data-ap'); draw(); });
          });
        };
        draw();
      },
    },
    comms: {
      code: '05 / 07',
      title: 'Communication Integration',
      summary: 'WhatsApp updates, branded email receipts, and instant SMS alerts triggered from one customer event.',
      render(root) {
        let ch = 'WhatsApp';
        const copy = {
          WhatsApp: '"Hi Aarav — booking #TF-409 is confirmed. Your calendar slot & invoice are attached."',
          Email: 'Subject: Booking Confirmation & Invoice #INV-209 · Delivered Automatically',
          SMS: 'Team Alert: Verified priority scope submitted & deposit settled (Demo)',
        };
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              ${['WhatsApp', 'Email', 'SMS'].map((k) => `<button type="button" class="stage-tab ${ch === k ? 'is-active' : ''}" data-ch="${k}">${k}</button>`).join('')}
            </div>
            <div class="stage-record">${copy[ch]}</div>`;
          root.querySelectorAll('[data-ch]').forEach((b) => {
            b.addEventListener('click', () => { ch = b.getAttribute('data-ch'); draw(); });
          });
        };
        draw();
      },
    },
    automation: {
      code: '06 / 07',
      title: 'Business Automation',
      summary: 'Send follow-ups and pass records between tools automatically.',
      render(root) {
        let auto = true;
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${!auto ? 'is-active' : ''}" data-au="0">Manual Friction</button>
              <button type="button" class="stage-tab ${auto ? 'is-active' : ''}" data-au="1">Connected Flow</button>
            </div>
            <div class="demo-auto-bars">
              <div class="demo-auto-row ${auto ? 'is-highlight' : ''}">
                <span>${auto ? 'CAPTURE → CRM → PAYMENT → WHATSAPP' : 'MANUAL CSV EXPORT · DELAYED FOLLOW-UP'}</span>
                <span>${auto ? '0 TOUCHPOINTS' : '4 MANUAL STEPS'}</span>
              </div>
            </div>`;
          root.querySelectorAll('[data-au]').forEach((b) => {
            b.addEventListener('click', () => { auto = b.getAttribute('data-au') === '1'; draw(); });
          });
        };
        draw();
      },
    },
    apps: {
      code: '07 / 07',
      title: 'Custom Applications',
      summary: 'Dedicated client portals, executive dashboards, and service-boundary tools tailored to your workflow.',
      render(root) {
        let tab = 'ops';
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${tab === 'ops' ? 'is-active' : ''}" data-apv="ops">Operations Desk</button>
              <button type="button" class="stage-tab ${tab === 'geo' ? 'is-active' : ''}" data-apv="geo">Service Zones</button>
            </div>
            <div class="demo-auto-bars">
              <div class="demo-auto-row is-highlight">
                <span>${tab === 'ops' ? 'ACTIVE CLIENT PORTALS · REAL-TIME SYNC' : '18 COVERAGE ZONES · AUTO-DISPATCH'}</span>
                <span>LIVE</span>
              </div>
            </div>`;
          root.querySelectorAll('[data-apv]').forEach((b) => {
            b.addEventListener('click', () => { tab = b.getAttribute('data-apv'); draw(); });
          });
        };
        draw();
      },
    },
  };

  function selectService(key) {
    const cap = CAPABILITIES[key] || CAPABILITIES.website;
    svcRows.forEach((row) => {
      const match = row.getAttribute('data-svc') === key;
      row.classList.toggle('is-active', match);
      row.setAttribute('aria-selected', String(match));
      row.tabIndex = match ? 0 : -1;
      if (match) servicePanel?.setAttribute('aria-labelledby', row.id);
    });
    if (stageCode) stageCode.textContent = cap.code;
    if (stageGhost) stageGhost.textContent = cap.code.slice(0, 2);
    if (stageBar) {
      const idx = Number(cap.code.slice(0, 2)) || 1;
      stageBar.style.width = `${((idx / 7) * 100).toFixed(1)}%`;
    }
    if (stageTitle) stageTitle.textContent = cap.title;
    if (stageSummary) stageSummary.textContent = cap.summary;
    if (stageViewport) {
      stageViewport.classList.remove('is-switching');
      void stageViewport.offsetWidth;
      stageViewport.classList.add('is-switching');
      cap.render(stageViewport);
    }
  }

  svcRows.forEach((row, index) => {
    row.id = `capability-${row.dataset.svc}`;
    row.setAttribute('aria-controls', 'exp-stage');
    row.addEventListener('click', () => selectService(row.getAttribute('data-svc')));
    row.addEventListener('mouseenter', () => {
      if (!compactServices.matches && !svcList?.contains(document.activeElement)) selectService(row.dataset.svc);
    });
    row.addEventListener('keydown', (event) => {
      const nextKey = compactServices.matches ? 'ArrowRight' : 'ArrowDown';
      const previousKey = compactServices.matches ? 'ArrowLeft' : 'ArrowUp';
      const destinations = { [nextKey]: index + 1, [previousKey]: index - 1, Home: 0, End: svcRows.length - 1 };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const next = svcRows[(destinations[event.key] + svcRows.length) % svcRows.length];
      selectService(next.dataset.svc);
      next.focus();
    });
  });
  selectService('website');

  // =========================================================================
  // 3. Section 05: Signature Interactive Ecosystem ("See everything work together.")
  // =========================================================================
  const ecoNodes = Array.from(document.querySelectorAll('.eco-node'));
  const ecoRunBtn = document.getElementById('eco-run-btn');
  const ecoReplayBtn = document.getElementById('eco-replay-btn');
  const ecoProg = document.getElementById('eco-progress-text');
  const ecoLog = document.getElementById('eco-log-feed');
  const ecoLeadVal = document.getElementById('eco-lead-val');
  const ecoPayVal = document.getElementById('eco-pay-val');
  const ecoDashVal = document.getElementById('eco-dash-val');
  const reactorLine = document.getElementById('reactor-progress-line');
  const reactorPulse = document.getElementById('reactor-pulse-dot');
  const reactorBoard = document.getElementById('eco-lab');

  const ECO_STEPS = [
    { log: '[01] Form submitted -> Validated customer request captured.', lead: 'Drafting #TF-409', pay: 'Pending', dash: '1 New Input' },
    { log: '[02] Lead created -> Structured CRM profile stored.', lead: 'Lead #TF-409 Saved', pay: 'Checkout Ready', dash: 'Lead Active' },
    { log: '[03] Payment processed -> Gateway verification settled (Demo).', lead: 'Lead #TF-409 Paid', pay: 'Settled (Demo)', dash: 'Revenue Logged' },
    { log: '[04] Confirmation delivered -> WhatsApp, Email & SMS sent.', lead: 'Client Confirmed', pay: 'Receipt Sent', dash: '3 Dispatches Sent' },
    { log: '[05] Dashboard updates -> Unified operations synced live.', lead: 'Onboarded ✓', pay: 'Verified (Demo)', dash: 'Connected ✓' },
  ];

  let ecoTimers = [];
  let ecoRunning = false;

  function resetEco() {
    ecoTimers.forEach(clearTimeout);
    ecoTimers = [];
    ecoRunning = false;
    ecoNodes.forEach((n) => n.classList.remove('is-running', 'is-done'));
    reactorBoard?.style.setProperty('--flow-progress', '0%');
    if (reactorLine) reactorLine.style.strokeDashoffset = '880';
    if (reactorPulse) {
      reactorPulse.setAttribute('cx', '60');
      reactorPulse.classList.remove('is-active');
    }
    if (ecoProg) ecoProg.textContent = 'STANDBY · SIMULATED FLOW';
    if (ecoLog) ecoLog.innerHTML = 'Press <strong>Run Connected Flow</strong> or click any stage to inspect the handoff.';
    if (ecoLeadVal) ecoLeadVal.textContent = 'Awaiting input';
    if (ecoPayVal) ecoPayVal.textContent = 'Pending';
    if (ecoDashVal) ecoDashVal.textContent = 'Standby';
    if (ecoRunBtn) ecoRunBtn.disabled = false;
  }

  function applyEcoStep(idx) {
    ecoNodes.forEach((n, i) => {
      n.classList.remove('is-running');
      n.classList.toggle('is-done', i <= idx);
    });
    const pct = (idx + 1) / ECO_STEPS.length;
    reactorBoard?.style.setProperty('--flow-progress', `${pct * 100}%`);
    if (reactorLine) reactorLine.style.strokeDashoffset = String(Math.round(880 * (1 - pct)));
    if (reactorPulse) {
      reactorPulse.setAttribute('cx', String(Math.round(60 + 880 * pct)));
      reactorPulse.classList.add('is-active');
    }
    const info = ECO_STEPS[idx];
    if (ecoProg) ecoProg.textContent = `STAGE 0${idx + 1} / 05 · CONNECTED`;
    if (ecoLog) ecoLog.textContent = info.log;
    if (ecoLeadVal) ecoLeadVal.textContent = info.lead;
    if (ecoPayVal) ecoPayVal.textContent = info.pay;
    if (ecoDashVal) ecoDashVal.textContent = info.dash;
  }

  if (ecoRunBtn) {
    ecoRunBtn.addEventListener('click', () => {
      if (ecoRunning) return;
      resetEco();
      ecoRunning = true;
      ecoRunBtn.disabled = true;

      ECO_STEPS.forEach((_, idx) => {
        const t0 = idx * 600;
        ecoTimers.push(setTimeout(() => {
          if (ecoNodes[idx]) ecoNodes[idx].classList.add('is-running');
          if (ecoProg) ecoProg.textContent = `RUNNING STAGE 0${idx + 1} / 05...`;
          if (reactorPulse) reactorPulse.classList.add('is-active');
        }, t0));
        ecoTimers.push(setTimeout(() => {
          applyEcoStep(idx);
          if (idx === ECO_STEPS.length - 1) {
            ecoRunning = false;
            ecoRunBtn.disabled = false;
          }
        }, t0 + 420));
      });
    });
  }

  if (ecoReplayBtn) ecoReplayBtn.addEventListener('click', resetEco);
  ecoNodes.forEach((n) => n.addEventListener('click', () => !ecoRunning && applyEcoStep(Number(n.getAttribute('data-eco-step')))));

  // =========================================================================
  // 4. Modals & 5-Step Project Brief Builder (Preserved)
  // =========================================================================
  const modal = document.getElementById('info-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  let modalReturnFocus = null;

  function openModal(title, html) {
    if (!modal) return;
    modalReturnFocus = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    modalClose?.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalReturnFocus?.focus();
  }

  document.querySelectorAll('[data-case-study]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(
        btn.getAttribute('data-case-title') || 'Architecture Overview',
        `<p style="color:#d4d4d8;margin:0 0 14px">${btn.getAttribute('data-case-detail') || ''}</p><p style="font-family:var(--font-mono);font-size:11px;color:var(--blue-bright);margin:0">Demonstration architecture prepared to illustrate studio capabilities.</p>`
      );
    });
  });
  document.querySelectorAll('[data-case-preview]').forEach((preview) => {
    preview.addEventListener('click', () => {
      preview.closest('.gallery-item')?.querySelector('[data-case-study]')?.click();
    });
  });

  document.querySelectorAll('[data-legal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const kind = btn.getAttribute('data-legal');
      openModal(
        kind === 'privacy' ? 'Privacy Policy' : 'Terms',
        kind === 'privacy'
          ? '<p style="color:#d4d4d8">This static studio showcase formats project briefs directly in your browser for WhatsApp or Email handoff. No automated backend storage runs.</p>'
          : '<p style="color:#d4d4d8">Interactive simulations and demonstration architectures illustrate studio capabilities only. Client engagements are defined by written scope.</p>'
      );
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') {
      const focusable = Array.from(modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const state = {
    step: 1,
    services: new Set(['Custom Website Development', 'Payment Gateways']),
    budget: '$3,000 – $7,500',
    timeline: '4 – 6 Weeks',
  };

  document.querySelectorAll('[data-eq-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-eq-service');
      if (state.services.has(v)) {
        if (state.services.size > 1) {
          state.services.delete(v);
          btn.classList.remove('is-selected');
        }
      } else {
        state.services.add(v);
        btn.classList.add('is-selected');
      }
    });
  });

  document.querySelectorAll('[data-eq-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-eq-budget]').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state.budget = btn.getAttribute('data-eq-budget');
    });
  });

  document.querySelectorAll('[data-eq-timeline]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-eq-timeline]').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      state.timeline = btn.getAttribute('data-eq-timeline');
    });
  });

  const eqErr = document.getElementById('eq-error');
  const eqForm = document.getElementById('enquiry-form');
  const eqSummary = document.getElementById('eq-summary-box');
  const eqText = document.getElementById('eq-summary-text');
  const eqMailto = document.getElementById('eq-mailto');
  const eqWhatsapp = document.getElementById('eq-whatsapp');
  const eqCopy = document.getElementById('eq-copy');

  function setEnquiryStep(n) {
    state.step = n;
    if (eqErr) eqErr.textContent = '';
    document.querySelectorAll('[data-eq-panel]').forEach((p) => {
      p.classList.toggle('is-active', Number(p.getAttribute('data-eq-panel')) === n);
    });
    document.querySelectorAll('[data-p5]').forEach((bar) => {
      const stepNum = Number(bar.getAttribute('data-p5'));
      bar.classList.toggle('is-done', stepNum < n);
      bar.classList.toggle('is-active', stepNum === n);
    });
  }

  document.querySelectorAll('[data-eq-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.getAttribute('data-eq-next'));
      if (state.step === 4) {
        const desc = document.getElementById('eq-description')?.value.trim() || '';
        if (desc.length < 10) {
          if (eqErr) eqErr.textContent = 'Please summarize your goals in at least 10 characters.';
          return;
        }
      }
      setEnquiryStep(target);
    });
  });

  document.querySelectorAll('[data-eq-prev]').forEach((btn) => {
    btn.addEventListener('click', () => setEnquiryStep(Number(btn.getAttribute('data-eq-prev'))));
  });

  const focusEnquiryBtn = document.getElementById('focus-enquiry-btn');
  if (focusEnquiryBtn) focusEnquiryBtn.addEventListener('click', () => setEnquiryStep(1));

  if (eqForm && eqSummary) {
    eqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('eq-company-trap')?.value) return;

      const name = document.getElementById('eq-name')?.value.trim() || '';
      const email = document.getElementById('eq-email')?.value.trim() || '';
      const phone = document.getElementById('eq-phone')?.value.trim() || '';
      const desc = document.getElementById('eq-description')?.value.trim() || '';

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (eqErr) eqErr.textContent = 'Please enter a valid name and work email.';
        return;
      }

      const brief = [
        `Twinfold Studio Brief`,
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone / WhatsApp: ${phone}` : null,
        `Capabilities: ${Array.from(state.services).join(', ')}`,
        `Budget: ${state.budget}`,
        `Timeline: ${state.timeline}`,
        `Scope: ${desc}`,
      ]
        .filter(Boolean)
        .join('\n');

      eqForm.style.display = 'none';
      eqSummary.classList.add('is-visible');
      if (eqText) eqText.textContent = brief;
      if (eqMailto) eqMailto.href = `mailto:hello@twinfold.example?subject=${encodeURIComponent(`Project Enquiry from ${name}`)}&body=${encodeURIComponent(brief)}`;
      if (eqWhatsapp) eqWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(brief)}`;
      if (eqCopy) {
        eqCopy.onclick = () => {
          navigator.clipboard?.writeText(brief);
          eqCopy.textContent = 'Copied Brief ✓';
        };
      }
    });
  }
})();
