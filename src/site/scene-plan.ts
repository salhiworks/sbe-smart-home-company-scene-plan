// The Scene Plan's model: six rooms, the systems a room can have, and the
// scenes on each room's keypad. What each room HAS (one line per system) and
// what each scene DOES are the owner's words (`plan.<room>.*` in content.ts);
// this file fixes only the vocabulary — the rooms the drawing knows how to
// draw, the systems, and how they map to the request form's option ids
// (src/site/niche.ts: the `rooms` and `systems` questions) and services.
// A planning drawing, never a control: nothing here talks to a device.

export const SYSTEMS = [
  { id: 'lighting', name: 'Lighting', formOption: 'lighting', service: 'lighting-control' },
  { id: 'shading', name: 'Blinds and curtains', formOption: 'shading', service: 'blinds-curtains' },
  { id: 'heating', name: 'Heating', formOption: 'heating', service: 'heating-control' },
  { id: 'music', name: 'Music', formOption: 'music', service: 'music-cinema' },
  { id: 'screen', name: 'Screen and sound', formOption: 'cinema', service: 'music-cinema' },
  { id: 'network', name: 'Wi-Fi', formOption: 'network', service: 'wifi-network' },
] as const;
export type SystemId = (typeof SYSTEMS)[number]['id'];

export const ROOMS = [
  { id: 'kitchen', name: 'Kitchen', formRoom: 'kitchen', starts: ['lighting', 'heating', 'music'] },
  { id: 'sitting', name: 'Sitting room', formRoom: 'sitting-room', starts: ['lighting', 'shading', 'screen'] },
  { id: 'bedroom', name: 'Bedroom', formRoom: 'bedroom', starts: ['lighting', 'shading', 'heating'] },
  { id: 'study', name: 'Study', formRoom: 'study', starts: ['lighting', 'shading', 'network'] },
  { id: 'media', name: 'Media room', formRoom: 'media-room', starts: ['lighting', 'shading', 'screen'] },
  { id: 'garden', name: 'Garden', formRoom: 'garden', starts: ['lighting', 'music'] },
] as const satisfies ReadonlyArray<{ id: string; name: string; formRoom: string; starts: readonly SystemId[] }>;
export type RoomId = (typeof ROOMS)[number]['id'];

/** The room shown first (and the one written into the built page). */
export const FIRST_ROOM: RoomId = 'sitting';

/** One button on a room's keypad: its engraving, what each system does, and how the drawing shows it. */
export interface Scene {
  engraving: string;
  light: string;
  shade: string;
  warmth: string;
  sound: string;
  screen: string;
  /** Ceiling lights on (downlights; in the garden, the path and terrace lights). */
  ceiling: boolean;
  /** Lamps and feature lights on (pendants, lamps, wall lights; in the garden, the tree uplights). */
  feature: boolean;
  /** Everything that is on, dimmed low. */
  low: boolean;
  /** Blinds or curtains part-way down. */
  half: boolean;
  /** Blinds or curtains fully closed. */
  closed: boolean;
  music: boolean;
  screenOn: boolean;
}

/** What a system's words are called in a scene (the scene's line for that system). */
export const SCENE_LINE: Record<SystemId, keyof Scene | null> = {
  lighting: 'light',
  shading: 'shade',
  heating: 'warmth',
  music: 'sound',
  screen: 'screen',
  network: null,
};

const ROOM_IDS = new Set<string>(ROOMS.map((r) => r.id));
const SYSTEM_IDS = new Set<string>(SYSTEMS.map((s) => s.id));
export const isRoom = (v: string): v is RoomId => ROOM_IDS.has(v);
export const isSystem = (v: string): v is SystemId => SYSTEM_IDS.has(v);
export const roomOf = (id: RoomId) => ROOMS.find((r) => r.id === id)!;
export const systemOf = (id: SystemId) => SYSTEMS.find((s) => s.id === id)!;

/** A plan: rooms (in the order added) and the systems chosen for each. */
export type Plan = Array<{ room: RoomId; systems: SystemId[] }>;

/**
 * The service a plan asks about: one system across the plan → that system's
 * own service; anything more → the whole home, planned.
 */
export function serviceForPlan(plan: Plan): string {
  const systems = new Set(plan.flatMap((p) => p.systems));
  const services = new Set([...systems].map((s) => systemOf(s).service));
  return services.size === 1 ? [...services][0]! : 'whole-home';
}

/** The request form's address for a plan: the service, the rooms and the systems (src/quote/QuoteForm.tsx fills them in once). */
export function planQuery(plan: Plan): string {
  const rooms = [...new Set(plan.map((p) => roomOf(p.room).formRoom))];
  const systems = [...new Set(plan.flatMap((p) => p.systems.map((s) => systemOf(s).formOption)))];
  const q = new URLSearchParams({ service: serviceForPlan(plan) });
  if (rooms.length) q.set('rooms', rooms.join(','));
  if (systems.length) q.set('systems', systems.join(','));
  return `?${q.toString().replace(/%2C/g, ',')}`;
}
