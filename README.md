# OpenSpineSuite — Sagittal Deformity, Cervical Myelopathy & Spinal TB Triage

[![Verify & Deploy OpenSpineSuite to GitHub Pages](https://github.com/prazg/open-spine-suite/actions/workflows/pages.yml/badge.svg)](https://github.com/prazg/open-spine-suite/actions/workflows/pages.yml)

**Live PWA:** [https://prazg.github.io/open-spine-suite/](https://prazg.github.io/open-spine-suite/)  
Part of the [**prazg.github.io**](https://prazg.github.io/) Open-Science & Clinical AI Observatory suite (`MIT License © 2026 Dr Prajwal Ghimire`).

OpenSpineSuite is a **zero-build, zero-PHI, offline-first Progressive Web App (PWA)** for spine deformity osteotomy planning, thoracolumbar trauma/oncology triage, cervical myelopathy/OPLL surgical approach selection, and spinal tuberculosis (Pott's disease) / spondylodiscitis instability navigation. It runs **100% locally in browser memory** with zero external CDNs, zero image uploads, and zero patient data storage.

---

## Core Modules (3 Workspace Tabs)

1. **Tab 1 · Spinopelvic Sagittal Balance, PSO/SPO Osteotomy & Trauma/Oncology (`js/sagittalOsteotomy.js`):**
   - **Zero-Upload Standing Lateral Radiograph Caliper:** Inspect 3 built-in deformity phantoms (*Adult Sagittal Imbalance, Roussouly Type 4 Hyperlordosis, Degenerative Flatback*) or load a local radiograph directly in browser memory; click/drag **Femoral Heads, S1 Endplate, L1 Endplate, T1 Endplate, and C7 Plumbline** to compute **PI, PT, SS** (preserving exact identity `PI = PT + SS`), **LL, TK, PI–LL mismatch, SVA (mm), T1 Pelvic Angle (TPA)**, age-adjusted targets, and **SRS-Schwab** modifiers (`0`, `+`, `++`).
   - **Live Geometric PSO / SPO Osteotomy Simulator:** Simulates a 15°–35° **Pedicle Subtraction Osteotomy (PSO)** or 5°–15° **Smith-Petersen Osteotomy (SPO)** at `L2–L5`, rotating proximal spinal segments posteriorly around the osteotomy hinge with coupled pelvic de-retroversion to preview post-op alignment, SVA, and PT directly on canvas.
   - **AO / TLICS (`0–10`) & SINS (`0–18`) + Bilsky ESCC / NOMS Scorers:** Integrated thoracolumbar trauma and metastatic spine oncology decision support.
2. **Tab 2 · Cervical Myelopathy, OPLL K-Line & mJOA Bench (`js/cervicalMyelo.js`):**
   - **Sagittal C2–C7 K-Line (`+` vs `-`) Geometric Visualizer:** Plots the C2–C7 spinal canal midpoint line against the posterior OPLL/disc-osteophyte apex on 4 cervical phantoms or local MRI/CT images, flagging **K-Line (-)** anterior OPLL/kyphosis traps where posterior laminoplasty alone fails to shift the cord posteriorly.
   - **MSCC (%), MCC (%) & Pavlov/Torg Ratio Caliper:** Computes Maximum Spinal Cord Compression, Maximum Canal Compromise, and congenital stenosis thresholds.
   - **mJOA (`0–18`) & Nurick (`0–5`) Grader:** Synthesizes functional myelopathy severity with radiographic alignment to guide anterior vs posterior vs circumferential decompression.
3. **Tab 3 · Spinal Tuberculosis (Pott's) & Spondylodiscitis Instability Navigator (`js/pottInfection.js`):**
   - **Vertebral Body Loss (VBL) & Rajasekaran Predicted Gibbus Angle:** Computes contiguous VBL summation and predicts final healed kyphosis (`5.5 + 30.5 × VBL`).
   - **Rajasekaran 4 Pediatric "Spine-at-Risk" Signs (`0–4`):** Tracks *Facet Separation, Posterior Retropulsion, Lateral Translation, and Anterior Toppling* plus pediatric buckling collapse risk factors (`age < 7`, thoracolumbar junction, `VBL > 2.0`, `Spine-at-Risk > 2`).
   - **SITE Score (`3–15`) & Printable Spine Plan (`#printable-report`):** Evaluates *de novo* spondylodiscitis across Neurology, Location, Radiology, Pain, and Host comorbidities, generates a surveillance checklist, and renders a unified B&W printable summary sheet + JSON export.

---

## Verified Peer-Reviewed Literature (5 Core PMIDs)

1. **PMID 23756751:** Terran J, Schwab F, Shaffrey CI, et al. *The SRS-Schwab adult spinal deformity classification: assessment and clinical correlations based on a prospective operative and nonoperative cohort.* `Neurosurgery`. 2013;73(4):559-568.
2. **PMID 20562730:** Fisher CG et al. *A novel classification system for spinal instability in neoplastic disease (SINS).* `Spine (Phila Pa 1976)`. 2010;35(22):E1221-E1229.
3. **PMID 16307197:** Lee JY, Vaccaro AR, Lim MR, et al. *Thoracolumbar injury classification and severity score: a new paradigm for the treatment of thoracolumbar spine trauma (TLICS).* `J Orthop Sci`. 2005;10(6):671-675.
4. **PMID 19092610:** Fujiyoshi T, Yamazaki M, Kawabe J, et al. *A new concept for making decisions regarding the surgical approach for cervical ossification of the posterior longitudinal ligament: the K-line.* `Spine (Phila Pa 1976)`. 2008;33(26):E990-E993.
5. **PMID 11964635 (Companion JBJS 2001 PMID 11603534):** Rajasekaran S. *The problem of deformity in spinal tuberculosis.* `Clin Orthop Relat Res`. 2002;(398):85-92 (and *The natural history of post-tubercular kyphosis in children*, `J Bone Joint Surg Br`. 2001;83-B(7):954-962).

---

## Verification Gate & Local Preview

Run the zero-dependency Python 3.12 verification suite locally:

```bash
python tests/verify_open_spine_suite.py
python -m http.server 8080
```

## Non-SaMD & Zero-PHI Notice

OpenSpineSuite is provided strictly for **medical education, simulation, algorithmic reference, and open scientific research (Non-SaMD)**. It is **not** an FDA/CE-cleared medical device or radiographic diagnostic workstation and must not be used directly as a standalone clinical diagnostic tool. All radiograph/MRI images and clinical scores remain 100% locally in browser memory with zero PHI upload or retention.
