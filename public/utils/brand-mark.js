/** Vebdash brand mark, shared by navigation and authentication. */

let seq = 0;


/**
 * Das Zeichen als SVG-Markup. Dekorativ: der Name steht immer daneben, der
 * Aufrufer setzt `aria-hidden` an seinen Traeger.
 *
 * Die Verlaufs-ID ist je Aufruf neu: zwei Marken im selben Dokument
 * (Seitenleiste und ein Dialog) duerfen sich keine teilen - verschwindet die
 * erste, verliert sonst die zweite ihre Fuellung.
 *
 * @returns {string}
 */
export function brandMarkSvg() {
  seq += 1;
  const id = `yuvomi-brand-mark-${seq}`;
  const circles = '<path d="M37 48H57L80 96L103 48H123L90 116H70Z"/><rect x="69" y="37" width="22" height="12" rx="4"/>';
  return `<svg class="brand-mark" viewBox="0 0 160 160" fill="none" aria-hidden="true" focusable="false">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="160" y2="160" gradientUnits="userSpaceOnUse">`
    + `<stop class="brand-mark__from" offset="0%"/><stop class="brand-mark__to" offset="100%"/>`
    + `</linearGradient></defs>`
    + `<rect width="160" height="160" rx="36" fill="url(#${id})"/>`
    + `<g class="brand-mark__circles">${circles}</g>`
    + `</svg>`;
}
