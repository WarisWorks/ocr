/**
 * A tiny window-event bus so global chrome (the command palette, keyboard
 * shortcuts) can drive the OCR page without threading callbacks through the
 * router. The page subscribes while it is mounted; commands fired when it
 * isn't simply do nothing.
 */
export type AppCommand = "upload" | "extract" | "copy" | "clear";

const EVENT = "uyghurai-ocr:command";

export function runAppCommand(command: AppCommand) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<AppCommand>(EVENT, { detail: command }));
}

export function onAppCommand(handler: (command: AppCommand) => void) {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => handler((event as CustomEvent<AppCommand>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
