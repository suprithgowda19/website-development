(function initApp() {
  const workflowButton = document.getElementById('workflow-run');
  const workflowNodes = Array.from(document.querySelectorAll('#workflow-nodes li'));
  const workflowStatus = document.getElementById('workflow-status');
  const workflowOutput = document.getElementById('workflow-output');
  if (workflowButton && workflowStatus && workflowOutput) {
    workflowButton.addEventListener('click', async () => {
      workflowButton.disabled = true;
      workflowNodes.forEach(node => node.classList.remove('active', 'done'));
      for (const node of workflowNodes) {
        node.classList.add('active');
        workflowStatus.textContent = `Processing ${node.textContent}…`;
        await new Promise(resolve => setTimeout(resolve, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 450));
        node.classList.replace('active', 'done');
        workflowOutput.textContent = JSON.stringify({ mode: 'simulation', step: node.textContent, status: 'complete' }, null, 2);
      }
      workflowStatus.textContent = 'Simulation complete. No external services were contacted.';
      workflowButton.textContent = 'Run again ↗';
      workflowButton.disabled = false;
    });
  }
  // 1. Mobile Navigation Drawer
  const navToggle = document.querySelector('.nav__toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Subtle 3D Perspective Tilt on Capability Cards (REA acc.js pattern, fine pointer only)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.h3c__g').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = 'box-shadow 0.25s, border-color 0.2s';
        card.style.transform = `perspective(900px) rotateY(${(dx * 6).toFixed(2)}deg) rotateX(${(-dy * 6).toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform 0.35s ease, box-shadow 0.25s, border-color 0.2s';
        card.style.transform = '';
      });
    });
  }

  // 3. Sandbox Tabs
  const tabs = document.querySelectorAll('.sandbox-tab');
  const panels = document.querySelectorAll('.sandbox-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach((p) => p.classList.remove('is-active'));
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const panel = document.getElementById(`panel-${target}`);
      if (panel) panel.classList.add('is-active');
    });
  });

  // 4. Interactive Payment Gateway & Webhook Sandbox (Razorpay / PayU / Stripe)
  const payState = {
    gateway: 'Razorpay',
    method: 'UPI Intent / QR',
    amount: 55000,
    currency: 'INR',
  };

  const gwFeeRate = {
    Razorpay: '2.0% + GST (UPI 0%)',
    PayU: '2.0% + GST (Cards / NetBanking)',
    Stripe: '2.9% + 30¢ (Global USD/INR)',
  };

  const formatMoney = (amt, cur) =>
    cur === 'USD'
      ? `$${Math.round(amt / 84).toLocaleString('en-US')}`
      : `₹${amt.toLocaleString('en-IN')}`;

  function updateCheckoutSummary() {
    const cur = payState.gateway === 'Stripe' ? 'USD' : 'INR';
    payState.currency = cur;
    const gwEl = document.getElementById('sb-gw-name');
    const methodEl = document.getElementById('sb-method-name');
    const feeEl = document.getElementById('sb-fee-rate');
    const amtEl = document.getElementById('sb-amount-val');
    if (gwEl) gwEl.textContent = payState.gateway;
    if (methodEl) methodEl.textContent = payState.method;
    if (feeEl) feeEl.textContent = gwFeeRate[payState.gateway];
    if (amtEl) amtEl.textContent = formatMoney(payState.amount, cur);
  }

  document.querySelectorAll('[data-gw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-gw]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      payState.gateway = btn.getAttribute('data-gw');
      updateCheckoutSummary();
    });
  });

  document.querySelectorAll('[data-method]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-method]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      payState.method = btn.getAttribute('data-method');
      updateCheckoutSummary();
    });
  });

  document.querySelectorAll('[data-amount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-amount]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      payState.amount = Number(btn.getAttribute('data-amount'));
      updateCheckoutSummary();
    });
  });

  const runPayBtn = document.getElementById('run-payment-sim');
  const payConsole = document.getElementById('pay-console');
  const paySteps = document.querySelectorAll('[data-pay-step]');

  if (runPayBtn && payConsole) {
    runPayBtn.addEventListener('click', () => {
      runPayBtn.disabled = true;
      runPayBtn.textContent = `Processing via ${payState.gateway}...`;
      paySteps.forEach((step) => {
        step.classList.remove('is-done');
        const st = step.querySelector('.pipeline-status');
        if (st) st.textContent = 'queued';
      });

      const txId = `${payState.gateway.slice(0, 3).toLowerCase()}_live_${Math.random().toString(36).slice(2, 10)}`;
      const stages = [
        { idx: 0, status: 'verified 200 OK', delay: 280 },
        { idx: 1, status: 'sent (WhatsApp API)', delay: 620 },
        { idx: 2, status: 'delivered (PDF)', delay: 960 },
        { idx: 3, status: 'SMS + CRM synced', delay: 1280 },
      ];

      stages.forEach(({ idx, status, delay }) => {
        setTimeout(() => {
          const step = paySteps[idx];
          if (step) {
            step.classList.add('is-done');
            const st = step.querySelector('.pipeline-status');
            if (st) st.textContent = status;
          }
          if (idx === stages.length - 1) {
            runPayBtn.disabled = false;
            runPayBtn.textContent = 'Run Simulated Checkout';
            payConsole.textContent = JSON.stringify(
              {
                event: 'payment.captured',
                gateway: payState.gateway,
                method: payState.method,
                transaction_id: txId,
                amount: formatMoney(payState.amount, payState.currency),
                hmac_signature: 'verified_sha256',
                notifications: ['whatsapp_cloud_api', 'transactional_email', 'sms_alert', 'crm_webhook'],
              },
              null,
              2
            );
          }
        }, delay);
      });
    });
  }

  // 5. Automation Flow Tester (WhatsApp, Email, SMS, CRM API)
  const triggerFlowBtn = document.getElementById('trigger-api-flow');
  const apiConsole = document.getElementById('api-console');
  const apiSteps = document.querySelectorAll('[data-api-step]');
  if (triggerFlowBtn && apiConsole) {
    triggerFlowBtn.addEventListener('click', () => {
      const leadName = document.getElementById('sim-lead-name')?.value.trim() || 'Arjun Mehta';
      const channel = document.getElementById('sim-lead-channel')?.value || 'Meta Lead Ad -> 3D Website';
      triggerFlowBtn.disabled = true;
      apiSteps.forEach((s) => {
        s.classList.remove('is-done');
        const st = s.querySelector('.pipeline-status');
        if (st) st.textContent = 'pending';
      });

      const steps = [
        { idx: 0, text: '201 Created · UTM tagged', delay: 220 },
        { idx: 1, text: 'WhatsApp template sent', delay: 520 },
        { idx: 2, text: 'Email confirmation sent', delay: 820 },
        { idx: 3, text: 'SMS + Slack/CRM notified', delay: 1120 },
      ];
      steps.forEach(({ idx, text, delay }) => {
        setTimeout(() => {
          const row = apiSteps[idx];
          if (row) {
            row.classList.add('is-done');
            const st = row.querySelector('.pipeline-status');
            if (st) st.textContent = text;
          }
          if (idx === steps.length - 1) {
            triggerFlowBtn.disabled = false;
            apiConsole.textContent = JSON.stringify(
              {
                lead: leadName,
                source: channel,
                utm: { utm_source: 'meta_ads', utm_campaign: '3d_web_q4' },
                dispatched: {
                  whatsapp: 'template:welcome_quote_v2 (200)',
                  email: 'resend:project_brief_ack (200)',
                  sms: 'twilio:instant_callback_alert (200)',
                },
              },
              null,
              2
            );
          }
        }, delay);
      });
    });
  }

  // 6. Three.js + Spline Live Inspector Tab
  const modeButtons = document.querySelectorAll('[data-inspect-mode]');
  const telemetryEl = document.getElementById('webgl-telemetry');
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const mode = btn.getAttribute('data-inspect-mode');
      if (window.__h3dScene) window.__h3dScene.setMode(mode);
    });
  });

  setInterval(() => {
    if (!telemetryEl || !window.__h3dScene) return;
    const stats = window.__h3dScene.info();
    telemetryEl.textContent = `Three.js Active · ${stats.objects} meshes · ${stats.calls} draw calls · ${stats.triangles.toLocaleString()} tris · DPR ${stats.dpr} · ~${stats.fps} FPS`;
  }, 1200);

  // 7. Multi-Step Qualifying Quote Form + Meta Ads UTM Capture
  const params = new URLSearchParams(window.location.search);
  const utmData = {
    utm_source: params.get('utm_source') || 'direct_or_meta_ad',
    utm_medium: params.get('utm_medium') || 'paid_social',
    utm_campaign: params.get('utm_campaign') || 'homepage_launch',
    utm_content: params.get('utm_content') || 'hero_3d',
  };
  const utmInput = document.getElementById('quote-utm');
  if (utmInput) utmInput.value = JSON.stringify(utmData);

  let currentStep = 1;
  const selectedServices = new Set(['3D Animated Website', 'Payment Gateway (Razorpay/PayU)']);
  let selectedBudget = '₹45,000 – ₹90,000';

  document.querySelectorAll('[data-service-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-service-chip');
      if (selectedServices.has(val)) {
        if (selectedServices.size > 1) {
          selectedServices.delete(val);
          chip.classList.remove('is-selected');
        }
      } else {
        selectedServices.add(val);
        chip.classList.add('is-selected');
      }
    });
  });

  document.querySelectorAll('[data-budget-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-budget-chip]').forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      selectedBudget = chip.getAttribute('data-budget-chip');
    });
  });

  function showFormStep(step) {
    currentStep = step;
    document.querySelectorAll('.form-step').forEach((fs) => {
      fs.classList.toggle('is-active', Number(fs.getAttribute('data-step')) === step);
    });
    document.querySelectorAll('.step-pill').forEach((pill) => {
      const n = Number(pill.getAttribute('data-step-pill'));
      pill.classList.toggle('is-active', n === step);
      pill.classList.toggle('is-done', n < step);
    });
  }

  document.querySelectorAll('[data-next-step]').forEach((btn) => {
    btn.addEventListener('click', () => showFormStep(Number(btn.getAttribute('data-next-step'))));
  });
  document.querySelectorAll('[data-prev-step]').forEach((btn) => {
    btn.addEventListener('click', () => showFormStep(Number(btn.getAttribute('data-prev-step'))));
  });

  const quoteForm = document.getElementById('quote-form');
  const quoteSuccess = document.getElementById('quote-success');
  const waSummaryLink = document.getElementById('wa-summary-link');

  if (quoteForm && quoteSuccess) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!quoteForm.checkValidity()) {
        quoteForm.reportValidity();
        return;
      }

      const name = document.getElementById('lead-name').value.trim();
      const phone = document.getElementById('lead-phone').value.trim();
      const email = document.getElementById('lead-email').value.trim();
      const notes = document.getElementById('lead-notes').value.trim();
      const servicesList = Array.from(selectedServices).join(', ');

      quoteForm.style.display = 'none';
      quoteSuccess.classList.add('is-visible');
      const summaryLine = document.getElementById('quote-success-summary');
      if (summaryLine) {
        summaryLine.textContent = `Preview only — nothing was sent. ${name} (${phone} · ${email}) — ${servicesList} · Budget ${selectedBudget}.`;
      }
    });
  }
})();
