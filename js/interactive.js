(function initInteractiveUI() {
  // Analytics event hook (respects configured GA / Meta Pixel without throwing)
  window.trackEvent = function trackEvent(eventName, detail = {}) {
    if (typeof window.gtag === 'function') window.gtag('event', eventName, detail);
    if (typeof window.fbq === 'function') window.fbq('trackCustom', eventName, detail);
  };

  // Mobile Nav Drawer
  const navToggle = document.querySelector('.nav__toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // =========================================================================
  // Section 04: 6 Interactive Bento Card Demos
  // =========================================================================

  // Bento 1: Website Development — Desktop / Mobile Switcher
  const browserPreview = document.getElementById('demo-browser-frame');
  document.querySelectorAll('[data-viewport-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-viewport-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const mode = btn.getAttribute('data-viewport-mode');
      if (browserPreview) browserPreview.classList.toggle('is-mobile', mode === 'mobile');
      window.trackEvent('bento_website_toggle', { mode });
    });
  });

  // Bento 2: Smart Forms — Plain-English Lead Preview
  const fName = document.getElementById('bento-form-name');
  const fService = document.getElementById('bento-form-service');
  const fJson = document.getElementById('bento-form-json');
  function syncBentoForm() {
    if (!fName || !fService || !fJson) return;
    const valid = fName.value.trim().length >= 2;
    const contact = fName.value.trim() || '(Type a customer name above)';
    fJson.textContent = valid
      ? `✓ Enquiry Verified & Ready\nCustomer : ${contact}\nService  : ${fService.value}\nAction   : Ready for Sheet & WhatsApp`
      : `! Needs a valid customer name (at least 2 letters)`;
  }
  if (fName && fService) {
    fName.addEventListener('input', syncBentoForm);
    fService.addEventListener('change', syncBentoForm);
    syncBentoForm();
  }

  // Bento 3: Payment Integrations — Simulated Checkout Confirmation
  const simPayBtn = document.getElementById('bento-pay-btn');
  const simPayStatus = document.getElementById('bento-pay-status');
  if (simPayBtn && simPayStatus) {
    simPayBtn.addEventListener('click', () => {
      simPayBtn.disabled = true;
      simPayStatus.textContent = 'Checking payment authorization...';
      simPayStatus.style.color = '#cbd5e1';
      setTimeout(() => {
        simPayBtn.disabled = false;
        simPayStatus.textContent = '✓ Payment Confirmed · Receipt sent (demo only)';
        simPayStatus.style.color = '#4ade80';
        window.trackEvent('bento_payment_demo');
      }, 600);
    });
  }

  // Bento 4: App Connections — Route Switcher
  const apiStatus = document.getElementById('bento-api-json');
  document.querySelectorAll('[data-api-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-api-route]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const route = btn.getAttribute('data-api-route');
      if (apiStatus) {
        apiStatus.textContent =
          route === 'crm'
            ? '✓ New customer enquiry saved directly to Google Sheets & your CRM'
            : '✓ Paid order marked complete & stock updated automatically';
      }
    });
  });

  // Bento 5: Communication Integrations — WhatsApp / Email / SMS Switcher
  const commPreview = document.getElementById('bento-comm-preview');
  const commTemplates = {
    whatsapp: 'WhatsApp Sent ✓ — "Hi Aarav! Thanks for booking with us. Your confirmation is ready."',
    email: 'Email Receipt Delivered ✓ — "Thank you for your payment. Your invoice #INV-204 is attached."',
    sms: 'SMS Alert Sent ✓ — "New enquiry just arrived from your website ad! Call back now."',
  };
  document.querySelectorAll('[data-comm-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-comm-tab]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const ch = btn.getAttribute('data-comm-tab');
      if (commPreview) commPreview.textContent = commTemplates[ch] || commTemplates.whatsapp;
    });
  });

  // Bento 6: Business Automation — Trigger Simulation
  const autoBtn = document.getElementById('bento-auto-btn');
  const autoReadout = document.getElementById('bento-auto-readout');
  if (autoBtn && autoReadout) {
    autoBtn.addEventListener('click', () => {
      autoReadout.textContent = '✓ Done: Lead saved in Sheet → WhatsApp reply sent → Owner notified';
      autoReadout.style.color = '#4ade80';
    });
  }

  // =========================================================================
  // Section 05: Live 8-Node Customer Journey Simulator (Demonstration Only)
  // =========================================================================
  const runWfBtn = document.getElementById('run-workflow-btn');
  const resetWfBtn = document.getElementById('reset-workflow-btn');
  const wfNodes = Array.from(document.querySelectorAll('[data-wf-index]'));
  const wfLogPane = document.getElementById('wf-log-pane');
  const wfJsonPane = document.getElementById('wf-json-pane');
  let wfRunning = false;
  let wfTimers = [];

  const WF_PAYLOADS = [
    { name: 'Website', log: '01. Visitor lands from Meta Ad & clicks "Book Now"' },
    { name: 'Quote Form', log: '02. Customer name, phone & service details verified' },
    { name: 'Payment', log: '03. Razorpay / UPI checkout link ready (demo mode)' },
    { name: 'Auto-Sync', log: '04. Order details routed automatically to your tools' },
    { name: 'Saved Lead', log: '05. New entry added cleanly to Google Sheets & CRM' },
    { name: 'WhatsApp', log: '06. Customer receives instant WhatsApp confirmation' },
    { name: 'Email', log: '07. Branded booking summary & receipt sent to inbox' },
    { name: 'SMS Alert', log: '08. Business owner receives instant SMS alert — All Set!' },
  ];

  function resetWorkflow() {
    wfTimers.forEach(clearTimeout);
    wfTimers = [];
    wfRunning = false;
    wfNodes.forEach((n) => {
      n.classList.remove('is-running', 'is-done');
      const st = n.querySelector('.wf-node__status');
      if (st) st.textContent = 'ready';
    });
    if (runWfBtn) runWfBtn.disabled = false;
    if (wfLogPane) wfLogPane.textContent = 'Click "See Live Flow" above to watch step-by-step how every tool responds automatically.';
    if (wfJsonPane) {
      wfJsonPane.textContent = 'Customer Journey Summary\n────────────────────────\nStatus: Waiting to start\nPayments & Messages: Safe demo preview only';
    }
  }

  if (runWfBtn) {
    runWfBtn.addEventListener('click', () => {
      if (wfRunning) return;
      resetWorkflow();
      wfRunning = true;
      runWfBtn.disabled = true;
      if (wfLogPane) wfLogPane.textContent = '';
      window.trackEvent('workflow_playground_start');

      WF_PAYLOADS.forEach((step, idx) => {
        const startAt = idx * 360;
        const doneAt = startAt + 280;

        wfTimers.push(
          setTimeout(() => {
            const node = wfNodes[idx];
            if (node) {
              node.classList.add('is-running');
              const st = node.querySelector('.wf-node__status');
              if (st) st.textContent = 'working...';
            }
          }, startAt)
        );

        wfTimers.push(
          setTimeout(() => {
            const node = wfNodes[idx];
            if (node) {
              node.classList.remove('is-running');
              node.classList.add('is-done');
              const st = node.querySelector('.wf-node__status');
              if (st) st.textContent = 'done ✓';
            }
            if (wfLogPane) wfLogPane.textContent += `${step.log}\n`;
            if (wfJsonPane) {
              const isLast = idx === WF_PAYLOADS.length - 1;
              wfJsonPane.textContent =
                `Customer Journey Summary\n────────────────────────\nStep: ${idx + 1} of ${WF_PAYLOADS.length} (${step.name})\nStatus: ${isLast ? 'Everything Completed Automatically ✓' : 'Connecting next step...'}\nMode: Safe demo preview (no real charges)`;
            }
            if (idx === WF_PAYLOADS.length - 1) {
              wfRunning = false;
              runWfBtn.disabled = false;
            }
          }, doneAt)
        );
      });
    });
  }

  if (resetWfBtn) resetWfBtn.addEventListener('click', resetWorkflow);

  // =========================================================================
  // Section 07 & 12: Case Study & Legal Modal
  // =========================================================================
  const modal = document.getElementById('info-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');

  function openModal(title, bodyHtml) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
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
      const title = btn.getAttribute('data-case-title') || 'Sample Setup Preview';
      const detail = btn.getAttribute('data-case-detail') || '';
      openModal(title, `<p style="color:#5b6475;margin:0 0 12px">${detail}</p><p style="font-size:13px;font-weight:600;color:#b84a05;margin:0">Note: Sample setup showing how we connect websites, payments &amp; messaging for your business.</p>`);
    });
  });

  document.querySelectorAll('[data-legal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const kind = btn.getAttribute('data-legal');
      if (kind === 'privacy') {
        openModal('Privacy Policy', '<p style="color:#94A3B8">Enquiry details entered into this static frontend are formatted locally on your device for email or WhatsApp handoff. No third-party tracking or backend storage runs unless you explicitly configure analytics or an API endpoint.</p>');
      } else {
        openModal('Terms of Service', '<p style="color:#94A3B8">All interactive sandboxes and project examples on this homepage are demonstrations of frontend and integration capabilities. Project pricing, timelines, and deliverables are agreed per written scope.</p>');
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // =========================================================================
  // Section 10: 5-Step Project Enquiry (Frontend Validation + No Fake Submit)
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
  function setStep(n) {
    state.step = n;
    if (eqErr) eqErr.textContent = '';
    document.querySelectorAll('.form-panel').forEach((p) => {
      p.classList.toggle('is-active', Number(p.getAttribute('data-eq-panel')) === n);
    });
    document.querySelectorAll('.p5-step').forEach((bar) => {
      const idx = Number(bar.getAttribute('data-p5'));
      bar.classList.toggle('is-active', idx === n);
      bar.classList.toggle('is-done', idx < n);
    });
    if (n === 2) window.trackEvent('enquiry_started');
  }

  document.querySelectorAll('[data-eq-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.getAttribute('data-eq-next'));
      if (state.step === 4) {
        const desc = document.getElementById('eq-description')?.value.trim() || '';
        if (desc.length < 10) {
          if (eqErr) eqErr.textContent = 'Please add at least a brief 10-character project overview.';
          return;
        }
      }
      setStep(next);
    });
  });

  document.querySelectorAll('[data-eq-prev]').forEach((btn) => {
    btn.addEventListener('click', () => setStep(Number(btn.getAttribute('data-eq-prev'))));
  });

  const eqForm = document.getElementById('enquiry-form');
  const eqSummary = document.getElementById('eq-summary-box');
  const eqText = document.getElementById('eq-summary-text');
  const eqMailto = document.getElementById('eq-mailto');
  const eqWhatsapp = document.getElementById('eq-whatsapp');
  const eqCopy = document.getElementById('eq-copy');

  // Clicking any of the 9 service cards pre-selects it in Step 1 of #enquiry and scrolls smoothly
  document.querySelectorAll('.service-pill-card[data-service-target]').forEach((card) => {
    const activateCard = () => {
      const targetService = card.getAttribute('data-service-target');
      document.querySelectorAll('.service-pill-card').forEach((c) => c.classList.remove('is-picked'));
      card.classList.add('is-picked');
      if (targetService) {
        state.services.add(targetService);
        document.querySelectorAll('[data-eq-service]').forEach((btn) => {
          if (btn.getAttribute('data-eq-service') === targetService) btn.classList.add('is-selected');
        });
      }
      const enquirySection = document.getElementById('enquiry');
      if (enquirySection) enquirySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.trackEvent('service_card_select', { service: targetService });
    };
    card.addEventListener('click', activateCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard();
      }
    });
  });

  if (eqForm && eqSummary) {
    eqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const honeypot = document.getElementById('eq-company-trap')?.value;
      if (honeypot) return;

      const name = document.getElementById('eq-name')?.value.trim() || '';
      const email = document.getElementById('eq-email')?.value.trim() || '';
      const phone = document.getElementById('eq-phone')?.value.trim() || '';
      const desc = document.getElementById('eq-description')?.value.trim() || '';

      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (eqErr) eqErr.textContent = 'Please provide a valid name and work email address.';
        return;
      }

      const brief = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone/WhatsApp: ${phone}` : null,
        `Services: ${Array.from(state.services).join(', ')}`,
        `Estimated Budget: ${state.budget}`,
        `Timeline: ${state.timeline}`,
        `Project Summary: ${desc}`,
      ]
        .filter(Boolean)
        .join('\n');

      eqForm.style.display = 'none';
      eqSummary.classList.add('is-visible');
      if (eqText) eqText.textContent = brief;
      if (eqMailto) {
        eqMailto.href = `mailto:hello@twinfold.example?subject=${encodeURIComponent(`Project Enquiry from ${name}`)}&body=${encodeURIComponent(brief)}`;
      }
      if (eqWhatsapp) {
        eqWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(brief)}`;
      }
      if (eqCopy) {
        eqCopy.onclick = () => {
          navigator.clipboard?.writeText(brief);
          eqCopy.textContent = 'Copied Brief';
        };
      }
      window.trackEvent('enquiry_brief_prepared');
    });
  }
})();
