/**
 * Monkeytype Caps Lock Detection Engine
 * Faithfully ported from @leonabcd123/modern-caps-lock used in monkeytypegame/monkeytype.
 * Provides cross-platform detection across Linux, Windows, Mac, and touch devices.
 */

type OS = "Mac" | "Linux" | "Windows" | "Unknown";

function getCurrentOs(): OS {
  if (typeof navigator === "undefined") return "Unknown";
  const userAgent = navigator.userAgent || "";
  const nav = navigator as unknown as { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || navigator.platform || "";
  const full = platform + " " + userAgent;
  if (/Mac/i.test(full)) return "Mac";
  if (/Linux|Android/i.test(full)) return "Linux";
  if (/Win/i.test(full)) return "Windows";
  return "Unknown";
}

let previousCapsState = false;
let capsState = false;
const os: OS = getCurrentOs();
const onCapsChangeCallbacks: ((isOn: boolean) => void)[] = [];
const mouseEventsToUpdateOn = ["mousedown", "mousemove", "wheel"] as const;

const isMobile =
  typeof navigator !== "undefined" &&
  Boolean(
    (navigator as unknown as { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile ??
      (navigator.maxTouchPoints > 1),
  );
const isiPad = os === "Mac" && isMobile;
let isSendingCapsLockState = !isiPad;
let cleanupFn: (() => void) | null = null;

function callCallbackIfNeeded(): void {
  const callCallback = previousCapsState !== capsState;
  previousCapsState = capsState;
  if (callCallback) {
    for (const callback of onCapsChangeCallbacks) {
      callback(capsState);
    }
  }
}

function getCapsLockModifierState(event: KeyboardEvent | MouseEvent | WheelEvent): boolean {
  if (typeof event.getModifierState === "function") {
    return event.getModifierState("CapsLock");
  }
  return capsState;
}

export function syncCapsLock(event: KeyboardEvent | MouseEvent | WheelEvent): void {
  if (os === "Linux" && "key" in event && event.key === "CapsLock") {
    capsState = !getCapsLockModifierState(event);
  } else {
    capsState = getCapsLockModifierState(event);
  }
  callCallbackIfNeeded();
}

export function initCapsLockTracker(): () => void {
  if (typeof window === "undefined" || cleanupFn) {
    return cleanupFn ?? (() => {});
  }

  const handleMouseEvent = (event: MouseEvent | WheelEvent): void => {
    if (!isiPad) {
      const currentCapsState = getCapsLockModifierState(event);
      if (!isMobile || !currentCapsState) {
        capsState = currentCapsState;
        callCallbackIfNeeded();
      }
    }
  };

  const handleKeyUp = (event: KeyboardEvent): void => {
    if (os === "Mac") {
      if (event.key === "CapsLock") {
        capsState = false;
      } else {
        const currentCapsState = getCapsLockModifierState(event);
        if (isSendingCapsLockState || currentCapsState) {
          capsState = currentCapsState;
          isSendingCapsLockState = true;
        }
      }
    } else if (os === "Windows") {
      capsState = getCapsLockModifierState(event);
    } else if (event.key !== "CapsLock" && event.key !== "Unidentified") {
      capsState = getCapsLockModifierState(event);
    }
    callCallbackIfNeeded();
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (os === "Mac") {
      if (event.key === "CapsLock") {
        capsState = true;
      } else {
        capsState = getCapsLockModifierState(event);
      }
    } else if (os === "Linux") {
      if (event.key === "CapsLock") {
        capsState = !getCapsLockModifierState(event);
      } else {
        capsState = getCapsLockModifierState(event);
      }
    } else {
      capsState = getCapsLockModifierState(event);
    }
    callCallbackIfNeeded();
  };

  for (const eventType of mouseEventsToUpdateOn) {
    window.addEventListener(eventType, handleMouseEvent, { passive: true, capture: true });
  }
  window.addEventListener("keyup", handleKeyUp, { capture: true });
  window.addEventListener("keydown", handleKeyDown, { capture: true });

  cleanupFn = () => {
    for (const eventType of mouseEventsToUpdateOn) {
      window.removeEventListener(eventType, handleMouseEvent, { capture: true });
    }
    window.removeEventListener("keyup", handleKeyUp, { capture: true });
    window.removeEventListener("keydown", handleKeyDown, { capture: true });
    cleanupFn = null;
  };

  return cleanupFn;
}

export function isCapsLockOn(): boolean {
  return capsState;
}

export function onCapsLockChange(callback: (isOn: boolean) => void): () => void {
  initCapsLockTracker();
  onCapsChangeCallbacks.push(callback);
  callback(capsState);
  return () => {
    const idx = onCapsChangeCallbacks.indexOf(callback);
    if (idx !== -1) {
      onCapsChangeCallbacks.splice(idx, 1);
    }
  };
}
