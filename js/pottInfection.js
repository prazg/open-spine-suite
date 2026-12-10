/**
 * Tab 3 Domain Engine:
 * - Spinal Tuberculosis (Pott's Disease) Vertebral Body Loss (VBL) & Predicted Final Gibbus Angle
 * - Rajasekaran 4 "Spine-at-Risk" Pediatric Buckling Signs (PMID 11964635 / 11603534)
 * - SITE (Spinal Infection Treatment Evaluation) Score for De Novo Spondylodiscitis
 * - Surgical Stabilization vs Medical Therapy Surveillance Sheet & B&W #printable-report Generator
 */

export const POTT_PMID_REFERENCE = {
  pmid: '11964635',
  companionPmid: '11603534',
  url: 'https://pubmed.ncbi.nlm.nih.gov/11964635/',
  citation:
    'Rajasekaran S. The problem of deformity in spinal tuberculosis. Clin Orthop Relat Res. 2002;(398):85-92 (PMID 11964635; companion pediatric Spine-at-Risk natural history study JBJS Br 2001, PMID 11603534).'
};

export const POTT_SCENARIOS = [
  {
    id: 'pediatric-thoracolumbar-at-risk',
    name: 'Pediatric Thoracolumbar Pott (High Buckling Risk)',
    meta: 'Age 5 · VBL 2.05 · 3 Spine-at-Risk Signs · Predicted Gibbus 68°',
    pott: {
      age: 5,
      region: 'thoracolumbar',
      vbl1: 0.85,
      vbl2: 0.75,
      vbl3: 0.45,
      initialKyphosisDeg: 38,
      facetSeparation: true,
      posteriorRetropulsion: true,
      lateralTranslation: false,
      topplingSign: true,
      neuroDeficit: true
    },
    site: {
      neurologyPts: 1,
      locationPts: 1,
      radiologyPts: 1,
      painPts: 0,
      hostPts: 1
    }
  },
  {
    id: 'adult-early-lumbar-pott',
    name: 'Adult Early Paradiscal Pott (L3–L4 Stable)',
    meta: 'Age 34 · VBL 0.45 · 0 Risk Signs · SITE 13 (Conservative)',
    pott: {
      age: 34,
      region: 'lumbar',
      vbl1: 0.2,
      vbl2: 0.25,
      vbl3: 0,
      initialKyphosisDeg: 10,
      facetSeparation: false,
      posteriorRetropulsion: false,
      lateralTranslation: false,
      topplingSign: false,
      neuroDeficit: false
    },
    site: {
      neurologyPts: 3,
      locationPts: 3,
      radiologyPts: 4,
      painPts: 2,
      hostPts: 1
    }
  },
  {
    id: 'pyogenic-cervical-spondylodiscitis',
    name: 'Cervical Spondylodiscitis + Epidural Abscess',
    meta: 'Age 62 · VBL 0.70 · Acute Motor Deficit · SITE 5 (Surgical)',
    pott: {
      age: 62,
      region: 'cervical',
      vbl1: 0.4,
      vbl2: 0.3,
      vbl3: 0,
      initialKyphosisDeg: 16,
      facetSeparation: false,
      posteriorRetropulsion: true,
      lateralTranslation: false,
      topplingSign: false,
      neuroDeficit: true
    },
    site: {
      neurologyPts: 1,
      locationPts: 2,
      radiologyPts: 2,
      painPts: 0,
      hostPts: 0
    }
  }
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function esc(v) {
  return String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Computes Vertebral Body Loss (VBL) summation, Rajasekaran predicted final gibbus angle
 * (KA_pd = 5.5 + 30.5 * VBL), Spine-at-Risk count (0-4), and pediatric buckling risk.
 */
export function computePottDeformity(inputs) {
  const age = clamp(Number(inputs.age) || 30, 1, 95);
  const region = inputs.region || 'thoracolumbar';
  const vbl1 = clamp(Number(inputs.vbl1) || 0, 0, 1);
  const vbl2 = clamp(Number(inputs.vbl2) || 0, 0, 1);
  const vbl3 = clamp(Number(inputs.vbl3) || 0, 0, 1);
  const vblTotal = Number((vbl1 + vbl2 + vbl3).toFixed(2));
  const initialKyphosisDeg = clamp(Number(inputs.initialKyphosisDeg) || 0, -10, 120);

  // Rajasekaran & Shanmugasundaram linear regression prediction formula: Y = 5.5 + 30.5 * VBL
  const predictedGibbusDeg = Number((5.5 + 30.5 * vblTotal).toFixed(1));

  const signs = [
    { key: 'facetSeparation', active: Boolean(inputs.facetSeparation), label: 'Facet Joint Separation' },
    { key: 'posteriorRetropulsion', active: Boolean(inputs.posteriorRetropulsion), label: 'Posterior Fragment Retropulsion' },
    { key: 'lateralTranslation', active: Boolean(inputs.lateralTranslation), label: 'Lateral Coronal Translation' },
    { key: 'topplingSign', active: Boolean(inputs.topplingSign), label: 'Anterior Toppling Sign' }
  ];
  const spineAtRiskScore = signs.filter((s) => s.active).length;

  const isPediatric = age < 15;
  const bucklingFactors = [];
  if (age < 7) bucklingFactors.push('Age < 7 years');
  if (region === 'thoracolumbar') bucklingFactors.push('Thoracolumbar junction (T11–L2)');
  if (vblTotal > 2.0) bucklingFactors.push(`VBL > 2.0 (${vblTotal})`);
  if (spineAtRiskScore > 2) bucklingFactors.push(`Spine-at-Risk > 2 (${spineAtRiskScore}/4)`);

  const highBucklingRisk = isPediatric && (spineAtRiskScore > 2 || bucklingFactors.length >= 3);
  const neuroDeficit = Boolean(inputs.neuroDeficit);

  let recommendation = 'Medical Anti-TB Chemotherapy (RIPE/ATT) + Serial Radiographs';
  let alertLevel = 'ok';

  if (neuroDeficit || highBucklingRisk || spineAtRiskScore > 2 || predictedGibbusDeg >= 50 || vblTotal >= 1.5) {
    alertLevel = 'danger';
    recommendation =
      'Early Surgical Stabilization & Anterior Column Reconstruction Recommended (with full anti-TB chemotherapy).';
  } else if (vblTotal > 0.5 || spineAtRiskScore >= 1 || initialKyphosisDeg >= 30 || isPediatric) {
    alertLevel = 'warn';
    recommendation =
      'Borderline / Pediatric Monitoring Zone: Initiate ATT + rigid bracing; repeat standing radiographs every 6–12 weeks (until skeletal maturity if pediatric) and intervene if kyphosis progresses.';
  }

  return {
    age,
    region,
    vbl1,
    vbl2,
    vbl3,
    vblTotal,
    initialKyphosisDeg,
    predictedGibbusDeg,
    spineAtRiskScore,
    signs,
    isPediatric,
    bucklingFactors,
    highBucklingRisk,
    neuroDeficit,
    recommendation,
    alertLevel
  };
}

/**
 * Evaluates SITE (Spinal Infection Treatment Evaluation) Score (3-15 / 0-15 points).
 * Lower scores = higher instability / surgical indication; higher scores = conservative management.
 */
function numOr(val, fallback) {
  if (val === '' || val === null || val === undefined) return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function evaluateSiteScore(inputs = {}) {
  const safeInputs = inputs || {};
  const neurologyPts = clamp(numOr(safeInputs.neurologyPts, 3), 0, 3);
  const locationPts = clamp(numOr(safeInputs.locationPts, 3), 1, 4);
  const radiologyPts = clamp(numOr(safeInputs.radiologyPts, 3), 1, 5);
  const painPts = clamp(numOr(safeInputs.painPts, 1), 0, 2);
  const hostPts = clamp(numOr(safeInputs.hostPts, 1), 0, 1);

  const siteTotal = neurologyPts + locationPts + radiologyPts + painPts + hostPts;
  const acutePlegiaOverride = neurologyPts === 0;

  let siteCategory = 'Mild Infection (13–15) — Non-Surgical Antimicrobial Therapy Recommended';
  let alertLevel = 'ok';
  if (acutePlegiaOverride || siteTotal <= 8) {
    siteCategory = acutePlegiaOverride
      ? 'URGENT SURGICAL OVERRIDE (Acute Plegia / Sphincter Deficit) — Immediate Decompression & Stabilization'
      : 'Severe Infection / Instability (0–8) — Surgical Decompression & Stabilization Recommended';
    alertLevel = 'danger';
  } else if (siteTotal <= 12) {
    siteCategory =
      'Moderate Infection (9–12) — Medical Antibiotic Therapy + Bracing Recommended (Surgery Optional if Refractory)';
    alertLevel = 'warn';
  }

  return {
    neurologyPts,
    locationPts,
    radiologyPts,
    painPts,
    hostPts,
    siteTotal,
    acutePlegiaOverride,
    siteCategory,
    alertLevel
  };
}

/**
 * Builds role-actionable surveillance schedule for Medical TB / Spondylodiscitis vs Surgical Stabilization.
 */
export function buildSurveillanceChecklist(pottResult, siteResult) {
  const isSurgical = pottResult.alertLevel === 'danger' || siteResult.alertLevel === 'danger';
  const items = [
    {
      phase: 'Microbiology & Labs',
      action:
        'Obtain CT-guided biopsy/pus aspirate BEFORE empiric antibiotics whenever clinically safe: AFB smear, MTB GeneXpert MTB/RIF, mycobacterial + pyogenic cultures, ESR, CRP, CBC, renal & hepatic panel.'
    },
    {
      phase: isSurgical ? 'Operative Plan' : 'Medical Therapy',
      action: isSurgical
        ? 'Perform neural decompression + debridement + anterior structural reconstruction (rib/iliac strut or cage) + posterior pedicle instrumentation; send tissue for histology & drug-susceptibility testing.'
        : 'Start weight-based RIPE anti-TB therapy (or culture-directed IV/PO antibiotics for pyogenic spondylodiscitis); check baseline visual acuity/color vision before Ethambutol & monitor LFTs.'
    },
    {
      phase: 'Radiographic Follow-Up',
      action: pottResult.isPediatric
        ? 'MANDATORY PEDIATRIC SURVEILLANCE: Standing AP & lateral radiographs at 6 wk, 3 mo, 6 mo, 12 mo, then annually until skeletal maturity to detect Type I late progression or buckling collapse.'
        : 'Standing AP/lateral radiographs + ESR/CRP at 4–6 wk, 3 mo, 6 mo, and 12 mo; check MRI if pain recurs or new neurological symptoms develop.'
    },
    {
      phase: 'Bracing & Ambulation',
      action:
        'Fit custom TLSO / cervical orthosis as region dictates; enforce strict neurological red-flag precautions (gait clumsiness, paresthesias, bladder hesitancy) with urgent re-imaging triggers.'
    }
  ];

  return { isSurgical, items };
}

/**
 * Renders responsive inline SVG illustrating vertebral collapse (VBL), Rajasekaran gibbus prediction,
 * and active Spine-at-Risk radiographic signs.
 */
export function renderPottSvg(pottResult) {
  const angle = clamp(pottResult.predictedGibbusDeg, 5, 110);
  const angleRad = ((angle * 0.65) * Math.PI) / 180;
  const pivotX = 195;
  const pivotY = 175;
  const topOffsetX = -Math.sin(angleRad) * 95;
  const topOffsetY = -Math.cos(angleRad) * 95;

  const badgeColor =
    pottResult.alertLevel === 'danger' ? '#fb7185' : pottResult.alertLevel === 'warn' ? '#f59e0b' : '#10b981';

  const vblH1 = Math.max(10, Math.round(32 * (1 - pottResult.vbl1 * 0.78)));
  const vblH2 = Math.max(10, Math.round(32 * (1 - pottResult.vbl2 * 0.78)));

  const retropulsionShape = pottResult.signs.find((s) => s.key === 'posteriorRetropulsion')?.active
    ? '<polygon points="154,158 178,150 178,176 154,168" fill="#fb7185" opacity="0.85" /><text x="16" y="166" fill="#fda4af" font-size="10.5" font-weight="700">Retropulsion into canal</text>'
    : '';
  const facetShape = pottResult.signs.find((s) => s.key === 'facetSeparation')?.active
    ? '<circle cx="142" cy="146" r="10" fill="none" stroke="#fb7185" stroke-width="2" stroke-dasharray="3 2" /><text x="16" y="138" fill="#fda4af" font-size="10.5" font-weight="700">Facet separation</text>'
    : '';
  const toppleShape = pottResult.signs.find((s) => s.key === 'topplingSign')?.active
    ? `<line x1="232" y1="265" x2="232" y2="55" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3" /><text x="242" y="88" fill="#fcd34d" font-size="10.5" font-weight="700">Toppling vector</text>`
    : '';
  const lateralBadge = pottResult.signs.find((s) => s.key === 'lateralTranslation')?.active
    ? '<rect x="244" y="254" width="160" height="22" rx="5" fill="rgba(251,113,133,0.22)" stroke="#fb7185" /><text x="252" y="269" fill="#fda4af" font-size="10.5" font-weight="700">AP Lateral Translation (+)</text>'
    : '';

  return `
    <svg viewBox="0 0 420 295" role="img" aria-label="Pott spine vertebral collapse and Rajasekaran Spine-at-Risk diagram">
      <rect width="420" height="295" rx="10" fill="#060b14" />
      <!-- Posterior spinal canal track -->
      <path d="M 152 268 L 152 ${pivotY} L ${152 + topOffsetX} ${pivotY + topOffsetY}" fill="none" stroke="rgba(56,189,248,0.28)" stroke-width="18" stroke-linecap="round" />
      <!-- Distal normal vertebra -->
      <rect x="176" y="220" width="54" height="34" rx="4" fill="rgba(148,163,184,0.18)" stroke="#cbd5e1" stroke-width="1.5" />
      <text x="190" y="241" fill="#e2e8f0" font-size="11" font-weight="700">Distal</text>

      <!-- Diseased collapsed bodies -->
      <polygon points="176,180 228,${180 + (32 - vblH2)} 228,212 176,212" fill="rgba(245,158,11,0.34)" stroke="#f59e0b" stroke-width="1.8" />
      <polygon points="${176 + topOffsetX * 0.28},${142 + topOffsetY * 0.28} ${226 + topOffsetX * 0.28},${142 + topOffsetY * 0.28 + (32 - vblH1)} 228,176 176,176" fill="rgba(251,113,133,0.34)" stroke="#fb7185" stroke-width="1.8" />

      <!-- Proximal body tilted by predicted gibbus angle -->
      <g transform="translate(${pivotX + topOffsetX * 0.72}, ${pivotY + topOffsetY * 0.72}) rotate(${-angle * 0.65})">
        <rect x="-22" y="-18" width="52" height="34" rx="4" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5" />
        <text x="-15" y="4" fill="#e2e8f0" font-size="11" font-weight="700">Prox</text>
      </g>

      ${retropulsionShape}
      ${facetShape}
      ${toppleShape}
      ${lateralBadge}

      <!-- Predicted Gibbus HUD -->
      <rect x="236" y="14" width="170" height="58" rx="7" fill="rgba(15,27,46,0.9)" stroke="${badgeColor}" stroke-width="1.6" />
      <text x="246" y="34" fill="#f8fafc" font-size="11.5" font-weight="700">Pred. Gibbus: ${pottResult.predictedGibbusDeg}°</text>
      <text x="246" y="50" fill="#cbd5e1" font-size="10.5">VBL Sum: ${pottResult.vblTotal} bodies</text>
      <text x="246" y="64" fill="${badgeColor}" font-size="10.5" font-weight="700">Spine-at-Risk: ${pottResult.spineAtRiskScore}/4</text>
    </svg>
  `;
}

/**
 * Generates clean B&W #printable-report HTML summarizing all 3 OpenSpineSuite clinical tabs.
 */
export function formatPrintableSpineReportHtml(snap) {
  const {
    caseId,
    timestampIso,
    sagittalPre,
    sagittalSim,
    tlics,
    sinsNoms,
    cervicalMetrics,
    mjoaResult,
    pottResult,
    siteResult,
    surveillance
  } = snap;

  const post = sagittalSim?.postMetrics || sagittalPre;

  return `
    <div style="border-bottom: 2px solid #000; padding-bottom: 8pt; margin-bottom: 10pt;">
      <h1 style="margin:0; font-size: 15pt;">OpenSpineSuite — De-Identified Spine Planning &amp; Triage Report</h1>
      <div><strong>Case ID (Zero-PHI):</strong> ${esc(caseId || 'SPINE-CASE')} · <strong>Generated (UTC):</strong> ${esc(timestampIso)}</div>
      <div style="font-size:9pt;">Non-SaMD Educational &amp; Open-Science Decision-Support Summary — Not a Medical Device.</div>
    </div>

    <h2>1. Spinopelvic Sagittal Balance, Osteotomy Simulation &amp; Trauma / Oncology Triage</h2>
    <table>
      <thead>
        <tr>
          <th>Parameter</th><th>Pre-Op Baseline</th><th>Projected Post-Op (${sagittalSim?.active ? `${esc(sagittalSim.type.toUpperCase())} ${esc(sagittalSim.level)} ${sagittalSim.angleDeg}°` : 'No Osteotomy'})</th><th>SRS-Schwab / Age Target</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Pelvic Incidence (PI)</td><td>${sagittalPre.piDeg}°</td><td>${post.piDeg}°</td><td>Morphological constant (PI = PT + SS)</td></tr>
        <tr><td>Pelvic Tilt (PT) / Sacral Slope (SS)</td><td>PT ${sagittalPre.ptDeg}° / SS ${sagittalPre.ssDeg}°</td><td>PT ${post.ptDeg}° / SS ${post.ssDeg}°</td><td>Schwab PT [${esc(post.schwab.ptGrade)}] · Age target ~${post.ageTargets.targetPtDeg}°</td></tr>
        <tr><td>Lumbar Lordosis (LL) / PI-LL Mismatch</td><td>LL ${sagittalPre.llDeg}° (PI-LL ${sagittalPre.piLlMismatchDeg}°)</td><td>LL ${post.llDeg}° (PI-LL ${post.piLlMismatchDeg}°)</td><td>Schwab PI-LL [${esc(post.schwab.piLlGrade)}] · Age target ~${post.ageTargets.targetPiLlDeg}°</td></tr>
        <tr><td>Thoracic Kyphosis (TK) / TPA</td><td>TK ${sagittalPre.tkDeg}° / TPA ${sagittalPre.tpaDeg}°</td><td>TK ${post.tkDeg}° / TPA ${post.tpaDeg}°</td><td>Age TPA target ~${post.ageTargets.targetTpaDeg}°</td></tr>
        <tr><td>Sagittal Vertical Axis (SVA)</td><td>${sagittalPre.svaMm} mm</td><td>${post.svaMm} mm</td><td>Schwab SVA [${esc(post.schwab.svaGrade)}] · Age target ~${post.ageTargets.targetSvaMm} mm</td></tr>
      </tbody>
    </table>
    <p><strong>TLICS (PMID 16307197):</strong> ${tlics.total}/10 — ${esc(tlics.recommendation)}<br/>
    <strong>SINS (PMID 20562730) &amp; Bilsky NOMS:</strong> SINS ${sinsNoms.sinsTotal}/18 (${esc(sinsNoms.sinsCategory)}), Bilsky ESCC ${esc(sinsNoms.bilskyGrade)} — ${esc(sinsNoms.nomsPlan)}</p>

    <h2>2. Cervical Myelopathy, OPLL K-Line &amp; Cord Caliper</h2>
    <table>
      <thead>
        <tr><th>K-Line Status (PMID 19092610)</th><th>MSCC / MCC / Pavlov</th><th>mJOA (0–18) &amp; Nurick (0–5)</th><th>Surgical Approach Consideration</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${esc(cervicalMetrics.kLineStatus)}</strong><br/>Clearance: ${cervicalMetrics.kLineClearanceMm} mm</td>
          <td>MSCC: ${cervicalMetrics.msccPercent}%<br/>MCC: ${cervicalMetrics.mccPercent}%<br/>Pavlov: ${cervicalMetrics.pavlovTorgRatio}</td>
          <td>mJOA: ${mjoaResult.mjoaTotal}/18 (${esc(mjoaResult.mjoaSeverity)})<br/>Nurick Grade: ${mjoaResult.nurick}</td>
          <td>${esc(mjoaResult.approachSummary)}</td>
        </tr>
      </tbody>
    </table>

    <h2>3. Spinal Tuberculosis (Pott's), Rajasekaran Spine-at-Risk &amp; SITE Score</h2>
    <table>
      <thead>
        <tr><th>VBL &amp; Predicted Gibbus (PMID 11964635)</th><th>Rajasekaran Spine-at-Risk (0–4)</th><th>SITE Score (3–15)</th><th>Management &amp; Surveillance Plan</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>Total VBL: ${pottResult.vblTotal}<br/>Predicted Final Gibbus: <strong>${pottResult.predictedGibbusDeg}°</strong><br/>(5.5 + 30.5 × VBL)</td>
          <td>${pottResult.spineAtRiskScore}/4 signs<br/>Buckling Risk: ${pottResult.highBucklingRisk ? 'HIGH' : 'Standard'}</td>
          <td><strong>${siteResult.siteTotal}/15</strong><br/>${esc(siteResult.siteCategory)}</td>
          <td>${esc(pottResult.recommendation)}</td>
        </tr>
      </tbody>
    </table>
    <ul>
      ${surveillance.items.map((it) => `<li><strong>${esc(it.phase)}:</strong> ${esc(it.action)}</li>`).join('')}
    </ul>

    <div style="font-size:8.5pt; margin-top: 10pt; border-top: 1px solid #000; padding-top: 4pt;">
      <strong>Verified References (PMIDs):</strong> 23756751 (SRS-Schwab), 20562730 (SINS), 16307197 (TLICS), 19092610 (Fujiyoshi Cervical K-Line), 11964635 / 11603534 (Rajasekaran Pott Deformity).
    </div>
  `;
}
