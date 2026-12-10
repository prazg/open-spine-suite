/**
 * Main Application Controller for OpenSpineSuite
 * Wires Tab 1 (Sagittal Balance, PSO/SPO Osteotomy, TLICS, SINS/NOMS),
 * Tab 2 (Cervical Myelopathy K-Line, MSCC/MCC/Pavlov, mJOA/Nurick),
 * Tab 3 (Pott's Spine VBL, Rajasekaran Spine-at-Risk, SITE, Surveillance & #printable-report),
 * Dark/Light Theme Toggle, Local Radiograph/MRI Loading, and Offline Service Worker.
 */

import {
  SAGITTAL_PHANTOMS,
  SPINE_STAGE_PMID_REFERENCES,
  cloneLandmarks,
  computeSpinopelvicMetrics,
  evaluateSinsAndNoms,
  evaluateTlics,
  renderSagittalCanvas,
  simulateOsteotomy
} from './sagittalOsteotomy.js';
import {
  CERVICAL_PHANTOMS,
  CERVICAL_PMID_REFERENCE,
  buildLandmarksFromAngles,
  computeCervicalMetrics,
  evaluateMjoaAndNurick,
  renderCervicalKLineCanvas
} from './cervicalMyelo.js';
import {
  POTT_PMID_REFERENCE,
  POTT_SCENARIOS,
  buildSurveillanceChecklist,
  computePottDeformity,
  evaluateSiteScore,
  formatPrintableSpineReportHtml,
  renderPottSvg
} from './pottInfection.js';

const THEME_KEY = 'open-spine-suite.v1.theme';

const state = {
  theme: 'dark',
  activeTab: '1',

  // Tab 1 state
  sagittalPhantomId: SAGITTAL_PHANTOMS[0].id,
  sagittalLandmarks: cloneLandmarks(SAGITTAL_PHANTOMS[0].landmarks),
  sagittalFacing: SAGITTAL_PHANTOMS[0].facing,
  sagittalPxPerMm: SAGITTAL_PHANTOMS[0].pxPerMm,
  sagittalAge: SAGITTAL_PHANTOMS[0].age,
  sagittalBgImage: null,
  sagittalBgOpacity: 0.75,
  sagittalActiveHandleKey: 'femHead',
  sagittalDraggingKey: null,
  osteotomy: { ...SAGITTAL_PHANTOMS[0].defaultOsteotomy },
  lastSagittalPre: null,
  lastSagittalSim: null,
  lastTlics: null,
  lastSinsNoms: null,

  // Tab 2 state
  cervicalPhantomId: CERVICAL_PHANTOMS[0].id,
  cervicalLandmarks: cloneLandmarks(CERVICAL_PHANTOMS[0].landmarks),
  cervicalFacing: CERVICAL_PHANTOMS[0].facing,
  cervicalPxPerMm: CERVICAL_PHANTOMS[0].pxPerMm,
  cervicalC2C7Deg: CERVICAL_PHANTOMS[0].c2c7AngleDeg,
  cervicalOpllPct: CERVICAL_PHANTOMS[0].opllThicknessPct,
  cervicalBgImage: null,
  cervicalBgOpacity: 0.78,
  cervicalDraggingKey: null,
  lastCervicalMetrics: null,
  lastMjoaResult: null,

  // Tab 3 state
  pottScenarioId: POTT_SCENARIOS[0].id,
  lastPottResult: null,
  lastSiteResult: null,
  lastSurveillance: null
};

function esc(v) {
  return String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function downloadBlob(textOrBuf, filename, mime) {
  const blob = new Blob([textOrBuf], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / (rect.width || 1)) * canvas.width,
    y: ((clientY - rect.top) / (rect.height || 1)) * canvas.height
  };
}

function findNearestHandle(landmarks, pt, maxDist = 24) {
  let bestKey = null;
  let bestDist = maxDist;
  for (const key of Object.keys(landmarks)) {
    const d = Math.hypot(landmarks[key].x - pt.x, landmarks[key].y - pt.y);
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function loadLocalImageIntoState(file, onLoaded) {
  if (!file) return;
  const objUrl = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(objUrl);
    onLoaded(img);
  };
  img.onerror = () => {
    URL.revokeObjectURL(objUrl);
  };
  img.src = objUrl;
}

/* ==========================================================================
   Theme Management
   ========================================================================== */
function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  const btn = document.getElementById('theme-toggle');
  const label = document.getElementById('theme-toggle-label');
  const icon = document.getElementById('theme-toggle-icon');
  if (btn) {
    const isLight = state.theme === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', isLight ? 'Switch to dark obsidian theme' : 'Switch to light ivory-slate theme');
    if (label) label.textContent = isLight ? 'Dark Theme' : 'Light Theme';
    if (icon) {
      icon.innerHTML = isLight
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><line x1="12" y1="2" x2="12" y2="4.5"/><line x1="12" y1="19.5" x2="12" y2="22"/><line x1="4.9" y1="4.9" x2="6.7" y2="6.7"/><line x1="17.3" y1="17.3" x2="19.1" y2="19.1"/><line x1="2" y1="12" x2="4.5" y2="12"/><line x1="19.5" y1="12" x2="22" y2="12"/><line x1="4.9" y1="19.1" x2="6.7" y2="17.3"/><line x1="17.3" y1="6.7" x2="19.1" y2="4.9"/></svg>';
    }
  }
  try {
    window.localStorage.setItem(THEME_KEY, state.theme);
  } catch {
    // Ignore storage restrictions
  }
  updateSagittalPipeline();
  updateCervicalPipeline();
}

/* ==========================================================================
   Tab Navigation
   ========================================================================== */
function switchTab(tabNum) {
  state.activeTab = String(tabNum);
  for (let i = 1; i <= 3; i += 1) {
    const btn = document.getElementById(`tab-btn-${i}`);
    const panel = document.getElementById(`tab-panel-${i}`);
    const active = String(i) === state.activeTab;
    if (btn) btn.setAttribute('aria-selected', String(active));
    if (panel) panel.hidden = !active;
  }
  if (state.activeTab === '1') updateSagittalPipeline();
  if (state.activeTab === '2') updateCervicalPipeline();
  if (state.activeTab === '3') updatePottAndSitePipeline();
}

/* ==========================================================================
   Tab 1: Sagittal Balance, PSO/SPO & Trauma/Oncology Triage
   ========================================================================== */
function renderSagittalPhantomChips() {
  const grid = document.getElementById('sagittal-phantom-grid');
  grid.innerHTML = SAGITTAL_PHANTOMS.map(
    (p) => `
      <button type="button" class="preset-chip" data-sagittal-id="${esc(p.id)}" aria-pressed="${String(p.id === state.sagittalPhantomId)}">
        <span class="preset-chip-title">${esc(p.name)}</span>
        <span class="preset-chip-meta">${esc(p.meta)}</span>
      </button>
    `
  ).join('');
}

function loadSagittalPhantom(phantomId) {
  const ph = SAGITTAL_PHANTOMS.find((p) => p.id === phantomId) || SAGITTAL_PHANTOMS[0];
  state.sagittalPhantomId = ph.id;
  state.sagittalLandmarks = cloneLandmarks(ph.landmarks);
  state.sagittalFacing = ph.facing;
  state.sagittalPxPerMm = ph.pxPerMm;
  state.sagittalAge = ph.age;
  state.osteotomy = { ...ph.defaultOsteotomy };

  document.getElementById('sagittal-facing-select').value = ph.facing;
  document.getElementById('sagittal-scale-input').value = String(ph.pxPerMm);
  document.getElementById('sagittal-age-input').value = String(ph.age);
  document.getElementById('osteotomy-type-select').value = ph.defaultOsteotomy.type;
  document.getElementById('osteotomy-level-select').value = ph.defaultOsteotomy.level;
  document.getElementById('osteotomy-angle-range').value = String(ph.defaultOsteotomy.angleDeg);
  document.getElementById('osteotomy-angle-val').textContent = `${ph.defaultOsteotomy.angleDeg}°`;

  renderSagittalPhantomChips();
  updateSagittalPipeline();
}

function updateSagittalPipeline() {
  const options = {
    facing: state.sagittalFacing,
    pxPerMm: state.sagittalPxPerMm,
    age: state.sagittalAge
  };
  const pre = computeSpinopelvicMetrics(state.sagittalLandmarks, options);
  const sim = simulateOsteotomy(state.sagittalLandmarks, pre, state.osteotomy, options);
  state.lastSagittalPre = pre;
  state.lastSagittalSim = sim;

  document.getElementById('kpi-pi-val').textContent = `${pre.piDeg}°`;
  document.getElementById('kpi-pt-val').textContent = `${pre.ptDeg}°`;
  document.getElementById('kpi-ss-val').textContent = `${pre.ssDeg}°`;
  document.getElementById('kpi-ll-val').textContent = `${pre.llDeg}°`;
  document.getElementById('kpi-pill-val').textContent = `${pre.piLlMismatchDeg}°`;
  document.getElementById('kpi-sva-val').textContent = `${pre.svaMm >= 0 ? '+' : ''}${pre.svaMm} mm`;
  document.getElementById('kpi-tpa-val').textContent = `${pre.tpaDeg}°`;
  document.getElementById('kpi-tk-val').textContent = `${pre.tkDeg}°`;

  document.getElementById('roussouly-summary-badge').textContent = pre.roussoulyType;

  const schwabBox = document.getElementById('schwab-summary-box');
  schwabBox.className = `alert-box alert-box--${pre.schwab.overallAlert}`;
  schwabBox.innerHTML = `<strong>SRS-Schwab Modifiers (PMID 23756751):</strong> ${esc(pre.schwab.summaryString)} · T1SPi: ${pre.t1SpiDeg}°`;

  document.getElementById('age-targets-summary').textContent =
    `Age ${pre.ageTargets.age} Targets -> PT <= ${pre.ageTargets.targetPtDeg}° | PI-LL <= ${pre.ageTargets.targetPiLlDeg}° | SVA <= ${pre.ageTargets.targetSvaMm} mm | TPA <= ${pre.ageTargets.targetTpaDeg}°`;

  const post = sim.postMetrics;
  document.getElementById('kpi-post-ll-val').textContent = `${post.llDeg}°`;
  document.getElementById('kpi-post-pill-val').textContent = `${post.piLlMismatchDeg}°`;
  document.getElementById('kpi-post-sva-val').textContent = `${post.svaMm >= 0 ? '+' : ''}${post.svaMm} mm`;
  document.getElementById('kpi-post-pt-val').textContent = `${post.ptDeg}°`;

  const ostBox = document.getElementById('osteotomy-note-box');
  ostBox.className = `alert-box alert-box--${post.schwab.overallAlert}`;
  ostBox.innerHTML = `<strong>Projected Post-Op Schwab:</strong> ${esc(post.schwab.summaryString)} (TPA ${post.tpaDeg}°)<div style="margin-top:0.25rem;">${esc(sim.biomechanicalNote)}</div>`;

  const ph = SAGITTAL_PHANTOMS.find((p) => p.id === state.sagittalPhantomId);
  document.getElementById('sagittal-clinical-note').innerHTML =
    `<strong>Clinical Vignette (${esc(ph?.name || 'Custom')}):</strong> ${esc(ph?.clinicalNote || 'Custom landmark calibration.')}`;

  renderSagittalCanvas(document.getElementById('sagittal-canvas'), {
    landmarks: state.sagittalLandmarks,
    simResult: sim,
    bgImage: state.sagittalBgImage,
    bgOpacity: state.sagittalBgOpacity,
    facing: state.sagittalFacing,
    pxPerMm: state.sagittalPxPerMm,
    activeHandleKey: state.sagittalDraggingKey || state.sagittalActiveHandleKey,
    theme: state.theme
  });
}

function updateTraumaAndOncology() {
  const tlics = evaluateTlics({
    morphologyPts: document.getElementById('tlics-morph-select').value,
    plcPts: document.getElementById('tlics-plc-select').value,
    neuroPts: document.getElementById('tlics-neuro-select').value
  });
  state.lastTlics = tlics;
  const tBox = document.getElementById('tlics-result-box');
  tBox.className = `alert-box alert-box--${tlics.alertLevel}`;
  tBox.innerHTML = `<strong>AO / TLICS Total: ${tlics.total} / 10</strong> (Morph ${tlics.morph} + PLC ${tlics.plc} + Neuro ${tlics.neuro})<div style="margin-top:0.25rem;">${esc(tlics.recommendation)}</div>`;

  const sinsNoms = evaluateSinsAndNoms({
    locationPts: document.getElementById('sins-loc-select').value,
    painPts: document.getElementById('sins-pain-select').value,
    bonePts: document.getElementById('sins-bone-select').value,
    alignPts: document.getElementById('sins-align-select').value,
    collapsePts: document.getElementById('sins-collapse-select').value,
    posterolateralPts: document.getElementById('sins-post-select').value,
    bilskyGrade: document.getElementById('noms-bilsky-select').value,
    radiosensitivity: document.getElementById('noms-radio-select').value,
    systemicFit: document.getElementById('noms-fit-select').value
  });
  state.lastSinsNoms = sinsNoms;
  const sBox = document.getElementById('sins-noms-result-box');
  sBox.className = `alert-box alert-box--${sinsNoms.alertLevel}`;
  sBox.innerHTML = `<strong>SINS: ${sinsNoms.sinsTotal} / 18 (${esc(sinsNoms.sinsCategory)}) · Bilsky ESCC ${esc(sinsNoms.bilskyGrade)}</strong><div style="margin-top:0.25rem;">${esc(sinsNoms.nomsPlan)}</div>`;
}

/* ==========================================================================
   Tab 2: Cervical Myelopathy, K-Line, MSCC/MCC & mJOA
   ========================================================================== */
function renderCervicalPhantomChips() {
  const grid = document.getElementById('cervical-phantom-grid');
  grid.innerHTML = CERVICAL_PHANTOMS.map(
    (p) => `
      <button type="button" class="preset-chip" data-cervical-id="${esc(p.id)}" aria-pressed="${String(p.id === state.cervicalPhantomId)}">
        <span class="preset-chip-title">${esc(p.name)}</span>
        <span class="preset-chip-meta">${esc(p.meta)}</span>
      </button>
    `
  ).join('');
}

function loadCervicalPhantom(phantomId) {
  const ph = CERVICAL_PHANTOMS.find((p) => p.id === phantomId) || CERVICAL_PHANTOMS[0];
  state.cervicalPhantomId = ph.id;
  state.cervicalLandmarks = cloneLandmarks(ph.landmarks);
  state.cervicalFacing = ph.facing;
  state.cervicalPxPerMm = ph.pxPerMm;
  state.cervicalC2C7Deg = ph.c2c7AngleDeg;
  state.cervicalOpllPct = ph.opllThicknessPct;

  document.getElementById('cervical-facing-select').value = ph.facing;
  document.getElementById('cervical-c2c7-range').value = String(ph.c2c7AngleDeg);
  document.getElementById('cervical-c2c7-val').textContent = `${ph.c2c7AngleDeg >= 0 ? '+' : ''}${ph.c2c7AngleDeg}°`;
  document.getElementById('cervical-opll-range').value = String(ph.opllThicknessPct);
  document.getElementById('cervical-opll-val').textContent = `${ph.opllThicknessPct}%`;

  document.getElementById('cal-da-input').value = String(ph.calipers.da);
  document.getElementById('cal-di-input').value = String(ph.calipers.di);
  document.getElementById('cal-db-input').value = String(ph.calipers.db);
  document.getElementById('cal-cap-a-input').value = String(ph.calipers.Da);
  document.getElementById('cal-cap-i-input').value = String(ph.calipers.Di);
  document.getElementById('cal-cap-b-input').value = String(ph.calipers.Db);
  document.getElementById('cal-bodyw-input').value = String(ph.calipers.bodyWidthMm);

  document.getElementById('mjoa-upper-select').value = String(ph.mjoa.upperMotor);
  document.getElementById('mjoa-lower-select').value = String(ph.mjoa.lowerMotor);
  document.getElementById('mjoa-sensory-select').value = String(ph.mjoa.sensory);
  document.getElementById('mjoa-sphincter-select').value = String(ph.mjoa.sphincter);
  document.getElementById('nurick-grade-select').value = String(ph.mjoa.nurick);

  renderCervicalPhantomChips();
  updateCervicalPipeline();
}

function updateCervicalPipeline() {
  const calipers = {
    da: parseFloat(document.getElementById('cal-da-input').value),
    di: parseFloat(document.getElementById('cal-di-input').value),
    db: parseFloat(document.getElementById('cal-db-input').value),
    Da: parseFloat(document.getElementById('cal-cap-a-input').value),
    Di: parseFloat(document.getElementById('cal-cap-i-input').value),
    Db: parseFloat(document.getElementById('cal-cap-b-input').value),
    bodyWidthMm: parseFloat(document.getElementById('cal-bodyw-input').value)
  };
  const metrics = computeCervicalMetrics({
    landmarks: state.cervicalLandmarks,
    facing: state.cervicalFacing,
    pxPerMm: state.cervicalPxPerMm,
    calipers
  });
  state.lastCervicalMetrics = metrics;

  const mjoaResult = evaluateMjoaAndNurick(
    {
      upperMotor: document.getElementById('mjoa-upper-select').value,
      lowerMotor: document.getElementById('mjoa-lower-select').value,
      sensory: document.getElementById('mjoa-sensory-select').value,
      sphincter: document.getElementById('mjoa-sphincter-select').value,
      nurick: document.getElementById('nurick-grade-select').value
    },
    metrics,
    state.cervicalC2C7Deg
  );
  state.lastMjoaResult = mjoaResult;

  document.getElementById('cervical-kpi-kline').textContent = metrics.kLineStatus;
  document.getElementById('cervical-kpi-mscc').textContent = `${metrics.msccPercent}%`;
  document.getElementById('cervical-kpi-mcc').textContent = `${metrics.mccPercent}%`;
  document.getElementById('cervical-kpi-pavlov').textContent = String(metrics.pavlovTorgRatio);

  const kBanner = document.getElementById('cervical-kline-banner');
  kBanner.className = `alert-box alert-box--${metrics.isKLinePositive ? 'ok' : 'danger'}`;
  kBanner.innerHTML = `<strong>${esc(metrics.kLineStatus)}</strong> (Clearance: ${metrics.kLineClearanceMm >= 0 ? '+' : ''}${metrics.kLineClearanceMm} mm) · <strong>${esc(metrics.pavlovStatus)}</strong>`;

  const mBox = document.getElementById('mjoa-result-box');
  mBox.className = `alert-box alert-box--${mjoaResult.alertLevel}`;
  mBox.innerHTML = `<strong>mJOA Score: ${mjoaResult.mjoaTotal} / 18 (${esc(mjoaResult.mjoaSeverity)}) · Nurick Grade ${mjoaResult.nurick}</strong><div style="margin-top:0.25rem;">${esc(mjoaResult.approachSummary)}</div>`;

  const ph = CERVICAL_PHANTOMS.find((p) => p.id === state.cervicalPhantomId);
  document.getElementById('cervical-clinical-note').innerHTML =
    `<strong>Scenario Clinical Pearl (${esc(ph?.name || 'Custom')}):</strong> ${esc(ph?.clinicalNote || '')}`;

  renderCervicalKLineCanvas(document.getElementById('cervical-canvas'), {
    landmarks: state.cervicalLandmarks,
    c2c7AngleDeg: state.cervicalC2C7Deg,
    facing: state.cervicalFacing,
    bgImage: state.cervicalBgImage,
    bgOpacity: state.cervicalBgOpacity,
    computed: metrics,
    activeHandleKey: state.cervicalDraggingKey
  });
}

/* ==========================================================================
   Tab 3: Spinal TB (Pott's), Rajasekaran Spine-at-Risk, SITE & Surveillance
   ========================================================================== */
function renderPottScenarioChips() {
  const grid = document.getElementById('pott-scenario-grid');
  grid.innerHTML = POTT_SCENARIOS.map(
    (s) => `
      <button type="button" class="preset-chip" data-pott-id="${esc(s.id)}" aria-pressed="${String(s.id === state.pottScenarioId)}">
        <span class="preset-chip-title">${esc(s.name)}</span>
        <span class="preset-chip-meta">${esc(s.meta)}</span>
      </button>
    `
  ).join('');
}

function loadPottScenario(scenarioId) {
  const sc = POTT_SCENARIOS.find((s) => s.id === scenarioId) || POTT_SCENARIOS[0];
  state.pottScenarioId = sc.id;
  document.getElementById('pott-age-input').value = String(sc.pott.age);
  document.getElementById('pott-region-select').value = sc.pott.region;
  document.getElementById('pott-kyphosis-input').value = String(sc.pott.initialKyphosisDeg);
  document.getElementById('pott-vbl1-input').value = String(sc.pott.vbl1);
  document.getElementById('pott-vbl2-input').value = String(sc.pott.vbl2);
  document.getElementById('pott-vbl3-input').value = String(sc.pott.vbl3);
  document.getElementById('pott-sign-facet').checked = sc.pott.facetSeparation;
  document.getElementById('pott-sign-retropulsion').checked = sc.pott.posteriorRetropulsion;
  document.getElementById('pott-sign-lateral').checked = sc.pott.lateralTranslation;
  document.getElementById('pott-sign-toppling').checked = sc.pott.topplingSign;
  document.getElementById('pott-neuro-check').checked = sc.pott.neuroDeficit;

  document.getElementById('site-neuro-select').value = String(sc.site.neurologyPts);
  document.getElementById('site-loc-select').value = String(sc.site.locationPts);
  document.getElementById('site-rad-select').value = String(sc.site.radiologyPts);
  document.getElementById('site-pain-select').value = String(sc.site.painPts);
  document.getElementById('site-host-select').value = String(sc.site.hostPts);

  renderPottScenarioChips();
  updatePottAndSitePipeline();
}

function updatePottAndSitePipeline() {
  const pottRes = computePottDeformity({
    age: document.getElementById('pott-age-input').value,
    region: document.getElementById('pott-region-select').value,
    initialKyphosisDeg: document.getElementById('pott-kyphosis-input').value,
    vbl1: document.getElementById('pott-vbl1-input').value,
    vbl2: document.getElementById('pott-vbl2-input').value,
    vbl3: document.getElementById('pott-vbl3-input').value,
    facetSeparation: document.getElementById('pott-sign-facet').checked,
    posteriorRetropulsion: document.getElementById('pott-sign-retropulsion').checked,
    lateralTranslation: document.getElementById('pott-sign-lateral').checked,
    topplingSign: document.getElementById('pott-sign-toppling').checked,
    neuroDeficit: document.getElementById('pott-neuro-check').checked
  });

  const siteRes = evaluateSiteScore({
    neurologyPts: document.getElementById('site-neuro-select').value,
    locationPts: document.getElementById('site-loc-select').value,
    radiologyPts: document.getElementById('site-rad-select').value,
    painPts: document.getElementById('site-pain-select').value,
    hostPts: document.getElementById('site-host-select').value
  });

  const surv = buildSurveillanceChecklist(pottRes, siteRes);

  state.lastPottResult = pottRes;
  state.lastSiteResult = siteRes;
  state.lastSurveillance = surv;

  document.getElementById('pott-kpi-vbl').textContent = String(pottRes.vblTotal);
  document.getElementById('pott-kpi-gibbus').textContent = `${pottRes.predictedGibbusDeg}°`;
  document.getElementById('pott-kpi-risk').textContent = `${pottRes.spineAtRiskScore} / 4`;
  document.getElementById('pott-kpi-site').textContent = `${siteRes.siteTotal} / 15`;

  document.getElementById('pott-svg-container').innerHTML = renderPottSvg(pottRes);

  const pBanner = document.getElementById('pott-triage-banner');
  pBanner.className = `alert-box alert-box--${pottRes.alertLevel}`;
  const buckTxt = pottRes.bucklingFactors.length
    ? `Buckling Risk Factors: ${pottRes.bucklingFactors.join(', ')}.`
    : 'No major pediatric buckling factors triggered.';
  pBanner.innerHTML = `<strong>Rajasekaran Deformity &amp; Pott Triage:</strong> ${esc(pottRes.recommendation)}<div style="margin-top:0.25rem;">${esc(buckTxt)}</div>`;

  const siteBox = document.getElementById('site-result-box');
  siteBox.className = `alert-box alert-box--${siteRes.alertLevel}`;
  siteBox.innerHTML = `<strong>SITE Total: ${siteRes.siteTotal} / 15</strong><div style="margin-top:0.25rem;">${esc(siteRes.siteCategory)}</div>`;

  document.getElementById('pott-surveillance-list').innerHTML = surv.items
    .map((it) => `<li class="check-item"><div><strong>${esc(it.phase)}:</strong> ${esc(it.action)}</div></li>`)
    .join('');
}

/* ==========================================================================
   Evidence References & Printable Spine Plan
   ========================================================================== */
function renderReferencesBand() {
  const allRefs = [...SPINE_STAGE_PMID_REFERENCES, CERVICAL_PMID_REFERENCE, POTT_PMID_REFERENCE];
  document.getElementById('references-grid').innerHTML = allRefs
    .map(
      (r) => `
      <article class="ref-card">
        <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">PMID ${esc(r.pmid)} ↗</a>
        ${r.companionPmid ? `<span class="badge" style="margin-left:0.35rem;">JBJS 2001: ${esc(r.companionPmid)}</span>` : ''}
        <p style="margin:0.4rem 0 0; color:var(--text-secondary);">${esc(r.citation)}</p>
      </article>
    `
    )
    .join('');
}

function buildReportSnapshot() {
  return {
    caseId: document.getElementById('case-id-input').value.trim() || 'SPINE-CASE',
    timestampIso: new Date().toISOString(),
    sagittalPre: state.lastSagittalPre,
    sagittalSim: state.lastSagittalSim,
    tlics: state.lastTlics,
    sinsNoms: state.lastSinsNoms,
    cervicalMetrics: state.lastCervicalMetrics,
    mjoaResult: state.lastMjoaResult,
    pottResult: state.lastPottResult,
    siteResult: state.lastSiteResult,
    surveillance: state.lastSurveillance
  };
}

function triggerPrintableSpinePlan() {
  const snap = buildReportSnapshot();
  document.getElementById('printable-report').innerHTML = formatPrintableSpineReportHtml(snap);
  window.print();
}

/* ==========================================================================
   Initialization & Event Wiring
   ========================================================================== */
function init() {
  let savedTheme = 'dark';
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') savedTheme = stored;
  } catch {
    // Ignore storage restrictions
  }
  applyTheme(savedTheme);

  renderSagittalPhantomChips();
  loadSagittalPhantom(SAGITTAL_PHANTOMS[0].id);
  updateTraumaAndOncology();

  renderCervicalPhantomChips();
  loadCervicalPhantom(CERVICAL_PHANTOMS[0].id);

  renderPottScenarioChips();
  loadPottScenario(POTT_SCENARIOS[0].id);

  renderReferencesBand();

  // Theme & Print
  document.getElementById('theme-toggle').addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });
  document.getElementById('print-spine-plan-btn').addEventListener('click', triggerPrintableSpinePlan);
  document.getElementById('trigger-print-plan-btn').addEventListener('click', triggerPrintableSpinePlan);
  document.getElementById('export-spine-plan-json-btn').addEventListener('click', () => {
    const snap = buildReportSnapshot();
    downloadBlob(JSON.stringify(snap, null, 2), `${snap.caseId}-spine-plan.json`, 'application/json;charset=utf-8');
  });

  // Tab bar & keyboard shortcuts 1-3
  document.querySelectorAll('.tab-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(ev.target.tagName)) return;
    if (ev.key === '1' || ev.key === '2' || ev.key === '3') switchTab(ev.key);
  });

  // Tab 1 listeners
  document.getElementById('sagittal-phantom-grid').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-sagittal-id]');
    if (btn) loadSagittalPhantom(btn.getAttribute('data-sagittal-id'));
  });
  document.getElementById('sagittal-reset-landmarks-btn').addEventListener('click', () => {
    loadSagittalPhantom(state.sagittalPhantomId);
  });
  document.getElementById('sagittal-xray-upload').addEventListener('change', (ev) => {
    loadLocalImageIntoState(ev.target.files?.[0], (img) => {
      state.sagittalBgImage = img;
      updateSagittalPipeline();
    });
  });
  document.getElementById('sagittal-clear-xray-btn').addEventListener('click', () => {
    state.sagittalBgImage = null;
    document.getElementById('sagittal-xray-upload').value = '';
    updateSagittalPipeline();
  });
  document.getElementById('sagittal-xray-opacity').addEventListener('input', (e) => {
    state.sagittalBgOpacity = parseFloat(e.target.value);
    updateSagittalPipeline();
  });
  document.getElementById('sagittal-active-landmark-select').addEventListener('change', (e) => {
    state.sagittalActiveHandleKey = e.target.value;
    updateSagittalPipeline();
  });
  document.getElementById('sagittal-facing-select').addEventListener('change', (e) => {
    state.sagittalFacing = e.target.value;
    updateSagittalPipeline();
  });
  document.getElementById('sagittal-scale-input').addEventListener('input', (e) => {
    state.sagittalPxPerMm = parseFloat(e.target.value) || 0.72;
    updateSagittalPipeline();
  });
  document.getElementById('sagittal-age-input').addEventListener('input', (e) => {
    state.sagittalAge = parseInt(e.target.value, 10) || 65;
    updateSagittalPipeline();
  });
  document.getElementById('osteotomy-type-select').addEventListener('change', (e) => {
    state.osteotomy.type = e.target.value;
    if (state.osteotomy.type === 'spo' && state.osteotomy.angleDeg > 18) {
      state.osteotomy.angleDeg = 12;
      document.getElementById('osteotomy-angle-range').value = '12';
      document.getElementById('osteotomy-angle-val').textContent = '12°';
    }
    updateSagittalPipeline();
  });
  document.getElementById('osteotomy-level-select').addEventListener('change', (e) => {
    state.osteotomy.level = e.target.value;
    updateSagittalPipeline();
  });
  document.getElementById('osteotomy-angle-range').addEventListener('input', (e) => {
    state.osteotomy.angleDeg = parseInt(e.target.value, 10) || 0;
    document.getElementById('osteotomy-angle-val').textContent = `${state.osteotomy.angleDeg}°`;
    updateSagittalPipeline();
  });

  const sagCanvas = document.getElementById('sagittal-canvas');
  sagCanvas.addEventListener('pointerdown', (ev) => {
    const pt = getCanvasCoords(sagCanvas, ev.clientX, ev.clientY);
    const nearest = findNearestHandle(state.sagittalLandmarks, pt, 24);
    const targetKey = nearest || state.sagittalActiveHandleKey;
    state.sagittalDraggingKey = targetKey;
    state.sagittalActiveHandleKey = targetKey;
    document.getElementById('sagittal-active-landmark-select').value = targetKey;
    state.sagittalLandmarks[targetKey] = pt;
    sagCanvas.setPointerCapture(ev.pointerId);
    updateSagittalPipeline();
  });
  sagCanvas.addEventListener('pointermove', (ev) => {
    if (!state.sagittalDraggingKey) return;
    state.sagittalLandmarks[state.sagittalDraggingKey] = getCanvasCoords(sagCanvas, ev.clientX, ev.clientY);
    updateSagittalPipeline();
  });
  sagCanvas.addEventListener('pointerup', () => {
    state.sagittalDraggingKey = null;
    updateSagittalPipeline();
  });

  [
    'tlics-morph-select',
    'tlics-plc-select',
    'tlics-neuro-select',
    'sins-loc-select',
    'sins-pain-select',
    'sins-bone-select',
    'sins-align-select',
    'sins-collapse-select',
    'sins-post-select',
    'noms-bilsky-select',
    'noms-radio-select',
    'noms-fit-select'
  ].forEach((id) => {
    document.getElementById(id).addEventListener('change', updateTraumaAndOncology);
  });

  // Tab 2 listeners
  document.getElementById('cervical-phantom-grid').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-cervical-id]');
    if (btn) loadCervicalPhantom(btn.getAttribute('data-cervical-id'));
  });
  document.getElementById('cervical-reset-btn').addEventListener('click', () => {
    loadCervicalPhantom(state.cervicalPhantomId);
  });
  document.getElementById('cervical-mri-upload').addEventListener('change', (ev) => {
    loadLocalImageIntoState(ev.target.files?.[0], (img) => {
      state.cervicalBgImage = img;
      updateCervicalPipeline();
    });
  });
  document.getElementById('cervical-clear-mri-btn').addEventListener('click', () => {
    state.cervicalBgImage = null;
    document.getElementById('cervical-mri-upload').value = '';
    updateCervicalPipeline();
  });
  document.getElementById('cervical-mri-opacity').addEventListener('input', (e) => {
    state.cervicalBgOpacity = parseFloat(e.target.value);
    updateCervicalPipeline();
  });
  document.getElementById('cervical-facing-select').addEventListener('change', (e) => {
    state.cervicalFacing = e.target.value;
    state.cervicalLandmarks = buildLandmarksFromAngles({
      c2c7AngleDeg: state.cervicalC2C7Deg,
      opllThicknessPct: state.cervicalOpllPct,
      facing: state.cervicalFacing
    });
    updateCervicalPipeline();
  });
  document.getElementById('cervical-c2c7-range').addEventListener('input', (e) => {
    state.cervicalC2C7Deg = parseInt(e.target.value, 10) || 0;
    document.getElementById('cervical-c2c7-val').textContent = `${state.cervicalC2C7Deg >= 0 ? '+' : ''}${state.cervicalC2C7Deg}°`;
    state.cervicalLandmarks = buildLandmarksFromAngles({
      c2c7AngleDeg: state.cervicalC2C7Deg,
      opllThicknessPct: state.cervicalOpllPct,
      facing: state.cervicalFacing
    });
    updateCervicalPipeline();
  });
  document.getElementById('cervical-opll-range').addEventListener('input', (e) => {
    const parsed = parseInt(e.target.value, 10);
    state.cervicalOpllPct = Number.isFinite(parsed) ? parsed : 30;
    document.getElementById('cervical-opll-val').textContent = `${state.cervicalOpllPct}%`;
    state.cervicalLandmarks = buildLandmarksFromAngles({
      c2c7AngleDeg: state.cervicalC2C7Deg,
      opllThicknessPct: state.cervicalOpllPct,
      facing: state.cervicalFacing
    });
    updateCervicalPipeline();
  });

  const cervCanvas = document.getElementById('cervical-canvas');
  cervCanvas.addEventListener('pointerdown', (ev) => {
    const pt = getCanvasCoords(cervCanvas, ev.clientX, ev.clientY);
    const nearest = findNearestHandle(state.cervicalLandmarks, pt, 28);
    if (!nearest) return;
    state.cervicalDraggingKey = nearest;
    state.cervicalLandmarks[nearest] = pt;
    cervCanvas.setPointerCapture(ev.pointerId);
    updateCervicalPipeline();
  });
  cervCanvas.addEventListener('pointermove', (ev) => {
    if (!state.cervicalDraggingKey) return;
    state.cervicalLandmarks[state.cervicalDraggingKey] = getCanvasCoords(cervCanvas, ev.clientX, ev.clientY);
    updateCervicalPipeline();
  });
  cervCanvas.addEventListener('pointerup', () => {
    state.cervicalDraggingKey = null;
    updateCervicalPipeline();
  });

  [
    'cal-da-input',
    'cal-di-input',
    'cal-db-input',
    'cal-cap-a-input',
    'cal-cap-i-input',
    'cal-cap-b-input',
    'cal-bodyw-input',
    'mjoa-upper-select',
    'mjoa-lower-select',
    'mjoa-sensory-select',
    'mjoa-sphincter-select',
    'nurick-grade-select'
  ].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateCervicalPipeline);
  });

  // Tab 3 listeners
  document.getElementById('pott-scenario-grid').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-pott-id]');
    if (btn) loadPottScenario(btn.getAttribute('data-pott-id'));
  });
  [
    'pott-age-input',
    'pott-region-select',
    'pott-kyphosis-input',
    'pott-vbl1-input',
    'pott-vbl2-input',
    'pott-vbl3-input',
    'pott-sign-facet',
    'pott-sign-retropulsion',
    'pott-sign-lateral',
    'pott-sign-toppling',
    'pott-neuro-check',
    'site-neuro-select',
    'site-loc-select',
    'site-rad-select',
    'site-pain-select',
    'site-host-select'
  ].forEach((id) => {
    document.getElementById(id).addEventListener('input', updatePottAndSitePipeline);
  });

  // Register offline Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(attachSwUpdateToast).catch(() => {
        // Ignore registration errors in restricted sandboxes
      });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

function attachSwUpdateToast(reg) {
  if (!reg) return;
  const showBanner = (worker) => {
    if (document.querySelector('[data-sw-update-toast]')) return;
    const bar = document.createElement('div');
    bar.setAttribute('data-sw-update-toast', '1');
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.style.cssText = 'position:fixed;right:1rem;bottom:1rem;z-index:9999;display:flex;align-items:center;gap:0.6rem;padding:0.65rem 0.9rem;border-radius:10px;background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;box-shadow:0 8px 24px rgba(0,0,0,0.4);font-size:0.84rem;';
    const msg = document.createElement('span');
    msg.textContent = 'New offline update ready.';
    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.textContent = 'Reload';
    reloadBtn.style.cssText = 'padding:0.3rem 0.65rem;border-radius:6px;border:0;background:#38bdf8;color:#061320;font-weight:700;cursor:pointer;';
    reloadBtn.addEventListener('click', () => {
      if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    });
    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.textContent = 'Later';
    dismissBtn.style.cssText = 'padding:0.3rem 0.5rem;border-radius:6px;border:1px solid #475569;background:transparent;color:#cbd5e1;cursor:pointer;';
    dismissBtn.addEventListener('click', () => bar.remove());
    bar.append(msg, reloadBtn, dismissBtn);
    document.body.appendChild(bar);
  };
  if (reg.waiting && navigator.serviceWorker.controller) showBanner(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const nw = reg.installing;
    if (!nw) return;
    nw.addEventListener('statechange', () => {
      if (nw.state === 'installed' && navigator.serviceWorker.controller) {
        showBanner(nw);
      }
    });
  });
}
