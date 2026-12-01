import { useHref, useSite } from '../site/context';
import { flag, image, text } from '../site/model';
import { Headline, Kicker } from './Blocks';
import { BundledPicture, MediaPicture } from './Picture';
import { ROOM_EVENT, useRooms } from './ScenePlan';
import { FIRST_ROOM, type RoomId } from '../site/scene-plan';
import type { MouseEvent } from 'react';

/** With JavaScript, a plate key chooses the room in the planner on this page and moves focus to it (no reload). */
function openRoom(e: MouseEvent<HTMLAnchorElement>, room: RoomId) {
  const plan = document.getElementById('scene-plan');
  if (!plan || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent<RoomId>(ROOM_EVENT, { detail: room }));
  history.replaceState(null, '', `?room=${room}#scene-plan`);
  requestAnimationFrame(() => {
    const radio = plan.querySelector<HTMLInputElement>(`input[name="plan-room"][value="${room}"]`);
    plan.scrollIntoView({ block: 'start', behavior: 'auto' });
    radio?.focus({ preventScroll: true });
  });
}

/**
 * The opening: an elevation of a wall in the house. The headline sits on the
 * plaster; the room is seen through a doorway with its architrave; beside the
 * doorway, at switch height, the keypad plate — each engraved key a room that
 * opens the Scene Plan at that room (plain links: they work without
 * JavaScript and land on the planner's first room).
 */
export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'home.heroImage');
  const secondary = text(v, 'home.secondaryLabel');
  const secondaryLink = text(v, 'home.secondaryLink');
  const rooms = useRooms();
  const planOn = flag(v, 'plan.show') && rooms.length > 0;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-wall">
        <div className="hero-text">
          {text(v, 'home.eyebrow') ? <Kicker>{text(v, 'home.eyebrow')}</Kicker> : null}
          <h1 id="hero-title" className="display hero-title">
            <Headline text={text(v, 'home.headline')} />
          </h1>
          {text(v, 'home.intro') ? <p className="hero-intro">{text(v, 'home.intro')}</p> : null}
          <div className="hero-actions">
            <a className="key key--accent key--large" href={href('/quote/')}>
              <span className="led" aria-hidden="true" />
              {text(v, 'home.primaryCta') || 'Start your brief'}
            </a>
            {secondary && secondaryLink && (planOn || !secondaryLink.startsWith('#')) ? (
              <a className="link-arrow" href={secondaryLink.startsWith('#') ? secondaryLink : href(secondaryLink)}>
                {secondary}
              </a>
            ) : null}
          </div>
        </div>
        <div className="hero-door">
          <div className="doorway">
            <div className="doorway-opening">
              {own ? <MediaPicture image={own} sizes="(min-width: 64em) 420px, (min-width: 40em) 50vw, 88vw" priority /> : <BundledPicture id="doorway" sizes="(min-width: 64em) 420px, (min-width: 40em) 50vw, 88vw" priority />}
              {!own ? <span className="doorway-caption">Demonstration photograph</span> : null}
            </div>
          </div>
          {planOn ? (
            <nav className="wallplate" aria-labelledby="wallplate-title">
              <p id="wallplate-title" className="wallplate-title">
                Plan a room
              </p>
              <ul className="wallplate-keys">
                {rooms.map((r) => (
                  <li key={r.id}>
                    <a className="wallplate-key" href={`${href('/')}?room=${r.id}#scene-plan`} onClick={(e) => openRoom(e, r.id)}>
                      <span className={`led${r.id === (rooms.find((x) => x.id === FIRST_ROOM) ?? rooms[0])?.id ? ' led--on' : ''}`} aria-hidden="true" />
                      <span className="wallplate-engraving">{r.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </div>
      <div className="skirting" aria-hidden="true" />
    </section>
  );
}
