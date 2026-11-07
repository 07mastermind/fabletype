import type React from "react";

/**
 * Updates pointer/mouse coordinates CSS custom properties on the target element
 * based on pointer coordinates relative to its bounding box.
 */
export function handleSpotlightMove(
  e: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>,
): void {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  e.currentTarget.style.setProperty("--mouseX", `${x}px`);
  e.currentTarget.style.setProperty("--mouseY", `${y}px`);
  e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
  e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  e.currentTarget.style.setProperty("--x", `${x}px`);
  e.currentTarget.style.setProperty("--y", `${y}px`);
}
