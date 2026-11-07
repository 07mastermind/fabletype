/** Compositor-only Monkeytype-style medium caret movement. */

export const SMOOTH_CARET_DURATION = "279ms";
export const SMOOTH_CARET_EASING = "ease-out";

export function stopCaret(_caret?: HTMLElement): void {
  // CSS transitions handle movement natively without background timers or rAF loops
}

export function resetCaret(_caret?: HTMLElement): void {
  // CSS transitions handle movement natively without background timers or rAF loops
}

export function moveCaretMedium(
  caret: HTMLElement,
  _textContainer: HTMLElement,
  targetCharacter: HTMLElement,
  isEndOfCharacter: boolean = false,
  smooth: boolean = true,
  scrollY: number = 0,
  _isScrolling: boolean = false,
  cachedPos?: { x: number; y: number },
): void {
  const caretHeight = 36;
  let x = 0;
  let y = 0;

  const wordEl = targetCharacter.closest?.(".word") as HTMLElement | null;
  if (wordEl && targetCharacter !== wordEl) {
    x = isEndOfCharacter
      ? wordEl.offsetLeft + targetCharacter.offsetLeft + (targetCharacter.offsetWidth || 0)
      : wordEl.offsetLeft + targetCharacter.offsetLeft;
    y = wordEl.offsetTop + targetCharacter.offsetTop + ((targetCharacter.offsetHeight || caretHeight) - caretHeight) / 2 - scrollY;
  } else if (wordEl) {
    x = isEndOfCharacter ? wordEl.offsetLeft + (wordEl.offsetWidth || 0) : wordEl.offsetLeft;
    y = wordEl.offsetTop + ((wordEl.offsetHeight || caretHeight) - caretHeight) / 2 - scrollY;
  } else if (cachedPos) {
    x = cachedPos.x;
    y = cachedPos.y - scrollY;
  } else if (targetCharacter.offsetLeft !== undefined) {
    x = isEndOfCharacter
      ? targetCharacter.offsetLeft + (targetCharacter.offsetWidth || 0)
      : targetCharacter.offsetLeft;
    y = targetCharacter.offsetTop + ((targetCharacter.offsetHeight || caretHeight) - caretHeight) / 2 - scrollY;
  }

  const subX = Math.round(x * 100) / 100;
  const subY = Math.round(y * 100) / 100;
  const transform = `translate3d(${subX}px, ${subY}px, 0)`;

  if (!smooth) {
    caret.style.transition = "none";
    caret.style.transform = transform;
    if (typeof caret.offsetWidth === "number") {
      void caret.offsetWidth;
    }
    return;
  }

  // Keep this inline because the controller also performs instant layout resets.
  caret.style.transition = `transform ${SMOOTH_CARET_DURATION} cubic-bezier(0.22, 1, 0.36, 1)`;
  caret.style.transform = transform;
}

/**
 * Invoked on cursor index change to update caret target.
 */
export function onCursorChanged(
  cursorIndex: number,
  characters: HTMLElement[],
  caret: HTMLElement,
  textContainer: HTMLElement,
  smooth: boolean = true,
): void {
  const target = characters[cursorIndex];
  if (!target) return;
  moveCaretMedium(caret, textContainer, target, false, smooth);
}
