/**
 * Tab 2 Domain Engine:
 * - Cervical Myelopathy & OPLL K-Line Geometric Caliper (Fujiyoshi / K-Line 2008, PMID 19092610; ref 19050663)
 * - Maximum Spinal Cord Compression (MSCC %), Maximum Canal Compromise (MCC %) & Pavlov/Torg Ratio
 * - Modified JOA (mJOA 0-18) & Nurick (0-5) Disability Grader
 */

export const CERVICAL_PMID_REFERENCE = {
  pmid: '19050663',
  primaryPmid: '19092610',
  url: 'https://pubmed.ncbi.nlm.nih.gov/19092610/',
  citation:
    'Fujiyoshi T, Yamazaki M, Kawabe J, et al. A new concept for making decisions regarding the surgical approach for cervical OPLL: the K-line. Spine (Phila Pa 1976). 2008;33(26):E990-E993 (PMID 19092610; prompt index ref 19050663).'
};

export const CERVICAL_PHANTOMS = [
  {
    id: 'kline-plus-lordotic',
    name: 'K-Line (+) Lordotic OPLL (C4–C5)',
    meta: 'Lordosis +14° · OPLL 34% · Posterior Laminoplasty Favorable',
    c2c7AngleDeg: 14,
    opllThicknessPct: 34,
    facing: 'right',
    pxPerMm: 3.1,
    landmarks: {
      c2Mid: { x: 278, y: 108 },
      c7Mid: { x: 278, y: 392 },
      opllPeak: { x: 306, y: 246 }
    },
    calipers: { da: 8.6, di: 6.2, db: 8.4, Da: 14.5, Di: 9.6, Db: 14.2, bodyWidthMm: 17.5 },
    mjoa: { upperMotor: 4, lowerMotor: 5, sensory: 2, sphincter: 3, nurick: 2 },
    clinicalNote:
      'Preserved cervical lordosis (+14°) keeps the OPLL apex cleanly anterior to the C2–C7 K-line. Posterior decompression (open-door / French-door laminoplasty or laminectomy + fusion) achieves reliable posterior spinal cord drift.'
  },
  {
    id: 'kline-minus-kyphotic',
    name: 'K-Line (-) Kyphotic OPLL Trap (C4–C5)',
    meta: 'Kyphosis -8° · OPLL 52% · Posterior-Only Decompression FAILS',
    c2c7AngleDeg: -8,
    opllThicknessPct: 52,
    facing: 'right',
    pxPerMm: 3.1,
    landmarks: {
      c2Mid: { x: 282, y: 108 },
      c7Mid: { x: 282, y: 392 },
      opllPeak: { x: 256, y: 244 }
    },
    calipers: { da: 8.4, di: 4.1, db: 8.2, Da: 14.0, Di: 6.7, Db: 13.8, bodyWidthMm: 18.0 },
    mjoa: { upperMotor: 2, lowerMotor: 3, sensory: 1, sphincter: 2, nurick: 3 },
    clinicalNote:
      'CRITICAL K-LINE (-) TRAP: Cervical kyphosis (-8°) causes the C4–C5 OPLL apex to project posterior to the K-line. Posterior laminoplasty alone cannot shift the cord away from anterior compression (mean recovery ~13.9% vs 66%). Consider anterior corpectomy/ACDF or posterior decompression with kyphosis correction.'
  },
  {
    id: 'kline-minus-massive',
    name: 'K-Line (-) Massive Hill-Type OPLL (>60%)',
    meta: 'Neutral +2° · OPLL 66% · Severe Cord Compression',
    c2c7AngleDeg: 2,
    opllThicknessPct: 66,
    facing: 'right',
    pxPerMm: 3.1,
    landmarks: {
      c2Mid: { x: 280, y: 108 },
      c7Mid: { x: 280, y: 392 },
      opllPeak: { x: 252, y: 238 }
    },
    calipers: { da: 8.5, di: 3.4, db: 8.3, Da: 14.2, Di: 4.8, Db: 14.0, bodyWidthMm: 17.8 },
    mjoa: { upperMotor: 2, lowerMotor: 2, sensory: 1, sphincter: 1, nurick: 4 },
    clinicalNote:
      'Thick >60% canal occupancy crosses the K-line despite near-neutral sagittal alignment. High-risk dural ossification zone: evaluate CT "double-layer" sign before anterior floating/corpectomy vs staged 360° decompression + fusion.'
  },
  {
    id: 'csm-multilevel-stenosis',
    name: 'Multilevel CSM + Congenital Canal Stenosis',
    meta: 'Lordosis +10° · Pavlov 0.67 · K-Line (+)',
    c2c7AngleDeg: 10,
    opllThicknessPct: 28,
    facing: 'right',
    pxPerMm: 3.1,
    landmarks: {
      c2Mid: { x: 278, y: 108 },
      c7Mid: { x: 278, y: 392 },
      opllPeak: { x: 298, y: 252 }
    },
    calipers: { da: 8.4, di: 5.1, db: 8.2, Da: 12.0, Di: 6.2, Db: 11.8, bodyWidthMm: 17.8 },
    mjoa: { upperMotor: 3, lowerMotor: 4, sensory: 2, sphincter: 3, nurick: 2 },
    clinicalNote:
      'Developmental stenosis (Pavlov/Torg ratio <0.80) with multilevel disc-osteophyte bars and ligamentum flavum buckling. K-line (+) lordosis allows effective multi-level posterior laminoplasty or laminectomy + lateral mass fusion.'
  }
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes exact K-line signed perpendicular clearance (mm), MSCC %, MCC %, and Pavlov/Torg ratio.
 */
export function computeCervicalMetrics(params) {
  const { landmarks, facing = 'right', pxPerMm = 3.1, calipers } = params;
  const sign = facing === 'right' ? 1 : -1;

  const p2 = landmarks.c2Mid;
  const p7 = landmarks.c7Mid;
  const peak = landmarks.opllPeak;

  const dx = p7.x - p2.x;
  const dy = p7.y - p2.y;
  const len = Math.hypot(dx, dy) || 1;
  const t = clamp((peak.y - p2.y) / (dy || 1), 0, 1);
  const xOnLine = p2.x + t * dx;

  // Perpendicular projection onto K-line; positive = OPLL stays anterior to K-line
  const cosAngle = Math.abs(dy) / len;
  const clearancePx = (peak.x - xOnLine) * sign * cosAngle;
  const kLineClearanceMm = clearancePx / (pxPerMm || 3.1);
  const isKLinePositive = kLineClearanceMm > 0.2;

  const da = Math.max(0.5, Number(calipers.da) || 8.5);
  const di = Math.max(0.5, Number(calipers.di) || 5.0);
  const db = Math.max(0.5, Number(calipers.db) || 8.5);
  const cordRef = (da + db) / 2;
  const msccPercent = clamp((1 - di / cordRef) * 100, 0, 95);

  const Da = Math.max(1.0, Number(calipers.Da) || 14.0);
  const Di = Math.max(0.5, Number(calipers.Di) || 8.0);
  const Db = Math.max(1.0, Number(calipers.Db) || 14.0);
  const canalRef = (Da + Db) / 2;
  const mccPercent = clamp((1 - Di / canalRef) * 100, 0, 95);

  const bodyW = Math.max(8, Number(calipers.bodyWidthMm) || 17.5);
  const pavlovTorgRatio = canalRef / bodyW;

  let pavlovStatus = 'Normal Canal Caliber (>= 0.82)';
  if (pavlovTorgRatio < 0.7) {
    pavlovStatus = 'Severe Congenital Stenosis (< 0.70)';
  } else if (pavlovTorgRatio < 0.82) {
    pavlovStatus = 'Developmental Cervical Stenosis (< 0.82)';
  }

  return {
    kLineStatus: isKLinePositive ? 'K-Line (+)' : 'K-Line (-)',
    isKLinePositive,
    kLineClearanceMm: Number(kLineClearanceMm.toFixed(1)),
    msccPercent: Number(msccPercent.toFixed(1)),
    mccPercent: Number(mccPercent.toFixed(1)),
    pavlovTorgRatio: Number(pavlovTorgRatio.toFixed(2)),
    pavlovStatus
  };
}

/**
 * Evaluates mJOA (0-18) & Nurick (0-5) disability scores and synthesizes surgical approach guidance.
 */
export function evaluateMjoaAndNurick(scores, cervicalMetrics, c2c7AngleDeg = 10) {
  const upperMotor = clamp(Number(scores.upperMotor) || 0, 0, 5);
  const lowerMotor = clamp(Number(scores.lowerMotor) || 0, 0, 7);
  const sensory = clamp(Number(scores.sensory) || 0, 0, 3);
  const sphincter = clamp(Number(scores.sphincter) || 0, 0, 3);
  const nurick = clamp(Number(scores.nurick) || 0, 0, 5);

  const mjoaTotal = upperMotor + lowerMotor + sensory + sphincter;
  let mjoaSeverity = 'Normal (18)';
  let alertLevel = 'ok';
  if (mjoaTotal <= 11) {
    mjoaSeverity = 'Severe Myelopathy (0–11)';
    alertLevel = 'danger';
  } else if (mjoaTotal <= 14) {
    mjoaSeverity = 'Moderate Myelopathy (12–14)';
    alertLevel = 'warn';
  } else if (mjoaTotal <= 17) {
    mjoaSeverity = 'Mild Myelopathy (15–17)';
    alertLevel = 'ok';
  }

  if (!cervicalMetrics.isKLinePositive) {
    alertLevel = 'danger';
  }

  let approachSummary = '';
  if (!cervicalMetrics.isKLinePositive) {
    approachSummary =
      `K-LINE (-) ALERT (clearance ${cervicalMetrics.kLineClearanceMm} mm): Posterior laminoplasty alone fails to produce adequate posterior spinal cord drift. Prefer Anterior Decompression & Fusion (ACDF / Corpectomy, checking CT for dural ossification) or Posterior Laminectomy + Instrumented Kyphosis Correction (360° if fixed).`;
  } else if (c2c7AngleDeg < 0) {
    approachSummary =
      `K-Line (+) borderline with kyphotic alignment (${c2c7AngleDeg}°): Avoid stand-alone laminoplasty; favor anterior lordosis restoration or posterior instrumented fusion.`;
  } else {
    approachSummary =
      `K-Line (+) with preserved lordosis (+${c2c7AngleDeg}°, clearance +${cervicalMetrics.kLineClearanceMm} mm): Posterior decompression (laminoplasty or laminectomy + fusion) provides safe posterior cord shift away from anterior OPLL/disc bars.`;
  }

  if (mjoaTotal <= 14) {
    approachSummary += ` AOSpine Guideline: Surgical decompression strongly recommended for ${mjoaSeverity}.`;
  } else {
    approachSummary += ` Mild mJOA (${mjoaTotal}/18): Offer surgical decompression or closely supervised serial clinical/MRI surveillance if non-progressive.`;
  }

  return {
    mjoaTotal,
    mjoaSeverity,
    nurick,
    alertLevel,
    approachSummary
  };
}

/**
 * Updates C2-C7 alignment & OPLL peak geometry cleanly when sliders are adjusted.
 */
export function buildLandmarksFromAngles({ c2c7AngleDeg, opllThicknessPct, facing = 'right' }) {
  const sign = facing === 'right' ? 1 : -1;
  const c2Mid = { x: 280, y: 108 };
  const c7Mid = { x: 280, y: 392 };

  // Lordosis shifts mid-cervical column anteriorly (+x * sign); kyphosis shifts posteriorly (-x * sign)
  const midCurveOffset = clamp(c2c7AngleDeg * 2.2, -36, 48);
  const canalWidthPx = 44; // ~14 mm * 3.1 px/mm
  const postWallMidX = 280 + sign * midCurveOffset + sign * (canalWidthPx / 2);
  const opllProtrusionPx = clamp((opllThicknessPct / 100) * canalWidthPx, 2, canalWidthPx - 3);

  return {
    c2Mid,
    c7Mid,
    opllPeak: {
      x: Math.round(postWallMidX - sign * opllProtrusionPx),
      y: 246
    }
  };
}

/**
 * Renders sagittal C2-C7 cervical spine, spinal cord T2 MRI silhouette, OPLL mass, K-Line,
 * MSCC/MCC caliper indicators, and draggable C2 / C7 / OPLL Peak handles.
 */
export function renderCervicalKLineCanvas(canvas, state) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { landmarks, c2c7AngleDeg, facing, bgImage, bgOpacity, computed, activeHandleKey } = state;
  const sign = facing === 'right' ? 1 : -1;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#060b14';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  if (bgImage) {
    ctx.save();
    ctx.globalAlpha = clamp(Number(bgOpacity) || 0.78, 0.1, 1.0);
    const scale = Math.min(w / bgImage.width, h / bgImage.height);
    const dw = bgImage.width * scale;
    const dh = bgImage.height * scale;
    ctx.drawImage(bgImage, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    drawProceduralCervicalCanal(ctx, landmarks, c2c7AngleDeg, sign, computed.isKLinePositive);
  }

  // Draw the K-Line (C2 midpoint -> C7 midpoint, extended slightly past C2 and C7)
  const p2 = landmarks.c2Mid;
  const p7 = landmarks.c7Mid;
  const dx = p7.x - p2.x;
  const dy = p7.y - p2.y;
  const lineColor = computed.isKLinePositive ? '#10b981' : '#fb7185';

  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(p2.x - dx * 0.14, p2.y - dy * 0.14);
  ctx.lineTo(p7.x + dx * 0.14, p7.y + dy * 0.14);
  ctx.stroke();
  ctx.setLineDash([]);

  // Horizontal clearance vector from K-line to OPLL Peak
  const peak = landmarks.opllPeak;
  const t = clamp((peak.y - p2.y) / (dy || 1), 0, 1);
  const xLine = p2.x + t * dx;

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(xLine, peak.y);
  ctx.lineTo(peak.x, peak.y);
  ctx.stroke();

  // Status badge on canvas
  ctx.fillStyle = computed.isKLinePositive ? 'rgba(16, 185, 129, 0.18)' : 'rgba(251, 113, 133, 0.22)';
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1.6;
  ctx.fillRect(14, 14, 290, 58);
  ctx.strokeRect(14, 14, 290, 58);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(
    `${computed.kLineStatus} · Clearance: ${computed.kLineClearanceMm >= 0 ? '+' : ''}${computed.kLineClearanceMm} mm`,
    24,
    36
  );
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '12px ui-monospace, monospace';
  ctx.fillText(`MSCC: ${computed.msccPercent}% | MCC: ${computed.mccPercent}% | Pavlov: ${computed.pavlovTorgRatio}`, 24, 56);
  ctx.restore();

  // Draggable handles: C2 Midpoint, C7 Midpoint, OPLL Peak
  const handles = [
    { key: 'c2Mid', label: 'C2 Mid', color: '#38bdf8', pt: p2 },
    { key: 'c7Mid', label: 'C7 Mid', color: '#38bdf8', pt: p7 },
    { key: 'opllPeak', label: 'OPLL / Disc Peak', color: '#f59e0b', pt: peak }
  ];
  for (const hdl of handles) {
    const active = activeHandleKey === hdl.key;
    ctx.save();
    ctx.beginPath();
    ctx.arc(hdl.pt.x, hdl.pt.y, active ? 9.5 : 7, 0, Math.PI * 2);
    ctx.fillStyle = hdl.color;
    ctx.fill();
    ctx.lineWidth = active ? 3 : 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 11.5px ui-monospace, monospace';
    ctx.fillText(hdl.label, hdl.pt.x + 12, hdl.pt.y + 4);
    ctx.restore();
  }
}

function drawProceduralCervicalCanal(ctx, landmarks, c2c7AngleDeg, sign, isKLinePositive) {
  const p2 = landmarks.c2Mid;
  const p7 = landmarks.c7Mid;
  const peak = landmarks.opllPeak;
  const midCurveOffset = clamp(c2c7AngleDeg * 2.2, -36, 48);
  const canalHalfW = 22;

  ctx.save();
  // Canal centerline curve (quadratic bezier from C2 to C7 bowing anteriorly with lordosis)
  const ctrlX = (p2.x + p7.x) / 2 + sign * midCurveOffset;
  const ctrlY = (p2.y + p7.y) / 2;

  // CSF T2 bright column
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.lineWidth = canalHalfW * 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p2.x, p2.y);
  ctx.quadraticCurveTo(ctrlX, ctrlY, p7.x, p7.y);
  ctx.stroke();

  // Spinal cord draping posteriorly over OPLL peak when compressed
  const cordDeflect = sign === 1 ? Math.min(peak.x - 10, ctrlX - 2) : Math.max(peak.x + 10, ctrlX + 2);
  ctx.strokeStyle = isKLinePositive ? 'rgba(203, 213, 225, 0.85)' : 'rgba(251, 113, 133, 0.9)';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(p2.x - sign * 2, p2.y - 16);
  ctx.quadraticCurveTo(cordDeflect, peak.y, p7.x - sign * 2, p7.y + 18);
  ctx.stroke();

  // C2-C7 Vertebral Bodies (anterior to canal) & Spinous/Spinolaminar line (posterior to canal)
  const levels = ['C2', 'C3', 'C4', 'C5', 'C6', 'C7'];
  for (let i = 0; i < levels.length; i += 1) {
    const t = i / (levels.length - 1);
    const cx = (1 - t) * (1 - t) * p2.x + 2 * (1 - t) * t * ctrlX + t * t * p7.x;
    const cy = (1 - t) * (1 - t) * p2.y + 2 * (1 - t) * t * ctrlY + t * t * p7.y;
    const bodyX = cx + sign * (canalHalfW + 30);
    const bodyW = 46;
    const bodyH = i === 0 ? 44 : 38;

    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.fillRect(bodyX - bodyW / 2, cy - bodyH / 2, bodyW, bodyH);
    ctx.strokeRect(bodyX - bodyW / 2, cy - bodyH / 2, bodyW, bodyH);

    // Label
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.fillText(levels[i], bodyX - 8, cy + 4);

    // Posterior lamina/spinous silhouette
    const lamX = cx - sign * (canalHalfW + 16);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillRect(lamX - 10, cy - 12, 20, 24);
    ctx.strokeRect(lamX - 10, cy - 12, 20, 24);
  }

  // OPLL calcified plaque protruding from posterior longitudinal ligament toward peak
  const baseAntX = ctrlX + sign * canalHalfW;
  ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(baseAntX, peak.y - 62);
  ctx.quadraticCurveTo(peak.x, peak.y, baseAntX, peak.y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
