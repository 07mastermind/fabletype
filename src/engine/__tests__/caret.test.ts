import { describe, expect, it } from "vitest";
import {
  moveCaretMedium,
  onCursorChanged,
  resetCaret,
  SMOOTH_CARET_DURATION,
  SMOOTH_CARET_EASING,
  stopCaret,
} from "../caret.ts";

function createMockElement(
  offsetLeft = 0,
  offsetTop = 0,
  offsetWidth = 0,
  offsetHeight = 36,
  closestFn: () => HTMLElement | null = () => null,
): HTMLElement {
  const styleObj: Record<string, string> = {
    left: "",
    top: "",
    transition: "",
    transform: "",
  };

  return {
    offsetLeft,
    offsetTop,
    offsetWidth,
    offsetHeight,
    style: styleObj,
    closest: closestFn,
  } as unknown as HTMLElement;
}

describe("Monkeytype Smooth Caret (279ms ease-out)", () => {
  it("exports 279ms medium smooth caret timing and easing", () => {
    expect(SMOOTH_CARET_DURATION).toBe("279ms");
    expect(SMOOTH_CARET_EASING).toBe("ease-out");
  });

  it("initializes caret position on first mount without transition", () => {
    const caret = createMockElement();
    const container = createMockElement();
    const target = createMockElement();

    moveCaretMedium(caret, container, target, false, false, 0, false, { x: 10, y: 20 });

    expect(caret.style.transform).toBe("translate3d(10px, 20px, 0)");
    expect(caret.style.transition).toBe("none");

    stopCaret(caret);
  });

  it("snaps instantly on reset (smooth = false)", () => {
    const caret = createMockElement();
    const container = createMockElement();
    const target = createMockElement();

    // Start at 100, 50
    moveCaretMedium(caret, container, target, false, false, 0, false, { x: 100, y: 50 });
    expect(caret.style.transform).toBe("translate3d(100px, 50px, 0)");

    // Smooth move towards 200, 50
    moveCaretMedium(caret, container, target, false, true, 0, false, { x: 200, y: 50 });
    expect(caret.style.transform).toBe("translate3d(200px, 50px, 0)");
    expect(caret.style.transition).toBe("transform 279ms cubic-bezier(0.22, 1, 0.36, 1)");

    // Instant reset back to 0, 0
    moveCaretMedium(caret, container, target, false, false, 0, false, { x: 0, y: 0 });
    expect(caret.style.transform).toBe("translate3d(0px, 0px, 0)");
    expect(caret.style.transition).toBe("none");

    resetCaret(caret);
  });

  it("advances the compositor transform strictly forward on consecutive character keystrokes", () => {
    const caret = createMockElement();
    const container = createMockElement();
    const target = createMockElement();

    const charPositions = [
      { x: 0, y: 0 },
      { x: 15, y: 0 },
      { x: 30, y: 0 },
      { x: 45, y: 0 },
      { x: 60, y: 0 },
    ];

    // Initial mount at first char
    moveCaretMedium(caret, container, target, false, false, 0, false, charPositions[0]);
    expect(caret.style.transform).toBe("translate3d(0px, 0px, 0)");

    let prevLeft = 0;
    for (let i = 1; i < charPositions.length; i++) {
      moveCaretMedium(caret, container, target, false, true, 0, false, charPositions[i]);
      const currentLeft = Number.parseFloat(caret.style.transform.match(/translate3d\(([^p]+)/)?.[1] ?? "0");
      expect(currentLeft).toBeGreaterThan(prevLeft);
      expect(caret.style.transform).toBe(`translate3d(${charPositions[i].x}px, 0px, 0)`);
      prevLeft = currentLeft;
    }
  });

  it("glides caret cleanly forward to next word on Space", () => {
    const caret = createMockElement();
    const container = createMockElement();
    const target = createMockElement();

    // At end of first word: x = 60px
    moveCaretMedium(caret, container, target, true, true, 0, false, { x: 60, y: 0 });
    expect(caret.style.transform).toBe("translate3d(60px, 0px, 0)");

    // Spacebar advances to start of next word: x = 95px
    moveCaretMedium(caret, container, target, false, true, 0, false, { x: 95, y: 0 });
    const nextWordLeft = Number.parseFloat(caret.style.transform.match(/translate3d\(([^p]+)/)?.[1] ?? "0");

    expect(nextWordLeft).toBeGreaterThan(60);
    expect(caret.style.transform).toBe("translate3d(95px, 0px, 0)");
  });

  it("handles live DOM hierarchy with .word and letter elements", () => {
    const caret = createMockElement();
    const container = createMockElement();

    const mockWord: {
      classList: { contains: (cls: string) => boolean };
      offsetLeft: number;
      offsetTop: number;
      offsetWidth: number;
      offsetHeight: number;
      style: Record<string, string>;
    } = {
      classList: { contains: (cls: string) => cls === "word" },
      offsetLeft: 24,
      offsetTop: 12,
      offsetWidth: 50,
      offsetHeight: 36,
      style: {},
    };

    const mockLetter0 = createMockElement(0, 0, 14, 36, () => mockWord as unknown as HTMLElement);
    const mockLetter1 = createMockElement(14, 0, 14, 36, () => mockWord as unknown as HTMLElement);

    // Initial character 'f'
    moveCaretMedium(caret, container, mockLetter0, false, false);
    expect(caret.style.transform).toBe("translate3d(24px, 12px, 0)"); // 24 + 0

    // Second character 'a'
    moveCaretMedium(caret, container, mockLetter1, false, true);
    expect(caret.style.transform).toBe("translate3d(38px, 12px, 0)"); // 24 + 14

    // End of character (after 'a')
    moveCaretMedium(caret, container, mockLetter1, true, true);
    expect(caret.style.transform).toBe("translate3d(52px, 12px, 0)"); // 24 + 14 + 14
  });

  it("updates target via onCursorChanged", () => {
    const caret = createMockElement();
    const container = createMockElement();

    const mockWord = {
      classList: { contains: (cls: string) => cls === "word" },
      offsetLeft: 10,
      offsetTop: 5,
      offsetWidth: 40,
      offsetHeight: 36,
      style: {},
    };

    const char0 = createMockElement(0, 0, 12, 36, () => mockWord as unknown as HTMLElement);
    const char1 = createMockElement(12, 0, 12, 36, () => mockWord as unknown as HTMLElement);
    const characters = [char0, char1];

    onCursorChanged(0, characters, caret, container, false);
    expect(caret.style.transform).toBe("translate3d(10px, 5px, 0)");

    onCursorChanged(1, characters, caret, container, true);
    expect(caret.style.transform).toBe("translate3d(22px, 5px, 0)");
  });
});
