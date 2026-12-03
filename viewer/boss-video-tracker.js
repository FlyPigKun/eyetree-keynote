import * as THREE from 'three';

// The 6 front-visible big eyeballs in EyeTree model.glb mapped to normalized video coordinates
export const BIG_EYE_SPECS = [
  { id: 'Big_06', label: '蓝眼', nx: 0.178, ny: 0.214, color: '#38bdf8' },
  { id: 'Big_03', label: '黄眼', nx: 0.295, ny: 0.088, color: '#ffd60a' },
  { id: 'Big_04', label: '绿眼', nx: 0.500, ny: 0.222, color: '#30d158' },
  { id: 'Big_08', label: '红眼', nx: 0.506, ny: 0.064, color: '#ff453a' },
  { id: 'Big_02', label: '紫眼', nx: 0.708, ny: 0.088, color: '#bf5af2' },
  { id: 'Big_07', label: '橙眼', nx: 0.822, ny: 0.214, color: '#ff9f0a' },
];

function sampleBgLum(data, w, h) {
  const pts = [[6, 6], [w - 7, 6], [6, h - 7], [w - 7, h - 7], [6, h >> 1], [w - 7, h >> 1]];
  let r = 0, g = 0, b = 0;
  for (const [x, y] of pts) {
    const o = (y * w + x) * 4;
    r += data[o]; g += data[o + 1]; b += data[o + 2];
  }
  const n = pts.length;
  return { r: r / n, g: g / n, b: b / n, lum: (r + g + b) / (3 * n) };
}

// Collect white glove pixels on left or right side of the Boss
function collectWhitePixels(data, w, h, bg, xMinF, xMaxF, yMinF, yMaxF) {
  const x0 = Math.max(0, Math.floor(xMinF * w));
  const x1 = Math.min(w - 1, Math.ceil(xMaxF * w));
  const y0 = Math.max(0, Math.floor(yMinF * h));
  const y1 = Math.min(h - 1, Math.ceil(yMaxF * h));
  const minLum = Math.max(168, bg.lum + 36);
  const pts = [];
  for (let y = y0; y <= y1; y += 2) {
    for (let x = x0; x <= x1; x += 2) {
      const o = (y * w + x) * 4;
      const r = data[o], g = data[o + 1], b = data[o + 2];
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
      const lum = (r + g + b) / 3;
      // Bright neutral white glove (clearly brighter than gray bg, low saturation so yellow/cream/red excluded)
      if (lum > minLum && (maxC - minC) < 38) {
        pts.push(x, y);
      }
    }
  }
  return pts;
}

// 2-cluster 2D K-means with temporal warm start + vertical separation guard
function clusterTwoHands(pts, initUpper, initLower, w, h) {
  const n = pts.length >> 1;
  if (n < 12) return { upper: { ...initUpper, area: 0 }, lower: { ...initLower, area: 0 } };

  let ux = initUpper.x, uy = initUpper.y;
  let lx = initLower.x, ly = initLower.y;
  let uCount = 0, lCount = 0;

  for (let it = 0; it < 7; it++) {
    let sux = 0, suy = 0, slx = 0, sly = 0;
    uCount = 0; lCount = 0;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1];
      const du = (x - ux) * (x - ux) + (y - uy) * (y - uy);
      const dl = (x - lx) * (x - lx) + (y - ly) * (y - ly);
      if (du <= dl) { sux += x; suy += y; uCount++; }
      else { slx += x; sly += y; lCount++; }
    }
    if (uCount > 4) { ux = sux / uCount; uy = suy / uCount; }
    if (lCount > 4) { lx = slx / lCount; ly = sly / lCount; }
  }

  // Keep upper strictly above lower so hands never swap IDs
  if (uy > ly) {
    const tx = ux, ty = uy, tc = uCount;
    ux = lx; uy = ly; uCount = lCount;
    lx = tx; ly = ty; lCount = tc;
  }
  // If both collapsed onto one hand, nudge the empty one back toward previous position
  if (uCount < 6) { ux = initUpper.x; uy = initUpper.y; }
  if (lCount < 6) { lx = initLower.x; ly = initLower.y; }

  return {
    upper: { x: ux, y: uy, area: uCount },
    lower: { x: lx, y: ly, area: lCount },
  };
}

// Measure pupil (dark) + colored iris pixels inside an eyeball ROI to detect blinks of ANY lid color!
function measureEyeFeatures(data, w, h, cx, cy, rad) {
  const x0 = Math.max(0, Math.floor(cx - rad));
  const x1 = Math.min(w - 1, Math.ceil(cx + rad));
  const y0 = Math.max(0, Math.floor(cy - rad));
  const y1 = Math.min(h - 1, Math.ceil(cy + rad));
  const r2 = rad * rad;
  let darkPx = 0, irisPx = 0, greenLidPx = 0, total = 0;
  let wxSum = 0, wySum = 0, wCnt = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > r2) continue;
      total++;
      const o = (y * w + x) * 4;
      const r = data[o], g = data[o + 1], b = data[o + 2];
      const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      const sat = maxC - minC;

      if (lum < 72 && sat < 65) darkPx++; // Black pupil!
      if (lum > 175 && sat < 38) { wxSum += x; wySum += y; wCnt++; } // White sclera
      if (g > r + 18 && g > b + 18 && g > 85) greenLidPx++; // Leaf green lid
      // Saturated iris (non-leaf-green OR very bright vivid green iris in center)
      if (sat > 55 && lum > 55 && lum < 225) {
        const isLeafGreen = (g > r + 15 && g > b + 15 && g < 165);
        if (!isLeafGreen || (dx * dx + dy * dy < r2 * 0.36)) irisPx++;
      }
    }
  }
  return {
    darkPx, irisPx, greenLidPx, whitePx: wCnt, total,
    cxRefined: wCnt > 15 ? wxSum / wCnt : cx,
    cyRefined: wCnt > 15 ? wySum / wCnt : cy,
  };
}

function measureTrunkX(data, w, h, bg) {
  const x0 = Math.floor(0.36 * w), x1 = Math.ceil(0.64 * w);
  const y0 = Math.floor(0.54 * h), y1 = Math.ceil(0.72 * h);
  let sx = 0, cnt = 0;
  for (let y = y0; y <= y1; y += 2) {
    for (let x = x0; x <= x1; x += 2) {
      const o = (y * w + x) * 4;
      const dr = Math.abs(data[o] - bg.r) + Math.abs(data[o + 1] - bg.g) + Math.abs(data[o + 2] - bg.b);
      if (dr > 45) { sx += x; cnt++; }
    }
  }
  return cnt > 20 ? sx / cnt : w * 0.5;
}

// =========================================================================
// PUBLIC API: Calibrate on Frame 0 -> Track Every Subsequent Video Frame
// =========================================================================
export function calibrateEyeTreeVideo(imageData) {
  const { data, width: w, height: h } = imageData;
  const bg = sampleBgLum(data, w, h);

  const leftPts  = collectWhitePixels(data, w, h, bg, 0.01, 0.37, 0.38, 0.88);
  const rightPts = collectWhitePixels(data, w, h, bg, 0.63, 0.99, 0.38, 0.88);

  const L = clusterTwoHands(leftPts,  { x: 0.13 * w, y: 0.56 * h }, { x: 0.14 * w, y: 0.74 * h }, w, h);
  const R = clusterTwoHands(rightPts, { x: 0.87 * w, y: 0.56 * h }, { x: 0.86 * w, y: 0.74 * h }, w, h);

  const eyeRad = Math.max(18, Math.round(w * 0.088));
  const eyes = BIG_EYE_SPECS.map(sp => {
    const f0 = measureEyeFeatures(data, w, h, sp.nx * w, sp.ny * h, eyeRad);
    return {
      ...sp,
      cx: sp.nx * w,
      cy: sp.ny * h,
      rad: eyeRad,
      baseDark: Math.max(8, f0.darkPx),
      baseIris: Math.max(12, f0.irisPx),
      baseWhite: Math.max(20, f0.whitePx),
      baseGreen: f0.greenLidPx,
    };
  });

  const trunkX0 = measureTrunkX(data, w, h, bg);

  return {
    w, h, bg, trunkX0, eyes,
    baseHands: {
      Arm_L_Upper: { ...L.upper },
      Arm_L_Lower: { ...L.lower },
      Arm_R_Upper: { ...R.upper },
      Arm_R_Lower: { ...R.lower },
    },
    prevHands: {
      Arm_L_Upper: { ...L.upper },
      Arm_L_Lower: { ...L.lower },
      Arm_R_Upper: { ...R.upper },
      Arm_R_Lower: { ...R.lower },
    },
  };
}

export function trackEyeTreeVideoFrame(imageData, cal, tSec, amp = 1.25, ringZ = -0.157) {
  const { data, width: w, height: h } = imageData;
  const bg = cal.bg;

  const leftPts  = collectWhitePixels(data, w, h, bg, 0.01, 0.40, 0.30, 0.90);
  const rightPts = collectWhitePixels(data, w, h, bg, 0.60, 0.99, 0.30, 0.90);

  const L = clusterTwoHands(leftPts,  cal.prevHands.Arm_L_Upper, cal.prevHands.Arm_L_Lower, w, h);
  const R = clusterTwoHands(rightPts, cal.prevHands.Arm_R_Upper, cal.prevHands.Arm_R_Lower, w, h);

  const curHands = {
    Arm_L_Upper: L.upper,
    Arm_L_Lower: L.lower,
    Arm_R_Upper: R.upper,
    Arm_R_Lower: R.lower,
  };
  cal.prevHands = {
    Arm_L_Upper: { ...L.upper },
    Arm_L_Lower: { ...L.lower },
    Arm_R_Upper: { ...R.upper },
    Arm_R_Lower: { ...R.lower },
  };

  // Gentle trunk sway
  const trunkX = measureTrunkX(data, w, h, bg);
  const trunkDx = trunkX - cal.trunkX0;
  const yaw = Math.round(THREE.MathUtils.clamp((trunkDx / w) * 190 * amp, -18, 18));
  const pitch = Math.round(Math.sin(tSec * 1.9) * 2.5);

  // Convert 4 glove pixel deltas -> exact EyeTree 3D world positions (Three.js Y-up, +Z front)
  const REST = {
    Arm_L_Upper: new THREE.Vector3(-0.62,  0.10, 0.22),
    Arm_R_Upper: new THREE.Vector3( 0.62,  0.10, 0.22),
    Arm_L_Lower: new THREE.Vector3(-0.60, -0.06, 0.22),
    Arm_R_Lower: new THREE.Vector3( 0.60, -0.06, 0.22),
  };

  const targets = {};
  const palms = {};
  for (const id of ['Arm_L_Upper', 'Arm_R_Upper', 'Arm_L_Lower', 'Arm_R_Lower']) {
    const b0 = cal.baseHands[id];
    const c = curHands[id];
    const dxNorm = (c.x - b0.x) / w;
    const dyNorm = -(c.y - b0.y) / h; // image Y down -> Three.js Y up
    const areaRatio = b0.area > 10 ? (c.area / b0.area) : 1;
    // Curled/foreshortened glove -> reaches slightly forward toward camera for 3D octopus depth!
    const curlDepth = THREE.MathUtils.clamp((1 - areaRatio) * 0.45, -0.10, 0.22);

    const rest = REST[id];
    const tx = THREE.MathUtils.clamp(rest.x + dxNorm * 1.55 * amp, -1.02, 1.02);
    const ty = THREE.MathUtils.clamp(rest.y + dyNorm * 1.55 * amp, ringZ + 0.04, 0.56);
    const tz = THREE.MathUtils.clamp(rest.z + curlDepth * amp + Math.abs(dyNorm) * 0.14, 0.06, 0.58);
    targets[id] = new THREE.Vector3(tx, ty, tz);
    palms[id] = ty < ringZ + 0.09 ? 'down' : 'front';
  }

  // Track all 6 big eyeballs independently with sway-tolerant generous ROI (0 = open, 1 = closed)
  const bigEyeBlinks = {};
  const eyeDebug = [];
  for (const eye of cal.eyes) {
    const ex = eye.cx + trunkDx * 0.7;
    const ey = eye.cy;
    const f = measureEyeFeatures(data, w, h, ex, ey, eye.rad);

    // When an eye is genuinely open (even if swaying), its black pupil & colored iris remain clearly visible!
    const darkVis = f.darkPx / eye.baseDark;
    const irisVis = f.irisPx / eye.baseIris;
    const vis = Math.min(1, darkVis * 0.72 + irisVis * 0.28);

    // High-precision threshold: open eye keeps vis > 0.62; closed/half-closed drops sharply below 0.50
    let blink = 0;
    if (vis < 0.55) {
      blink = THREE.MathUtils.clamp((0.55 - vis) / 0.42, 0, 1);
    }
    blink = Number(blink.toFixed(2));
    bigEyeBlinks[eye.id] = blink;
    eyeDebug.push({ ...eye, ex, ey, blink });
  }

  return {
    t: tSec,
    pitch, yaw,
    bigClosed: Object.values(bigEyeBlinks).filter(v => v > 0.6).length >= 4,
    smallClosed: false,
    bigEyeBlinks,
    targets,
    palms,
    debugHands: curHands,
    debugEyes: eyeDebug,
  };
}

export function drawEyeTreeTrackerOverlay(cvs, tracked) {
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  if (!tracked) return;

  // Draw 4 tracked white gloved hands
  const handMeta = {
    Arm_L_Upper: { label: '左上', col: '#ff453a' },
    Arm_R_Upper: { label: '右上', col: '#ffd60a' },
    Arm_L_Lower: { label: '左下', col: '#bf5af2' },
    Arm_R_Lower: { label: '右下', col: '#30d158' },
  };
  ctx.font = 'bold 12px "Microsoft YaHei UI", sans-serif';
  for (const [id, m] of Object.entries(handMeta)) {
    const p = tracked.debugHands[id];
    if (!p) continue;
    ctx.strokeStyle = m.col;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = m.col;
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillText(m.label, p.x + 18, p.y + 4);
  }

  // Draw 6 eyeball blink rings
  for (const e of tracked.debugEyes) {
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = e.blink > 0.35 ? '#ffd60a' : '#30d158';
    ctx.beginPath(); ctx.arc(e.ex, e.ey, e.rad, 0, Math.PI * 2); ctx.stroke();
    if (e.blink > 0.35) {
      ctx.fillStyle = 'rgba(255,214,10,0.28)';
      ctx.fill();
      ctx.fillStyle = '#ffd60a';
      ctx.fillText(`闭${Math.round(e.blink * 100)}%`, e.ex - 16, e.ey + 4);
    }
  }
}
