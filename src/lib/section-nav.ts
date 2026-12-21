/** Homepage sections reachable from the sidebar, in page order. */
export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "disciplines", label: "Disciplines" },
  { id: "process", label: "Process" },
  { id: "questions", label: "Questions" },
] as const;

const GOTO = "rhythm:goto";

/** Ask whichever homepage component owns `id` to bring it on screen. */
export function goToSection(id: string) {
  dispatchEvent(new CustomEvent(GOTO, { detail: id }));
}

/**
 * Listen for section requests, plus a `#id` already in the URL when the
 * homepage loads (arriving from another page). The hash is read after a
 * beat so the page-load scroll reset has happened first.
 */
export function onSectionRequest(handler: (id: string) => void) {
  const onGo = (e: Event) => handler((e as CustomEvent<string>).detail);
  const t = setTimeout(() => {
    const id = location.hash.slice(1);
    if (id) handler(id);
  }, 450);
  addEventListener(GOTO, onGo);
  return () => {
    clearTimeout(t);
    removeEventListener(GOTO, onGo);
  };
}
