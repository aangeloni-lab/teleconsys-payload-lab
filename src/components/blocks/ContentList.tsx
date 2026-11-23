import Link from 'next/link';
import type { ContentEntry, ContentListBlock } from '@/lib/types';
import { ActionLink } from '../ActionLink';
import { Section, SectionHead } from '../Section';

export function EntryCard({ entry, featured = false, headingLevel = 3 }: { entry: ContentEntry; featured?: boolean; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`entry ${featured ? 'entry--featured' : ''}`}>
      {featured &&
        (entry.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="entry__media entry__media--img" src={entry.image.url} alt={entry.image.alt} />
        ) : (
          <div className="entry__media" role="img" aria-label="Copertina non disponibile">
            <span className="placeholder-tag" aria-hidden="true">
              Senza copertina
            </span>
          </div>
        ))}
      <p className="entry__kind">{entry.kind}</p>
      <H className="entry__title">
        <Link href={entry.href}>{entry.title}</Link>
      </H>
      <p className="entry__summary">{entry.summary}</p>
      {entry.meta && <p className="entry__meta">{entry.meta}</p>}
    </article>
  );
}

export function ContentList({ block }: { block: ContentListBlock }) {
  const { id, variant } = block;
  return (
    <Section id={id} surface={block.surface} className={`section--${variant}`}>
      <SectionHead id={id} heading={block.heading} intro={block.intro} />

      {variant === 'feed' && block.entries && (
        <>
          <div className="feed">
            <EntryCard entry={block.entries[0]} featured />
            <div className="feed__rest">
              {block.entries.slice(1).map((e) => (
                <EntryCard key={e.href} entry={e} />
              ))}
            </div>
          </div>
          {(block.footerActions?.length || block.footerAction) && (
            <div className="section-foot">
              {(block.footerActions ?? [block.footerAction!]).map((a) => (
                <ActionLink key={a.href} action={a} />
              ))}
            </div>
          )}
        </>
      )}

      {variant === 'capabilityIndex' && block.indexItems && (
        <ol className="capabilities">
          {block.indexItems.map((item, i) => (
            <li key={item} className="capability">
              <span className="capability__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="capability__title">{item}</h3>
              <p className="capability__note">Descrizione da CMS</p>
            </li>
          ))}
        </ol>
      )}

      {variant === 'linkIndex' && block.linkGroups && (
        <div className="link-index">
          {block.linkGroups.map((g) => (
            <div key={g.label} className="link-index__group">
              <h3 className="link-index__label">{g.label}</h3>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {variant === 'related' && (
        <div className="related">
          {block.entries?.map((e) => (
            <EntryCard key={e.href} entry={e} />
          ))}
          {block.emptySlots?.map((s) => (
            <div key={s.label} className="slot">
              <h3 className="slot__label">{s.label}</h3>
              <p className="slot__body">{s.body}</p>
            </div>
          ))}
        </div>
      )}

      {variant === 'openings' && block.emptyState && (
        <div className="empty">
          <h3 className="empty__title">{block.emptyState.heading}</h3>
          <p className="empty__body">{block.emptyState.body}</p>
          {block.emptyState.action && <ActionLink action={block.emptyState.action} />}
        </div>
      )}
    </Section>
  );
}
