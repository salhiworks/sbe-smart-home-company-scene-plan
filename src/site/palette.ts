// Roomtone's colours: the finishes of a keypad by the door. Limewash walls
// (#e9e7e2), the satin plate (#f5f4f0), a darker stone (#dedbd4) and, for the
// Scene Plan and the closing band, the house after dark — smoke (#1c1b1d) —
// where the drawing's light is the only colour. DESIGN.md, "Palette".
//  - ACCENTS colour buttons and links on the light grounds. Each keeps white
//    text readable on it and stays readable as text on limewash, the plate,
//    stone and white — WCAG AA, 4.5:1 or more. Measured ratios beside each: as
//    text on limewash / plate / stone / white text on the accent. The owner
//    picks one in the dashboard and nothing else.
//  - On the smoke ground, buttons are lamplight brass (#d2b26c) with smoke
//    text (8.44:1) and links are brass, whatever the accent, so no accent
//    ever has to stand on a dark ground.

export const ACCENTS = [
  { value: '#6b5014', label: 'Satin brass' }, // 6.11 / 6.86 / 5.46 / 7.55
  { value: '#2d2c2a', label: 'Graphite' }, // 11.29 / 12.68 / 10.09 / 13.95
  { value: '#4a3a2c', label: 'Dark bronze' }, // 8.79 / 9.87 / 7.86 / 10.87
  { value: '#3b4650', label: 'Slate' }, // 7.80 / 8.76 / 6.97 / 9.64
  { value: '#4b2e46', label: 'Aubergine' }, // 9.56 / 10.73 / 8.54 / 11.81
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.78);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
