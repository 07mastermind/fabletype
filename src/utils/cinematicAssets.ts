import * as THREE from "three";
import wallpaper from "../assets/wallpaper.png";

// Tracked procedural canvases for instant memory cleanup on cinematic unmount
const createdCanvases: HTMLCanvasElement[] = [];

// ─────────────────────────────────────────────────────────────────────────────
// Procedural Canvas Texture Helpers (Lightweight 512x512 for instant startup)
// ─────────────────────────────────────────────────────────────────────────────

/** Leather grain noise overlay */
function applyLeatherGrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 16;
    d[i] = 190;
    d[i + 1] = 150;
    d[i + 2] = 110;
    d[i + 3] = Math.max(0, Math.min(22, 10 + n));
  }
  ctx.putImageData(img, 0, 0);
}

/** Metallic antique gold linear gradient with bright foil highlights */
function goldGrad(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#D4AF37");
  g.addColorStop(0.18, "#FFF3BA");
  g.addColorStop(0.42, "#F3C663");
  g.addColorStop(0.70, "#A87A1E");
  g.addColorStop(0.86, "#FFEAA0");
  g.addColorStop(1, "#D4AF37");
  return g;
}

/** Ornate astronomical / astrolabe rings in antique gold */
function drawAstroRings(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
  ctx.save();
  ctx.strokeStyle = goldGrad(ctx, cx - 180 * scale, cy, cx + 180 * scale, cy);

  // Outer concentric rings
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.arc(cx, cy, 150 * scale, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.2 * scale;
  ctx.beginPath();
  ctx.arc(cx, cy, 126 * scale, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 0.9 * scale;
  ctx.beginPath();
  ctx.arc(cx, cy, 96 * scale, 0, Math.PI * 2);
  ctx.stroke();

  // Cross lines
  ctx.lineWidth = 0.8 * scale;
  for (let a = 0; a < 4; a++) {
    const angle = (a * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 100 * scale, cy + Math.sin(angle) * 100 * scale);
    ctx.lineTo(cx + Math.cos(angle) * 148 * scale, cy + Math.sin(angle) * 148 * scale);
    ctx.stroke();
  }

  // Radiating perimeter ticks
  for (let a = 0; a < 36; a++) {
    const angle = (a * Math.PI * 2) / 36;
    const inner = a % 3 === 0 ? 138 : 143;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner * scale, cy + Math.sin(angle) * inner * scale);
    ctx.lineTo(cx + Math.cos(angle) * 150 * scale, cy + Math.sin(angle) * 150 * scale);
    ctx.stroke();
  }

  // Central 8-point compass star
  ctx.fillStyle = goldGrad(ctx, cx - 30 * scale, cy - 30 * scale, cx + 30 * scale, cy + 30 * scale);
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const outerR = i % 2 === 0 ? 26 * scale : 14 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle - 0.16) * outerR, cy + Math.sin(angle - 0.16) * outerR);
    ctx.lineTo(cx + Math.cos(angle) * (outerR + 7 * scale), cy + Math.sin(angle) * (outerR + 7 * scale));
    ctx.lineTo(cx + Math.cos(angle + 0.16) * outerR, cy + Math.sin(angle + 0.16) * outerR);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. OUTSIDE FRONT COVER TEXTURE — Deep Antique Mahogany/Espresso Leather with Gold Foil
// ─────────────────────────────────────────────────────────────────────────────

function createFrontCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  const S = 512;

  // Deep espresso leather (#1C0D06 base with aged vignette edges)
  const bg = ctx.createRadialGradient(S / 2, S / 2, S * 0.05, S / 2, S / 2, S * 0.74);
  bg.addColorStop(0, "#26130A");
  bg.addColorStop(0.38, "#1C0D06");
  bg.addColorStop(0.78, "#100603");
  bg.addColorStop(1, "#070201");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  applyLeatherGrain(ctx, S, S);

  const gold = (x0: number, y0: number, x1: number, y1: number) => goldGrad(ctx, x0, y0, x1, y1);
  const frame = (x: number, y: number, w: number, h: number, lw: number) => {
    ctx.strokeStyle = "rgba(4, 2, 1, 0.9)";
    ctx.lineWidth = lw + 1.6;
    ctx.strokeRect(x + 1, y + 1.5, w, h);
    ctx.strokeStyle = gold(x, y, x + w, y + h);
    ctx.lineWidth = lw;
    ctx.strokeRect(x, y, w, h);
  };

  // Ornate double-line gold foil border
  frame(20, 20, S - 40, S - 40, 2.6);
  frame(28, 28, S - 56, S - 56, 1.2);
  frame(33, 33, S - 66, S - 66, 0.7);

  const drawCorner = (cx: number, cy: number, rot: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = "#F3C663";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.stroke();

    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(11, 11, 9, Math.PI, Math.PI * 1.5);
    ctx.stroke();

    ctx.fillStyle = "#FFF2B8";
    ctx.beginPath();
    ctx.arc(4, 4, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawCorner(36, 36, 0);
  drawCorner(S - 36, 36, Math.PI / 2);
  drawCorner(S - 36, S - 36, Math.PI);
  drawCorner(36, S - 36, Math.PI * 1.5);

  drawAstroRings(ctx, S / 2, S / 2 - 10, 0.35);

  ctx.save();
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.95)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 1.5;

  ctx.fillStyle = "#F5E2A8";
  ctx.font = "600 11.5px 'Georgia', 'Times New Roman', serif";
  ctx.fillText("✦  THE MAGIC BOOK  ✦", S / 2, S / 2 - 70);

  ctx.strokeStyle = "#F3C663";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(S / 2 - 58, S / 2 - 64);
  ctx.lineTo(S / 2 + 58, S / 2 - 64);
  ctx.stroke();

  // "THE LIBRARY" Emblem
  ctx.fillStyle = "#FFF2B8";
  ctx.font = "bold 22px 'Georgia', 'Times New Roman', serif";
  ctx.fillText("THE LIBRARY", S / 2, S / 2 + 55);

  ctx.font = "italic 9.5px 'Georgia', 'Times New Roman', serif";
  ctx.fillStyle = "#E8C86A";
  ctx.fillText("Type with purpose. Learn as you go.", S / 2, S / 2 + 72);

  ctx.font = "bold 15px 'Georgia', 'Times New Roman', serif";
  ctx.fillStyle = "#F5E2A8";
  ctx.fillText("fabletype", S / 2, S / 2 + 95);

  ctx.fillStyle = "#F3C663";
  ctx.beginPath();
  ctx.moveTo(S / 2, S / 2 + 103);
  ctx.lineTo(S / 2 + 3.5, S / 2 + 106.5);
  ctx.lineTo(S / 2, S / 2 + 110);
  ctx.lineTo(S / 2 - 3.5, S / 2 + 106.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. FLYLEAF PARCHMENT TEXTURE — Antique Blank Pages
// ─────────────────────────────────────────────────────────────────────────────

function createFlyleafTexture(pageNum: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  const S = 512;

  const bg = ctx.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.7);
  bg.addColorStop(0, pageNum % 2 === 1 ? "#FAF2E2" : "#F6EBD6");
  bg.addColorStop(0.7, pageNum % 2 === 1 ? "#EFE1C5" : "#EAD9BC");
  bg.addColorStop(1, "#DCB5A8");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  const grain = ctx.createImageData(S, S);
  const gd = grain.data;
  for (let i = 0; i < gd.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    gd[i] = 150;
    gd[i + 1] = 120;
    gd[i + 2] = 85;
    gd[i + 3] = Math.max(0, Math.min(22, 10 + n));
  }
  ctx.putImageData(grain, 0, 0);

  ctx.strokeStyle = "#8C6D46";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(30, 30, S - 60, S - 60);
  ctx.strokeStyle = "rgba(140, 109, 70, 0.35)";
  ctx.lineWidth = 0.8;
  ctx.strokeRect(36, 36, S - 72, S - 72);

  drawAstroRings(ctx, S / 2, S / 2, 0.7);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. STACKED-PAGES STRIATION TEXTURE — Hundreds of fine horizontal lines
// ─────────────────────────────────────────────────────────────────────────────

function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  const W = 512;
  const H = 256;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#D8C7A8");
  bg.addColorStop(0.5, "#E6D5B8");
  bg.addColorStop(1, "#CEBA96");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const lines = 140;
  for (let i = 0; i < lines; i++) {
    const y = (i / lines) * H;
    const isShadow = Math.random() > 0.45;
    const isGold = Math.random() > 0.85;

    if (isGold) {
      ctx.strokeStyle = `rgba(180, 140, 50, ${0.25 + Math.random() * 0.45})`;
      ctx.lineWidth = 1.0;
    } else if (isShadow) {
      ctx.strokeStyle = `rgba(90, 60, 30, ${0.15 + Math.random() * 0.35})`;
      ctx.lineWidth = 0.7 + Math.random() * 0.8;
    } else {
      ctx.strokeStyle = `rgba(255, 245, 225, ${0.2 + Math.random() * 0.4})`;
      ctx.lineWidth = 0.7;
    }

    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (Math.random() - 0.5) * 1.2;
    ctx.lineTo(W / 2, y + wave);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  const endShade = ctx.createLinearGradient(0, 0, W, 0);
  endShade.addColorStop(0, "rgba(80, 50, 25, 0.4)");
  endShade.addColorStop(0.08, "rgba(80, 50, 25, 0.0)");
  endShade.addColorStop(0.92, "rgba(80, 50, 25, 0.0)");
  endShade.addColorStop(1, "rgba(80, 50, 25, 0.4)");
  ctx.fillStyle = endShade;
  ctx.fillRect(0, 0, W, H);

  const imgData = ctx.getImageData(0, 0, W, H);
  const data = imgData.data;
  for (let j = 0; j < data.length; j += 4) {
    const n = (Math.random() - 0.5) * 12;
    data[j] = Math.max(0, Math.min(255, data[j] + n));
    data[j + 1] = Math.max(0, Math.min(255, data[j + 1] + n * 0.8));
    data[j + 2] = Math.max(0, Math.min(255, data[j + 2] + n * 0.6));
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. SPINE CREASE SHADOW TEXTURE — Subtle paper-fold shadow at x = 0
// ─────────────────────────────────────────────────────────────────────────────

function createCreaseShadowTexture(): THREE.CanvasTexture {
  const W = 128;
  const H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "rgba(28, 18, 10, 0)");
  grad.addColorStop(0.35, "rgba(28, 18, 10, 0.05)");
  grad.addColorStop(0.5, "rgba(28, 18, 10, 0.18)");
  grad.addColorStop(0.65, "rgba(28, 18, 10, 0.05)");
  grad.addColorStop(1, "rgba(28, 18, 10, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. ANTIQUE WALNUT WOOD-GRAIN TABLE TEXTURE
// ─────────────────────────────────────────────────────────────────────────────

function createWalnutTableTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  const S = 512;

  ctx.fillStyle = "#1E120A";
  ctx.fillRect(0, 0, S, S);

  const plankH = 128;
  const plankTones = [
    { base: "#1A0F08", mid: "#24140B", hi: "#2B180D" },
    { base: "#160C06", mid: "#20120A", hi: "#28160B" },
    { base: "#1C1009", mid: "#28170D", hi: "#301B0F" },
    { base: "#180E07", mid: "#22130A", hi: "#29170C" },
  ];

  for (let p = 0; p < 4; p++) {
    const y0 = p * plankH;
    const tone = plankTones[p % plankTones.length];

    const grad = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
    grad.addColorStop(0, tone.base);
    grad.addColorStop(0.3, tone.mid);
    grad.addColorStop(0.7, tone.hi);
    grad.addColorStop(1, tone.base);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, S, plankH);

    for (let f = 0; f < 80; f++) {
      const fy = y0 + Math.random() * plankH;
      const fLen = 100 + Math.random() * 300;
      const fx = Math.random() * S;
      const alpha = 0.05 + Math.random() * 0.12;
      const isDark = Math.random() > 0.45;
      ctx.strokeStyle = isDark ? `rgba(14, 7, 3, ${alpha})` : `rgba(60, 36, 18, ${alpha})`;
      ctx.lineWidth = 0.6 + Math.random() * 1.5;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      const wave = (Math.random() - 0.5) * 4;
      ctx.bezierCurveTo(fx + fLen * 0.33, fy + wave, fx + fLen * 0.66, fy - wave, fx + fLen, fy + wave * 0.5);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(6, 3, 1, 0.92)";
    ctx.fillRect(0, y0 + plankH - 2, S, 2);
    ctx.fillStyle = "rgba(65, 38, 20, 0.35)";
    ctx.fillRect(0, y0, S, 1);
  }

  const imgData = ctx.getImageData(0, 0, S, S);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 10;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise * 0.6));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise * 0.3));
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. SOFT CONTACT SHADOW UNDERNEATH BOOK ON TABLE
// ─────────────────────────────────────────────────────────────────────────────

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);
  const W = 512;
  const H = 512;

  ctx.clearRect(0, 0, W, H);

  const grad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 220);
  grad.addColorStop(0, "rgba(6, 3, 1, 0.88)");
  grad.addColorStop(0.35, "rgba(10, 5, 2, 0.62)");
  grad.addColorStop(0.7, "rgba(18, 9, 3, 0.22)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const coreGrad = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 130);
  coreGrad.addColorStop(0, "rgba(0, 0, 0, 0.75)");
  coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = coreGrad;
  ctx.fillRect(W / 2 - 150, H / 2 - 110, 300, 220);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. GOLDEN RISING LIGHT MOTE PARTICLE TEXTURE
// ─────────────────────────────────────────────────────────────────────────────

function createMoteTexture(): THREE.CanvasTexture {
  const S = 64;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  createdCanvases.push(canvas);
  const ctx = canvas.getContext("2d")!;

  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255, 245, 210, 1.0)");
  g.addColorStop(0.25, "rgba(255, 195, 80, 0.85)");
  g.addColorStop(0.6, "rgba(235, 145, 40, 0.25)");
  g.addColorStop(1, "rgba(200, 100, 20, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─────────────────────────────────────────────────────────────────────────────
// Module-Level Singleton Texture Cache with Explicit Disposal
// ─────────────────────────────────────────────────────────────────────────────

export interface CinematicAssets {
  wallpaperTex: THREE.Texture;
  frontCoverTex: THREE.CanvasTexture;
  pageEdgeTex: THREE.CanvasTexture;
  flyleafTex1: THREE.CanvasTexture;
  flyleafTex2: THREE.CanvasTexture;
  creaseShadowTex: THREE.CanvasTexture;
  walnutTex: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  moteTex: THREE.CanvasTexture;
}

let cachedAssets: CinematicAssets | null = null;

export function disposeCinematicAssets(): void {
  if (cachedAssets) {
    cachedAssets.wallpaperTex.dispose();
    cachedAssets.frontCoverTex.dispose();
    cachedAssets.pageEdgeTex.dispose();
    cachedAssets.flyleafTex1.dispose();
    cachedAssets.flyleafTex2.dispose();
    cachedAssets.creaseShadowTex.dispose();
    cachedAssets.walnutTex.dispose();
    cachedAssets.contactShadowTex.dispose();
    cachedAssets.moteTex.dispose();
    cachedAssets = null;
  }
  for (const c of createdCanvases) {
    c.width = 0;
    c.height = 0;
  }
  createdCanvases.length = 0;
}

export function prewarmCinematicAssets(): CinematicAssets {
  if (cachedAssets) return cachedAssets;

  const loader = new THREE.TextureLoader();
  const wallpaperTex = loader.load(wallpaper);
  wallpaperTex.colorSpace = THREE.SRGBColorSpace;
  wallpaperTex.minFilter = THREE.LinearFilter;
  wallpaperTex.magFilter = THREE.LinearFilter;

  const frontCoverTex = createFrontCoverTexture();
  const pageEdgeTex = createPageEdgeTexture();
  const flyleafTex1 = createFlyleafTexture(1);
  const flyleafTex2 = createFlyleafTexture(2);
  const creaseShadowTex = createCreaseShadowTexture();
  const walnutTex = createWalnutTableTexture();
  const contactShadowTex = createContactShadowTexture();
  const moteTex = createMoteTexture();

  cachedAssets = {
    wallpaperTex,
    frontCoverTex,
    pageEdgeTex,
    flyleafTex1,
    flyleafTex2,
    creaseShadowTex,
    walnutTex,
    contactShadowTex,
    moteTex,
  };

  return cachedAssets;
}
