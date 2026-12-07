// Draws the "shape guide": a simple 3-D hand for the current letter or sign,
// shown the way you see yourself on screen (mirrored, like the camera view).

import {POSES, yaw as yawPose} from "./poses.js";

export const FINGER_COLORS = {thumb: "#f79009", index: "#7f56d9", middle: "#2e90fa", ring: "#0e9384", pinky: "#dd2590"};
const CHAINS = {
  thumb: [1, 2, 3, 4], index: [5, 6, 7, 8], middle: [9, 10, 11, 12], ring: [13, 14, 15, 16], pinky: [17, 18, 19, 20],
};
const FINGER_OF = {0: "index", 1: "middle", 2: "ring", 3: "pinky"};

// opts: {pose: key of POSES, leftHanded, highlight: finger index|"thumb"|null, motion: "J"|"Z"|null,
//        sign: {location, motion} | null, turn: degrees to rotate (show from the side)}
export function drawReference(canvas, opts) {
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.clientWidth || 220, H = canvas.clientHeight || 220;
  if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  let pts = POSES[opts.pose];
  if (!pts) return;
  if (opts.turn) pts = yawPose(pts, opts.turn);
  // Right-handed signers see a mirror image of the camera view.
  const flip = opts.leftHanded ? 1 : -1;
  pts = pts.map(p => ({x: p.x * flip, y: p.y, z: p.z}));

  let box = {x: 0, y: 0, w: W, h: H};
  if (opts.sign) box = drawBody(ctx, W, H, opts.sign.location, flip);

  // fit the hand into its box
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = Math.min((box.w * 0.8) / (maxX - minX || 1), (box.h * 0.8) / (maxY - minY || 1));
  const cx = box.x + box.w / 2 - ((minX + maxX) / 2) * s, cy = box.y + box.h / 2 - ((minY + maxY) / 2) * s;
  const P = pts.map(p => ({x: cx + p.x * s, y: cy + p.y * s, z: p.z}));
  const zMin = Math.min(...pts.map(p => p.z)), zMax = Math.max(...pts.map(p => p.z));
  const depth = z => (zMax - zMin < 1 ? 0.5 : (z - zMin) / (zMax - zMin)); // 0 near … 1 far

  // palm
  ctx.fillStyle = "rgba(127, 86, 217, 0.10)";
  ctx.strokeStyle = "rgba(127, 86, 217, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  [0, 1, 2, 5, 9, 13, 17].forEach((i, k) => (k ? ctx.lineTo(P[i].x, P[i].y) : ctx.moveTo(P[i].x, P[i].y)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // bones, far ones first
  const bones = [];
  for (const [name, chain] of Object.entries(CHAINS)) {
    const full = name === "thumb" ? [0, ...chain] : chain;
    for (let i = 0; i < full.length - 1; i++) {
      const [a, b] = [full[i], full[i + 1]];
      bones.push({a, b, name, z: (pts[a].z + pts[b].z) / 2});
    }
  }
  bones.sort((u, w) => w.z - u.z);
  const hi = opts.highlight === "thumb" ? "thumb" : FINGER_OF[opts.highlight];
  const unit = Math.max(3, s * 9);
  for (const {a, b, name, z} of bones) {
    const d = depth(z);
    ctx.lineCap = "round";
    if (name === hi) {
      ctx.strokeStyle = "rgba(247, 144, 9, 0.35)";
      ctx.lineWidth = unit * 2.1;
      ctx.beginPath(); ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[b].x, P[b].y); ctx.stroke();
    }
    ctx.strokeStyle = FINGER_COLORS[name];
    ctx.globalAlpha = 0.55 + 0.45 * (1 - d);
    ctx.lineWidth = unit * (1.25 - 0.45 * d);
    ctx.beginPath(); ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[b].x, P[b].y); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = "#fff";
  for (const i of [4, 8, 12, 16, 20]) {
    ctx.beginPath(); ctx.arc(P[i].x, P[i].y, unit * 0.32, 0, Math.PI * 2); ctx.fill();
  }

  if (opts.motion === "J") drawPath(ctx, P[20], [[0, 0], [0, 0.9], [0.25 * -flip, 1.1], [0.5 * -flip, 0.85]], s * 95 * 0.45);
  if (opts.motion === "Z") drawPath(ctx, P[8], [[0, 0], [1, 0], [0, 0.85], [1, 0.85]].map(([x, y]) => [x * -flip, y]), s * 95 * 0.45);
  if (opts.sign) drawSignMotion(ctx, opts.sign.motion, P, box, flip);
}

// head + shoulders; returns the box the hand should be drawn in
function drawBody(ctx, W, H, location, flip) {
  const hx = W / 2, hy = H * 0.3, r = Math.min(W, H) * 0.17;
  ctx.fillStyle = "#f2f4f7";
  ctx.strokeStyle = "#d0d5dd";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(hx, hy, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - r * 2.4, H); ctx.quadraticCurveTo(hx - r * 2.2, hy + r * 1.7, hx, hy + r * 1.6);
  ctx.quadraticCurveTo(hx + r * 2.2, hy + r * 1.7, hx + r * 2.4, H); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#98a2b3";
  for (const dx of [-0.32, 0.32]) { ctx.beginPath(); ctx.arc(hx + dx * r, hy - 0.1 * r, r * 0.07, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = "#98a2b3";
  ctx.beginPath(); ctx.arc(hx, hy + 0.35 * r, r * 0.25, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  const size = r * 1.6;
  const side = -flip; // signing hand side as seen on screen
  const spot = {
    forehead: {x: hx + side * r * 0.75, y: hy - r * 0.95},
    chin: {x: hx + side * r * 0.2, y: hy + r * 1.05},
    chest: {x: hx + side * r * 0.25, y: hy + r * 2.5},
  }[location] || {x: hx + side * r * 2.0, y: hy + r * 1.8};
  if (location) {
    ctx.fillStyle = "rgba(18, 183, 106, 0.18)";
    ctx.beginPath(); ctx.arc(spot.x, spot.y, r * 0.38, 0, Math.PI * 2); ctx.fill();
  }
  return {x: spot.x - size / 2, y: spot.y - size * 0.85, w: size, h: size};
}

function arrowHead(ctx, x, y, angle, size) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - size * Math.cos(angle - 0.45), y - size * Math.sin(angle - 0.45));
  ctx.lineTo(x - size * Math.cos(angle + 0.45), y - size * Math.sin(angle + 0.45));
  ctx.closePath();
  ctx.fill();
}

function drawPath(ctx, start, rel, scale) {
  ctx.save();
  ctx.strokeStyle = "#12b76a"; ctx.fillStyle = "#12b76a";
  ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.lineCap = "round";
  const pts = rel.map(([x, y]) => ({x: start.x + x * scale, y: start.y + 14 + y * scale}));
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  const [a, b] = pts.slice(-2);
  arrowHead(ctx, b.x, b.y, Math.atan2(b.y - a.y, b.x - a.x), 11);
  ctx.restore();
}

function drawSignMotion(ctx, motion, P, box, flip) {
  ctx.save();
  ctx.strokeStyle = "#12b76a"; ctx.fillStyle = "#12b76a"; ctx.lineWidth = 3; ctx.lineCap = "round";
  const c = {x: box.x + box.w / 2, y: box.y + box.h / 2}, r = box.w * 0.55;
  if (motion === "away") {
    const from = {x: c.x - flip * r * 0.2, y: c.y + r * 0.2}, to = {x: c.x - flip * r * 1.1, y: c.y + r * 0.75};
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
    ctx.setLineDash([]);
    arrowHead(ctx, to.x, to.y, Math.atan2(to.y - from.y, to.x - from.x), 11);
  } else if (motion === "circle") {
    ctx.beginPath(); ctx.arc(c.x, c.y, r * 0.75, 0.2, Math.PI * 1.75); ctx.stroke();
    const a = Math.PI * 1.75;
    arrowHead(ctx, c.x + r * 0.75 * Math.cos(a), c.y + r * 0.75 * Math.sin(a), a + Math.PI / 2, 11);
  } else if (motion === "nod") {
    for (const dir of [-1, 1]) {
      const x = c.x + r * 0.95, y0 = c.y, y1 = c.y + dir * r * 0.5;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
      arrowHead(ctx, x, y1, dir * Math.PI / 2, 10);
    }
  } else if (motion === "snap") {
    ctx.beginPath(); ctx.arc(c.x, c.y - r * 0.2, r * 0.5, -Math.PI * 0.9, -Math.PI * 0.35); ctx.stroke();
    const a = -Math.PI * 0.35;
    arrowHead(ctx, c.x + r * 0.5 * Math.cos(a), c.y - r * 0.2 + r * 0.5 * Math.sin(a), a + Math.PI / 2, 10);
  }
  ctx.restore();
}