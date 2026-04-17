/* ================================================================
   PRECISION WINDOW CLEANING — calculator.js
   Three-tab price estimator with real-time line items + Resend email
   ================================================================ */

'use strict';

// ----------------------------------------------------------------
// PRICING CONSTANTS
// ----------------------------------------------------------------
const PRICING = {
  window: {
    ratePerWindow: 7.50,
    minimum: 80,
    storyMultipliers: { '1': 1.0, '2': 1.4, '3': 1.9 },
    interiorPct: 0.40,
    screenFlat: 25,
  },
  gutter: {
    sizes: {
      small:     { label: 'Small (up to 1,200 sqft)',    base: 110 },
      medium:    { label: 'Medium (1,200–2,000 sqft)',   base: 155 },
      large:     { label: 'Large (2,000–3,000 sqft)',    base: 215 },
      verylarge: { label: 'Very Large (3,000+ sqft)',    base: 280 },
    },
    storyMultipliers: { '1': 1.0, '2': 1.5, '3': 2.0 },
    guardRemovalFlat: 45,
  },
  pressure: {
    surfaces: {
      driveway: { label: 'Driveway',    rate: 0.14, min: 80  },
      deck:     { label: 'Deck/Patio',  rate: 0.19, min: 90  },
      siding:   { label: 'House Siding',rate: 0.22, min: 100 },
      fence:    { label: 'Fence',       rate: 0.17, min: 85  },
    },
    softWashPct: 0.20,
    sealantFlat: 60,
  },
};

// ----------------------------------------------------------------
// HELPERS
// ----------------------------------------------------------------
const fmt = (n) => '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ----------------------------------------------------------------
// CALCULATION ENGINES
// ----------------------------------------------------------------
function calcWindow() {
  const count    = Math.max(1, parseInt(document.getElementById('w-count').value, 10) || 1);
  const stories  = document.getElementById('w-stories').value;
  const interior = document.getElementById('w-interior').checked;
  const screens  = document.getElementById('w-screens').checked;

  const { ratePerWindow, minimum, storyMultipliers, interiorPct, screenFlat } = PRICING.window;
  const multiplier = storyMultipliers[stories] || 1.0;
  const rawBase    = count * ratePerWindow * multiplier;
  const base       = Math.max(rawBase, minimum);
  const minApplied = rawBase < minimum;

  const items = [];

  if (minApplied) {
    items.push({
      label:  `${count} window${count !== 1 ? 's' : ''} × $${ratePerWindow.toFixed(2)}${stories !== '1' ? ` × ${multiplier}x (${stories}-story)` : ''}`,
      amount: fmt(rawBase),
      raw:    rawBase,
      type:   'base-raw',
    });
    items.push({
      label:  `Minimum charge applied`,
      amount: fmt(minimum),
      raw:    minimum,
      type:   'min',
    });
  } else {
    items.push({
      label:  `${count} window${count !== 1 ? 's' : ''} × $${ratePerWindow.toFixed(2)}${stories !== '1' ? ` × ${multiplier}x (${stories}-story)` : ''}`,
      amount: fmt(base),
      raw:    base,
      type:   'base',
    });
  }

  let runningTotal = base;

  if (interior) {
    const cost = base * interiorPct;
    runningTotal += cost;
    items.push({ label: 'Interior window cleaning (+40%)', amount: fmt(cost), raw: cost, type: 'add' });
  }
  if (screens) {
    runningTotal += screenFlat;
    items.push({ label: 'Screen cleaning (flat fee)', amount: fmt(screenFlat), raw: screenFlat, type: 'add' });
  }

  return { items, total: runningTotal };
}

function calcGutter() {
  const size        = document.getElementById('g-size').value;
  const stories     = document.getElementById('g-stories').value;
  const guardRemoval = document.getElementById('g-guards').checked;

  const { sizes, storyMultipliers, guardRemovalFlat } = PRICING.gutter;
  const sizeData   = sizes[size] || sizes.medium;
  const multiplier = storyMultipliers[stories] || 1.0;
  const base       = sizeData.base;
  const storyAdd   = base * (multiplier - 1);

  const items = [];
  items.push({ label: `${sizeData.label} — base price`, amount: fmt(base), raw: base, type: 'base' });

  let runningTotal = base;

  if (multiplier > 1) {
    runningTotal += storyAdd;
    items.push({ label: `${stories}-story multiplier (×${multiplier})`, amount: fmt(storyAdd), raw: storyAdd, type: 'add' });
  }
  if (guardRemoval) {
    runningTotal += guardRemovalFlat;
    items.push({ label: 'Gutter guard removal', amount: fmt(guardRemovalFlat), raw: guardRemovalFlat, type: 'add' });
  }

  return { items, total: runningTotal };
}

function calcPressure() {
  const surface  = document.getElementById('p-surface').value;
  const sqft     = Math.max(1, parseInt(document.getElementById('p-sqft').value, 10) || 0);
  const softWash = document.getElementById('p-softwash').checked;
  const sealant  = document.getElementById('p-sealant').checked;

  const { surfaces, softWashPct, sealantFlat } = PRICING.pressure;
  const surf    = surfaces[surface] || surfaces.driveway;
  const rawBase = sqft * surf.rate;
  const base    = Math.max(rawBase, surf.min);
  const minApplied = rawBase < surf.min;

  const items = [];

  if (minApplied) {
    items.push({ label: `${sqft.toLocaleString()} sqft × $${surf.rate.toFixed(2)}/sqft (${surf.label})`, amount: fmt(rawBase), raw: rawBase, type: 'base-raw' });
    items.push({ label: 'Minimum charge applied', amount: fmt(surf.min), raw: surf.min, type: 'min' });
  } else {
    items.push({ label: `${sqft.toLocaleString()} sqft × $${surf.rate.toFixed(2)}/sqft (${surf.label})`, amount: fmt(base), raw: base, type: 'base' });
  }

  let runningTotal = base;

  if (softWash) {
    const cost = base * softWashPct;
    runningTotal += cost;
    items.push({ label: 'Soft-wash treatment (+20%)', amount: fmt(cost), raw: cost, type: 'add' });
  }
  if (sealant) {
    runningTotal += sealantFlat;
    items.push({ label: 'Surface sealant application', amount: fmt(sealantFlat), raw: sealantFlat, type: 'add' });
  }

  return { items, total: runningTotal };
}

// ----------------------------------------------------------------
// RENDER BREAKDOWN
// ----------------------------------------------------------------
function getActiveTab() {
  const active = document.querySelector('.calc-tab.active');
  return active ? active.dataset.tab : 'window';
}

function getServiceName(tab) {
  return { window: 'Window Cleaning', gutter: 'Gutter Cleaning', pressure: 'Pressure Washing' }[tab];
}

function renderBreakdown() {
  const tab = getActiveTab();
  const calc = { window: calcWindow, gutter: calcGutter, pressure: calcPressure }[tab];
  const { items, total } = calc();

  // Service label
  document.getElementById('result-service').textContent = getServiceName(tab);

  // Line items
  const list = document.getElementById('line-items');
  list.innerHTML = items.map(item => {
    const typeClass = item.type === 'add' ? 'item-add' : item.type === 'min' ? 'item-min' : '';
    // Strike through the raw base if minimum was applied
    const amountHtml = item.type === 'base-raw'
      ? `<span class="item-amount" style="text-decoration:line-through;opacity:0.45;">${item.amount}</span>`
      : `<span class="item-amount">${item.amount}</span>`;
    return `<li class="calc-line-item ${typeClass}"><span class="item-label">${item.label}</span>${amountHtml}</li>`;
  }).join('');

  // Total
  document.getElementById('result-total').textContent = fmt(total);

  // Store for email submission
  window._calcState = { tab, items, total, service: getServiceName(tab) };
}

// ----------------------------------------------------------------
// TAB SWITCHING
// ----------------------------------------------------------------
function initTabs() {
  document.querySelectorAll('.calc-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.calc-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.calc-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
      closeGate();
      renderBreakdown();
    });
  });
}

// ----------------------------------------------------------------
// LIVE INPUT LISTENERS
// ----------------------------------------------------------------
function initInputListeners() {
  const ids = [
    'w-count','w-stories','w-interior','w-screens',
    'g-size','g-stories','g-guards',
    'p-surface','p-sqft','p-softwash','p-sealant',
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', renderBreakdown);
    el.addEventListener('change', renderBreakdown);
  });
}

// ----------------------------------------------------------------
// LEAD CAPTURE GATE
// ----------------------------------------------------------------
function openGate() {
  document.getElementById('calc-gate').classList.add('open');
  document.getElementById('gate-name').focus();
  document.getElementById('email-btn-text').textContent = '↑ Fill in your details above';
  document.getElementById('email-btn').disabled = true;
}

function closeGate() {
  const gate = document.getElementById('calc-gate');
  gate.classList.remove('open');
  document.getElementById('email-btn-text').textContent = 'Email Me This Quote';
  document.getElementById('email-btn').disabled = false;
  document.getElementById('calc-success').classList.remove('show');
  document.getElementById('calc-error').classList.remove('show');
  const gateForm = document.getElementById('gate-form');
  gateForm.style.display = '';
  gateForm.reset();
  const submitBtn = document.getElementById('gate-submit');
  submitBtn.textContent = 'Send Quote to My Email';
  submitBtn.disabled = false;
}

function initGate() {
  document.getElementById('email-btn').addEventListener('click', openGate);

  document.getElementById('gate-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name  = document.getElementById('gate-name').value.trim();
    const email = document.getElementById('gate-email').value.trim();
    const phone = document.getElementById('gate-phone').value.trim();

    if (!name || !email || !phone) return;

    const submitBtn = document.getElementById('gate-submit');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    const { items, total, service } = window._calcState;

    // Format line items for API (omit the struck-through raw row)
    const emailItems = items
      .filter(i => i.type !== 'base-raw')
      .map(i => ({ label: i.label, amount: i.amount }));

    try {
      const res = await fetch('/api/send-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, phone, service,
          lineItems: emailItems,
          total: fmt(total),
        }),
      });

      if (!res.ok) throw new Error('API error');

      // Success
      document.getElementById('gate-form').style.display = 'none';
      document.getElementById('calc-success').classList.add('show');

    } catch {
      document.getElementById('calc-error').classList.add('show');
      submitBtn.textContent = 'Send Quote to My Email';
      submitBtn.disabled = false;
    }
  });
}

// ----------------------------------------------------------------
// INIT
// ----------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initInputListeners();
  initGate();
  renderBreakdown(); // initial render
});
