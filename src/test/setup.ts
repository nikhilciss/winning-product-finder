import { vi, afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverMock;
Element.prototype.scrollIntoView = vi.fn();
HTMLElement.prototype.getBoundingClientRect = () => ({
  width: 800,
  height: 240,
  top: 0,
  left: 0,
  right: 800,
  bottom: 240,
  x: 0,
  y: 0,
  toJSON: () => ({}),
});
window.scrollTo = vi.fn();
Object.defineProperty(HTMLElement.prototype, "clientWidth", {
  configurable: true,
  value: 800,
});
Object.defineProperty(HTMLElement.prototype, "clientHeight", {
  configurable: true,
  value: 240,
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});
