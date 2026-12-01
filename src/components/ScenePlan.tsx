// The Scene Plan — the signature: choose a room, press a button on its keypad,
// see what each system would do together (the drawing and one line per
// system), choose which systems the room should have, and collect rooms into a
// plan — with the keypad engraving each would carry — that opens the request
// form with the rooms and systems filled in. Everything a room has and every
// button's words are the owner's (content.ts, `plan.<room>.*`). A planning
// drawing, never a control: nothing here talks to a device, and nothing is
// stored or sent unless the visitor sends it with a request.
// Rendered at build time with the first room and its first button, so the
// built page carries a complete room; the controls are native radios and
// checkboxes (keyboard and screen reader friendly), and without JavaScript a
// plain link per room takes their place.
import { useEffect, useMemo, useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { list, text } from '../site/model';
import { FIRST_ROOM, isRoom, planQuery, ROOMS, roomOf, SCENE_LINE, SYSTEMS, systemOf, type Plan, type RoomId, type Scene, type SystemId } from '../site/scene-plan';
import { RoomDrawing } from './RoomDrawing';

/** The event the hero's plate sends to choose a room in the planner on the same page. */
export const ROOM_EVENT = 'roomtone:room';

interface RoomView {
  id: RoomId;
  label: string;
  /** What the room has, per system offered (non-empty lines only). */
  kit: Partial<Record<SystemId, string>>;
  offered: SystemId[];
  scenes: Scene[];
}

/** The rooms as the owner configured them: a room with no scenes is left out. */
export function useRooms(): RoomView[] {
  const { data } = useSite();
  return useMemo(
    () =>
      ROOMS.map((r) => {
        const kit: Partial<Record<SystemId, string>> = {};
        for (const s of SYSTEMS) {
          const line = text(data.values, `plan.${r.id}.${s.id}`).trim();
          if (line) kit[s.id] = line;
        }
        const scenes = list<Scene & Record<string, unknown>>(data.values, `plan.${r.id}.scenes`).filter((s) => (s.engraving ?? '').trim());
        return { id: r.id, label: text(data.values, `plan.${r.id}.label`) || r.name, kit, offered: SYSTEMS.map((s) => s.id).filter((s) => kit[s]), scenes };
      }).filter((r) => r.scenes.length > 0),
    [data.values],
  );
}

/** The systems a room starts with: its usual ones that it offers (else everything it offers). */
const startingSystems = (room: RoomView): SystemId[] => {
  const usual = roomOf(room.id).starts.filter((s) => room.offered.includes(s));
  return usual.length ? [...usual] : [...room.offered];
};

/** A small plan glyph per room, for the tabs. */
function RoomGlyph({ room }: { room: RoomId }) {
  const shapes: Record<RoomId, string> = {
    kitchen: 'M4 4h16v16H4zM8 10h8v5H8z',
    sitting: 'M4 4h16v16H4zM7 14h10v3H7zM10 4v3h4V4',
    bedroom: 'M4 4h16v16H4zM8 4v9h8V4M8 7h8',
    study: 'M4 4h16v16H4zM5 9h7M12 9v-5M14 14h5',
    media: 'M4 4h16v16H4zM7 6h10M7 12h10M7 16h10',
    garden: 'M4 14h16M8 14v6M16 14v6M12 4a4 4 0 0 1 0 8a4 4 0 0 1 0 -8',
  };
  return (
    <svg className="room-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={shapes[room]} />
    </svg>
  );
}

/**
 * The scene's words for one system. A system no scene changes (Wi-Fi) shows what the room has; a
 * system this button leaves alone says so, rather than repeating what is installed.
 */
function lineFor(system: SystemId, scene: Scene | null, room: RoomView): string {
  const key = SCENE_LINE[system];
  if (!key) return room.kit[system] || '';
  const said = scene ? String(scene[key] ?? '').trim() : '';
  return said || 'Stays as it is.';
}

export function ScenePlan({ initialRoom = FIRST_ROOM, headingLevel = 2 }: { initialRoom?: RoomId; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const mounted = useMounted();
  const rooms = useRooms();
  const v = data.values;
  const firstRoom = rooms.find((r) => r.id === initialRoom) ?? rooms[0];
  const [roomId, setRoomId] = useState<RoomId | null>(firstRoom?.id ?? null);
  const [sceneOf, setSceneOf] = useState<Partial<Record<RoomId, number>>>({});
  const [chosen, setChosen] = useState<Partial<Record<RoomId, SystemId[]>>>({});
  const [plan, setPlan] = useState<Plan>([]);
  const [said, setSaid] = useState('');

  // A link such as /?room=kitchen#scene-plan (the hero's plate) opens that room on arrival;
  // on the same page the plate sends ROOM_EVENT instead of reloading.
  useEffect(() => {
    const pick = (wanted: string | null) => {
      if (wanted && isRoom(wanted) && rooms.some((r) => r.id === wanted)) setRoomId(wanted);
    };
    pick(new URLSearchParams(location.search).get('room'));
    const onRoom = (e: Event) => pick((e as CustomEvent<string>).detail);
    window.addEventListener(ROOM_EVENT, onRoom);
    return () => window.removeEventListener(ROOM_EVENT, onRoom);
  }, [rooms]);

  const room = rooms.find((r) => r.id === roomId) ?? firstRoom;
  if (!room) return null;
  const sceneIndex = Math.min(sceneOf[room.id] ?? 0, room.scenes.length - 1);
  const scene = room.scenes[sceneIndex] ?? null;
  const systems = (chosen[room.id] ?? startingSystems(room)).filter((s) => room.offered.includes(s));
  const inPlan = plan.find((p) => p.room === room.id);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const SubHeading = headingLevel === 2 ? 'h3' : 'h4';
  const name = room.label;
  const lower = name.toLowerCase();
  const engraving = (r: RoomView) => r.scenes.map((s) => s.engraving.trim()).join(' · ');
  const askOne = href(`/quote/${planQuery([{ room: room.id, systems }])}`);
  const askPlan = href(`/quote/${planQuery(plan)}`);

  const drawingLabel = `${name}, drawn as a plan: “${scene?.engraving ?? ''}” pressed. ${systems.map((s) => `${systemOf(s).name}: ${lineFor(s, scene, room)}`).join(' ')}`;

  const toggleSystem = (s: SystemId) => {
    const next = systems.includes(s) ? systems.filter((x) => x !== s) : SYSTEMS.map((x) => x.id).filter((x) => x === s || systems.includes(x));
    setChosen({ ...chosen, [room.id]: next });
    if (inPlan) setPlan(plan.map((p) => (p.room === room.id ? { ...p, systems: next } : p)));
  };
  const addRoom = () => {
    if (!systems.length) return;
    setPlan([...plan.filter((p) => p.room !== room.id), { room: room.id, systems }]);
    setSaid(`${name} added to your plan: ${systems.map((s) => systemOf(s).name.toLowerCase()).join(', ')}.`);
  };
  const removeRoom = (id: RoomId) => {
    setPlan(plan.filter((p) => p.room !== id));
    setSaid(`${rooms.find((r) => r.id === id)?.label ?? 'The room'} removed from your plan.`);
  };

  return (
    <section className="plan" id="scene-plan" aria-labelledby="plan-title">
      <div className="plan-inner">
        <header className="plan-head">
          <p className="kicker kicker--dark">
            <span className="led" aria-hidden="true" /> The Scene Plan
          </p>
          <Heading id="plan-title" className="display plan-title">
            {text(v, 'plan.title') || 'Plan it room by room'}
          </Heading>
          {text(v, 'plan.intro') ? <p className="plan-intro">{text(v, 'plan.intro')}</p> : null}
        </header>

        <fieldset className="plan-rooms js-only-flex">
          <legend className="visually-hidden">Choose a room</legend>
          {rooms.map((r) => (
            <label key={r.id} className="plan-room">
              <input type="radio" name="plan-room" value={r.id} checked={r.id === room.id} onChange={() => setRoomId(r.id)} />
              <span>
                <RoomGlyph room={r.id} />
                <span className="plan-room-name">{r.label}</span>
                {plan.some((p) => p.room === r.id) ? (
                  <span className="plan-room-added">
                    <span className="led led--on" aria-hidden="true" />
                    <span className="visually-hidden"> (in your plan)</span>
                  </span>
                ) : null}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="plan-stage">
          <div className="plan-main">
          <figure className="plan-drawing">
            <RoomDrawing room={room.id} scene={scene} sceneIndex={sceneIndex} sceneCount={room.scenes.length} systems={systems} label={drawingLabel} />
            <figcaption className="plan-caption">
              <span className="plan-caption-room">{name}</span>
              <span className="plan-caption-scene">{scene?.engraving}</span>
            </figcaption>
          </figure>

            <div className="keypad">
              <p className="keypad-label" id="keypad-label">
                {name}: the keypad by the door
              </p>
              <div className="keypad-plate js-only-flex" role="radiogroup" aria-labelledby="keypad-label" style={{ ['--keys' as string]: room.scenes.length }}>
                {room.scenes.map((s, i) => (
                  <label key={`${room.id}-${i}`} className="keypad-key">
                    <input type="radio" name={`plan-scene-${room.id}`} value={String(i)} checked={i === sceneIndex} onChange={() => setSceneOf({ ...sceneOf, [room.id]: i })} />
                    <span>
                      <span className="led" aria-hidden="true" />
                      <span className="keypad-engraving">{s.engraving}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="keypad-nojs nojs-only">
                Shown: <strong>{scene?.engraving}</strong>. Every button: {engraving(room)}.
              </p>
            </div>
          </div>

          <div className="plan-side">

            <div className="plan-does" aria-live="polite">
              <SubHeading className="plan-does-title">
                “{scene?.engraving}” in the {lower}
              </SubHeading>
              {systems.length ? (
                <dl>
                  {systems.map((s) => {
                    const line = lineFor(s, scene, room);
                    return line ? (
                      <div key={s} className={`plan-line plan-line--${s}`}>
                        <dt>{systemOf(s).name}</dt>
                        <dd>{line}</dd>
                      </div>
                    ) : null;
                  })}
                </dl>
              ) : (
                <p className="plan-empty">Choose at least one system below.</p>
              )}
            </div>

            <fieldset className="plan-systems js-only">
              <legend>In the {lower}</legend>
              {room.offered.map((s) => (
                <label key={s} className="plan-system">
                  <input type="checkbox" checked={systems.includes(s)} onChange={() => toggleSystem(s)} />
                  <span>
                    <span className="plan-system-name">{systemOf(s).name}</span>
                    <span className="plan-system-kit">{room.kit[s]}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="plan-actions js-only-flex">
              <button type="button" className="key key--brass" onClick={addRoom} disabled={!systems.length}>
                <span className="led" aria-hidden="true" />
                {inPlan ? (
                  <span>
                    Update<span className="visually-hidden"> the {lower} in</span> my plan
                  </span>
                ) : (
                  <span>
                    Add<span className="visually-hidden"> the {lower}</span> to my plan
                  </span>
                )}
              </button>
              <a className="link-arrow link-arrow--dark" href={askOne}>
                Ask about the {lower}
              </a>
            </div>
          </div>
        </div>

        {mounted ? (
          <div className="plan-tray" aria-labelledby="tray-title">
            <SubHeading id="tray-title" className="plan-tray-title">
              Your plan
            </SubHeading>
            <p className="visually-hidden" role="status">
              {said}
            </p>
            {plan.length ? (
              <>
                <ol className="plan-tray-rooms">
                  {plan.map((p) => {
                    const r = rooms.find((x) => x.id === p.room)!;
                    return (
                      <li key={p.room}>
                        <span className="tray-room">{r.label}</span>
                        <span className="tray-systems">{p.systems.map((s) => systemOf(s).name).join(' · ')}</span>
                        <span className="tray-engraving">
                          <span className="visually-hidden">Keypad: </span>
                          {r.scenes.map((s) => (
                            <span key={s.engraving} className="engraved-chip">
                              {s.engraving}
                            </span>
                          ))}
                        </span>
                        <button type="button" className="tray-remove" onClick={() => removeRoom(p.room)}>
                          Remove<span className="visually-hidden"> the {r.label.toLowerCase()}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <a className="key key--brass key--large" href={askPlan}>
                  <span className="led" aria-hidden="true" />
                  Ask about this plan
                </a>
              </>
            ) : (
              <p className="plan-tray-empty">No rooms yet. Add the rooms you are thinking about — with the systems you chose for each — and send them with your request.</p>
            )}
          </div>
        ) : null}

        <div className="plan-nojs nojs-only">
          <p>Every room, with the systems it usually starts with:</p>
          <ul>
            {rooms.map((r) => (
              <li key={r.id}>
                <a href={href(`/quote/${planQuery([{ room: r.id, systems: startingSystems(r) }])}`)}>Ask about the {r.label.toLowerCase()}</a> — keypad: {engraving(r)}
              </li>
            ))}
          </ul>
        </div>

        {text(v, 'plan.disclaimer') ? <p className="plan-disclaimer">{text(v, 'plan.disclaimer')}</p> : null}
      </div>
    </section>
  );
}
