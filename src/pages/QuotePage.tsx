import { useMounted, useSite } from '../site/context';
import { text } from '../site/model';
import { Faq, PageHead } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { BundledPicture } from '../components/Picture';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <PageHead eyebrow={text(data.values, 'home.primaryCta') || 'Start your brief'} title="Tell us about the house" intro="The work, the house, the rooms and roughly when — about four minutes. Rough answers are fine: a visit decides what will work." />
      <div className="quote-layout">
        <div className="quote-main">
          {mounted && env.engine ? (
            <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
          ) : (
            <div className="quote-card" aria-busy="true">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can tell us about the house by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}.
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
        <aside className="quote-aside" aria-label="About this request">
          <section>
            <h2 className="aside-title">A request, not an order</h2>
            <p>Sending this form asks for a visit and a proposal. Nothing is ordered, priced or installed, and you are not agreeing to any work.</p>
          </section>
          <section className="aside-never">
            <h2 className="aside-title">What we never ask</h2>
            <ul className="never-list">
              <li>Passwords, or your Wi-Fi’s name</li>
              <li>Access, door or alarm codes</li>
              <li>Details of a security system</li>
              <li>When the house is empty</li>
              <li>Your street address, or payment details</li>
            </ul>
          </section>
          <section>
            <h2 className="aside-title">What happens next</h2>
            <ol className="next-steps">
              <li>We reply with a question or two, or to suggest a visit.</li>
              <li>After the visit, a written proposal: the design, the equipment and the price.</li>
              <li>You decide. Nothing is ordered unless you accept it.</li>
            </ol>
          </section>
          <div className="aside-photo">
            <BundledPicture id="wall-switch" sizes="(min-width: 64em) 320px, 100vw" />
          </div>
          {b.phone || b.email ? (
            <section>
              <h2 className="aside-title">Rather talk?</h2>
              <ul className="plain-list contact-alt">
                {b.phone ? (
                  <li>
                    <a href={telHref(b.phone)}>{b.phone}</a>
                  </li>
                ) : null}
                {b.email ? (
                  <li>
                    <a href={`mailto:${b.email}`}>{b.email}</a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
