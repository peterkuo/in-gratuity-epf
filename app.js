'use strict';

const el = id => document.getElementById(id);
const storageKey = 'in-gratuity-epf.language';
const stateKey = 'in-gratuity-epf.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  basicDA: 50000,
  serviceYears: 5,
  serviceMonths: 7,
  existingEpf: 350000,
  projectYears: 10,
  salaryGrowthPct: 5,
  gratuityMode: 'covered',
  epfMode: 'full',
  inspectYear: 10
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatInr(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

function formatCompactInr(amount) {
  const n = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';
  if (n >= 10000000) return sign + '₹' + (n / 10000000).toFixed(2) + ' Cr';
  if (n >= 100000) return sign + '₹' + (n / 100000).toFixed(2) + ' L';
  if (n >= 1000) return sign + '₹' + (n / 1000).toFixed(1) + 'k';
  return sign + '₹' + Math.round(n);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'in-gratuity-epf', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function formatAxisLabel(val) {
  if (val === 0) return '0';
  if (val >= 10000000) return (val / 10000000).toFixed(val % 10000000 === 0 ? 0 : 1) + 'Cr';
  if (val >= 100000) return (val / 100000).toFixed(val % 100000 === 0 ? 0 : 1) + 'L';
  return Math.round(val / 1000) + 'k';
}

function renderChart(result) {
  const svg = el('growthSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 20, right: 20, bottom: 28, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { series } = result.epf;
  const maxYear = Math.max(1, result.config.projectYears);
  const rawMax = Math.max(100000, ...series.map(p => Math.max(p.balance, p.gratuity)));
  const maxY = rawMax * 1.1;

  const xOf = yr => pad.left + (yr / maxYear) * plotW;
  const yOf = val => pad.top + (1 - Math.min(maxY, Math.max(0, val)) / maxY) * plotH;

  const nodes = [];

  // 4 horizontal grid steps
  for (let i = 0; i <= 4; i++) {
    const val = (maxY * i) / 4;
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, formatAxisLabel(val)));
  }

  // X-axis year ticks
  const step = maxYear <= 5 ? 1 : maxYear <= 15 ? 3 : maxYear <= 25 ? 5 : 10;
  for (let yr = 0; yr <= maxYear; yr += step) {
    nodes.push(svgEl('text', {
      x: xOf(yr), y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, yr + 'y'));
  }
  if (maxYear % step !== 0) {
    nodes.push(svgEl('text', {
      x: xOf(maxYear), y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, maxYear + 'y'));
  }

  // ₹20L Gratuity tax-free cap line (when within chart range)
  if (GRATUITY_TAX_FREE_CAP <= maxY) {
    const cy = yOf(GRATUITY_TAX_FREE_CAP);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: cy, x2: W - pad.right, y2: cy,
      stroke: '#9a5b13', 'stroke-width': 1, 'stroke-dasharray': '3 3', 'stroke-opacity': 0.7
    }));
    nodes.push(svgEl('text', {
      x: W - pad.right - 2, y: cy - 4,
      'text-anchor': 'end', fill: '#9a5b13', 'font-size': 10, 'font-weight': 600
    }, '₹20L Cap'));
  }

  // EPF area under balance curve
  const areaPts = [
    `${xOf(0).toFixed(1)},${yOf(0).toFixed(1)}`,
    ...series.map(p => `${xOf(p.year).toFixed(1)},${yOf(p.balance).toFixed(1)}`),
    `${xOf(maxYear).toFixed(1)},${yOf(0).toFixed(1)}`
  ].join(' ');
  nodes.push(svgEl('polygon', {
    fill: '#2f5746', 'fill-opacity': 0.08, points: areaPts
  }));

  // Principal dashed polyline
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#7b847d', 'stroke-width': 1.8, 'stroke-dasharray': '5 4',
    points: series.map(p => `${xOf(p.year).toFixed(1)},${yOf(p.principal).toFixed(1)}`).join(' ')
  }));

  // Gratuity trajectory polyline
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#9a6d1f', 'stroke-width': 2.2, 'stroke-linejoin': 'round',
    points: series.map(p => `${xOf(p.year).toFixed(1)},${yOf(p.gratuity).toFixed(1)}`).join(' ')
  }));

  // EPF total balance polyline
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.8, 'stroke-linejoin': 'round',
    points: series.map(p => `${xOf(p.year).toFixed(1)},${yOf(p.balance).toFixed(1)}`).join(' ')
  }));

  // Inspected year marker
  const insp = result.inspected;
  const ix = xOf(insp.year);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yOf(insp.balance), r: 5.5,
    fill: '#fffef9', stroke: '#2f5746', 'stroke-width': 2.5
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yOf(insp.gratuity), r: 4.5,
    fill: '#fffef9', stroke: '#9a6d1f', 'stroke-width': 2
  }));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = computeCalculation(state);
  state = result.config;
  const { gratuity, epf, inspected } = result;

  // Gratuity Hero block
  const gPill = el('gratuityStatusPill');
  const gStatusMap = {
    eligible: t.statusEligible,
    near: t.statusNear,
    ineligible: t.statusIneligible,
    capped: t.statusCapped
  };
  gPill.dataset.status = gratuity.status;
  gPill.textContent = gStatusMap[gratuity.status];
  el('gratuityValue').textContent = formatInr(gratuity.statutoryPayable);
  if (!gratuity.eligible) {
    el('gratuitySub').textContent = t.gratuitySubIneligible
      .replace('{proj5}', formatCompactInr(gratuity.projectedAtFiveYears));
  } else if (gratuity.capExceeded) {
    el('gratuitySub').textContent = t.gratuitySubCapped
      .replace('{yrs}', String(gratuity.roundedYears))
      .replace('{excess}', formatCompactInr(gratuity.taxableExcess));
  } else {
    el('gratuitySub').textContent = t.gratuitySubEligible
      .replace('{yrs}', String(gratuity.roundedYears));
  }

  // EPF Hero block
  el('epfHorizonPill').textContent = t.epfHorizonPill.replace('{n}', String(state.projectYears));
  el('epfValue').textContent = formatInr(epf.finalBalance);
  el('epfSub').textContent = t.epfSubLine
    .replace('{mo}', formatInr(epf.currentSplit.totalEpfMonthly))
    .replace('{int}', formatCompactInr(epf.totalInterest));

  el('combinedLabel').textContent = t.combinedLabel.replace('{n}', String(state.projectYears));
  el('totalProjectedValue').textContent = formatInr(result.combinedProjected);

  // Controls sync
  const basicInput = el('basicInput');
  if (document.activeElement !== basicInput) basicInput.value = String(state.basicDA);
  el('basicRange').value = String(Math.min(300000, Math.max(10000, state.basicDA)));
  el('basicHint').textContent = t.basicHint
    .replace('{compact}', formatCompactInr(state.basicDA))
    .replace('{emp}', formatInr(epf.currentSplit.employeeMonthly));

  const capWarn = el('basicCapWarn');
  if (epf.currentSplit.exceedsTaxFreeEmpCap) {
    capWarn.hidden = false;
    capWarn.textContent = t.basicCapWarn.replace('{yr}', formatCompactInr(epf.currentSplit.annualEmployeeEpf));
  } else {
    capWarn.hidden = true;
  }

  const yearsInput = el('yearsInput');
  if (document.activeElement !== yearsInput) yearsInput.value = String(state.serviceYears);
  const monthsInput = el('monthsInput');
  if (document.activeElement !== monthsInput) monthsInput.value = String(state.serviceMonths);

  const roundKey = state.gratuityMode === 'uncovered'
    ? 'roundingUncovered'
    : state.serviceMonths > 6 ? 'roundingUp' : 'roundingExact';
  el('roundingNote').textContent = t[roundKey]
    .replace('{y}', String(state.serviceYears))
    .replace('{m}', String(state.serviceMonths))
    .replace('{r}', String(gratuity.roundedYears));

  const epfBalInput = el('epfBalInput');
  if (document.activeElement !== epfBalInput) epfBalInput.value = String(state.existingEpf);
  const projInput = el('projInput');
  if (document.activeElement !== projInput) projInput.value = String(state.projectYears);

  for (const btn of document.querySelectorAll('[data-proj]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.proj) === state.projectYears));
  }
  for (const btn of document.querySelectorAll('[data-hike]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.hike) === state.salaryGrowthPct));
  }
  for (const btn of document.querySelectorAll('[data-gratuity-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.gratuityMode === state.gratuityMode));
  }
  for (const btn of document.querySelectorAll('[data-epf-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.epfMode === state.epfMode));
  }

  // Chart & inspector
  el('chartTitle').textContent = t.chartTitle.replace('{n}', String(state.projectYears));
  const inspSlider = el('inspectYear');
  inspSlider.max = String(state.projectYears);
  inspSlider.value = String(inspected.year);
  el('inspectYearVal').textContent = t.inspectYearVal.replace('{y}', String(inspected.year));

  el('bdGratuity').textContent = formatInr(inspected.gratuity);
  const inspExcess = Math.max(0, inspected.gratuity - GRATUITY_TAX_FREE_CAP);
  el('bdGratuityNote').textContent = inspected.gratuity === 0
    ? t.statusIneligible
    : inspExcess > 0
      ? t.bdCapExcess.replace('{excess}', formatCompactInr(inspExcess))
      : t.bdNoExcess;

  el('bdMonthlyEpf').textContent = formatInr(epf.currentSplit.totalEpfMonthly);
  el('bdMonthlySplit').textContent = `${formatInr(epf.currentSplit.employeeMonthly)} + ${formatInr(epf.currentSplit.employerEpfMonthly)}`;
  el('bdPrincipal').textContent = formatInr(inspected.principal);
  el('bdInterest').textContent = formatInr(inspected.interest);

  renderChart(result);
}

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

el('basicDown').onclick = () => patchState({ basicDA: state.basicDA - 5000 });
el('basicUp').onclick = () => patchState({ basicDA: state.basicDA + 5000 });
el('basicInput').oninput = () => {
  const v = Number(el('basicInput').value);
  if (Number.isFinite(v) && v >= 5000) patchState({ basicDA: v });
};
el('basicInput').onblur = () => { el('basicInput').value = String(state.basicDA); };
el('basicRange').oninput = () => patchState({ basicDA: Number(el('basicRange').value) });

el('yearsDown').onclick = () => patchState({ serviceYears: state.serviceYears - 1 });
el('yearsUp').onclick = () => patchState({ serviceYears: state.serviceYears + 1 });
el('yearsInput').oninput = () => {
  const v = Number(el('yearsInput').value);
  if (Number.isFinite(v) && v >= 0) patchState({ serviceYears: v });
};
el('yearsInput').onblur = () => { el('yearsInput').value = String(state.serviceYears); };

el('monthsDown').onclick = () => {
  if (state.serviceMonths === 0 && state.serviceYears > 0) {
    patchState({ serviceYears: state.serviceYears - 1, serviceMonths: 11 });
  } else {
    patchState({ serviceMonths: state.serviceMonths - 1 });
  }
};
el('monthsUp').onclick = () => {
  if (state.serviceMonths === 11 && state.serviceYears < 45) {
    patchState({ serviceYears: state.serviceYears + 1, serviceMonths: 0 });
  } else {
    patchState({ serviceMonths: state.serviceMonths + 1 });
  }
};
el('monthsInput').oninput = () => {
  const v = Number(el('monthsInput').value);
  if (Number.isFinite(v) && v >= 0) patchState({ serviceMonths: v });
};
el('monthsInput').onblur = () => { el('monthsInput').value = String(state.serviceMonths); };

el('epfBalDown').onclick = () => patchState({ existingEpf: state.existingEpf - 50000 });
el('epfBalUp').onclick = () => patchState({ existingEpf: state.existingEpf + 50000 });
el('epfBalInput').oninput = () => {
  const v = Number(el('epfBalInput').value);
  if (Number.isFinite(v) && v >= 0) patchState({ existingEpf: v });
};
el('epfBalInput').onblur = () => { el('epfBalInput').value = String(state.existingEpf); };

el('projDown').onclick = () => {
  const next = Math.max(1, state.projectYears - 1);
  patchState({ projectYears: next, inspectYear: next });
};
el('projUp').onclick = () => {
  const next = Math.min(40, state.projectYears + 1);
  patchState({ projectYears: next, inspectYear: next });
};
el('projInput').oninput = () => {
  const v = Number(el('projInput').value);
  if (Number.isFinite(v) && v >= 1) patchState({ projectYears: v, inspectYear: Math.min(40, Math.round(v)) });
};
el('projInput').onblur = () => { el('projInput').value = String(state.projectYears); };

for (const btn of document.querySelectorAll('[data-proj]')) {
  btn.onclick = () => {
    const yrs = Number(btn.dataset.proj);
    patchState({ projectYears: yrs, inspectYear: yrs });
  };
}

for (const btn of document.querySelectorAll('[data-hike]')) {
  btn.onclick = () => patchState({ salaryGrowthPct: Number(btn.dataset.hike) });
}

for (const btn of document.querySelectorAll('[data-gratuity-mode]')) {
  btn.onclick = () => patchState({ gratuityMode: btn.dataset.gratuityMode });
}

for (const btn of document.querySelectorAll('[data-epf-mode]')) {
  btn.onclick = () => patchState({ epfMode: btn.dataset.epfMode });
}

el('inspectYear').oninput = () => patchState({ inspectYear: Number(el('inspectYear').value) });

function scrubSvg(clientX) {
  const svg = el('growthSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 56) / (640 - 56 - 20)));
  const yr = Math.round(ratio * state.projectYears);
  patchState({ inspectYear: yr });
}

el('growthSvg').addEventListener('pointerdown', e => scrubSvg(e.clientX));

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeCalculation(state);
  const gratNote = res.gratuity.eligible
    ? (res.gratuity.capExceeded ? t.statusCapped : t.statusEligible)
    : t.statusIneligible;
  const text = t.summaryTemplate
    .replace('{basic}', formatInr(state.basicDA))
    .replace('{yrs}', String(state.serviceYears))
    .replace('{mos}', String(state.serviceMonths))
    .replace('{rYrs}', String(res.gratuity.roundedYears))
    .replace('{grat}', formatInr(res.gratuity.statutoryPayable))
    .replace('{gratNote}', gratNote)
    .replace('{proj}', String(state.projectYears))
    .replace('{hike}', String(state.salaryGrowthPct))
    .replace('{epf}', formatInr(res.epf.finalBalance))
    .replace('{total}', formatInr(res.combinedProjected));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
