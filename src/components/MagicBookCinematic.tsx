import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { prewarmCinematicAssets, disposeCinematicAssets } from "../utils/cinematicAssets.ts";
import "./MagicBookCinematic.css";

interface MagicBookCinematicProps {
  onComplete: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Geometry Builders for Flat Tabletop Book (XZ Spread, Pages Facing +Y)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Creates the Left Page geometry for wallpaper.png lying flat in XZ plane.
 * In local coordinates (inside frontCoverGroup), normal is [0, -1, 0].
 * When frontCoverGroup rotates around Z by Math.PI (+180°), normal points to +Y!
 * Winding order from +Y is CCW (FrontSide).
 * x=0 (hinge crease) has U=0.5. x=w (outer left edge) has U=0.0.
 * z=-h/2 (top edge) has V=1.0. z=+h/2 (bottom edge) has V=0.0.
 */
function createLeftWallpaperFlatGeo(w: number, h: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    // Tri 1: outer_top, outer_btm, hinge_top
    w, 0, -h / 2,
    w, 0,  h / 2,
    0, 0, -h / 2,
    // Tri 2: hinge_top, outer_btm, hinge_btm
    0, 0, -h / 2,
    w, 0,  h / 2,
    0, 0,  h / 2,
  ]);
  const uvs = new Float32Array([
    // Tri 1: outer_top (0, 1), outer_btm (0, 0), hinge_top (0.5, 1)
    0.0, 1.0,
    0.0, 0.0,
    0.5, 1.0,
    // Tri 2: hinge_top (0.5, 1), outer_btm (0, 0), hinge_btm (0.5, 0)
    0.5, 1.0,
    0.0, 0.0,
    0.5, 0.0,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates the Right Page geometry for wallpaper.png lying flat in XZ plane.
 * Normal points in +Y.
 * x=0 (hinge crease) has U=0.5. x=w (outer right edge) has U=1.0.
 * z=-h/2 (top edge) has V=1.0. z=+h/2 (bottom edge) has V=0.0.
 */
function createRightWallpaperFlatGeo(w: number, h: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    // Tri 1: hinge_top, hinge_btm, outer_top
    0, 0, -h / 2,
    0, 0,  h / 2,
    w, 0, -h / 2,
    // Tri 2: outer_top, hinge_btm, outer_btm
    w, 0, -h / 2,
    0, 0,  h / 2,
    w, 0,  h / 2,
  ]);
  const uvs = new Float32Array([
    // Tri 1: hinge_top (0.5, 1), hinge_btm (0.5, 0), outer_top (1.0, 1)
    0.5, 1.0,
    0.5, 0.0,
    1.0, 1.0,
    // Tri 2: outer_top (1.0, 1), hinge_btm (0.5, 0), outer_btm (1.0, 0)
    1.0, 1.0,
    0.5, 0.0,
    1.0, 0.0,
  ]);
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/** Creates curved fanning flyleaf sheets arching upward in Y as they turn around Z */
function createCurvedFlyleafFlatGeo(w: number, h: number, bend: number): THREE.BufferGeometry {
  const segsX = 24;
  const segsZ = 1;
  const geo = new THREE.PlaneGeometry(w, h, segsX, segsZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate(w / 2, 0, 0);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = x / w;
    const y = Math.sin(t * Math.PI) * bend;
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// ─────────────────────────────────────────────────────────────────────────────
// Easing Utilities
// ─────────────────────────────────────────────────────────────────────────────

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function smoothstep(min: number, max: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// ─────────────────────────────────────────────────────────────────────────────
// MagicBookCinematic Component (Continuous Constant-Flow 5.2s Spline)
// ─────────────────────────────────────────────────────────────────────────────

export function MagicBookCinematic({ onComplete }: MagicBookCinematicProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const isFinishedRef = useRef(false);
  const fadingRef = useRef(false);

  const handleSkip = useCallback(() => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    fadingRef.current = true;
    setIsFadingOut(true);
    window.setTimeout(() => {
      onComplete();
    }, 300);
  }, [onComplete]);

  // Intercept Space / ESC in capture phase before MagicBook sees it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [handleSkip]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const W = container.clientWidth || window.innerWidth;
    const H = container.clientHeight || window.innerHeight;

    // ═══════════════════════════════════════════════════
    // Scene, Camera, Renderer
    // ═══════════════════════════════════════════════════
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
    const initialAspect = W / H;
    const initialScale = initialAspect < 1.2 ? 1.2 / Math.max(0.4, initialAspect) : 1.0;
    camera.position.set(0, 2.5 * initialScale, 9.2 * initialScale);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      precision: "mediump",
      stencil: false,
    });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Disposal tracking arrays
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    // ═══════════════════════════════════════════════════
    // Pre-Cached Assets (Zero Synchronous Drawing on Click Frame)
    // ═══════════════════════════════════════════════════
    const assets = prewarmCinematicAssets();

    renderer.initTexture(assets.frontCoverTex);
    renderer.initTexture(assets.pageEdgeTex);
    renderer.initTexture(assets.flyleafTex1);
    renderer.initTexture(assets.flyleafTex2);
    renderer.initTexture(assets.creaseShadowTex);
    renderer.initTexture(assets.walnutTex);
    renderer.initTexture(assets.contactShadowTex);
    renderer.initTexture(assets.moteTex);
    renderer.initTexture(assets.wallpaperTex);

    // ═══════════════════════════════════════════════════
    // Materials (Ultra-low GPU fragment overhead with MeshLambert & MeshBasic)
    // ═══════════════════════════════════════════════════
    const tableMat = new THREE.MeshBasicMaterial({
      map: assets.walnutTex,
    });
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: assets.contactShadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const leatherMat = new THREE.MeshLambertMaterial({
      color: 0x1b100a,
    });
    const spineMat = new THREE.MeshLambertMaterial({
      color: 0x160c07,
      transparent: true,
      opacity: 1.0,
    });
    const ribMat = new THREE.MeshLambertMaterial({
      color: 0x2a180e,
      transparent: true,
      opacity: 1.0,
    });

    const pageEdgeMat = new THREE.MeshLambertMaterial({
      map: assets.pageEdgeTex,
    });
    const pageBlockInnerMat = new THREE.MeshLambertMaterial({
      color: 0xead9bc,
    });

    const frontCoverMat = new THREE.MeshLambertMaterial({
      map: assets.frontCoverTex,
      side: THREE.FrontSide,
    });
    const coverInsideMat = new THREE.MeshLambertMaterial({
      color: 0x1c110a,
      side: THREE.FrontSide,
    });

    // Flat wallpaper pages viewed from above: MeshBasicMaterial eliminates all per-fragment lighting math
    const leftPageMat = new THREE.MeshBasicMaterial({
      map: assets.wallpaperTex,
      side: THREE.FrontSide,
    });
    const rightPageMat = new THREE.MeshBasicMaterial({
      map: assets.wallpaperTex,
      side: THREE.FrontSide,
    });

    const flyleafMats: THREE.MeshLambertMaterial[] = [];
    for (let f = 0; f < 6; f++) {
      const mat = new THREE.MeshLambertMaterial({
        map: f % 2 === 0 ? assets.flyleafTex1 : assets.flyleafTex2,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1.0,
      });
      flyleafMats.push(mat);
      materials.push(mat);
    }

    const shadowMat = new THREE.MeshBasicMaterial({
      map: assets.creaseShadowTex,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });

    materials.push(
      tableMat,
      contactShadowMat,
      leatherMat,
      spineMat,
      ribMat,
      pageEdgeMat,
      pageBlockInnerMat,
      frontCoverMat,
      coverInsideMat,
      leftPageMat,
      rightPageMat,
      shadowMat,
    );

    // ═══════════════════════════════════════════════════
    // Dimensions (Thick 600-Page Tome, 16:9 Total Spread)
    // ═══════════════════════════════════════════════════
    const pageWidth = 2.4;
    const bookHeight = 2.7;
    const coverThickness = 0.05;
    const pageBlockThickness = 0.28;
    const pageBlockHeight = coverThickness + pageBlockThickness; // y = 0.33 when open

    // ═══════════════════════════════════════════════════
    // 1. Antique Walnut Library Table & Contact Shadow
    // ═══════════════════════════════════════════════════
    const tableGeo = new THREE.PlaneGeometry(36, 36);
    tableGeo.rotateX(-Math.PI / 2);
    geometries.push(tableGeo);
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.set(0, 0, 0);
    scene.add(tableMesh);

    const shadowGeo = new THREE.PlaneGeometry(8.5, 6.5);
    shadowGeo.rotateX(-Math.PI / 2);
    geometries.push(shadowGeo);
    const shadowMesh = new THREE.Mesh(shadowGeo, contactShadowMat);
    shadowMesh.position.set(pageWidth * 0.45 * 0.5, 0.001, 0);
    scene.add(shadowMesh);

    // ═══════════════════════════════════════════════════
    // 2. Stationary Book Group (Grounded at [0, 0, 0])
    // ═══════════════════════════════════════════════════
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 0, 0);
    bookGroup.rotation.set(0, 0, 0);
    scene.add(bookGroup);

    // --- Right Back Cover Board (y = 0 to coverThickness) ---
    const backGeo = new THREE.BoxGeometry(pageWidth + 0.04, coverThickness, bookHeight + 0.06);
    backGeo.translate((pageWidth + 0.04) / 2 - 0.04, coverThickness / 2, 0);
    geometries.push(backGeo);
    const backMesh = new THREE.Mesh(backGeo, leatherMat);
    bookGroup.add(backMesh);

    // --- Right Thick Page Block (y = coverThickness to pageBlockHeight) ---
    const pbWidth = pageWidth - 0.01;
    const pbGeo = new THREE.BoxGeometry(pbWidth, pageBlockThickness, bookHeight - 0.04);
    pbGeo.translate(pbWidth / 2, coverThickness + pageBlockThickness / 2, 0);
    geometries.push(pbGeo);
    const pbMats: THREE.Material[] = [
      pageEdgeMat,       // +X: outer right striated parchment pages
      pageBlockInnerMat, // -X: inner hinge face at x = 0
      pageBlockInnerMat, // +Y: top face
      pageBlockInnerMat, // -Y: bottom face resting on leather
      pageEdgeMat,       // +Z: front striated parchment pages
      pageEdgeMat,       // -Z: back striated parchment pages
    ];
    const pbMesh = new THREE.Mesh(pbGeo, pbMats);
    bookGroup.add(pbMesh);

    // --- Right Interior Page (Right half of wallpaper.png: U=0.5 -> 1.0) ---
    const rightPageGeo = createRightWallpaperFlatGeo(pageWidth, bookHeight);
    geometries.push(rightPageGeo);
    const rightPageMesh = new THREE.Mesh(rightPageGeo, rightPageMat);
    rightPageMesh.position.set(0, pageBlockHeight + 0.001, 0);
    bookGroup.add(rightPageMesh);

    // --- Spine Cylinder & Ribs ---
    const spineRadius = 0.33;
    const spineGeo = new THREE.CylinderGeometry(spineRadius, spineRadius, bookHeight + 0.06, 24);
    spineGeo.rotateX(Math.PI / 2);
    geometries.push(spineGeo);
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.position.set(-spineRadius * 0.7, pageBlockHeight, 0);
    bookGroup.add(spineMesh);

    const ribGroup = new THREE.Group();
    ribGroup.position.set(-spineRadius * 0.7, pageBlockHeight, 0);
    bookGroup.add(ribGroup);
    for (let r = 0; r < 5; r++) {
      const ribGeo = new THREE.TorusGeometry(spineRadius + 0.01, 0.02, 6, 20);
      geometries.push(ribGeo);
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(0, 0, -1.0 + r * 0.5);
      ribGroup.add(rib);
    }

    // --- Front Cover Pivot Group (Hinged at x = 0, y = pageBlockHeight) ---
    const frontCoverGroup = new THREE.Group();
    frontCoverGroup.position.set(0, pageBlockHeight, 0);
    bookGroup.add(frontCoverGroup);

    // Left Thick Page Block
    const lpbGeo = new THREE.BoxGeometry(pageWidth, pageBlockThickness, bookHeight - 0.04);
    lpbGeo.translate(pageWidth / 2, pageBlockThickness / 2, 0);
    geometries.push(lpbGeo);
    const lpbMats: THREE.Material[] = [
      pageEdgeMat,       // +X: outer striated parchment pages
      pageBlockInnerMat, // -X: inner hinge face at x = 0
      pageBlockInnerMat, // +Y: resting on front cover board
      pageBlockInnerMat, // -Y: top face when open
      pageEdgeMat,       // +Z: front striated parchment pages
      pageEdgeMat,       // -Z: back striated parchment pages
    ];
    const lpbMesh = new THREE.Mesh(lpbGeo, lpbMats);
    frontCoverGroup.add(lpbMesh);

    // Front Cover Board
    const fcGeo = new THREE.BoxGeometry(pageWidth + 0.04, coverThickness, bookHeight + 0.06);
    fcGeo.translate((pageWidth + 0.04) / 2, pageBlockThickness + coverThickness / 2, 0);
    geometries.push(fcGeo);

    const fcMats: THREE.Material[] = [
      leatherMat,
      leatherMat,
      frontCoverMat, // +Y face when closed = Gold foil stamped leather plate
      coverInsideMat, // -Y face when closed = Plain dark espresso leather
      leatherMat,
      leatherMat,
    ];
    const fcMesh = new THREE.Mesh(fcGeo, fcMats);
    frontCoverGroup.add(fcMesh);

    // Left Interior Page (Left half of wallpaper.png: U=0.0 -> 0.5)
    const leftPageGeo = createLeftWallpaperFlatGeo(pageWidth, bookHeight);
    geometries.push(leftPageGeo);
    const leftPageMesh = new THREE.Mesh(leftPageGeo, leftPageMat);
    leftPageMesh.position.set(0, -0.001, 0);
    frontCoverGroup.add(leftPageMesh);

    // --- 6 Fanning Flyleaf Pages (Hinged at x = 0, y = pageBlockHeight + 0.002) ---
    const fHinges: THREE.Group[] = [];
    for (let f = 0; f < 6; f++) {
      const fHinge = new THREE.Group();
      fHinge.position.set(0, pageBlockHeight + 0.002 + f * 0.0015, 0);
      bookGroup.add(fHinge);
      fHinges.push(fHinge);

      const fGeo = createCurvedFlyleafFlatGeo(
        pageWidth - 0.02,
        bookHeight - 0.02,
        0.08 + f * 0.015,
      );
      geometries.push(fGeo);
      const fMesh = new THREE.Mesh(fGeo, flyleafMats[f]);
      fHinge.add(fMesh);
    }

    // --- Spine Crease Shadow Strip along x = 0 ---
    const creaseGeo = new THREE.PlaneGeometry(0.06, bookHeight);
    creaseGeo.rotateX(-Math.PI / 2);
    geometries.push(creaseGeo);
    const creaseMesh = new THREE.Mesh(creaseGeo, shadowMat);
    creaseMesh.position.set(0, pageBlockHeight + 0.002, 0);
    bookGroup.add(creaseMesh);

    // ═══════════════════════════════════════════════════
    // 3. Golden Light Motes (36 particles rising from crease)
    // ═══════════════════════════════════════════════════
    const moteCount = 36;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    const moteVel = new Float32Array(moteCount * 3);
    const motePhase = new Float32Array(moteCount);

    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3 + 0] = (Math.random() - 0.5) * 0.45;
      motePos[i * 3 + 1] = pageBlockHeight + 0.03 + Math.random() * 0.25;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * (bookHeight * 0.7);
      moteVel[i * 3 + 0] = (Math.random() - 0.5) * 0.05;
      moteVel[i * 3 + 1] = 0.35 + Math.random() * 0.45;
      moteVel[i * 3 + 2] = (Math.random() - 0.5) * 0.05;
      motePhase[i] = Math.random() * Math.PI * 2;
    }
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    geometries.push(moteGeo);

    const moteMat = new THREE.PointsMaterial({
      map: assets.moteTex,
      size: 0.12,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(moteMat);
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // ═══════════════════════════════════════════════════
    // 4. Lighting — Warm Candlelight & Crease Bloom PointLight
    // ═══════════════════════════════════════════════════
    const ambLight = new THREE.AmbientLight(0xffecd2, 0.85);
    scene.add(ambLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d5, 2.2);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4af37, 1.2);
    rimLight.position.set(-4, 5, -4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xbe8c45, 0.5);
    fillLight.position.set(0, 4, 5);
    scene.add(fillLight);

    const creaseLight = new THREE.PointLight(0xffb84d, 0, 10, 1.8);
    creaseLight.position.set(0, pageBlockHeight + 0.6, 0);
    scene.add(creaseLight);

    // ═══════════════════════════════════════════════════
    // 5. Single Continuous Constant-Flow Spline (5.2s Total)
    // ═══════════════════════════════════════════════════
    let frameId = 0;
    let startTime: number | null = null;
    let lastTime: number | null = null;
    const TOTAL_DURATION = 5.2;

    const loop = (now: number) => {
      if (isFinishedRef.current && fadingRef.current) {
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(loop);
        return;
      }
      if (isFinishedRef.current) return;

      frameId = requestAnimationFrame(loop);

      // Record animationStartTime ONLY on frame 1 of rAF (after WebGL initialization)
      if (startTime === null) {
        startTime = now;
        lastTime = now;
      }

      // Clamped delta time to prevent large jumps on startup
      const rawDt = (now - (lastTime ?? now)) / 1000;
      const dt = Math.min(rawDt, 0.033);
      lastTime = now;

      // Elapsed time starting strictly at 0.000 on frame 1
      const elapsed = (now - startTime) / 1000;
      const u = Math.min(1.0, elapsed / TOTAL_DURATION);

      // Dynamic camera zoom target: responsive portrait framing (aspect < 1.2) vs landscape full-cover
      const vFovRad = (camera.fov * Math.PI) / 180;
      const aspect = camera.aspect;
      const isPortrait = aspect < 1.2;
      const portraitScale = isPortrait ? 1.2 / Math.max(0.4, aspect) : 1.0;

      const spreadW = 2 * pageWidth; // 4.8
      const spreadH = bookHeight; // 2.7
      const distH = (spreadH / 2) / Math.tan(vFovRad / 2);
      const distW = (spreadW / 2) / (Math.tan(vFovRad / 2) * aspect);
      // In portrait, fit open two-page spread within narrow screen width without clipping edges; in landscape, 100% full-cover
      const finalDist = isPortrait ? Math.max(distH, distW) * 1.06 : Math.min(distH, distW) * 0.99;
      const targetZoomY = pageBlockHeight + 0.001 + finalDist;

      // ─────────────────────────────────────────────────
      // 1. Single Unbroken Camera Spline (CatmullRomCurve3, centripetal)
      // Path: [0, 2.5*s, 9.2*s] -> [0, 3.8*s, 4.2*s] -> [0, 4.4*s, 0.8*s] -> [0, targetZoomY, 0]
      // ─────────────────────────────────────────────────
      const cameraPath = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 2.5 * portraitScale, 9.2 * portraitScale),
          new THREE.Vector3(0, 3.8 * portraitScale, 4.2 * portraitScale),
          new THREE.Vector3(0, 4.4 * portraitScale, 0.8 * portraitScale),
          new THREE.Vector3(0, targetZoomY, 0.0),
        ],
        false,
        "centripetal",
      );

      // Smooth progression with gentle start/end feathering only (never decelerating in middle)
      const tProg = u * u * (3 - 2 * u);
      cameraPath.getPoint(tProg, camera.position);

      // lookAt target: smoothly centers from closed tome (pageWidth * 0.45) to 0.000 over u = 0.0 -> 0.65
      const lookProg = smoothstep(0, 0.65, u);
      const lookX = (pageWidth * 0.45) * (1 - lookProg);
      const lookY = 0.15 + (pageBlockHeight - 0.15) * lookProg;

      // camera.up vector: smoothly interpolate from [0, 1, 0] to [0, 0, -1] continuously across u = 0.15 -> 0.85
      const upT = smoothstep(0.15, 0.85, u);
      camera.up.set(0, 1 - upT, -upT).normalize();
      camera.lookAt(lookX, lookY, 0);

      // ─────────────────────────────────────────────────
      // 2. Cover Opening: Starts immediately at u = 0.0, swings to 180° by u = 0.72
      // ─────────────────────────────────────────────────
      const openProg = smoothstep(0, 0.72, u);
      frontCoverGroup.rotation.z = Math.PI * openProg;

      // Outer spine visibility: hide once cover opens past 90°
      const coverAngle = Math.abs(frontCoverGroup.rotation.z);
      if (coverAngle > Math.PI / 2) {
        spineMesh.visible = false;
        ribGroup.visible = false;
      } else {
        spineMesh.visible = true;
        ribGroup.visible = true;
      }

      // ─────────────────────────────────────────────────
      // 3. 6 Sequential Fanning Flyleaf Pages (staggered waves from u = 0.0)
      // ─────────────────────────────────────────────────
      for (let f = 0; f < 6; f++) {
        const startU = f * 0.04;
        const flipDur = 0.40;
        const hinge = fHinges[f];
        const mat = flyleafMats[f];

        if (u < startU) {
          hinge.rotation.z = 0;
          mat.opacity = 1.0;
        } else if (u < startU + flipDur) {
          const p = (u - startU) / flipDur;
          hinge.rotation.z = Math.PI * easeInOutCubic(p);
          if (p > 0.65) {
            mat.opacity = Math.max(0, 1 - (p - 0.65) / 0.35);
          }
        } else {
          hinge.visible = false;
        }
      }

      // ─────────────────────────────────────────────────
      // 4. Warm Crease PointLight & Rising Light Motes
      // ─────────────────────────────────────────────────
      creaseLight.intensity = Math.min(3.8, smoothstep(0, 0.65, u) * 3.8);

      if (u > 0.04) {
        if (u < 0.70) {
          moteMat.opacity = Math.min(0.85, smoothstep(0.04, 0.35, u) * 0.85);
        } else if (u > 0.85) {
          moteMat.opacity = Math.max(0, 0.85 * (1 - (u - 0.85) / 0.15));
        } else {
          moteMat.opacity = 0.85;
        }

        const posAttr = moteGeo.attributes.position;
        for (let i = 0; i < moteCount; i++) {
          let px = posAttr.getX(i);
          let py = posAttr.getY(i);
          let pz = posAttr.getZ(i);

          py += moteVel[i * 3 + 1] * dt;
          px += Math.sin(motePhase[i] + elapsed * 2) * 0.002;
          pz += Math.cos(motePhase[i] + elapsed * 2) * 0.002;

          if (py > pageBlockHeight + 2.0) {
            py = pageBlockHeight + 0.04 + Math.random() * 0.15;
            px = (Math.random() - 0.5) * 0.45;
            pz = (Math.random() - 0.5) * (bookHeight * 0.7);
          }

          posAttr.setXYZ(i, px, py, pz);
        }
        posAttr.needsUpdate = true;
      }

      if (u >= 0.5) {
        ambLight.intensity = 0.85 + 0.7 * smoothstep(0.5, 0.9, u);
      }

      if (u < 0.75) {
        shadowMat.opacity = 0.18;
      } else {
        shadowMat.opacity = Math.max(0, 0.18 * (1 - (u - 0.75) / 0.2));
      }

      // ─────────────────────────────────────────────────
      // 5. Seamless Cross-fade during u = 0.90 -> 1.00 (while still gliding)
      // ─────────────────────────────────────────────────
      if (u >= 0.90 && !fadingRef.current) {
        fadingRef.current = true;
        setIsFadingOut(true);
      }

      if (u >= 1.00) {
        isFinishedRef.current = true;
        onComplete();
        return;
      }

      renderer.render(scene, camera);
    };

    // Pre-compile all scene shaders upfront to eliminate Frame-1 shader compile stutter
    renderer.compile(scene, camera);

    frameId = requestAnimationFrame(loop);

    // Resize handler
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // ═══════════════════════════════════════════════════
    // Strict WebGL Resource Disposal on Unmount
    // ═══════════════════════════════════════════════════
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      disposeCinematicAssets();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [onComplete]);

  return (
    <div
      className={`cinematic-overlay fixed inset-0 w-screen h-screen z-50 bg-[#0A0604] flex items-center justify-center overflow-hidden ${
        isFadingOut ? "fading-out" : ""
      }`}
      aria-label="The Magic Book 3D opening cinematic"
    >
      <div ref={mountRef} className="cinematic-canvas w-full h-full" />
      <div className="cinematic-vignette" />

      <button
        type="button"
        onClick={handleSkip}
        className="cinematic-skip-btn touch-manipulation"
        title="Skip intro animation"
        aria-label="Skip intro animation (Space or Escape)"
      >
        <span>Skip</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <kbd>Space</kbd>
          <span>/</span>
          <kbd>ESC</kbd>
        </span>
      </button>
    </div>
  );
}
