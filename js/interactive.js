(function initTwinfoldStudio() {
  // 1. Mobile Full-Screen Editorial Drawer
  const navToggle = document.querySelector('.nav__toggle');
  const drawer = document.getElementById('mobile-drawer');
  const setDrawer = (open) => {
    if (!navToggle || !drawer) return;
    drawer.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
  };
  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  // =========================================================================
  // 2. Section 03: Consolidated Experimental Services Stage (7 Capabilities)
  // =========================================================================
  const stageCode = document.getElementById('exp-stage-code');
  const stageTitle = document.getElementById('exp-stage-title');
  const stageViewport = document.getElementById('exp-stage-viewport');
  const stageSummary = document.getElementById('exp-stage-summary');
  const svcRows = Array.from(document.querySelectorAll('[data-svc]'));

  const CAPABILITIES = {
    website: {
      code: 'CAPABILITY 01 / 07',
      title: 'Website Development',
      summary: 'Editorial web architecture progressively assembling clean structure, responsive typography, and custom interactive motion.',
      render(root) {
        let step = 2;
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${step === 1 ? 'is-active' : ''}" data-ws="1">1. Structure</button>
              <button type="button" class="stage-tab ${step === 2 ? 'is-active' : ''}" data-ws="2">2. Typography</button>
              <button type="button" class="stage-tab ${step === 3 ? 'is-active' : ''}" data-ws="3">3. Connected Live</button>
            </div>
            <div class="stage-wireframe">
              <div class="sw-bar" style="width:${step === 1 ? '45%' : '82%'};background:${step >= 2 ? 'var(--ink-light)' : ''}"></div>
              <div class="sw-bar" style="width:${step >= 2 ? '58%' : '35%'}"></div>
              <div class="sw-grid">
                <div class="sw-box ${step >= 2 ? 'is-lit' : ''}">${step === 1 ? 'GRID FRAME' : step === 2 ? 'TYPOGRAPHY SYSTEM' : 'LIVE STOREFRONT READY'}</div>
                <div class="sw-box ${step === 3 ? 'is-lit' : ''}">${step === 3 ? '3D CORE ACTIVE' : 'MEDIA SLOT'}</div>
              </div>
            </div>`;
          root.querySelectorAll('[data-ws]').forEach((b) => {
            b.addEventListener('click', () => {
              step = Number(b.getAttribute('data-ws'));
              draw();
            });
          });
        };
        draw();
      },
    },
    payments: {
      code: 'CAPABILITY 02 / 07',
      title: 'Payment Integration',
      summary: 'Seamless checkout orchestration across Razorpay, PayU, Stripe, PayPal, and UPI with instant receipt dispatch.',
      render(root) {
        let stage = 0;
        const labels = ['Idle — Test ₹24,000 Demo Flow', 'Authorizing Payment Token...', '✓ Settled ₹24,000 · Receipt Ready (Simulated)'];
        const draw = () => {
          root.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:22px;font-weight:500">&#8377;24,000</strong>
              <button type="button" class="btn btn--gold btn--sm" id="exp-pay-run">${stage === 1 ? 'Settling...' : 'Run Payment'}</button>
            </div>
            <div class="stage-rail">
              <span class="sr-node is-on">UPI / Card</span>
              <span class="sr-wire"></span>
              <span class="sr-node ${stage >= 1 ? 'is-on' : ''}">Gateway</span>
              <span class="sr-wire"></span>
              <span class="sr-node ${stage === 2 ? 'is-on' : ''}">Settled</span>
            </div>
            <span class="mono-label" style="color:${stage === 2 ? 'var(--gold-bright)' : 'var(--ink-light-muted)'}">${labels[stage]}</span>`;
          const btn = root.querySelector('#exp-pay-run');
          if (btn) {
            btn.addEventListener('click', () => {
              stage = 1;
              draw();
              setTimeout(() => { stage = 2; draw(); }, 580);
            });
          }
        };
        draw();
      },
    },
    forms: {
      code: 'CAPABILITY 03 / 07',
      title: 'Dynamic Forms',
      summary: 'Interactive intake wizards, conditional pricing inputs, and validation pipelines converting input into clean business records.',
      render(root) {
        root.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <input class="stage-input" id="exp-fm-name" type="text" value="Aarav Nair" aria-label="Demo client name">
            <select class="stage-input" id="exp-fm-type" aria-label="Demo project type">
              <option>Custom Site + Payments</option>
              <option>Automation Workflow</option>
              <option>Operations Portal</option>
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
      code: 'CAPABILITY 04 / 07',
      title: 'API Integrations',
      summary: 'Connect storefronts directly to CRMs, inventory ledgers, billing tools, and third-party services through clean event sync.',
      render(root) {
        let mode = 'order';
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${mode === 'order' ? 'is-active' : ''}" data-ap="order">Order Event</button>
              <button type="button" class="stage-tab ${mode === 'stock' ? 'is-active' : ''}" data-ap="stock">Stock Delta</button>
            </div>
            <div class="stage-rail">
              <span class="sr-node is-on">Website</span>
              <span class="sr-wire"></span>
              <span class="sr-node is-on">API Bridge</span>
              <span class="sr-wire"></span>
              <span class="sr-node is-on">CRM &amp; ERP</span>
            </div>
            <span class="mono-label" style="color:var(--gold-bright)">${mode === 'order' ? '✓ Paid order record synchronized cleanly (Demo)' : '✓ Inventory count reconciled across storefronts (Demo)'}</span>`;
          root.querySelectorAll('[data-ap]').forEach((b) => {
            b.addEventListener('click', () => { mode = b.getAttribute('data-ap'); draw(); });
          });
        };
        draw();
      },
    },
    comms: {
      code: 'CAPABILITY 05 / 07',
      title: 'Communication Integration',
      summary: 'Unified WhatsApp confirmations, formatted email invoices, and team SMS lead alerts triggered automatically from one event.',
      render(root) {
        let ch = 'WhatsApp';
        const copy = {
          WhatsApp: '"Hi Aarav, your booking #TF-409 is confirmed. Payment link & schedule enclosed."',
          Email: 'Subject: Booking Confirmation & Tax Invoice #INV-209 · Status: Dispatched',
          SMS: 'Studio Alert: Verified priority lead submitted on Website (Demo)',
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
      code: 'CAPABILITY 06 / 07',
      title: 'Business Automation',
      summary: 'Collapse manual CSV exports, delayed follow-ups, and fragmented spreadsheets into streamlined hands-free pipelines.',
      render(root) {
        let auto = true;
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${!auto ? 'is-active' : ''}" data-au="0">Manual Tasks</button>
              <button type="button" class="stage-tab ${auto ? 'is-active' : ''}" data-au="1">Automated Flow</button>
            </div>
            <div class="stage-record">${auto ? 'Form Capture → CRM Sync → Payment Link → WhatsApp Receipt (0 Manual Touchpoints)' : 'Manual Spreadsheet Copy · Delayed Email · Missed Reminder · Separate Billing'}</div>`;
          root.querySelectorAll('[data-au]').forEach((b) => {
            b.addEventListener('click', () => { auto = b.getAttribute('data-au') === '1'; draw(); });
          });
        };
        draw();
      },
    },
    apps: {
      code: 'CAPABILITY 07 / 07',
      title: 'Custom Applications',
      summary: 'Tailor-made client portals, operations dashboards, booking consoles, and geospatial service trackers designed around your team.',
      render(root) {
        let tab = 'ops';
        const draw = () => {
          root.innerHTML = `
            <div class="stage-tabs">
              <button type="button" class="stage-tab ${tab === 'ops' ? 'is-active' : ''}" data-apv="ops">Operations View</button>
              <button type="button" class="stage-tab ${tab === 'geo' ? 'is-active' : ''}" data-apv="geo">Service Zones</button>
            </div>
            <div class="stage-record">${tab === 'ops' ? 'Active Portals: 3 · Sync Latency: Real-Time · Role Permissions: Enforced' : 'Coverage Rules: 18 Regions Mapped · Auto-Dispatch: Active'}</div>`;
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
    });
    if (stageCode) stageCode.textContent = cap.code;
    if (stageTitle) stageTitle.textContent = cap.title;
    if (stageSummary) stageSummary.textContent = cap.summary;
    if (stageViewport) cap.render(stageViewport);
  }

  svcRows.forEach((row) => {
    row.addEventListener('click', () => selectService(row.getAttribute('data-svc')));
    row.addEventListener('mouseenter', () => selectService(row.getAttribute('data-svc')));
  });
  selectService('website');

  // =========================================================================
  // 3. Section 05: Consolidated Interactive Ecosystem ("See everything work together.")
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

  const ECO_STEPS = [
    { log: '[01] Customer submits form -> Validated intent captured cleanly.', lead: 'Drafting #TF-409', pay: 'Pending', dash: '1 New Input' },
    { log: '[02] Lead created -> CRM entry #TF-409 stored & routed.', lead: 'Lead #TF-409 Saved', pay: 'Checkout Ready', dash: 'Lead Active' },
    { log: '[03] Payment processed -> Gateway verification settled (Demo).', lead: 'Lead #TF-409 Paid', pay: 'Settled (Demo)', dash: 'Revenue Logged' },
    { log: '[04] Confirmation delivered -> WhatsApp, Email & Team SMS sent.', lead: 'Client Confirmed', pay: 'Receipt Sent', dash: '3 Dispatches Sent' },
    { log: '[05] Dashboard updated -> Live metrics reflect unified completion.', lead: 'Onboarded ✓', pay: 'Verified (Demo)', dash: 'All Systems Connected ✓' },
  ];

  let ecoTimers = [];
  let ecoRunning = false;

  function resetEco() {
    ecoTimers.forEach(clearTimeout);
    ecoTimers = [];
    ecoRunning = false;
    ecoNodes.forEach((n) => n.classList.remove('is-running', 'is-done'));
    if (reactorLine) reactorLine.style.strokeDashoffset = '840';
    if (ecoProg) ecoProg.textContent = 'STANDBY · SIMULATED FLOW';
    if (ecoLog) ecoLog.innerHTML = 'Press <strong>Run Connected Flow</strong> or click any stage to trace live data.';
    if (ecoLeadVal) ecoLeadVal.textContent = 'Awaiting submission';
    if (ecoPayVal) ecoPayVal.textContent = 'Pending';
    if (ecoDashVal) ecoDashVal.textContent = 'Standby';
    if (ecoRunBtn) ecoRunBtn.disabled = false;
  }

  function applyEcoStep(idx) {
    ecoNodes.forEach((n, i) => {
      n.classList.remove('is-running');
      n.classList.toggle('is-done', i <= idx);
    });
    if (reactorLine) {
      const pct = (idx + 1) / ECO_STEPS.length;
      reactorLine.style.strokeDashoffset = String(Math.round(840 * (1 - pct)));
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
        const t0 = idx * 620;
        ecoTimers.push(setTimeout(() => {
          if (ecoNodes[idx]) ecoNodes[idx].classList.add('is-running');
          if (ecoProg) ecoProg.textContent = `RUNNING STAGE 0${idx + 1} / 05...`;
        }, t0));
        ecoTimers.push(setTimeout(() => {
          applyEcoStep(idx);
          if (idx === ECO_STEPS.length - 1) {
            ecoRunning = false;
            ecoRunBtn.disabled = false;
          }
        }, t0 + 440));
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
      openModal(
        btn.getAttribute('data-case-title') || 'Architecture Overview',
        `<p style="color:#d4d4d8;margin:0 0 14px">${btn.getAttribute('data-case-detail') || ''}</p><p style="font-family:var(--font-mono);font-size:11px;color:var(--gold);margin:0">Demonstration architecture prepared to illustrate studio capabilities.</p>`
      );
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
