/* =========================================================================
   CareGuide · AR ticket-machine guide (coded part for criterion 9)
   -------------------------------------------------------------------------
   APIs used (all standard browser APIs, no library):
     1. Media Capture and Streams API  navigator.mediaDevices.getUserMedia()
        -> live back camera video
     2. Canvas 2D API  drawImage() + getImageData()
        -> reads the camera pixels every frame (computer vision input)
     3. Canvas 2D API  paths, fill, stroke, globalCompositeOperation
        -> draws the AR layer (dim, yellow highlight, arrow, step number)
     4. requestAnimationFrame  -> runs tracking + drawing about 30 times a second

   How the tracking works (same idea as ARKit / ARCore *image tracking*):
     a. Each frame is shrunk to 480 px wide and every pixel is tested for the
        magenta colour of the 4 corner markers on the printed machine sheet.
     b. Connected-component labelling groups magenta pixels into blobs and the
        4 biggest round blobs are taken as the corners (top-left, top-right,
        bottom-right, bottom-left).
     c. A homography (3x3 perspective matrix) is solved from the 4 known sheet
        positions to the 4 camera positions (Direct Linear Transform, 8x8
        linear system). Any button on the sheet can then be projected onto the
        camera picture, even when the phone is tilted or moving.
     d. Corners are smoothed between frames. If the markers are not seen for
        0.8 s the guide reports "lost" and resumes by itself when they return.

   In the full CareGuide app this file would be replaced by ARKit
   (ARImageTrackingConfiguration + ARReferenceImage, iOS) or ARCore
   (Augmented Images, Android). They need a native app, so the browser
   version below is what runs on localhost for the demo.
   ========================================================================= */
const CGAR = (() => {
  /* Layout of the printed sheet, in sheet units (1000 x 1414 = A4 portrait).
     Must match AR_target_ticket_machine.png / .pdf */
  const SHEET = {
    markers: [[70, 70], [930, 70], [930, 1344], [70, 1344]],      // TL, TR, BR, BL
    body: [130, 150, 870, 1290],
    boxes: {
      buy: [190, 290, 625, 360],
      'lang:Melayu': [190, 375, 330, 430], 'lang:English': [340, 375, 480, 430], 'lang:中文': [490, 375, 625, 430],
      'st:KL Sentral': [190, 490, 405, 555], 'st:Pasar Seni': [425, 490, 625, 555],
      'st:Masjid Jamek': [190, 565, 405, 630], 'st:KLCC': [425, 565, 625, 630],
      'st:Bangsar': [190, 640, 405, 705], 'st:Ampang Park': [425, 640, 625, 705],
      'qty:1': [190, 770, 285, 850], 'qty:2': [300, 770, 395, 850], 'qty:3': [410, 770, 505, 850], 'qty:4': [520, 770, 615, 850],
      notes: [680, 330, 840, 450], coins: [680, 480, 840, 550], card: [680, 580, 840, 680],
      tray: [260, 1060, 740, 1230]
    }
  };
  const WORK_W = 480;            // width of the frame used for detection
  const LOST_MS = 800;           // markers missing this long = lost
  const FOUND_FRAMES = 3;        // markers seen this many frames in a row = found

  let video = null, overlay = null, octx = null, work = null, wctx = null;
  let stream = null, raf = 0, running = false;
  let quad = null;               // smoothed marker centres in video pixels [[x,y] x4]
  let H = null;                  // homography sheet -> video pixels
  let seenRun = 0, lastSeen = 0, state = 'off';   // off | searching | tracking | lost
  let target = null, badge = '';
  let handlers = {};
  let fpsT = performance.now(), fpsN = 0, fps = 0, lastBlobs = 0, statusT = 0;
  const api = { debug: false };

  /* ---------- 1. camera (Media Capture and Streams API) ---------- */
  function els() {
    if (video) return;
    video = document.createElement('video');
    video.setAttribute('playsinline', ''); video.muted = true; video.autoplay = true;
    video.className = 'ar-video';
    overlay = document.createElement('canvas'); overlay.className = 'ar-overlay';
    octx = overlay.getContext('2d');
    work = document.createElement('canvas');
    wctx = work.getContext('2d', { willReadFrequently: true });
  }
  async function start(host) {
    els();
    host.appendChild(video); host.appendChild(overlay);
    if (!stream || !stream.active) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser has no camera access.');
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false
      });
      quad = null; H = null; seenRun = 0; state = 'searching';
    }
    if (video.srcObject !== stream) video.srcObject = stream;
    try { await video.play(); } catch (e) { }
    if (!running) { running = true; raf = requestAnimationFrame(loop); }
  }
  function stop() {
    running = false; cancelAnimationFrame(raf);
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    if (video) { video.srcObject = null; const label = video.parentElement?.querySelector('.ar-marker-status'); if (label) label.remove(); video.remove(); overlay.remove(); }
    quad = null; H = null; state = 'off'; target = null; handlers = {};
    report(true);
  }
  const active = () => !!(stream && stream.active);

  /* ---------- 2. find the 4 magenta markers (computer vision) ---------- */
  function detect() {
    const vw = video.videoWidth, vh = video.videoHeight;
    const W = WORK_W, Hh = Math.round(WORK_W * vh / vw);
    if (work.width !== W || work.height !== Hh) { work.width = W; work.height = Hh; }
    wctx.drawImage(video, 0, 0, W, Hh);
    const px = wctx.getImageData(0, 0, W, Hh).data;
    const N = W * Hh, mask = new Uint8Array(N);
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      const r = px[j], g = px[j + 1], b = px[j + 2];
      // magenta: strong red + strong blue, weak green
      if (r > 85 && b > 65 && r - g > 35 && b - g > 25 && g < 0.80 * Math.min(r, b)) mask[i] = 1;
    }
    // connected-component labelling (flood fill with an explicit stack)
    const blobs = [], stack = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      if (mask[i] !== 1) continue;
      let sp = 0, n = 0, sx = 0, sy = 0, x0 = W, x1 = 0, y0 = Hh, y1 = 0;
      stack[sp++] = i; mask[i] = 2;
      while (sp) {
        const k = stack[--sp], x = k % W, y = (k - x) / W;
        n++; sx += x; sy += y;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && mask[k - 1] === 1) { mask[k - 1] = 2; stack[sp++] = k - 1; }
        if (x < W - 1 && mask[k + 1] === 1) { mask[k + 1] = 2; stack[sp++] = k + 1; }
        if (y > 0 && mask[k - W] === 1) { mask[k - W] = 2; stack[sp++] = k - W; }
        if (y < Hh - 1 && mask[k + W] === 1) { mask[k + W] = 2; stack[sp++] = k + W; }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      // keep round-ish solid blobs only (a dot fills ~78% of its box)
      const fill = n / (bw * bh);                                  // a round dot fills ~78% of its box, a rectangle ~100%
      if (n >= 6 && fill > 0.48 && bw / bh < 2.2 && bh / bw < 2.2) blobs.push({ n, x: sx / n, y: sy / n });
    }
    lastBlobs = blobs.length; api.blobs = blobs;
    if (blobs.length < 4) return null;
    // the 4 corner dots are about the same size: take the 4 biggest blobs that are similar
    blobs.sort((a, b) => b.n - a.n);
    let four = null;
    for (let i = 0; i + 4 <= blobs.length && i < 6; i++) if (blobs[i + 3].n >= blobs[i].n * 0.25) { four = blobs.slice(i, i + 4); break; }
    if (!four) return null;
    // order corners: sort by angle round the centre, start at top-left
    const cx = four.reduce((s, b) => s + b.x, 0) / 4, cy = four.reduce((s, b) => s + b.y, 0) / 4;
    four.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    let s0 = 0; four.forEach((b, i) => { if (b.x + b.y < four[s0].x + four[s0].y) s0 = i; });
    const pts = [0, 1, 2, 3].map(i => four[(s0 + i) % 4]).map(b => [b.x * vw / W, b.y * vh / Hh]);
    // must be a convex quad of reasonable size
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4], c = pts[(i + 2) % 4];
      const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (!sign) sign = Math.sign(cr); else if (Math.sign(cr) !== sign) return null;
    }
    // must look like the sheet: big enough, portrait-ish, dots the right size for the sheet
    const area = Math.abs(polyArea(pts));
    if (area < vw * vh * 0.015) return null;
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const wide = (d(pts[0], pts[1]) + d(pts[3], pts[2])) / 2, tall = (d(pts[0], pts[3]) + d(pts[1], pts[2])) / 2;
    if (wide / tall < 0.25 || wide / tall > 1.4) return null;
    const dot = 2 * Math.sqrt(four.reduce((s, b) => s + b.n, 0) / 4 / Math.PI) * vw / W;   // average dot diameter
    if (dot / wide < 0.025 || dot / wide > 0.32) return null;
    return pts;
  }
  const polyArea = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

  /* ---------- 3. homography: sheet position -> camera position ---------- */
  function homography(src, dst) {
    const M = [];
    for (let i = 0; i < 4; i++) {
      const [u, v] = src[i], [x, y] = dst[i];
      M.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x]);
      M.push([0, 0, 0, u, v, 1, -u * y, -v * y, y]);
    }
    for (let c = 0; c < 8; c++) {                                  // Gaussian elimination
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      if (Math.abs(M[c][c]) < 1e-12) return null;
      for (let r = 0; r < 8; r++) {
        if (r === c) continue;
        const f = M[r][c] / M[c][c];
        for (let k = c; k < 9; k++) M[r][k] -= f * M[c][k];
      }
    }
    return [...M.map((row, i) => row[8] / row[i]), 1];
  }
  const project = (u, v) => {
    const w = H[6] * u + H[7] * v + 1;
    return [(H[0] * u + H[1] * v + H[2]) / w, (H[3] * u + H[4] * v + H[5]) / w];
  };

  /* ---------- 4. main loop ---------- */
  function loop(t) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (video.readyState < 2 || !video.videoWidth) return;
    const pts = detect();
    const now = performance.now();
    if (pts) {
      // smooth the corners; jump straight there after a big move
      const diag = Math.hypot(video.videoWidth, video.videoHeight);
      if (!quad || pts.some((p, i) => Math.hypot(p[0] - quad[i][0], p[1] - quad[i][1]) > diag * 0.12)) quad = pts;
      else quad = quad.map((q, i) => [q[0] + (pts[i][0] - q[0]) * 0.55, q[1] + (pts[i][1] - q[1]) * 0.55]);
      H = homography(SHEET.markers, quad);
      seenRun++; lastSeen = now;
      if (seenRun >= FOUND_FRAMES && state !== 'tracking') {
        const was = state; state = 'tracking';
        if (was === 'lost') fire('back'); else fire('found');
      }
    } else {
      seenRun = 0;
      if (state === 'tracking' && now - lastSeen > LOST_MS) { state = 'lost'; H = null; quad = null; fire('lost'); }
    }
    draw(t);
    fpsN++; if (now - fpsT > 1000) { fps = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now; }
    if (now - statusT > 400) { statusT = now; report(); }
  }
  function fire(k) { try { handlers[k] && handlers[k](); } catch (e) { console.error(e); } }

  /* ---------- 5. AR drawing (Canvas 2D API) ---------- */
  function draw(t) {
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.round(overlay.clientWidth * dpr), ch = Math.round(overlay.clientHeight * dpr);
    if (!cw || !ch) return;
    if (overlay.width !== cw || overlay.height !== ch) { overlay.width = cw; overlay.height = ch; }
    const g = octx; g.clearRect(0, 0, cw, ch);
    if (state !== 'tracking' || !H) return;
    // video pixels -> canvas pixels (the video uses object-fit: contain)
    const vw = video.videoWidth, vh = video.videoHeight, s = Math.min(cw / vw, ch / vh);
    const ox = (cw - vw * s) / 2, oy = (ch - vh * s) / 2;
    const P = (u, v) => { const [x, y] = project(u, v); return [ox + x * s, oy + y * s]; };
    const rect = (b, pad = 0) => [P(b[0] - pad, b[1] - pad), P(b[2] + pad, b[1] - pad), P(b[2] + pad, b[3] + pad), P(b[0] - pad, b[3] + pad)];
    const path = q => { g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };

    // machine found: thin green frame round the machine
    const body = rect(SHEET.body);
    g.lineWidth = 3 * dpr; g.strokeStyle = 'rgba(120,230,150,0.9)'; g.setLineDash([12 * dpr, 8 * dpr]);
    path(body); g.stroke(); g.setLineDash([]);

    if (target && SHEET.boxes[target]) {
      const q = rect(SHEET.boxes[target], 10);
      // dim everything except the button
      g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(0, 0, cw, ch);
      g.globalCompositeOperation = 'destination-out'; path(q); g.fill();
      g.globalCompositeOperation = 'source-over';
      // pulsing yellow outline
      const pulse = 0.5 + 0.5 * Math.sin(t / 260);
      g.save(); g.shadowColor = '#FFD400'; g.shadowBlur = (10 + 14 * pulse) * dpr;
      g.lineWidth = (5 + 2 * pulse) * dpr; g.strokeStyle = '#FFD400'; g.lineJoin = 'round';
      path(q); g.stroke(); g.restore();
      // arrow pointing at the button (from the left, or from above near the edge)
      const xs = q.map(p => p[0]), ys = q.map(p => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, bob = Math.sin(t / 220) * 7 * dpr;
      const L = 62 * dpr;
      if (minX > L + 16 * dpr) arrow(g, minX - 10 * dpr - bob, cy, 0, L, dpr);
      else if (maxX < cw - L - 16 * dpr) arrow(g, maxX + 10 * dpr + bob, cy, Math.PI, L, dpr);
      else arrow(g, cx, minY - 10 * dpr - bob, Math.PI / 2, L, dpr);
      // step number badge
      if (badge) {
        const r = 17 * dpr, bx = Math.min(cw - r - 4, maxX + 4 * dpr), by = Math.max(r + 4, minY - 4 * dpr);
        g.beginPath(); g.arc(bx, by, r, 0, Math.PI * 2); g.fillStyle = '#1A4D2E'; g.fill();
        g.lineWidth = 3 * dpr; g.strokeStyle = '#FFD400'; g.stroke();
        g.fillStyle = '#fff'; g.font = `bold ${18 * dpr}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(badge, bx, by + 1);
      }
    }
    if (api.debug && quad) {                                       // show what the tracker sees
      g.lineWidth = 2 * dpr; g.strokeStyle = '#ff40ff'; g.fillStyle = '#ff40ff';
      g.font = `bold ${12 * dpr}px monospace`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      quad.forEach(([x, y], i) => { const X = ox + x * s, Y = oy + y * s; g.beginPath(); g.arc(X, Y, 12 * dpr, 0, Math.PI * 2); g.stroke(); g.fillText(['TL', 'TR', 'BR', 'BL'][i], X + 15 * dpr, Y + 4 * dpr); });
    }
  }
  // arrow with its tip at (x,y); ang = direction the arrow points (0 = to the right)
  function arrow(g, x, y, ang, len, dpr) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const hw = 17 * dpr, sw = 8 * dpr, hl = 26 * dpr;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-hl, -hw); g.lineTo(-hl, -sw); g.lineTo(-len, -sw);
    g.lineTo(-len, sw); g.lineTo(-hl, sw); g.lineTo(-hl, hw); g.closePath();
    g.fillStyle = '#FFD400'; g.fill(); g.lineWidth = 3 * dpr; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.stroke();
    g.restore();
  }

  /* ---------- status line for the presenter panel ---------- */
  function report(off) {
    const host = video && video.parentElement;
    if (host && !off && state !== 'off') {
      let label = host.querySelector('.ar-marker-status');
      if (!label) { label = document.createElement('div'); label.className = 'ar-marker-status'; label.style.cssText = 'position:absolute;top:8px;left:8px;z-index:10;background:#123822;color:white;padding:5px 9px;border-radius:8px;font: bold 13px system-ui;pointer-events:none'; host.appendChild(label); }
      label.textContent = 'Markers: ' + Math.min(lastBlobs,4) + '/4 · ' + state;
    }
    if (!api.onStatus) return;
    if (off || state === 'off') return api.onStatus('Camera off');
    const v = video && video.videoWidth ? `${video.videoWidth}×${video.videoHeight}` : '…';
    const st = { searching: 'searching for the machine', tracking: 'tracking the machine', lost: 'lost the machine' }[state];
    api.onStatus(`getUserMedia ${v} · ${fps} fps · pink dots seen ${Math.min(lastBlobs, 4)}/4 · ${st}${target && state === 'tracking' ? ' · highlight: ' + target : ''}`);
  }

  return Object.assign(api, {
    SHEET, start, stop, active,
    setTarget(key, num) { target = key; badge = num ? String(num) : ''; },
    on(h) { handlers = h || {}; if (state === 'tracking' && handlers.found) setTimeout(() => fire('found'), 0); },
    state: () => state
  });
})();
