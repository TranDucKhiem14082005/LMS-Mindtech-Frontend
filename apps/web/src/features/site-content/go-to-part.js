export function goToPart(id) {
  const part = document.getElementById(id);
  if (!part) return;
  part.scrollIntoView?.();
  part.focus({ preventScroll: true });
}
