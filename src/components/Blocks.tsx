import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { coverImage, emphasis, imagePairs, list, monthLabel, paragraphs, text } from '../site/model';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';

/** The bundled photograph for each of the seven default services (used until the owner uploads one). */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  'whole-home': 'armchairs',
  'lighting-control': 'pendants',
  'heating-control': 'radiator',
  'blinds-curtains': 'curtains-drawn',
  'music-cinema': 'turntable',
  'wifi-network': 'desk',
  'system-care': 'wall-switch',
};

export function ServiceImage({ service, sizes, priority, className }: { service: Service; sizes: string; priority?: boolean; className?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  return bundled ? <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} /> : <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £450", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

/** "Light, warmth… *One button by the door.*" → the asterisked words set apart. */
export function Headline({ text: value }: { text: string }) {
  return (
    <>
      {emphasis(value).map((part, i) => (part.em ? <em key={i}>{part.text}</em> : <span key={i}>{part.text}</span>))}
    </>
  );
}

/** A section's label, engraved, after a small indicator light. */
export function Kicker({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`kicker${dark ? ' kicker--dark' : ''}`}>
      <span className="led" aria-hidden="true" /> {children}
    </p>
  );
}

/** A line icon per default service (an owner's own service gets a plain plate). */
export function ServiceIcon({ slug }: { slug: string }) {
  const paths: Record<string, string> = {
    'whole-home': 'M5 15l11-9l11 9M8 13v13h16V13M14 26v-7h4v7',
    'lighting-control': 'M16 3v7M10 18a6 6 0 0 1 12 0zM13 22h6M14 25h4',
    'heating-control': 'M7 9v16M12 9v16M17 9v16M22 9v16M5 9h20M5 25h20M27 13v8',
    'blinds-curtains': 'M5 5h22M7 5v22h18V5M7 16h18M7 11h18M14 16v5',
    'music-cinema': 'M6 7h20v13H6zM12 25h8M16 20v5M13 11l6 2.5l-6 2.5z',
    'wifi-network': 'M4 13a17 17 0 0 1 24 0M8 17a11 11 0 0 1 16 0M12 21a5 5 0 0 1 8 0M16 25v.5',
    'system-care': 'M11 4h10a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM12 10h8M12 15h8M12 20h4',
  };
  return (
    <svg className="service-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d={paths[slug] ?? 'M8 5h16a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z'} />
    </svg>
  );
}

/** The services as wall plates: number, icon, name, summary, how it is priced. */
export function ServicePlates({ services, headingLevel = 3, withAsk = true }: { services: Service[]; headingLevel?: 2 | 3; withAsk?: boolean }) {
  const { data } = useSite();
  const href = useHref();
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  return (
    <ul className="plates">
      {services.map((s, i) => {
        const price = priceOf(s, data.business);
        return (
          <li key={s.slug} className="plate">
            <a className="plate-link" href={href(`/services/${s.slug}/`)}>
              <span className="plate-top" aria-hidden="true">
                <span className="plate-no">{String(i + 1).padStart(2, '0')}</span>
                <ServiceIcon slug={s.slug} />
              </span>
              <Heading className="plate-name">{s.name}</Heading>
              {s.summary ? <span className="plate-summary">{s.summary}</span> : null}
              <span className="plate-price">{price ?? s.priceNote ?? 'A written proposal'}</span>
            </a>
          </li>
        );
      })}
      {withAsk ? (
        <li className="plate plate--ask">
          <div className="plate-ask">
            <p className="plate-ask-title">Not sure where to start?</p>
            <p className="plate-summary">Tell us about the house and the rooms; we suggest what fits.</p>
            <a className="key key--accent" href={href('/quote/')}>
              <span className="led" aria-hidden="true" />
              {text(data.values, 'home.primaryCta') || 'Start your brief'}
            </a>
          </div>
        </li>
      ) : null}
    </ul>
  );
}

export function ProjectMeta({ project }: { project: ProjectSummary }) {
  const { data } = useSite();
  const month = monthLabel(project.completedMonth, data.business.locale);
  const parts = [project.place, month].filter(Boolean);
  return parts.length ? <p className="meta">{parts.join(' · ')}</p> : null;
}

export function ProjectTile({ project, sizes, large = false, headingLevel = 3 }: { project: ProjectSummary; sizes: string; large?: boolean; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`project-tile${large ? ' project-tile--large' : ''}`}>
      <a href={href(`/projects/${project.slug}/`)} className="project-tile-link">
        <div className="project-tile-image">
          {cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <div className="picture-blank" aria-hidden="true" />}
          <span className="project-tile-tags" aria-hidden="true">
            {hasPair ? <span className="tag">Before / after</span> : null}
            {data.mode !== 'live' ? <span className="tag">Demonstration</span> : null}
          </span>
        </div>
        <Heading className="project-tile-title">{project.title}</Heading>
      </a>
      <ProjectMeta project={project} />
      {project.services.length ? <p className="project-tile-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and screen
 * reader friendly). Only for a genuine pair the owner uploads.
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption>Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption>After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** A small elevation per stage: an open stud wall with its cables, half-open, finished with a wireless keypad. */
function StageDrawing({ n }: { n: number }) {
  return (
    <svg className="stage-drawing" viewBox="0 0 240 150" aria-hidden="true" focusable="false">
      <line className="sd-ground" x1="8" y1="134" x2="232" y2="134" />
      {n === 0 ? (
        <>
          {[30, 70, 110, 150, 190].map((x) => (
            <rect key={x} className="sd-stud" x={x} y="14" width="8" height="120" />
          ))}
          <line className="sd-stud-line" x1="24" y1="14" x2="206" y2="14" />
          <line className="sd-stud-line" x1="24" y1="74" x2="206" y2="74" />
          <path className="sd-cable" d="M4 40H62c8 0 8 8 8 14v32h28" />
          <path className="sd-cable sd-cable--2" d="M4 48H140c8 0 10 6 10 14v26h22" />
          <rect className="sd-box" x="98" y="80" width="14" height="18" rx="2" />
          <rect className="sd-box" x="172" y="80" width="14" height="18" rx="2" />
        </>
      ) : n === 1 ? (
        <>
          <rect className="sd-wall" x="24" y="14" width="96" height="120" />
          {[150, 190].map((x) => (
            <rect key={x} className="sd-stud" x={x} y="14" width="8" height="120" />
          ))}
          <line className="sd-stud-line" x1="120" y1="14" x2="206" y2="14" />
          <path className="sd-cable" d="M232 44H184c-6 0 -8 6 -8 12v32" />
          <rect className="sd-box" x="170" y="88" width="14" height="18" rx="2" />
          <rect className="sd-plate" x="62" y="70" width="18" height="26" rx="3" />
          <path className="sd-wave" d="M88 70a10 10 0 0 1 0 14M94 66a16 16 0 0 1 0 22" />
        </>
      ) : (
        <>
          <rect className="sd-wall" x="24" y="14" width="192" height="120" />
          <rect className="sd-plate" x="70" y="66" width="20" height="30" rx="3" />
          <rect className="sd-key" x="74" y="71" width="12" height="5" rx="1" />
          <rect className="sd-key" x="74" y="80" width="12" height="5" rx="1" />
          <path className="sd-wave" d="M98 68a12 12 0 0 1 0 18M105 63a20 20 0 0 1 0 28" />
          <rect className="sd-frame" x="140" y="34" width="56" height="70" />
          <path className="sd-wave" d="M168 22a8 8 0 0 1 8 8" />
        </>
      )}
    </svg>
  );
}

/** Where the house is up to: the three ways in (being built, being renovated, lived in). */
export function Stages() {
  const { data } = useSite();
  const items = list<{ title?: string; body?: string }>(data.values, 'stages.items').filter((i) => (i.title ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section stages" id="stages" aria-labelledby="stages-title">
      <div className="section-head section-head--split">
        <div>
          <Kicker>Before anything is fitted</Kicker>
          <h2 id="stages-title" className="display section-title">
            {text(data.values, 'stages.title') || 'It depends where the house is up to.'}
          </h2>
        </div>
        <p className="section-intro">The same rooms can be done three ways. The form asks where your house is up to, because it decides how the work is done — and a visit decides what will work.</p>
      </div>
      <ol className="stage-list">
        {items.map((item, i) => (
          <li key={i} className="stage">
            <StageDrawing n={Math.min(i, 2)} />
            <h3 className="stage-title">
              <span className="stage-no" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>{' '}
              {item.title}
            </h3>
            {item.body ? <p>{item.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The process, as numbered keys from a first message to the handover. */
export function Process({ withKicker = true }: { withKicker?: boolean }) {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <div className="process">
      <div className="section-head">
        {withKicker ? <Kicker>How it works</Kicker> : null}
        <h2 id="process-title" className="display section-title">
          {text(data.values, 'process.title') || 'From a first message to the handover'}
        </h2>
      </div>
      <ol className="process-steps" aria-labelledby="process-title">
        {steps.map((s, i) => (
          <li key={i} className="process-step">
            <span className="process-number" aria-hidden="true">
              <span className="led" /> {String(i + 1).padStart(2, '0')}
            </span>
            <h3>{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Plain words: what is never asked and never promised (passwords, codes, “works with everything”…). */
export function Plainly({ compact = false }: { compact?: boolean }) {
  const { data } = useSite();
  const items = list<{ title?: string; body?: string }>(data.values, 'home.plainItems').filter((i) => (i.title ?? '').trim());
  if (!items.length) return null;
  const id = compact ? 'plainly-aside' : 'plainly-title';
  return (
    <section className={`plainly${compact ? ' plainly--compact' : ''}`} aria-labelledby={id}>
      <h2 id={id} className={compact ? 'aside-title' : 'display plainly-title'}>
        {text(data.values, 'home.plainTitle') || 'What we never ask, and never promise'}
      </h2>
      <dl className="plainly-list">
        {items.map((i, n) => (
          <div key={n}>
            <dt>{i.title}</dt>
            {i.body ? <dd>{i.body}</dd> : null}
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId} className="display section-title">
          {text(data.values, 'faq.title') || 'Questions'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>{q.question}</summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

/** The closing call, on the smoke ground: a brass key that opens the request. */
export function ClosingBand({ title, body, service }: { title?: string; body?: string; service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = title ?? text(data.values, 'home.closingTitle');
  const text_ = body ?? text(data.values, 'home.closingBody');
  return (
    <section className="closing" id="closing" aria-labelledby="closing-title">
      <div className="closing-inner">
        <h2 id="closing-title" className="display closing-title">
          {heading || 'Tell us about the house.'}
        </h2>
        <div className="closing-side">
          {text_ ? <p>{text_}</p> : null}
          <a className="key key--brass key--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
            <span className="led" aria-hidden="true" />
            {text(data.values, 'home.primaryCta') || 'Start your brief'}
          </a>
        </div>
      </div>
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {eyebrow ? <Kicker>{eyebrow}</Kicker> : null}
      <h1 className="display page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}
