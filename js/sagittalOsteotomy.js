/**
 * Tab 1 Domain Engine:
 * - Zero-Upload Spinopelvic Sagittal Balance Caliper (PI, PT, SS, LL, TK, PI-LL, SVA, TPA)
 * - Age-Adjusted Targets & SRS-Schwab Modifiers (Schwab 2013, PMID 23756751)
 * - Live Geometric Pedicle Subtraction Osteotomy (PSO) & Smith-Petersen Osteotomy (SPO) Simulator
 * - AO/TLICS (Vaccaro 2005, PMID 16307197) & SINS (Fisher 2010, PMID 20562730) + Bilsky ESCC / NOMS
 */

export const SPINE_STAGE_PMID_REFERENCES = [
  {
    pmid: '23756751',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23756751/',
    citation: 'Terran J, Schwab F, Shaffrey CI, et al. The SRS-Schwab adult spinal deformity classification: assessment and clinical correlations based on a prospective operative and nonoperative cohort. Neurosurgery. 2013;73(4):559-568.'
  },
  {
    pmid: '20562730',
    url: 'https://pubmed.ncbi.nlm.nih.gov/20562730/',
    citation: 'Fisher CG et al. A novel classification system for spinal instability in neoplastic disease (SINS). Spine (Phila Pa 1976). 2010;35(22):E1221-E1229.'
  },
  {
    pmid: '16307197',
    url: 'https://pubmed.ncbi.nlm.nih.gov/16307197/',
    citation: 'Lee JY, Vaccaro AR, Lim MR, et al. Thoracolumbar injury classification and severity score: a new paradigm for the treatment of thoracolumbar spine trauma (TLICS). J Orthop Sci. 2005;10(6):671-675.'
  }
];

export const SAGITTAL_PHANTOMS = [
  {
    id: 'adult-sagittal-imbalance',
    name: 'Adult Sagittal Imbalance (Flatback)',
    meta: 'PI 58° · PT 32° (++) · SVA +115 mm (++)',
    age: 68,
    pxPerMm: 0.72,
    facing: 'right',
    clinicalNote:
      'Severe fixed iatrogenic/degenerative flatback with marked pelvic retroversion (PT 32°), PI-LL mismatch >40°, and forward C7 plumbline (+115 mm). Candidate for L3/L4 Pedicle Subtraction Osteotomy (PSO 25–30°).',
    defaultOsteotomy: { type: 'pso', level: 'L3', angleDeg: 30 },
    landmarks: {
      femHead: { x: 330, y: 635 },
      s1Post: { x: 269, y: 558 },
      s1Ant: { x: 307, y: 577 },
      l1Post: { x: 283, y: 419 },
      l1Ant: { x: 321, y: 425 },
      t1Post: { x: 343, y: 195 },
      t1Ant: { x: 367, y: 213 },
      c7Center: { x: 352, y: 178 }
    }
  },
  {
    id: 'roussouly-type4',
    name: 'Roussouly Type 4 Hyperlordosis',
    meta: 'PI 68° · SS 52° · LL 74° · SVA +15 mm',
    age: 42,
    pxPerMm: 0.72,
    facing: 'right',
    clinicalNote:
      'High-PI, steep sacral slope (>45°) Roussouly Type 4 morphotype with harmonic deep lumbar lordosis extending up to T12/L1 and neutral sagittal balance. Avoid over-flattening during short-segment fusion.',
    defaultOsteotomy: { type: 'none', level: 'L4', angleDeg: 0 },
    landmarks: {
      femHead: { x: 330, y: 635 },
      s1Post: { x: 295, y: 541 },
      s1Ant: { x: 321, y: 575 },
      l1Post: { x: 278, y: 417 },
      l1Ant: { x: 314, y: 403 },
      t1Post: { x: 298, y: 188 },
      t1Ant: { x: 326, y: 200 },
      c7Center: { x: 306, y: 168 }
    }
  },
  {
    id: 'degenerative-flatback',
    name: 'Degenerative Flatback (Compensated)',
    meta: 'PI 52° · PT 26° (+) · SVA +60 mm (+)',
    age: 64,
    pxPerMm: 0.72,
    facing: 'right',
    clinicalNote:
      'Loss of lower lumbar lordosis (L4–S1) masked partially by pelvic retroversion (PT 26°) and thoracic hypokyphosis. Amenable to multilevel SPO / Ponte osteotomies or anterior-posterior TLIF/ALIF if discs are mobile.',
    defaultOsteotomy: { type: 'spo', level: 'L4', angleDeg: 14 },
    landmarks: {
      femHead: { x: 330, y: 635 },
      s1Post: { x: 276, y: 554 },
      s1Ant: { x: 314, y: 572 },
      l1Post: { x: 273, y: 419 },
      l1Ant: { x: 311, y: 417 },
      t1Post: { x: 309, y: 193 },
      t1Ant: { x: 337, y: 207 },
      c7Center: { x: 319, y: 174 }
    }
  }
];

export const LANDMARK_META = [
  { key: 'femHead', label: 'Femoral Head Center', short: 'FH', color: '#fb7185' },
  { key: 's1Post', label: 'S1 Endplate Posterior', short: 'S1-P', color: '#f59e0b' },
  { key: 's1Ant', label: 'S1 Endplate Anterior', short: 'S1-A', color: '#f59e0b' },
  { key: 'l1Post', label: 'L1 Endplate Posterior', short: 'L1-P', color: '#38bdf8' },
  { key: 'l1Ant', label: 'L1 Endplate Anterior', short: 'L1-A', color: '#38bdf8' },
  { key: 't1Post', label: 'T1 Endplate Posterior', short: 'T1-P', color: '#10b981' },
  { key: 't1Ant', label: 'T1 Endplate Anterior', short: 'T1-A', color: '#10b981' },
  { key: 'c7Center', label: 'C7 Plumbline Center', short: 'C7', color: '#a78bfa' }
];

function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function mid(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function rotatePoint(pt, pivot, thetaRad) {
  const cos = Math.cos(thetaRad);
  const sin = Math.sin(thetaRad);
  const dx = pt.x - pivot.x;
  const dy = pt.y - pivot.y;
  return {
    x: pivot.x + dx * cos - dy * sin,
    y: pivot.y + dx * sin + dy * cos
  };
}

export function cloneLandmarks(landmarks) {
  const out = {};
  for (const k of Object.keys(landmarks)) {
    out[k] = { x: landmarks[k].x, y: landmarks[k].y };
  }
  return out;
}

/**
 * Age-adjusted spinopelvic HRQOL targets (Schwab 2013 & Lafage physiological bands).
 */
export function computeAgeAdjustedTargets(age = 65) {
  const a = clamp(Number(age) || 65, 18, 95);
  const targetPtDeg = Math.round(clamp(10 + 0.22 * a, 14, 27));
  const targetPiLlDeg = Math.round(clamp((a - 55) * 0.35, -4, 12));
  const targetSvaMm = Math.round(clamp((a - 35) * 1.35, 15, 60));
  const targetTpaDeg = Math.round(clamp(8 + 0.16 * a, 10, 22));
  return {
    age: a,
    targetPtDeg,
    targetPiLlDeg,
    targetSvaMm,
    targetTpaDeg
  };
}

/**
 * SRS-Schwab Sagittal Modifiers (Schwab 2013, PMID 23756751).
 */
export function gradeSchwabModifiers({ piLlMismatchDeg, svaMm, ptDeg }) {
  const piLlGrade = piLlMismatchDeg < 10 ? '0' : piLlMismatchDeg <= 20 ? '+' : '++';
  const svaGrade = svaMm < 40 ? '0' : svaMm <= 95 ? '+' : '++';
  const ptGrade = ptDeg < 20 ? '0' : ptDeg <= 30 ? '+' : '++';

  let overallAlert = 'ok';
  if (piLlGrade === '++' || svaGrade === '++' || ptGrade === '++') {
    overallAlert = 'danger';
  } else if (piLlGrade === '+' || svaGrade === '+' || ptGrade === '+') {
    overallAlert = 'warn';
  }

  return {
    piLlGrade,
    svaGrade,
    ptGrade,
    summaryString: `PI-LL [${piLlGrade}] · SVA [${svaGrade}] · PT [${ptGrade}]`,
    overallAlert
  };
}

/**
 * Computes exact radiographic spinopelvic metrics from standing lateral landmarks.
 * Note: PI = PT + SS holds as an exact geometric identity.
 */
export function computeSpinopelvicMetrics(landmarks, options = {}) {
  const facing = options.facing === 'left' ? 'left' : 'right';
  const sign = facing === 'right' ? 1 : -1;
  const pxPerMm = clamp(Number(options.pxPerMm) || 0.72, 0.2, 4.0);
  const age = clamp(Number(options.age) || 65, 18, 95);

  const s1Mid = mid(landmarks.s1Post, landmarks.s1Ant);
  const l1Mid = mid(landmarks.l1Post, landmarks.l1Ant);
  const t1Mid = mid(landmarks.t1Post, landmarks.t1Ant);
  const fh = landmarks.femHead;

  // S1 superior endplate vector (posterior -> anterior in anatomical facing coordinates)
  const vS1x = (landmarks.s1Ant.x - landmarks.s1Post.x) * sign;
  const vS1y = landmarks.s1Ant.y - landmarks.s1Post.y; // +y is caudal
  const ssDeg = radToDeg(Math.atan2(vS1y, vS1x));

  // Femoral Head -> S1 Midpoint axis
  const vAxisX = (s1Mid.x - fh.x) * sign;
  const vAxisY = s1Mid.y - fh.y; // negative (cranial)
  // PT: positive when S1Mid sits posterior to femoral head (pelvic retroversion)
  const ptDeg = radToDeg(Math.atan2(-vAxisX, -vAxisY));

  // Geometric identity: PI = PT + SS
  const piDeg = ptDeg + ssDeg;

  // L1 superior endplate tilt & Lumbar Lordosis (L1-S1 Cobb)
  const vL1x = (landmarks.l1Ant.x - landmarks.l1Post.x) * sign;
  const vL1y = landmarks.l1Ant.y - landmarks.l1Post.y;
  const l1TiltDeg = radToDeg(Math.atan2(vL1y, vL1x));
  const llDeg = ssDeg - l1TiltDeg;

  // T1 superior endplate tilt & Thoracic Kyphosis (T1-L1 Cobb)
  const vT1x = (landmarks.t1Ant.x - landmarks.t1Post.x) * sign;
  const vT1y = landmarks.t1Ant.y - landmarks.t1Post.y;
  const t1TiltDeg = radToDeg(Math.atan2(vT1y, vT1x));
  const tkDeg = t1TiltDeg - l1TiltDeg;

  // SVA (mm): C7 plumbline horizontal offset from S1 posterosuperior corner
  const svaMm = ((landmarks.c7Center.x - landmarks.s1Post.x) * sign) / pxPerMm;

  // T1 Spinopelvic Inclination & T1 Pelvic Angle (TPA = PT + T1SPi)
  const vT1AxisX = (t1Mid.x - fh.x) * sign;
  const vT1AxisY = t1Mid.y - fh.y;
  const t1SpiDeg = radToDeg(Math.atan2(vT1AxisX, -vT1AxisY));
  const tpaDeg = ptDeg + t1SpiDeg;

  const piLlMismatchDeg = piDeg - llDeg;
  const schwab = gradeSchwabModifiers({ piLlMismatchDeg, svaMm, ptDeg });
  const ageTargets = computeAgeAdjustedTargets(age);

  let roussoulyType = 'Type 3 (Balanced Neutral SS 35–45°)';
  if (ssDeg < 35 && llDeg < 45) {
    roussoulyType = 'Type 1 / 2 (Low SS <35°, Flat/Short Lordosis)';
  } else if (ssDeg > 45) {
    roussoulyType = 'Type 4 (High SS >45°, High PI / Hyperlordotic)';
  } else if (piLlMismatchDeg > 15) {
    roussoulyType = 'Degenerative Loss of Lordosis (Mismatch >15°)';
  }

  return {
    piDeg: Number(piDeg.toFixed(1)),
    ptDeg: Number(ptDeg.toFixed(1)),
    ssDeg: Number(ssDeg.toFixed(1)),
    llDeg: Number(llDeg.toFixed(1)),
    tkDeg: Number(tkDeg.toFixed(1)),
    piLlMismatchDeg: Number(piLlMismatchDeg.toFixed(1)),
    svaMm: Number(svaMm.toFixed(1)),
    tpaDeg: Number(tpaDeg.toFixed(1)),
    t1SpiDeg: Number(t1SpiDeg.toFixed(1)),
    roussoulyType,
    schwab,
    ageTargets,
    centers: { fh, s1Mid, l1Mid, t1Mid }
  };
}

/**
 * Simulates a lumbar PSO (15-35°) or SPO (5-15°) closing-wedge osteotomy at L2-L5,
 * rotating proximal spine segments posteriorly around the anterior-column osteotomy hinge
 * and applying physiological reciprocal pelvic de-retroversion around the femoral heads.
 */
export function simulateOsteotomy(landmarks, preMetrics, config = {}, options = {}) {
  const type = config.type === 'pso' || config.type === 'spo' ? config.type : 'none';
  const level = ['L2', 'L3', 'L4', 'L5'].includes(config.level) ? config.level : 'L3';
  const angleDeg = type === 'none' ? 0 : clamp(Number(config.angleDeg) || 0, 0, 40);
  const facing = options.facing === 'left' ? 'left' : 'right';
  const sign = facing === 'right' ? 1 : -1;

  if (type === 'none' || angleDeg <= 0.1) {
    return {
      active: false,
      type,
      level,
      angleDeg: 0,
      postLandmarks: cloneLandmarks(landmarks),
      postMetrics: preMetrics,
      pivot: null,
      wedgePoly: null,
      biomechanicalNote: 'Baseline pre-operative sagittal geometry (no osteotomy wedge applied).'
    };
  }

  const levelFraction = { L5: 0.16, L4: 0.36, L3: 0.56, L2: 0.78 }[level];
  const s1Mid = mid(landmarks.s1Post, landmarks.s1Ant);
  const l1Mid = mid(landmarks.l1Post, landmarks.l1Ant);
  const s1Ant = landmarks.s1Ant;
  const l1Ant = landmarks.l1Ant;

  // Hinge pivot: Anterior cortex for PSO (closing wedge), Posterior column / disc pivot for SPO
  const antX = s1Ant.x + (l1Ant.x - s1Ant.x) * levelFraction;
  const antY = s1Ant.y + (l1Ant.y - s1Ant.y) * levelFraction;
  const postX = landmarks.s1Post.x + (landmarks.l1Post.x - landmarks.s1Post.x) * levelFraction;
  const postY = landmarks.s1Post.y + (landmarks.l1Post.y - landmarks.l1Post.y) * levelFraction;

  const pivot = type === 'pso' ? { x: antX, y: antY } : { x: (antX + postX) / 2, y: (antY + postY) / 2 };

  // Rotate proximal segments posteriorly (increases lumbar lordosis by angleDeg)
  const wedgeRotRad = degToRad(-angleDeg * sign);
  const postLandmarks = cloneLandmarks(landmarks);
  for (const key of ['l1Post', 'l1Ant', 't1Post', 't1Ant', 'c7Center']) {
    postLandmarks[key] = rotatePoint(landmarks[key], pivot, wedgeRotRad);
  }

  // Physiological reciprocal pelvic de-retroversion around femoral heads when hyper-retroverted
  const excessPt = Math.max(0, preMetrics.ptDeg - preMetrics.ageTargets.targetPtDeg);
  const pelvicRelaxDeg = clamp(excessPt * clamp(angleDeg / 30, 0, 1) * 0.75, 0, excessPt);
  const pelvicRotRad = degToRad(pelvicRelaxDeg * sign); // anterior pelvic tilt reduces PT & advances C7 slightly

  if (pelvicRelaxDeg > 0.1) {
    const fh = postLandmarks.femHead;
    for (const key of ['s1Post', 's1Ant', 'l1Post', 'l1Ant', 't1Post', 't1Ant', 'c7Center']) {
      postLandmarks[key] = rotatePoint(postLandmarks[key], fh, pelvicRotRad);
    }
  }

  const rotatedPivot = pelvicRelaxDeg > 0.1 ? rotatePoint(pivot, postLandmarks.femHead, pelvicRotRad) : pivot;
  const wedgeHalfRad = degToRad(angleDeg / 2);
  const span = 34;
  const wedgePoly = [
    rotatedPivot,
    {
      x: rotatedPivot.x - span * sign * Math.cos(wedgeHalfRad),
      y: rotatedPivot.y - span * Math.sin(wedgeHalfRad)
    },
    {
      x: rotatedPivot.x - span * sign * Math.cos(wedgeHalfRad),
      y: rotatedPivot.y + span * Math.sin(wedgeHalfRad)
    }
  ];

  const postMetrics = computeSpinopelvicMetrics(postLandmarks, options);

  let biomechanicalNote = '';
  if (type === 'pso') {
    biomechanicalNote =
      `3-Column Closing-Wedge PSO at ${level} (${angleDeg}°): Expect ~25–35° focal lordosis gain and ~${Math.round(
        preMetrics.svaMm - postMetrics.svaMm
      )} mm SVA reduction. Deploy satellite/accessory rods across osteotomy site to mitigate rod fracture; verify mobile anterior hinge & neuromonitoring.`;
  } else {
    biomechanicalNote =
      `Posterior Column SPO / Ponte at ${level} (${angleDeg}°): Lengthens anterior column; requires mobile non-ankylosed disc space (contraindicated if anterior osteophytes fused or vascular calcification tethered).`;
  }
  if (postMetrics.svaMm < -20 || postMetrics.piLlMismatchDeg < -12) {
    biomechanicalNote += ' CAUTION: Projected over-correction (negative SVA / excessive lordosis) — risks PJK.';
  }

  return {
    active: true,
    type,
    level,
    angleDeg,
    pelvicRelaxDeg: Number(pelvicRelaxDeg.toFixed(1)),
    postLandmarks,
    postMetrics,
    pivot: rotatedPivot,
    wedgePoly,
    biomechanicalNote
  };
}

/**
 * Draws standing lateral radiograph phantom, uploaded local radiograph, anatomical vectors,
 * C7 plumbline, SVA offset, and projected PSO/SPO post-operative alignment onto canvas.
 */
export function renderSagittalCanvas(canvas, state) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const { landmarks, simResult, bgImage, bgOpacity, facing, pxPerMm, activeHandleKey, theme } = state;
  const isLight = theme === 'light';
  const sign = facing === 'right' ? 1 : -1;

  ctx.clearRect(0, 0, w, h);

  // Canvas backdrop
  ctx.fillStyle = isLight ? '#0f172a' : '#060b14';
  ctx.fillRect(0, 0, w, h);

  // Subtle calibration grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
  const step50 = 50 * pxPerMm;
  for (let gx = 0; gx < w; gx += step50) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += step50) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Optional local uploaded radiograph (100% browser memory)
  if (bgImage) {
    ctx.save();
    ctx.globalAlpha = clamp(Number(bgOpacity) || 0.75, 0.1, 1.0);
    const scale = Math.min(w / bgImage.width, h / bgImage.height);
    const dw = bgImage.width * scale;
    const dh = bgImage.height * scale;
    ctx.drawImage(bgImage, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  } else {
    drawProceduralSpineAnatomy(ctx, landmarks, sign, false);
  }

  // Projected Post-Op ghost spine & closing wedge if osteotomy active
  if (simResult && simResult.active) {
    drawProceduralSpineAnatomy(ctx, simResult.postLandmarks, sign, true);
    if (simResult.wedgePoly) {
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.42)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(simResult.wedgePoly[0].x, simResult.wedgePoly[0].y);
      ctx.lineTo(simResult.wedgePoly[1].x, simResult.wedgePoly[1].y);
      ctx.lineTo(simResult.wedgePoly[2].x, simResult.wedgePoly[2].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(
        `${simResult.type.toUpperCase()} ${simResult.level} (${simResult.angleDeg}°)`,
        simResult.wedgePoly[1].x - (sign === 1 ? 105 : -10),
        simResult.wedgePoly[0].y - 10
      );
      ctx.restore();
    }
  }

  // Draw Pre-Op Plumbline & Spinopelvic Lines
  const fh = landmarks.femHead;
  const s1Mid = mid(landmarks.s1Post, landmarks.s1Ant);
  const t1Mid = mid(landmarks.t1Post, landmarks.t1Ant);

  // Vertical reference through femoral head (PT reference)
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(fh.x, fh.y);
  ctx.lineTo(fh.x, fh.y - 140);
  ctx.stroke();

  // FH -> S1Mid and FH -> T1Mid (TPA lines)
  ctx.setLineDash([]);
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fh.x, fh.y);
  ctx.lineTo(s1Mid.x, s1Mid.y);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(fh.x, fh.y);
  ctx.lineTo(t1Mid.x, t1Mid.y);
  ctx.stroke();

  // Endplate lines: S1, L1, T1
  const drawEndplate = (p1, p2, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  };
  drawEndplate(landmarks.s1Post, landmarks.s1Ant, '#f59e0b');
  drawEndplate(landmarks.l1Post, landmarks.l1Ant, '#38bdf8');
  drawEndplate(landmarks.t1Post, landmarks.t1Ant, '#10b981');

  // C7 Plumbline (vertical dashed cyan) + S1 Post vertical marker
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(landmarks.c7Center.x, landmarks.c7Center.y);
  ctx.lineTo(landmarks.c7Center.x, landmarks.s1Post.y + 30);
  ctx.stroke();

  // Post-Op C7 Plumbline if osteotomy active
  if (simResult && simResult.active) {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(simResult.postLandmarks.c7Center.x, simResult.postLandmarks.c7Center.y);
    ctx.lineTo(simResult.postLandmarks.c7Center.x, simResult.postLandmarks.s1Post.y + 30);
    ctx.stroke();
  }

  // SVA horizontal arrow at S1 level
  ctx.setLineDash([]);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(landmarks.s1Post.x, landmarks.s1Post.y + 18);
  ctx.lineTo(landmarks.c7Center.x, landmarks.s1Post.y + 18);
  ctx.stroke();
  ctx.restore();

  // Draggable handles
  for (const meta of LANDMARK_META) {
    const pt = landmarks[meta.key];
    const active = activeHandleKey === meta.key;
    ctx.save();
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, active ? 9 : 6.5, 0, Math.PI * 2);
    ctx.fillStyle = meta.color;
    ctx.fill();
    ctx.lineWidth = active ? 3 : 1.8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px ui-monospace, monospace';
    const labelDx = meta.key.endsWith('Post') ? -38 * sign : 10 * sign;
    ctx.fillText(meta.short, pt.x + (sign === 1 ? labelDx : -labelDx - 20), pt.y - 8);
    ctx.restore();
  }

  // Orientation & 100 mm Calibration Ruler Bar
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fillRect(14, 14, 248, 52);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(14, 14, 248, 52);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(
    facing === 'right' ? 'ORIENTATION: POST (Left) | ANT (Right)' : 'ORIENTATION: ANT (Left) | POST (Right)',
    24,
    34
  );
  // 100 mm bar
  const barPx = 100 * pxPerMm;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 52);
  ctx.lineTo(24 + barPx, 52);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText('100 mm scale', 30 + barPx, 55);
  ctx.restore();
}

function drawProceduralSpineAnatomy(ctx, lm, sign, isPostOpGhost) {
  const s1Mid = mid(lm.s1Post, lm.s1Ant);
  const l1Mid = mid(lm.l1Post, lm.l1Ant);
  const t1Mid = mid(lm.t1Post, lm.t1Ant);
  const fh = lm.femHead;

  ctx.save();
  if (isPostOpGhost) {
    ctx.globalAlpha = 0.65;
  }

  // Femoral head & acetabular silhouette
  ctx.strokeStyle = isPostOpGhost ? '#34d399' : 'rgba(203, 213, 225, 0.45)';
  ctx.fillStyle = isPostOpGhost ? 'rgba(16, 185, 129, 0.14)' : 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(fh.x, fh.y, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sacral wedge
  ctx.beginPath();
  ctx.moveTo(lm.s1Post.x, lm.s1Post.y);
  ctx.lineTo(lm.s1Ant.x, lm.s1Ant.y);
  ctx.lineTo(s1Mid.x - 16 * sign, s1Mid.y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Interpolate vertebral bodies L5->L1 (5 bodies) and T12->T1 (12 bodies)
  const drawBody = (cx, cy, tiltRad, bw, bh) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    ctx.fillStyle = isPostOpGhost ? 'rgba(16, 185, 129, 0.22)' : 'rgba(56, 189, 248, 0.16)';
    ctx.strokeStyle = isPostOpGhost ? '#10b981' : 'rgba(226, 232, 240, 0.52)';
    ctx.lineWidth = 1.6;
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.restore();
  };

  const s1Angle = Math.atan2(lm.s1Ant.y - lm.s1Post.y, lm.s1Ant.x - lm.s1Post.x);
  const l1Angle = Math.atan2(lm.l1Ant.y - lm.l1Post.y, lm.l1Ant.x - lm.l1Post.x);
  const t1Angle = Math.atan2(lm.t1Ant.y - lm.t1Post.y, lm.t1Ant.x - lm.t1Post.x);

  // Quadratic lumbar curve apex shifted anteriorly proportionally to lordosis
  const llRad = (s1Angle - l1Angle) * sign;
  const lumbarApex = {
    x: (s1Mid.x + l1Mid.x) / 2 + sign * Math.max(-10, Math.min(48, llRad * 34)),
    y: (s1Mid.y + l1Mid.y) / 2
  };
  for (let i = 1; i <= 5; i += 1) {
    const t = (i - 0.5) / 5;
    const x = (1 - t) * (1 - t) * s1Mid.x + 2 * (1 - t) * t * lumbarApex.x + t * t * l1Mid.x;
    const y = (1 - t) * (1 - t) * s1Mid.y + 2 * (1 - t) * t * lumbarApex.y + t * t * l1Mid.y;
    const ang = s1Angle + (l1Angle - s1Angle) * t;
    drawBody(x, y, ang, 34, 21);
  }

  // Quadratic thoracic curve apex shifted posteriorly proportionally to kyphosis
  const tkRad = (t1Angle - l1Angle) * sign;
  const thorApex = {
    x: (l1Mid.x + t1Mid.x) / 2 - sign * Math.max(8, Math.min(55, Math.abs(tkRad) * 42)),
    y: (l1Mid.y + t1Mid.y) / 2
  };
  for (let i = 1; i <= 12; i += 1) {
    const t = (i - 0.5) / 12;
    const x = (1 - t) * (1 - t) * l1Mid.x + 2 * (1 - t) * t * thorApex.x + t * t * t1Mid.x;
    const y = (1 - t) * (1 - t) * l1Mid.y + 2 * (1 - t) * t * thorApex.y + t * t * t1Mid.y;
    const ang = l1Angle + (t1Angle - l1Angle) * t;
    const bw = 31 - t * 9;
    drawBody(x, y, ang, bw, 14);
  }

  // C7 body
  drawBody(lm.c7Center.x, lm.c7Center.y, t1Angle * 0.7, 21, 13);
  ctx.restore();
}

/**
 * AO / TLICS Score (Vaccaro et al. Spine 2005, PMID 16307197)
 */
export function evaluateTlics({ morphologyPts, plcPts, neuroPts }) {
  const morph = Number(morphologyPts) || 0;
  const plc = Number(plcPts) || 0;
  const neuro = Number(neuroPts) || 0;
  const total = morph + plc + neuro;

  let recommendation = 'Non-Operative Management (Bracing & Serial Standing Radiographs)';
  let alertLevel = 'ok';
  if (total === 4) {
    recommendation = 'Indeterminate (Score 4): Operative or Non-Operative per clinical stability & pain.';
    alertLevel = 'warn';
  } else if (total >= 5) {
    recommendation = 'Surgical Stabilization / Decompression Recommended (TLICS >= 5).';
    alertLevel = 'danger';
  }

  return { total, morph, plc, neuro, recommendation, alertLevel };
}

/**
 * SINS (Fisher et al. Spine 2010, PMID 20562730) + Bilsky ESCC / NOMS Framework
 */
export function evaluateSinsAndNoms({
  locationPts,
  painPts,
  bonePts,
  alignPts,
  collapsePts,
  posterolateralPts,
  bilskyGrade,
  radiosensitivity,
  systemicFit
}) {
  const sinsTotal =
    (Number(locationPts) || 0) +
    (Number(painPts) || 0) +
    (Number(bonePts) || 0) +
    (Number(alignPts) || 0) +
    (Number(collapsePts) || 0) +
    (Number(posterolateralPts) || 0);

  let sinsCategory = 'Stable (0–6)';
  let alertLevel = 'ok';
  if (sinsTotal >= 7 && sinsTotal <= 12) {
    sinsCategory = 'Potentially Unstable / Indeterminate (7–12) — Surgical Consult';
    alertLevel = 'warn';
  } else if (sinsTotal >= 13) {
    sinsCategory = 'Frankly Unstable (13–18) — Surgical Stabilization Indicated';
    alertLevel = 'danger';
  }

  const highGradeEscc = bilskyGrade === '2' || bilskyGrade === '3';
  const radioResistant = radiosensitivity === 'resistant';
  const fit = systemicFit !== 'unfit';

  let nomsPlan = '';
  if (sinsTotal >= 13) {
    nomsPlan = fit
      ? 'NOMS Mechanical Failure (SINS >=13): Posterior/hybrid stabilization required before or alongside radiation.'
      : 'Unstable spine (SINS >=13) but medically unfit: Consider bracing / percutaneous cement augmentation + palliative RT.';
  } else if (highGradeEscc) {
    if (!radioResistant) {
      nomsPlan =
        'High-Grade Bilsky ESCC (2–3) + Radiosensitive histology (e.g., Lymphoma/Myeloma): Urgent corticosteroids + cEBRT / SRS (monitor closely; stabilize if SINS >=7).';
    } else {
      nomsPlan = fit
        ? 'High-Grade Bilsky ESCC (2–3) + Radioresistant tumor: Separation Surgery (circumferential cord decompression + instrumentation) followed by high-dose SRS.'
        : 'High-Grade ESCC + Radioresistant + Poor systemic fitness: High-dose steroids + palliative cEBRT / multidisciplinary hospice discussion.';
    }
  } else {
    nomsPlan = radioResistant
      ? 'Low-Grade ESCC (0–1c) + Radioresistant tumor: Spine Stereotactic Radiosurgery (SRS); stabilize first if SINS >= 10.'
      : 'Low-Grade ESCC (0–1c) + Radiosensitive tumor: Conventional EBRT (cEBRT) without open decompression.';
  }

  if (highGradeEscc && radioResistant) {
    alertLevel = 'danger';
  }

  return {
    sinsTotal,
    sinsCategory,
    bilskyGrade,
    nomsPlan,
    alertLevel
  };
}
