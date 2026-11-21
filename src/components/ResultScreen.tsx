import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import annotationPlugin from "chartjs-plugin-annotation";
import type { TestResult } from "../engine/types.ts";

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Filler, Tooltip, annotationPlugin);

interface ResultScreenProps {
  result: TestResult;
  focusMode: boolean;
  language: string;
  timeDuration: number;
  previousPb: number;
  isNewPb?: boolean;
  onNextTest: () => void;
  isLessonMode?: boolean;
  isLastLesson?: boolean;
  onNextLesson?: () => void;
  lessonTitle?: string;
  courseTitle?: string;
  onOpenFeedFable?: () => void;
}

type ToggleKey = "scale" | "pb" | "raw" | "burst" | "errors";

interface ConfettiStrip {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  length: number;
  color: string;
  rotation: number;
  dRotation: number;
  rollAngle: number;
  dRoll: number;
  baseOpacity: number;
  terminalVy: number;
  swayFreq: number;
  phase: number;
  frame: number;
  delay: number;
}

function ConfettiCanvas({ onComplete }: { onComplete: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const style = getComputedStyle(document.documentElement);
    const rawAccent = style.getPropertyValue("--accent").trim() || "#7c3aed";
    const rawAccentH = style.getPropertyValue("--accent-h").trim() || rawAccent;
    const rawTextTyped = style.getPropertyValue("--text-typed").trim() || "#ffffff";
    const rawTextUntyped = style.getPropertyValue("--text-untyped").trim() || rawAccent;

    const normalizeColor = (c: string, fallback: string) => {
      if (!c) return fallback;
      const hslMatch = c.match(/hsl\s*\(\s*([\d.]+)\s+([\d.]+%?)\s+([\d.]+%?)\s*\)/i);
      if (hslMatch) {
        return `hsl(${hslMatch[1]}, ${hslMatch[2]}, ${hslMatch[3]})`;
      }
      return c;
    };

    const colors = [
      normalizeColor(rawAccent, "#a855f7"),
      normalizeColor(rawAccentH, "#c084fc"),
      normalizeColor(rawTextTyped, "#ffffff"),
      normalizeColor(rawTextUntyped, "#facc15"),
    ];

    const particles: ConfettiStrip[] = [];
    const countPerSide = 100;
    const startY = height * 0.72;

    // Left cannon: startX = 0, targetX in [0.05, 0.52], targetY in [0.04, 0.45]
    // Explosive initial impulse (2.4x - 2.8x launch velocity) with tight 2-frame stagger
    for (let i = 0; i < countPerSide; i++) {
      const targetX = width * (0.05 + Math.random() * 0.47);
      const targetY = height * (0.04 + Math.random() * 0.41);
      const speedMult = 2.4 + Math.random() * 0.4;
      const vx = ((targetX - 0) / 14) * speedMult;
      const vy = ((targetY - startY) / 14) * speedMult;
      particles.push({
        x: 0,
        y: startY,
        vx,
        vy,
        width: 3 + Math.random() * 1.5,
        length: 8 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)] ?? rawAccent,
        rotation: Math.atan2(vy, vx) + Math.PI / 2,
        dRotation: (Math.random() - 0.5) * 0.08,
        rollAngle: Math.random() * Math.PI * 2,
        dRoll: 0.1 + Math.random() * 0.1,
        baseOpacity: 0.85 + Math.random() * 0.15,
        terminalVy: 1.8 + Math.random() * 1.4,
        swayFreq: 0.04 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        frame: 0,
        delay: Math.random() < 0.28 ? 1 : 0,
      });
    }

    // Right cannon: startX = width, targetX in [0.48, 0.95], targetY in [0.04, 0.45]
    // Explosive initial impulse (2.4x - 2.8x launch velocity) with tight 2-frame stagger
    for (let i = 0; i < countPerSide; i++) {
      const targetX = width * (0.48 + Math.random() * 0.47);
      const targetY = height * (0.04 + Math.random() * 0.41);
      const speedMult = 2.4 + Math.random() * 0.4;
      const vx = ((targetX - width) / 14) * speedMult;
      const vy = ((targetY - startY) / 14) * speedMult;
      particles.push({
        x: width,
        y: startY,
        vx,
        vy,
        width: 3 + Math.random() * 1.5,
        length: 8 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)] ?? rawAccent,
        rotation: Math.atan2(vy, vx) + Math.PI / 2,
        dRotation: (Math.random() - 0.5) * 0.08,
        rollAngle: Math.random() * Math.PI * 2,
        dRoll: 0.1 + Math.random() * 0.1,
        baseOpacity: 0.85 + Math.random() * 0.15,
        terminalVy: 1.8 + Math.random() * 1.4,
        swayFreq: 0.04 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        frame: 0,
        delay: Math.random() < 0.28 ? 1 : 0,
      });
    }

    const duration = 3600;
    const fadeDuration = 800;
    const startTime = performance.now();
    let lastTime = startTime;
    let animId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= duration) {
        ctx.clearRect(0, 0, width, height);
        onCompleteRef.current();
        return;
      }

      const dt = Math.min((now - lastTime) / 16.667, 2.0);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Muzzle flash micro-animation (120ms shockwave punch at left/right nozzles)
      if (elapsed < 120) {
        const flashT = Math.max(0, Math.min(1, 1 - elapsed / 120));
        const flashRadius = Math.max(10, 36 + (1 - flashT) * 44);

        try {
          // Left cannon muzzle flash
          const leftGrad = ctx.createRadialGradient(0, startY, 2, 0, startY, flashRadius);
          leftGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * flashT})`);
          leftGrad.addColorStop(0.35, `rgba(254, 240, 138, ${0.85 * flashT})`);
          leftGrad.addColorStop(0.7, `rgba(168, 85, 247, ${0.45 * flashT})`);
          leftGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.save();
          ctx.fillStyle = leftGrad;
          ctx.beginPath();
          ctx.arc(0, startY, flashRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Right cannon muzzle flash
          const rightGrad = ctx.createRadialGradient(width, startY, 2, width, startY, flashRadius);
          rightGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * flashT})`);
          rightGrad.addColorStop(0.35, `rgba(254, 240, 138, ${0.85 * flashT})`);
          rightGrad.addColorStop(0.7, `rgba(168, 85, 247, ${0.45 * flashT})`);
          rightGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.save();
          ctx.fillStyle = rightGrad;
          ctx.beginPath();
          ctx.arc(width, startY, flashRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } catch {
          // Graceful fallback if canvas gradient has any quirk
        }
      }

      let globalAlpha = 1;
      if (elapsed > duration - fadeDuration) {
        globalAlpha = Math.max(0, (duration - elapsed) / fadeDuration);
      }

      for (const p of particles) {
        if (p.delay > 0) {
          p.delay -= dt;
          continue;
        }

        p.frame++;
        const currentSpeed = Math.hypot(p.vx, p.vy);

        if (p.frame <= 18 && currentSpeed > 3.6) {
          // Phase 1 (High-Speed Braking): Strong air resistance (0.89) to brake explosive burst
          const drag = Math.pow(0.89, dt);
          p.vx *= drag;
          p.vy *= drag;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation = Math.atan2(p.vy, p.vx) + Math.PI / 2;
          p.rollAngle += p.dRoll * 0.5 * dt;
        } else {
          // Phase 2 (Slow Graceful Float): Gentle drift, air buoyancy (0.98), sway flutter
          const dragH = Math.pow(0.96, dt);
          const dragV = Math.pow(0.92, dt);
          p.vx *= dragH;
          p.vy = p.vy * dragV + p.terminalVy * (1 - dragV);
          p.x += (p.vx + Math.sin(p.frame * p.swayFreq + p.phase) * 1.3) * dt;
          p.y += p.vy * dt;
          p.rotation += p.dRotation * dt;
          p.rollAngle += p.dRoll * dt;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.rollAngle));
        ctx.globalAlpha = p.baseOpacity * globalAlpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.width / 2, -p.length / 2, p.width, p.length);
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />,
    document.body
  );
}

export function ResultScreen({
  result,
  focusMode,
  language,
  timeDuration,
  previousPb,
  isNewPb: propIsNewPb,
  onNextTest,
  isLessonMode = false,
  isLastLesson = false,
  onNextLesson,
  lessonTitle,
  courseTitle,
  onOpenFeedFable,
}: ResultScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<"line"> | null>(null);
  const [hoveredWord, setHoveredWord] = useState<number | null>(null);
  const [hoveredSecond, setHoveredSecond] = useState<number | null>(null);
  const [shakeNextBtn, setShakeNextBtn] = useState(false);
  const shakeTimerRef = useRef<number | null>(null);

  // PB gate: user can advance with Enter if studio mode, or first-ever Magic Book run (previousPb === 0),
  // or if the current run matched or beat their unified Magic Book PB.
  const canAdvanceViaEnter = !isLessonMode || previousPb === 0 || result.wpm >= previousPb;

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) {
        clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);
  const [sessionTime] = useState(() => {
    const raw = localStorage.getItem("ft_session_start");
    return raw ? Number(raw) : Date.now();
  });
  const [resultDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [toggles, setToggles] = useState<Record<ToggleKey, boolean>>({
    scale: true,
    pb: true,
    raw: true,
    burst: false,
    errors: true,
  });
  const isNewPb =
    propIsNewPb !== undefined
      ? propIsNewPb
      : result.wpm >= 1 && (previousPb === 0 || result.wpm > previousPb);
  const shouldCelebrate = isNewPb;
  const confettiFiredRef = useRef(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  const handleScreenshot = () => {
    if (isCapturing) return;
    setIsCapturing(true);

    try {
      const W = 1200;
      const H = 630;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsCapturing(false);
        return;
      }

      const style = getComputedStyle(document.documentElement);
      const bg = style.getPropertyValue("--bg").trim() || "#000000";
      const bgSurface = style.getPropertyValue("--bg-surface").trim() || "#0e0a1c";
      const accent = style.getPropertyValue("--accent").trim() || "#7c3aed";
      const accentH = style.getPropertyValue("--accent-h").trim() || accent;
      const textTyped = style.getPropertyValue("--text-typed").trim() || "#ffffff";
      const sub = style.getPropertyValue("--sub").trim() || "#a855f7";
      const textUntyped = style.getPropertyValue("--text-untyped").trim() || sub;

      // 1. Fill outer background
      ctx.fillStyle = bg === "#ffffff" ? "#f1f5f9" : "#07050d";
      ctx.fillRect(0, 0, W, H);

      // 2. Inner card container
      const cardX = 36;
      const cardY = 32;
      const cardW = W - cardX * 2;
      const cardH = H - cardY * 2;
      const cardR = 24;

      ctx.save();
      const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      cardGrad.addColorStop(0, bgSurface || "#0e0a1c");
      cardGrad.addColorStop(1, bg || "#000000");
      ctx.fillStyle = cardGrad;

      if (typeof ctx.roundRect === "function") {
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, cardR);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillRect(cardX, cardY, cardW, cardH);
      }
      ctx.restore();

      // 3. Subtle ambient glow behind stats
      ctx.save();
      const glowGrad = ctx.createRadialGradient(200, 200, 10, 200, 200, 280);
      glowGrad.addColorStop(0, "rgba(124, 58, 237, 0.18)");
      glowGrad.addColorStop(1, "transparent");
      ctx.fillStyle = glowGrad;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();

      // 4. Header title: fabletype.studio
      ctx.save();
      ctx.fillStyle = textTyped;
      ctx.font = '500 32px "Newsreader", "Playfair Display", Georgia, serif';
      ctx.textBaseline = "middle";
      ctx.fillText("fabletype.studio", 72, 78);

      // Header subtitle
      ctx.fillStyle = sub;
      ctx.font = '400 13px "JetBrains Mono", monospace';
      ctx.fillText("a quiet corner of the internet for typing", 72, 106);

      // Header right: Mode & Date
      ctx.textAlign = "right";
      ctx.fillStyle = textTyped;
      ctx.font = '500 16px "JetBrains Mono", monospace';
      const modeText = isLessonMode
        ? `magic book • ${lessonTitle || "lesson"}`
        : `time ${timeDuration}s • ${language.replace(/_/g, " ")}${focusMode ? " • focus" : ""}`;
      ctx.fillText(modeText, 1128, 78);

      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.font = '400 13px "JetBrains Mono", monospace';
      ctx.fillText(resultDate, 1128, 104);
      ctx.restore();

      // 5. Left Hero Stats
      // WPM
      ctx.save();
      ctx.fillStyle = textUntyped;
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText("wpm", 72, 170);

      if (isNewPb) {
        ctx.fillStyle = accentH;
        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.fillText("♛ NEW PB", 120, 170);
      }

      ctx.fillStyle = accent;
      ctx.font = '700 86px "JetBrains Mono", sans-serif';
      ctx.textBaseline = "top";
      ctx.fillText(String(result.wpm), 72, 185);

      // ACC
      ctx.fillStyle = textUntyped;
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.textBaseline = "alphabetic";
      ctx.fillText("acc", 72, 335);

      ctx.fillStyle = textTyped;
      ctx.font = '700 68px "JetBrains Mono", sans-serif';
      ctx.textBaseline = "top";
      ctx.fillText(`${result.accuracy}%`, 72, 350);
      ctx.restore();

      // 6. Chart.js Canvas drawing (scaled into the card)
      if (canvasRef.current) {
        const chartCanvas = canvasRef.current;
        const chartX = 350;
        const chartY = 145;
        const chartW = 778;
        const chartH = 295;

        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        if (typeof ctx.roundRect === "function") {
          ctx.beginPath();
          ctx.roundRect(chartX, chartY, chartW, chartH, 16);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.fillRect(chartX, chartY, chartW, chartH);
        }
        ctx.drawImage(chartCanvas, chartX + 8, chartY + 10, chartW - 16, chartH - 20);
        ctx.restore();
      }

      // 7. Divider Line
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(72, 475);
      ctx.lineTo(1128, 475);
      ctx.stroke();
      ctx.restore();

      // 8. Secondary Stats Row (5 Columns)
      const cols = [
        { label: "test type", value: isLessonMode ? "lesson" : `${timeDuration}s ${language.replace(/_/g, " ")}` },
        { label: "raw", value: `${result.rawWpm} wpm` },
        { label: "characters", value: charsDisplay },
        { label: "consistency", value: `${result.consistency}%` },
        { label: "time", value: `${result.elapsedSeconds}s` },
      ];

      const colStartX = 72;
      const colSpacing = (1128 - 72) / 5;

      cols.forEach((col, idx) => {
        const cx = colStartX + idx * colSpacing;
        ctx.save();
        ctx.fillStyle = textUntyped;
        ctx.font = '400 15px "JetBrains Mono", monospace';
        ctx.fillText(col.label, cx, 510);

        ctx.fillStyle = idx === 0 ? textTyped : accent;
        ctx.font = '600 22px "JetBrains Mono", sans-serif';
        ctx.fillText(col.value, cx, 544);
        ctx.restore();
      });

      // 9. Watermark footer: fabletype.studio branding
      ctx.save();
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.font = '400 12px "JetBrains Mono", monospace';
      ctx.fillText("fabletype.studio", 1128, 575);
      ctx.restore();

      // Convert to blob and copy / download
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsCapturing(false);
          return;
        }

        let copiedSuccessfully = false;
        if (
          typeof navigator !== "undefined" &&
          navigator.clipboard &&
          typeof ClipboardItem !== "undefined"
        ) {
          try {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            copiedSuccessfully = true;
          } catch {
            copiedSuccessfully = false;
          }
        }

        if (!copiedSuccessfully) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `fabletype-${result.wpm}wpm-${Date.now()}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }

        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        setIsCapturing(false);
      }, "image/png");
    } catch (err) {
      console.error("Screenshot generation failed:", err);
      setIsCapturing(false);
    }
  };

  useEffect(() => {
    if (!shouldCelebrate || confettiFiredRef.current) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setTimeout(() => {
      confettiFiredRef.current = true;
      setShowConfetti(true);
    }, 200);
    return () => clearTimeout(timer);
  }, [shouldCelebrate]);

  // Keybindings: 'c' to replay confetti, 'Enter' for conditional Next Lesson
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "c" || e.key === "C") {
        setShowConfetti(false);
        setTimeout(() => setShowConfetti(true), 20);
        return;
      }
      if (e.key === "Enter" && isLessonMode && onNextLesson) {
        e.preventDefault();
        e.stopPropagation();
        if (canAdvanceViaEnter) {
          onNextLesson();
        } else {
          setShakeNextBtn(true);
          if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
          shakeTimerRef.current = window.setTimeout(() => {
            setShakeNextBtn(false);
          }, 350);
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isLessonMode, onNextLesson, canAdvanceViaEnter]);

  useEffect(() => {
    if (!localStorage.getItem("ft_session_start")) {
      localStorage.setItem("ft_session_start", String(Date.now()));
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    chartRef.current?.destroy();
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#7c3aed";
    const sub = getComputedStyle(document.documentElement).getPropertyValue("--sub").trim() || "#a855f7";
    const untyped = getComputedStyle(document.documentElement).getPropertyValue("--text-untyped").trim() || sub;
    const errors = result.history.map((entry) => (entry.errors === 0 ? null : entry.errors));
    const hasErrors = result.history.some((entry) => entry.errors > 0);
    const chart = new Chart(canvas, {
      type: "line",
      data: {
        labels: result.history.map((entry) => String(entry.second)),
        datasets: [
          { label: "wpm", data: result.history.map((entry) => entry.wpm), borderColor: accent, borderWidth: 3, tension: 0.5, pointRadius: 2.5, pointHoverRadius: 5, yAxisID: "wpm" },
          { label: "raw", data: result.history.map((entry) => entry.raw), borderColor: sub, borderWidth: 2, borderDash: [5, 5], tension: 0.5, pointRadius: 0, yAxisID: "wpm", hidden: !toggles.raw },
          { label: "burst", data: result.chartData.burst, borderColor: "#888", borderWidth: 1, borderDash: [2, 4], tension: 0.5, pointRadius: 0, yAxisID: "wpm", hidden: !toggles.burst },
          { label: "errors", data: errors, borderColor: "transparent", pointRadius: errors.map((value) => (value === null ? 0 : 6)), pointStyle: "crossRot", pointBorderColor: "#ff3366", pointBackgroundColor: "#ff3366", pointBorderWidth: 2, showLine: false, yAxisID: "errors", hidden: !toggles.errors, clip: false },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 8, right: 4 } },
        interaction: { mode: "index", intersect: false },
        onHover: (_event, elements) => {
          const second = elements[0]?.index;
          setHoveredSecond(second === undefined ? null : result.history[second]?.second ?? null);
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            filter: (item) => item.dataset.label !== "errors" || item.parsed.y !== 0,
            callbacks: {
              title: (items) => items.length > 0 ? `second ${items[0].label}` : "",
              label: (item) => item.dataset.label === "errors" && item.parsed.y === 0 ? "" : `${item.dataset.label ?? ""}: ${item.formattedValue}`,
            },
          },
          annotation: {
            annotations: previousPb > 0 && toggles.pb ? {
              pbLine: {
                type: "line",
                scaleID: "wpm",
                value: previousPb,
                borderColor: accent,
                borderWidth: 1,
                label: { display: true, content: ` PB: ${previousPb.toFixed(2)} `, position: "center", backgroundColor: accent, color: "#000", borderRadius: 10, padding: 4 },
              },
            } : {},
          },
        },
        scales: {
          x: { grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: sub } },
          wpm: { position: "left", beginAtZero: toggles.scale, title: { display: true, text: "Words per Minute", color: untyped, font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.05)" }, ticks: { color: sub } },
          errors: { position: "right", beginAtZero: true, min: 0, title: { display: true, text: "Errors", color: untyped, font: { size: 11 } }, grid: { drawOnChartArea: false }, ticks: { display: hasErrors, color: untyped, stepSize: 1 } },
        },
      },
    });
    chartRef.current = chart;
    return () => {
      chart.destroy();
      chartRef.current = null;
    };
  }, [result, previousPb, toggles]);

  const visibleCount = Math.min(result.targetWords.length, result.state.wordIndex + 3);
  const testTypeLines = isLessonMode
    ? [
        "magic book",
        lessonTitle ? lessonTitle.toLowerCase() : "lesson",
        ...(courseTitle ? [courseTitle.toLowerCase()] : []),
        ...(focusMode ? ["focus"] : []),
      ]
    : [`time ${timeDuration}`, language.replace(/_/g, " "), ...(focusMode ? ["focus"] : [])];
  const cc = result.charCounts;
  const charsDisplay = `${cc.allCorrectChars + cc.correctSpaces}/${cc.incorrectChars}/${cc.extraChars}/${cc.missedChars}`;
  const [sessionElapsed] = useState(() => Math.max(0, Math.floor((Date.now() - sessionTime) / 1000)));
  const sessionStr = `${String(Math.floor(sessionElapsed / 3600)).padStart(2, "0")}:${String(Math.floor((sessionElapsed % 3600) / 60)).padStart(2, "0")}:${String(sessionElapsed % 60).padStart(2, "0")} session`;

  const toggle = (key: ToggleKey) => setToggles((current) => ({ ...current, [key]: !current[key] }));

  return (
    <div id="resultScreen" className="result-screen w-full max-w-[1380px] mx-auto px-4 sm:px-8 md:px-10 select-none animate-fadeIn">
      {showConfetti && <ConfettiCanvas onComplete={() => setShowConfetti(false)} />}
      <div className="result-top-row flex flex-col md:flex-row gap-4 md:gap-8">
        <div className="result-left-col flex flex-row justify-around md:flex-col md:justify-start w-full md:w-auto shrink-0">
          <div
            className="result-stat-block cursor-pointer select-none transition-transform hover:scale-105 active:scale-95"
            title="Click to replay celebration confetti (or press 'c')"
            role="button"
            tabIndex={0}
            onClick={() => {
              setShowConfetti(false);
              setTimeout(() => setShowConfetti(true), 20);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setShowConfetti(false);
                setTimeout(() => setShowConfetti(true), 20);
              }
            }}
          >
            <span className="result-stat-label">wpm {isNewPb && <span className="result-pb-crown">♛</span>}</span>
            <span className="result-stat-value result-wpm">{result.wpm}</span>
          </div>
          <div className="result-stat-block">
            <span className="result-stat-label">acc</span>
            <span className="result-stat-value result-acc">{result.accuracy}%</span>
          </div>
        </div>
        <div className="flex-1 w-full min-w-0 flex flex-col">
          <div className="result-chart-container h-[240px] min-h-[240px] max-h-[240px] md:h-[280px] md:min-h-[280px] md:max-h-[280px] w-full min-w-0 relative overflow-hidden">
            <canvas ref={canvasRef} onMouseLeave={() => setHoveredSecond(null)} />
          </div>
          <div className="result-chart-legend flex flex-wrap justify-center sm:justify-end gap-2.5 sm:gap-4 !text-sm sm:!text-[15px] pt-2">
            {(["scale", "pb", "raw", "burst", "errors"] as ToggleKey[]).map((key) => (
              <button
                type="button"
                key={key}
                className={`legend-item !text-sm sm:!text-[15px] font-medium ${toggles[key] ? "legend-active" : ""}`}
                onClick={() => toggle(key)}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="result-stat-row w-full grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="result-stat-col">
          <span className="result-stat-col-label text-base sm:text-[17px] font-medium">test type</span>
          <span className="result-stat-col-value !text-lg sm:!text-[19px] leading-snug">
            {testTypeLines.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </span>
        </div>
        <div className="result-stat-col">
          <span className="result-stat-col-label text-base sm:text-[17px] font-medium">raw</span>
          <span className="result-stat-col-value">{result.rawWpm}</span>
        </div>
        <div className="result-stat-col">
          <span className="result-stat-col-label text-base sm:text-[17px] font-medium">characters</span>
          <span className="result-stat-col-value result-chars">{charsDisplay}</span>
        </div>
        <div className="result-stat-col">
          <span className="result-stat-col-label text-base sm:text-[17px] font-medium">consistency</span>
          <span className="result-stat-col-value">{result.consistency}%</span>
        </div>
        <div className="result-stat-col col-span-2 sm:col-span-1">
          <span className="result-stat-col-label text-base sm:text-[17px] font-medium">time</span>
          <span className="result-stat-col-value">
            <span className="block">{result.elapsedSeconds}s</span>
            <span className="result-session !text-xs sm:!text-[13px]">{sessionStr}</span>
          </span>
        </div>
      </div>

      <div className="result-input-history">
        <div className="result-input-history-label text-base sm:text-lg font-medium">input history</div>
        <div
          className="result-input-history-words font-['Fira_Code',monospace] !text-xl sm:!text-[22px] !leading-relaxed gap-2 sm:gap-2.5"
          onMouseEnter={() => setHoveredSecond(null)}
        >
          {result.targetWords.slice(0, visibleCount).map((target, index) => {
            const input = result.inputWords[index] ?? "";
            const slots = result.state.words[index];
            const typed = index <= result.state.wordIndex && input.length > 0;
            const untyped = !typed && index > result.state.wordIndex;
            const chartHover = hoveredSecond !== null && (result.wordSecondsMap[hoveredSecond] ?? []).includes(index);
            const wordHover = hoveredWord === index && typed;
            const previousChartHover = index > 0 && (result.wordSecondsMap[hoveredSecond ?? -1] ?? []).includes(index - 1);
            const nextChartHover = (result.wordSecondsMap[hoveredSecond ?? -1] ?? []).includes(index + 1);
            return (
              <span
                key={index}
                className={`result-word py-0.5 px-1.5${untyped ? " result-word-untyped" : ""}${chartHover ? " result-word-chart-hover" : ""}${wordHover ? " result-word-word-hover" : ""}${chartHover && previousChartHover ? " result-word-chart-joined-left" : ""}${chartHover && nextChartHover ? " result-word-chart-joined-right" : ""}`}
                onMouseEnter={() => {
                  setHoveredSecond(null);
                  if (typed) setHoveredWord(index);
                }}
                onMouseLeave={() => setHoveredWord(null)}
              >
                <span className={`result-word-letters ${wordHover ? "invisible" : ""}`}>
                  {[...target].map((char, charIndex) => {
                    const slot = slots?.[charIndex];
                    return (
                      <span
                        key={charIndex}
                        className={`result-char ${
                          untyped
                            ? "result-char-untyped"
                            : slot?.status === "incorrect"
                            ? "result-char-incorrect"
                            : slot?.status === "correct"
                            ? "result-char-correct"
                            : ""
                        }`}
                      >
                        {char}
                      </span>
                    );
                  })}
                </span>
                {wordHover && (
                  <span className="result-word-pill">
                    <span className="result-word-pill-word">
                      {[...target].map((char, charIndex) => {
                        const slot = slots?.[charIndex];
                        return (
                          <span
                            key={charIndex}
                            className={slot?.status === "incorrect" ? "result-char-incorrect" : ""}
                          >
                            {char}
                          </span>
                        );
                      })}
                    </span>
                    <span className="result-word-pill-wpm">
                      {result.wordWpm[index] ?? 0} wpm
                    </span>
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {isLessonMode ? (
        <div className="flex flex-col items-center gap-2.5 mt-2">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-mono font-medium text-[var(--sub)] bg-[var(--bg-surface)] border border-[var(--sub)]/30 hover:text-[var(--text)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 active:scale-95 transition-all cursor-pointer shadow-sm"
              onClick={onNextTest}
              title="Retry Lesson (Tab)"
            >
              <kbd className="px-1.5 py-0.5 text-xs rounded bg-[var(--bg)] border border-[var(--sub)]/30 font-mono text-[var(--sub)]">
                ⇥
              </kbd>
              <span>Retry Lesson</span>
            </button>

            <button
              type="button"
              className={`group flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-mono font-medium text-[var(--accent)] bg-[var(--bg-surface)] border border-[var(--accent)]/40 hover:border-[var(--accent)] hover:bg-[var(--accent)]/15 active:scale-95 transition-all cursor-pointer shadow-md ${
                shakeNextBtn ? "animate-shake border-red-500/80 text-red-400" : ""
              }`}
              onClick={onNextLesson}
              title={
                canAdvanceViaEnter
                  ? `${isLastLesson ? "Finish Course" : "Next Lesson"} (Enter)`
                  : `Click to advance, or beat your PB (${previousPb} WPM) to unlock Enter`
              }
            >
              <kbd
                className={`px-1.5 py-0.5 text-xs rounded bg-[var(--bg)] border border-[var(--accent)]/40 font-mono text-[var(--accent)] transition-opacity duration-200 ${
                  canAdvanceViaEnter ? "opacity-100" : "opacity-35"
                }`}
              >
                ⏎
              </kbd>
              <span>{isLastLesson ? "Finish Course" : "Next Lesson"}</span>
            </button>

            <button
              type="button"
              onClick={handleScreenshot}
              disabled={isCapturing}
              title="Copy screenshot to clipboard"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-['JetBrains_Mono',monospace] font-medium text-[var(--sub)] hover:text-white bg-[var(--bg-surface)] border border-[var(--sub)]/30 hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 active:scale-95 transition-all cursor-pointer shadow-sm select-none"
            >
              {copied ? (
                <>
                  <span className="text-emerald-400 font-semibold">✓</span>
                  <span className="text-emerald-400">copied!</span>
                </>
              ) : (
                <>
                  <span aria-hidden="true">📷</span>
                  <span>screenshot</span>
                </>
              )}
            </button>

            {onOpenFeedFable && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenFeedFable();
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-['JetBrains_Mono',monospace] font-medium text-[var(--sub)] hover:text-amber-200 bg-[var(--bg-surface)] border border-[var(--sub)]/30 hover:border-amber-400/40 hover:shadow-[0_0_12px_rgba(217,149,67,0.2)] active:scale-95 transition-all cursor-pointer shadow-sm select-none"
                title="Support fabletype.studio"
                aria-label="Support"
              >
                <span aria-hidden="true">🪶</span>
                <span>support</span>
              </button>
            )}
          </div>

          {!canAdvanceViaEnter && (
            <div
              className={`text-[11px] font-mono transition-colors duration-200 ${
                shakeNextBtn ? "text-red-400 font-semibold" : "text-[var(--sub)]/70"
              }`}
            >
              {shakeNextBtn
                ? `Beat your PB (${previousPb} WPM) to advance with Enter, or click above`
                : `Beat PB (${previousPb} WPM) to unlock ⏎ key`}
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-center gap-6 mt-6 mb-2">
          <button
            type="button"
            onClick={onNextTest}
            title="Next test (Tab)"
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-base font-['JetBrains_Mono',monospace] font-medium text-[var(--accent)] bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 border border-[var(--accent)]/30 hover:border-[var(--accent)] active:scale-95 transition-all cursor-pointer shadow-sm select-none"
          >
            <span className="text-[var(--accent)] font-semibold">&gt;</span>
            <span>tab</span>
          </button>

          <button
            type="button"
            onClick={handleScreenshot}
            disabled={isCapturing}
            title="Copy screenshot to clipboard"
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-base font-['JetBrains_Mono',monospace] font-medium text-[var(--sub)] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[var(--accent)]/50 active:scale-95 transition-all cursor-pointer shadow-sm select-none"
          >
            {copied ? (
              <>
                <span className="text-emerald-400 font-semibold">✓</span>
                <span className="text-emerald-400">copied!</span>
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                <span>screenshot</span>
              </>
            )}
          </button>

          {onOpenFeedFable && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenFeedFable();
              }}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full text-base font-['JetBrains_Mono',monospace] font-medium text-[var(--sub)] hover:text-amber-200 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/40 hover:shadow-[0_0_12px_rgba(217,149,67,0.2)] active:scale-95 transition-all cursor-pointer shadow-sm select-none"
              title="Support fabletype.studio"
              aria-label="Support"
            >
              <span aria-hidden="true">🪶</span>
              <span>support</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
