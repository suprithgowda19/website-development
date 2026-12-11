(function initTwinfoldInteractions() {
  // 1. Mobile Full-Screen Navigation Drawer
  const navToggle = document.querySelector('.nav__toggle');
  const drawer = document.getElementById('mobile-drawer');
  const setDrawer = (open) => {
    if (!navToggle || !drawer) return;
    drawer.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
  };
  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => {
      setDrawer(!drawer.classList.contains('is-open'));
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  // =========================================================================
  // 2. Section 04: 7 Bespoke Capability Demonstrations
  // =========================================================================

  // 01. Website Development — Progressive Assembly Stages
  const siteAssembler = document.getElementById('site-assembler');
  const webBadge = document.getElementById('web-build-badge');
  const WEB_LABELS = {
    1: 'STAGE 01 · STRUCTURE',
    2: 'STAGE 02 · BRAND TYPOGRAPHY',
    3: 'STAGE 03 · CONNECTED & LIVE',
  };
  document.querySelectorAll('[data-web-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = btn.getAttribute('data-web-step');
      document.querySelectorAll('[data-web-step]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (siteAssembler) siteAssembler.setAttribute('data-build-step', step);
      if (webBadge) webBadge.textContent = WEB_LABELS[step] || WEB_LABELS[1];
    });
  });

  // 02. Payment Integration — Animated Checkout Rail Simulation
  const payBtn = document.getElementById('pay-rail-btn');
  const payStatus = document.getElementById('pay-rail-status');
  const spark1 = document.getElementById('pay-spark-1');
  const spark2 = document.getElementById('pay-spark-2');
  const payNodes = Array.from(document.querySelectorAll('[data-pay-node]'));
  let payBusy = false;

  if (payBtn && payStatus) {
    payBtn.addEventListener('click', () => {
      if (payBusy) return;
      payBusy = true;
      payBtn.disabled = true;
      payNodes.forEach((n, idx) => n.classList.toggle('is-done', idx === 0));
      [spark1, spark2].forEach((s) => s && s.classList.remove('is-firing'));
      void payBtn.offsetWidth;

      payStatus.textContent = 'Step 1/2: Authorizing UPI / Card token...';
      payStatus.style.color = '#38bdf8';
      if (spark1) spark1.classList.add('is-firing');

      setTimeout(() => {
        if (payNodes[1]) payNodes[1].classList.add('is-done');
        payStatus.textContent = 'Step 2/2: Settling ledger & generating receipt...';
        if (spark2) spark2.classList.add('is-firing');
      }, 520);

      setTimeout(() => {
        if (payNodes[2]) payNodes[2].classList.add('is-done');
        payStatus.textContent = '✓ Settled ₹24,000 · Instant Receipt Triggered (Simulated)';
        payStatus.style.color = '#22c55e';
        payBtn.disabled = false;
        payBusy = false;
      }, 1060);
    });
  }

  // 03. Dynamic Forms — Live Input-to-Record Transformer
  const capName = document.getElementById('cap-form-name');
  const capScope = document.getElementById('cap-form-scope');
  const outClient = document.getElementById('out-client');
  const outScope = document.getElementById('out-scope');
  const outStatus = document.getElementById('out-status');
  function syncFormTransform() {
    if (!capName || !capScope) return;
    const val = capName.value.trim();
    const ok = val.length >= 2;
    if (outClient) outClient.textContent = val || 'Waiting for name...';
    if (outScope) outScope.textContent = capScope.value;
    if (outStatus) {
      outStatus.textContent = ok ? 'Verified · Priority Lead' : 'Needs min 2 characters';
      outStatus.style.color = ok ? '#22c55e' : '#f37021';
    }
  }
  if (capName && capScope) {
    capName.addEventListener('input', syncFormTransform);
    capScope.addEventListener('change', syncFormTransform);
  }

  // 04. API Integrations — Dual System Bridge Switcher
  const apiLog = document.getElementById('api-bridge-log');
  document.querySelectorAll('[data-api-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-api-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const mode = btn.getAttribute('data-api-mode');
      if (apiLog) {
        apiLog.textContent =
          mode === 'order'
            ? '✓ Webhook simulated: Order synced to CRM & stock ledger'
            : '✓ Stock delta published: Storefront inventory updated live';
      }
    });
  });

  // 05. Communication Integration — Unified WhatsApp, Email & SMS Dispatcher
  const commsBtn = document.getElementById('comms-dispatch-btn');
  const commsLanes = Array.from(document.querySelectorAll('.comms-lane'));
  let commsTimers = [];
  if (commsBtn && commsLanes.length) {
    commsBtn.addEventListener('click', () => {
      commsTimers.forEach(clearTimeout);
      commsTimers = [];
      commsLanes.forEach((l) => l.classList.remove('is-active'));
      commsLanes.forEach((lane, idx) => {
        commsTimers.push(
          setTimeout(() => {
            lane.classList.add('is-active');
          }, idx * 280)
        );
      });
    });
  }

  // 06. Business Automation — Chaos to Clarity Transformation
  const autoMorph = document.getElementById('auto-morph');
  document.querySelectorAll('[data-auto-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-auto-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (autoMorph) autoMorph.setAttribute('data-state', btn.getAttribute('data-auto-mode'));
    });
  });

  // 07. Custom Applications — Executive Console View Switcher
  const appBody = document.getElementById('app-console-body');
  document.querySelectorAll('[data-app-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-app-view]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const view = btn.getAttribute('data-app-view');
      if (!appBody) return;
      if (view === 'ops') {
        appBody.innerHTML = `
          <div class="app-kpis">
            <div><span>Active Pipelines</span><strong>14</strong></div>
            <div><span>Sync Uptime</span><strong>99.9%</strong></div>
            <div><span>Auto Replies</span><strong>Live</strong></div>
          </div>
          <svg class="app-sparkline" viewBox="0 0 320 64" aria-hidden="true">
            <path d="M4 52 C42 48, 68 22, 108 32 C148 42, 184 12, 232 18 C268 22, 290 8, 316 10" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="316" cy="10" r="4" fill="#f37021"/>
          </svg>`;
      } else {
        appBody.innerHTML = `
          <div class="app-kpis">
            <div><span>Service Zones</span><strong>18 Cities</strong></div>
            <div><span>Dispatch Rule</span><strong>Auto-Geo</strong></div>
            <div><span>Active Portals</span><strong>3 Teams</strong></div>
          </div>
          <svg class="app-sparkline" viewBox="0 0 320 64" aria-hidden="true">
            <path d="M8 46 L78 24 L152 38 L224 14 L310 26" fill="none" stroke="#f37021" stroke-width="2.2" stroke-dasharray="5 4"/>
            <circle cx="78" cy="24" r="4.5" fill="#38bdf8"/>
            <circle cx="224" cy="14" r="4.5" fill="#22c55e"/>
          </svg>`;
      }
    });
  });

  // =========================================================================
  // 3. Section 05: Signature Interactive Ecosystem Lab
  // =========================================================================
  const ecoNodes = Array.from(document.querySelectorAll('.eco-node'));
  const ecoRunBtn = document.getElementById('eco-run-btn');
  const ecoReplayBtn = document.getElementById('eco-replay-btn');
  const ecoProg = document.getElementById('eco-progress-text');
  const ecoLog = document.getElementById('eco-log-feed');
  const ecoLeadVal = document.getElementById('eco-lead-val');
  const ecoPayVal = document.getElementById('eco-pay-val');
  const ecoDashVal = document.getElementById('eco-dash-val');

  const ECO_STEPS = [
    {
      log: '[01] Customer submits project form -> Verified fields structured cleanly.',
      lead: 'Pending creation...',
      pay: 'Unpaid (Demo)',
      dash: '1 Pending Input',
    },
    {
      log: '[02] Lead #TF-409 created -> Client record & priority tag saved automatically.',
      lead: 'Lead #TF-409 Created',
      pay: 'Payment Link Ready',
      dash: '2 Records Synced',
    },
    {
      log: '[03] Payment processed -> ₹24,000 gateway simulation verified & authorized.',
      lead: 'Lead #TF-409 Qualified',
      pay: 'Paid · Verified (Demo)',
      dash: 'Revenue Logged (Demo)',
    },
    {
      log: '[04] Confirmation delivered -> WhatsApp receipt, Invoice Email & Team SMS dispatched.',
      lead: 'Client Notified',
      pay: 'Receipt Dispatched',
      dash: '3 Messages Sent',
    },
    {
      log: '[05] Dashboard updated -> Executive metrics & operations view reflect connected state.',
      lead: 'Active Onboarding',
      pay: 'Settled (Demo)',
      dash: 'All Systems Synced ✓',
    },
  ];

  let ecoTimers = [];
  let ecoRunning = false;

  function resetEco() {
    ecoTimers.forEach(clearTimeout);
    ecoTimers = [];
    ecoRunning = false;
    ecoNodes.forEach((n) => {
      n.classList.remove('is-running', 'is-done');
      const st = n.querySelector('.eco-node__state');
      if (st) st.textContent = 'standby';
    });
    if (ecoProg) ecoProg.textContent = 'Stage 0 / 5 Ready';
    if (ecoLog) ecoLog.innerHTML = 'Click <strong>Trigger Workflow</strong> above or tap any stage to inspect live event payloads.';
    if (ecoLeadVal) ecoLeadVal.textContent = 'Waiting for form...';
    if (ecoPayVal) ecoPayVal.textContent = 'Unpaid (Demo)';
    if (ecoDashVal) ecoDashVal.textContent = '0 Active Events';
    if (ecoRunBtn) ecoRunBtn.disabled = false;
  }

  function applyEcoStep(idx) {
    ecoNodes.forEach((n, i) => {
      n.classList.remove('is-running');
      const st = n.querySelector('.eco-node__state');
      if (i <= idx) {
        n.classList.add('is-done');
        if (st) st.textContent = 'completed ✓';
      } else {
        n.classList.remove('is-done');
        if (st) st.textContent = 'standby';
      }
    });
    const info = ECO_STEPS[idx];
    if (ecoProg) ecoProg.textContent = `Stage ${idx + 1} / 5 Complete`;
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

      ECO_STEPS.forEach((step, idx) => {
        const startAt = idx * 650;
        ecoTimers.push(
          setTimeout(() => {
            const node = ecoNodes[idx];
            if (node) {
              node.classList.add('is-running');
              const st = node.querySelector('.eco-node__state');
              if (st) st.textContent = 'processing...';
            }
            if (ecoProg) ecoProg.textContent = `Running Stage ${idx + 1} / 5...`;
          }, startAt)
        );
        ecoTimers.push(
          setTimeout(() => {
            applyEcoStep(idx);
            if (idx === ECO_STEPS.length - 1) {
              ecoRunning = false;
              ecoRunBtn.disabled = false;
            }
          }, startAt + 480)
        );
      });
    });
  }

  if (ecoReplayBtn) ecoReplayBtn.addEventListener('click', resetEco);
  ecoNodes.forEach((node) => {
    node.addEventListener('click', () => {
      if (ecoRunning) return;
      const idx = Number(node.getAttribute('data-eco-step'));
      applyEcoStep(idx);
    });
  });

  // =========================================================================
  // 4. Case Study & Legal Modal
  // =========================================================================
  const modal = document.getElementById('info-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  function openModal(title, html) {
    if (!modal) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-case-study]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const title = btn.getAttribute('data-case-title') || 'Architecture Overview';
      const detail = btn.getAttribute('data-case-detail') || '';
      openModal(
        title,
        `<p style="color:#cbd5e1;margin:0 0 14px">${detail}</p><p style="font-family:var(--font-mono);font-size:11.5px;color:#f37021;margin:0">Note: Clear demonstration architecture prepared to illustrate capability.</p>`
      );
    });
  });

  document.querySelectorAll('[data-legal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const kind = btn.getAttribute('data-legal');
      if (kind === 'privacy') {
        openModal('Privacy Policy', '<p style="color:#cbd5e1">This static studio showcase prepares project enquiry briefs strictly in your browser for direct Email or WhatsApp handoff. No personal details are transmitted automatically by a backend server.</p>');
      } else {
        openModal('Terms of Use', '<p style="color:#cbd5e1">All workflows, payment simulations, and system consoles displayed on Twinfold Studio are interactive demonstrations of architectural capabilities. Final scopes and timelines are agreed directly per client brief.</p>');
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  // =========================================================================
  // 5. Preserved 5-Step Project Enquiry Builder (Static Handoff Only)
  // =========================================================================
  const state = {
    step: 1,
    services: new Set(['Custom Website Development', 'Payment Gateway Integrations']),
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
  if (focusEnquiryBtn) {
    focusEnquiryBtn.addEventListener('click', () => setEnquiryStep(1));
  }

  if (eqForm && eqSummary) {
    eqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (document.getElementById('eq-company-trap')?.value) return;

      const name = document.getElementById('eq-name')?.value.trim() || '';
      const email = document.getElementById('eq-email')?.value.trim() || '';
      const phone = document.getElementById('eq-phone')?.value.trim() || '';
      const desc = document.getElementById('eq-description')?.value.trim() || '';

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (eqErr) eqErr.textContent = 'Please provide a valid name and work email address.';
        return;
      }

      const brief = [
        `Twinfold Studio Brief`,
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone / WhatsApp: ${phone}` : null,
        `Capabilities: ${Array.from(state.services).join(', ')}`,
        `Estimated Investment: ${state.budget}`,
        `Target Timeline: ${state.timeline}`,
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
