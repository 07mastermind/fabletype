import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type FeedbackCategory = "feature" | "bug" | "general";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: FeedbackCategory; label: string; icon: string }> = [
  { id: "general", label: "General", icon: "💜" },
  { id: "feature", label: "Feature", icon: "✨" },
  { id: "bug", label: "Bug", icon: "🐞" },
];

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const [isOn, setIsOn] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const stringPathRef = useRef<SVGPathElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const dragXRef = useRef(0);
  const dragYRef = useRef(0);

  // 18 floating fireflies matching reference script.js
  const fireflies = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const size = ((i * 7) % 5) + 3; // 3 to 7px
      const duration = 35 + ((i * 13) % 30); // 35 to 65s
      const delay = (i * 0.4) % 3; // 0 to 3s
      return {
        id: i,
        style: {
          width: `${size}px`,
          height: `${size}px`,
          "--duration": `${duration}s`,
          "--delay": `${delay}s`,
          "--x1": `${((i * 23) % 90) + 5}vw`,
          "--y1": `${((i * 37) % 85) + 5}vh`,
          "--x2": `${((i * 47) % 90) + 5}vw`,
          "--y2": `${((i * 19) % 85) + 5}vh`,
          "--x3": `${((i * 61) % 90) + 5}vw`,
          "--y3": `${((i * 53) % 85) + 5}vh`,
          "--x4": `${((i * 79) % 90) + 5}vw`,
          "--y4": `${((i * 29) % 85) + 5}vh`,
          "--x5": `${((i * 31) % 90) + 5}vw`,
          "--y5": `${((i * 41) % 85) + 5}vh`,
        } as React.CSSProperties,
      };
    });
  }, []);

  const resetAndClose = useCallback(() => {
    setIsOn(false);
    setMessage("");
    setName("");
    setEmail("");
    setValidationError(null);
    setCategory("general");
    setStatus("idle");
    onClose();
  }, [onClose]);

  // Focus textarea when lamp turns on
  useEffect(() => {
    if (isOpen && isOn) {
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isOn]);

  // Global Capture-Phase Escape Listener While Modal is Open
  useEffect(() => {
    if (!isOpen) return;
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        resetAndClose();
      }
    };
    window.addEventListener("keydown", handleWindowKeyDown, true);
    return () => window.removeEventListener("keydown", handleWindowKeyDown, true);
  }, [isOpen, resetAndClose]);

  if (!isOpen) return null;

  // Exact drag physics from reference script.js
  const pointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    isDraggingRef.current = true;
    handleRef.current?.classList.add("dragging");
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    dragXRef.current = 0;
    dragYRef.current = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const pointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    let dx = (e.clientX - startXRef.current) * 0.3;
    let dy = Math.max(0, e.clientY - startYRef.current) * 0.6;
    dx = Math.max(-35, Math.min(35, dx));
    dy = Math.min(180, dy);
    dragXRef.current = dx;
    dragYRef.current = dy;

    if (handleRef.current) {
      handleRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    if (stringPathRef.current) {
      stringPathRef.current.setAttribute("d", `M 0 0 L ${dx} ${80 + dy}`);
    }
  };

  const pointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    handleRef.current?.classList.remove("dragging");
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    const pulled = dragYRef.current > 30;
    const clicked = dragYRef.current <= 5; // click without dragging

    // reset handle
    if (handleRef.current) {
      handleRef.current.style.transform = "translate(0px, 0px)";
    }
    if (stringPathRef.current) {
      stringPathRef.current.setAttribute("d", "M 0 0 L 0 80");
    }

    if (pulled || clicked) {
      setIsOn((prev) => !prev);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setValidationError("Please enter your name (at least 2 characters).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    if (trimmedMessage.length < 5) {
      setValidationError("Please enter your feedback (at least 5 characters).");
      return;
    }

    setValidationError(null);
    setStatus("sending");
    try {
      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "7225cc0c-6c4a-4416-804c-1add7801ea8a",
          subject: `[fabletype.studio] New ${category} feedback`,
          category,
          name: trimmedName,
          email: trimmedEmail,
          contact: `${trimmedName} (${trimmedEmail})`,
          message: trimmedMessage,
          page_url: typeof window !== "undefined" ? window.location.href : "https://fabletype.studio",
        }),
      });
    } catch (err) {
      console.warn("Feedback submission notice:", err);
    }

    setStatus("success");
    setTimeout(() => {
      setIsOn(false);
      setTimeout(() => {
        resetAndClose();
      }, 400);
    }, 1500);
  };

  return (
    <div
      className={`ft-room fixed inset-0 z-50 flex overflow-hidden select-none ${
        isOn ? "on" : ""
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget && status !== "sending") {
          resetAndClose();
        }
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") {
          e.preventDefault();
          resetAndClose();
        }
      }}
    >
      {/* Strict Scoped CSS matching reference style.css */}
      <style>{`
        .ft-room {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          overflow: hidden;
          background: #050505;
          transition: background-color 0.8s ease;
          font-family: 'Outfit', sans-serif;
          user-select: none;
        }

        .ft-room.on {
          background: #111;
        }

        /* Ambient Room Light */
        .ft-room .ft-room-light {
          position: absolute;
          top: -30%;
          left: 0;
          width: 1000px;
          height: 1000px;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
          opacity: 0;
          transform: scale(0.5);
          background: radial-gradient(
            circle,
            rgba(255, 220, 100, 0.15) 0%,
            rgba(255, 214, 0, 0.05) 30%,
            transparent 70%
          );
          transition: opacity 0.8s ease, transform 0.8s ease;
        }

        .ft-room.on .ft-room-light {
          opacity: 1;
          transform: scale(1.5);
        }

        /* Top-Right Close Button */
        .ft-room .ft-close-btn {
          position: absolute;
          top: 24px;
          right: 28px;
          z-index: 60;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 9999px;
          font-size: 13px;
          font-weight: 500;
          color: rgba(255, 255, 255, 0.65);
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .ft-room .ft-close-btn:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.14);
          border-color: rgba(255, 255, 255, 0.28);
          transform: scale(1.03);
        }

        /* Fireflies */
        .ft-room .ft-fireflies {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 15;
          overflow: hidden;
        }

        .ft-room .ft-firefly {
          position: absolute;
          border-radius: 50%;
          background: #ffea00;
          box-shadow:
            0 0 10px 3px rgba(255, 234, 0, 0.9),
            0 0 20px rgba(255, 179, 0, 0.6);
          animation: ft-firefly-move var(--duration) ease-in-out var(--delay) infinite alternate;
        }

        @keyframes ft-firefly-move {
          0% {
            transform: translate(var(--x1), var(--y1));
            opacity: 0.45;
          }
          25% {
            transform: translate(var(--x2), var(--y2));
            opacity: 1;
          }
          50% {
            transform: translate(var(--x3), var(--y3));
            opacity: 0.65;
          }
          75% {
            transform: translate(var(--x4), var(--y4));
            opacity: 1;
          }
          100% {
            transform: translate(var(--x5), var(--y5));
            opacity: 0.5;
          }
        }

        /* Lamp Side */
        .ft-room .ft-lamp-side {
          flex: 1;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          z-index: 5;
        }

        .ft-room .ft-lamp-container {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 10;
          transform: scale(1.1);
          -webkit-tap-highlight-color: transparent;
        }

        .ft-room .ft-lamp-head {
          width: 140px;
          height: 50px;
          background: #151515;
          border-radius: 140px 140px 4px 4px;
          box-shadow:
            inset 0 2px 5px rgba(255, 255, 255, 0.1),
            0 10px 20px rgba(0, 0, 0, 0.9);
          position: relative;
          z-index: 6;
          transition: box-shadow 0.4s ease;
          border-bottom: 2px solid #050505;
        }

        .ft-room.on .ft-lamp-head {
          box-shadow:
            inset 0 -3px 10px rgba(255, 220, 150, 0.4),
            inset 0 2px 5px rgba(255, 255, 255, 0.1);
        }

        .ft-room .ft-lamp-glow {
          position: absolute;
          top: 40px;
          width: 90px;
          height: 20px;
          background: #fff;
          border-radius: 50%;
          box-shadow:
            0 0 40px 20px rgba(255, 230, 150, 0.9),
            0 0 80px 40px rgba(255, 200, 100, 0.6);
          opacity: 0;
          transition: opacity 0.4s ease-in-out;
          z-index: 5;
          pointer-events: none;
        }

        .ft-room.on .ft-lamp-glow {
          opacity: 1;
        }

        .ft-room .ft-light-beam {
          position: absolute;
          top: 45px;
          width: 500px;
          height: 350px;
          clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%);
          background: linear-gradient(
            to bottom,
            rgba(255, 230, 140, 0.8) 0%,
            rgba(255, 200, 80, 0.2) 60%,
            transparent 100%
          );
          opacity: 0;
          transition: opacity 0.4s ease-in-out;
          z-index: 3;
          pointer-events: none;
          filter: blur(8px);
        }

        .ft-room.on .ft-light-beam {
          opacity: 1;
        }

        .ft-room .ft-lamp-stem {
          width: 6px;
          height: 290px;
          background: linear-gradient(to right, #050505 0%, #2a2a2a 50%, #050505 100%);
          position: relative;
          z-index: 4;
          transition: background 0.4s ease, box-shadow 0.4s ease;
        }

        .ft-room.on .ft-lamp-stem {
          background: linear-gradient(to right, #050505 0%, #2a2010 50%, #050505 100%);
          box-shadow: 0 0 10px rgba(255, 200, 100, 0.15);
        }

        .ft-room .ft-lamp-base {
          width: 100px;
          height: 16px;
          background: #151515;
          border-radius: 30px 30px 4px 4px;
          box-shadow:
            inset 0 2px 5px rgba(255, 255, 255, 0.1),
            0 10px 20px rgba(0, 0, 0, 0.9);
          position: relative;
          z-index: 5;
          transition: box-shadow 0.4s ease;
          border-bottom: 2px solid #050505;
        }

        .ft-room.on .ft-lamp-base {
          box-shadow:
            inset 0 2px 6px rgba(255, 220, 150, 0.3),
            0 10px 20px rgba(0, 0, 0, 0.9);
        }

        .ft-room .ft-desk-surface {
          position: absolute;
          bottom: -40px;
          width: 550px;
          height: 100px;
          background: radial-gradient(
            ellipse at center,
            rgba(255, 220, 120, 0.25) 0%,
            rgba(255, 180, 50, 0.05) 50%,
            transparent 70%
          );
          border-radius: 50%;
          opacity: 0;
          transition: opacity 0.4s ease-in-out;
          z-index: 1;
          pointer-events: none;
        }

        .ft-room.on .ft-desk-surface {
          opacity: 1;
        }

        .ft-room .ft-string-svg {
          position: absolute;
          top: 45px;
          left: calc(50% + 55px);
          width: 2px;
          height: 2px;
          overflow: visible;
          z-index: 5;
          pointer-events: none;
        }

        .ft-room .ft-string-svg path {
          stroke: #222;
          stroke-width: 2;
          stroke-linecap: round;
          fill: none;
        }

        .ft-room .ft-string-handle {
          position: absolute;
          top: 125px;
          left: calc(50% + 49px);
          width: 10px;
          height: 20px;
          background: linear-gradient(to bottom, #ebd17a, #aa8529);
          border-radius: 5px;
          box-shadow:
            inset 0 2px 3px rgba(255, 255, 255, 0.5),
            0 3px 5px rgba(0, 0, 0, 0.7);
          cursor: grab;
          z-index: 6;
          touch-action: none;
          user-select: none;
          transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .ft-room .ft-string-handle.dragging {
          cursor: grabbing;
          transition: none;
        }

        /* Right Side: Login/Feedback Form */
        .ft-room .ft-login-side {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
          padding-right: 10%;
        }

        .ft-room .ft-login-card {
          padding: 48px;
          border-radius: 24px;
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateX(50px);
          filter: blur(10px);
          pointer-events: none;
          transition:
            opacity 0.6s ease 0s,
            transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1),
            filter 0.6s ease;
        }

        .ft-room.on .ft-login-card {
          opacity: 1;
          transform: translateX(0);
          filter: blur(0);
          pointer-events: auto;
          transition-delay: 0.2s;
        }

        .ft-room .ft-glass {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .ft-room .ft-glass-line {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.3),
            transparent
          );
        }

        .ft-room .login-heading {
          text-align: center;
          margin-bottom: 4px;
        }

        .ft-room .login-heading h2 {
          font-size: 36px;
          font-weight: 700;
          margin-bottom: 8px;
          color: #fff;
          letter-spacing: -0.5px;
        }

        .ft-room .login-heading p {
          color: #aaa;
          font-size: 15px;
        }

        .ft-room .ft-validation-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 12px;
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #fca5a5;
          font-size: 13px;
          font-weight: 500;
          animation: ft-shake 0.3s ease;
        }

        @keyframes ft-shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        .ft-room .inputs {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .ft-room .input-wrap {
          position: relative;
          display: block;
        }

        .ft-room .input-wrap input,
        .ft-room .input-wrap textarea {
          width: 100%;
          padding: 16px 16px 16px 48px;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(0, 0, 0, 0.4);
          color: #fff;
          font-family: inherit;
          font-size: 15px;
          outline: none;
          transition:
            border-color 0.3s,
            box-shadow 0.3s,
            background-color 0.3s;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
          resize: none;
        }

        .ft-room .input-wrap input:focus,
        .ft-room .input-wrap textarea:focus {
          border-color: rgba(255, 220, 100, 0.45);
          box-shadow:
            inset 0 2px 4px rgba(0, 0, 0, 0.5),
            0 0 0 3px rgba(255, 220, 100, 0.06);
        }

        .ft-room .input-wrap input::placeholder,
        .ft-room .input-wrap textarea::placeholder {
          color: #888;
        }

        .ft-room .input-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          width: 20px;
          height: 20px;
          transform: translateY(-50%);
          z-index: 2;
          opacity: 0.8;
          pointer-events: none;
        }

        .ft-room .input-wrap .msg-icon {
          top: 26px;
        }

        .ft-room .user-icon::before {
          content: "";
          position: absolute;
          width: 7px;
          height: 7px;
          border: 2px solid #888;
          border-radius: 50%;
          left: 4px;
          top: 1px;
        }

        .ft-room .user-icon::after {
          content: "";
          position: absolute;
          width: 13px;
          height: 8px;
          border: 2px solid #888;
          border-bottom: 0;
          border-radius: 9px 9px 0 0;
          left: 1px;
          bottom: 1px;
        }

        .ft-room .mail-icon::before {
          content: "";
          position: absolute;
          inset: 3px 1px;
          border: 2px solid #888;
          border-radius: 3px;
        }

        .ft-room .mail-icon::after {
          content: "";
          position: absolute;
          width: 9px;
          height: 9px;
          border-left: 2px solid #888;
          border-bottom: 2px solid #888;
          transform: rotate(-45deg);
          left: 5px;
          top: 1px;
        }

        .ft-room .msg-icon::before {
          content: "";
          position: absolute;
          width: 14px;
          height: 11px;
          border: 2px solid #888;
          border-radius: 3px;
          left: 3px;
          top: 3px;
        }

        .ft-room .msg-icon::after {
          content: "";
          position: absolute;
          width: 0;
          height: 0;
          border-top: 4px solid #888;
          border-right: 4px solid transparent;
          left: 6px;
          bottom: 2px;
        }

        /* Sign-In / Submit Button */
        .ft-room .sign-in {
          padding: 16px;
          border-radius: 16px;
          border: none;
          background: #ffd600;
          color: #000;
          font-family: inherit;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 6px;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition:
            transform 0.2s,
            background-color 0.3s,
            box-shadow 0.3s;
        }

        .ft-room .sign-in:hover:not(:disabled) {
          transform: scale(1.02);
          background: #ffdc64;
          box-shadow: 0 0 20px rgba(255, 220, 100, 0.4);
        }

        .ft-room .sign-in:active:not(:disabled) {
          transform: scale(0.98);
        }

        .ft-room .sign-in:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        /* Divider */
        .ft-room .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 4px 0;
        }

        .ft-room .divider span {
          flex: 1;
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
        }

        .ft-room .divider b {
          color: #888;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }

        /* Social-style Category Buttons */
        .ft-room .socials {
          display: flex;
          gap: 12px;
        }

        .ft-room .social-btn {
          flex: 1;
          padding: 12px 10px;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.05);
          color: #fff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition:
            transform 0.2s,
            background-color 0.3s,
            border-color 0.3s,
            box-shadow 0.3s;
        }

        .ft-room .social-btn:hover {
          transform: scale(1.04);
          background: rgba(255, 255, 255, 0.15);
        }

        .ft-room .social-btn:active {
          transform: scale(0.96);
        }

        .ft-room .social-btn.active {
          background: rgba(255, 214, 0, 0.15);
          border-color: rgba(255, 214, 0, 0.5);
          color: #ffd600;
          box-shadow: 0 0 14px rgba(255, 214, 0, 0.2);
        }

        @media (max-width: 900px) {
          .ft-room {
            flex-direction: column;
            overflow-y: auto;
          }
          .ft-room .ft-lamp-side {
            flex: 0 0 55vh;
            min-height: 430px;
          }
          .ft-room .ft-login-side {
            padding: 30px 24px 50px;
            flex: 0 0 auto;
          }
          .ft-room .ft-login-card {
            max-width: 440px;
          }
        }

        @media (max-height: 650px) and (min-width: 901px) {
          .ft-room .ft-lamp-container {
            transform: scale(0.8);
          }
          .ft-room .ft-login-card {
            padding: 30px;
            gap: 16px;
          }
        }
      `}</style>

      {/* Ambient Room Light */}
      <div className="ft-room-light" />

      {/* Fireflies when lamp is ON */}
      {isOn && (
        <div className="ft-fireflies">
          {fireflies.map((fly) => (
            <span key={fly.id} className="ft-firefly" style={fly.style} />
          ))}
        </div>
      )}

      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={resetAndClose}
        className="ft-close-btn"
        title="Close overlay (Esc)"
        aria-label="Close feedback modal"
      >
        <span>✕</span>
        <span className="text-[11px] opacity-60">Esc</span>
      </button>

      {/* Left Side: Animated Desk Lamp */}
      <section className="ft-lamp-side">
        <div className="ft-lamp-container">
          <div className="ft-lamp-glow" />
          <div className="ft-lamp-head" />
          <div className="ft-light-beam" />
          <div className="ft-lamp-stem" />
          <div className="ft-lamp-base" />
          <div className="ft-desk-surface" />

          <svg className="ft-string-svg" aria-hidden="true">
            <path ref={stringPathRef} d="M 0 0 L 0 80" />
          </svg>

          <div
            ref={handleRef}
            className="ft-string-handle"
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={pointerUp}
            onPointerCancel={pointerUp}
            aria-label="Pull lamp string"
          />
        </div>
      </section>

      {/* Right Side: Glass Login/Feedback Card */}
      <section className="ft-login-side">
        <form
          className="ft-glass ft-login-card"
          onSubmit={handleSubmit}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") {
              e.preventDefault();
              resetAndClose();
            }
          }}
        >
          <div className="ft-glass-line" />

          <div className="login-heading">
            <h2>Send Feedback</h2>
            <p>Light a thought for fabletype.studio</p>
          </div>

          {validationError && (
            <div className="ft-validation-error">
              <span>⚠️</span>
              <span>{validationError}</span>
            </div>
          )}

          <div className="inputs">
            <label className="input-wrap">
              <span className="input-icon user-icon" aria-hidden="true" />
              <input
                type="text"
                placeholder="Your Name"
                required
                minLength={2}
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Escape") {
                    e.preventDefault();
                    resetAndClose();
                  }
                }}
              />
            </label>

            <label className="input-wrap">
              <span className="input-icon mail-icon" aria-hidden="true" />
              <input
                type="email"
                placeholder="Email Address"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Escape") {
                    e.preventDefault();
                    resetAndClose();
                  }
                }}
              />
            </label>

            <label className="input-wrap">
              <span className="input-icon msg-icon" aria-hidden="true" />
              <textarea
                ref={textareaRef}
                rows={3}
                placeholder="Your Feedback..."
                required
                minLength={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Escape") {
                    e.preventDefault();
                    resetAndClose();
                  }
                }}
              />
            </label>
          </div>

          <button
            className="sign-in"
            type="submit"
            disabled={status === "sending" || status === "success"}
          >
            {status === "sending" ? (
              <>
                <span className="inline-block animate-spin">⏳</span>
                <span>Sending...</span>
              </>
            ) : status === "success" ? (
              <>
                <span>✓</span>
                <span>Sent! Thank you</span>
              </>
            ) : (
              <span>Send Feedback</span>
            )}
          </button>

          <div className="divider">
            <span />
            <b>OR SELECT CATEGORY</b>
            <span />
          </div>

          <div className="socials">
            {CATEGORIES.map((cat) => {
              const isActive = category === cat.id;
              return (
                <button
                  key={cat.id}
                  className={`social-btn ${isActive ? "active" : ""}`}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </form>
      </section>
    </div>
  );
}
