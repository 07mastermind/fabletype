import { describe, expect, it, vi } from "vitest";
import { isCapsLockOn, onCapsLockChange, syncCapsLock } from "../capsLock.ts";

describe("Monkeytype Caps Lock Detection Engine", () => {
  it("initializes with isCapsLockOn boolean", () => {
    expect(typeof isCapsLockOn()).toBe("boolean");
  });

  it("notifies subscriber on registration and state changes", () => {
    const callback = vi.fn();
    const unsubscribe = onCapsLockChange(callback);

    expect(callback).toHaveBeenCalledWith(isCapsLockOn());

    // Simulate keydown event with CapsLock active
    const event = {
      getModifierState: (mod: string) => mod === "CapsLock",
    } as unknown as KeyboardEvent;

    syncCapsLock(event);
    expect(isCapsLockOn()).toBe(true);
    expect(callback).toHaveBeenLastCalledWith(true);

    // Simulate keydown event with CapsLock inactive
    const eventOff = {
      getModifierState: (mod: string) => mod !== "CapsLock",
    } as unknown as KeyboardEvent;

    syncCapsLock(eventOff);
    expect(isCapsLockOn()).toBe(false);
    expect(callback).toHaveBeenLastCalledWith(false);

    unsubscribe();
  });

  it("handles mouse events with CapsLock state", () => {
    const callback = vi.fn();
    const unsubscribe = onCapsLockChange(callback);

    const mouseEvent = {
      getModifierState: (mod: string) => mod === "CapsLock",
    } as unknown as MouseEvent;

    syncCapsLock(mouseEvent);
    expect(isCapsLockOn()).toBe(true);

    unsubscribe();
  });
});
