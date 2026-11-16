import Link from 'next/link';
import { TileArtwork } from '../Artwork';
import type { CardGridBlock } from '@/lib/types';
import { Section, SectionHead } from '../Section';

export function CardGrid({ block }: { block: CardGridBlock }) {
  const { id, variant, items } = block;
  return (
    <Section id={id} surface={block.surface} className={`section--${variant}`}>
      <SectionHead id={id} heading={block.heading} intro={block.intro} />

      {variant === 'offering' && (
        <ul className="offering">
          {items.map((c) => (
            <li key={c.title} className="offering__item">
              <h3 className="offering__title">
                {c.href ? <Link href={c.href}>{c.title}</Link> : c.title}
              </h3>
              <p className="offering__body">{c.body}</p>
              {c.href && (
                <span className="offering__more" aria-hidden="true">
                  Approfondisci
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {variant === 'tiles' && !!block.images?.length && (
        <div className="areas">
          {Array.from({ length: Math.ceil(items.length / 2) }, (_, g) => (
            <div key={g} className={`areas__row ${g % 2 ? 'areas__row--flip' : ''}`}>
              <ul className="areas__cards">
                {items.slice(g * 2, g * 2 + 2).map((c) => (
                  <li key={c.title} className="area">
                    <h3 className="area__title">{c.href ? <Link href={c.href}>{c.title}</Link> : c.title}</h3>
                    {c.body && <p className="area__body">{c.body}</p>}
                    {c.href && (
                      <span className="area__more" aria-hidden="true">
                        Scopri l’area
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {block.images?.[g] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="areas__photo" src={block.images[g].url} alt="" loading="lazy" />
              )}
            </div>
          ))}
        </div>
      )}

      {variant === 'tiles' && !block.images?.length && (
        <ul className="tiles">
          {items.map((c, i) => (
            <li key={c.title} className="tile">
              <TileArtwork index={i} />
              <h3 className="tile__title">{c.href ? <Link href={c.href}>{c.title}</Link> : c.title}</h3>
            </li>
          ))}
        </ul>
      )}

      {variant === 'businessUnits' && (
        <ul className="units">
          {items.map((c) => (
            <li key={c.key} className="unit">
              <h3 className="unit__head">
                <span className="unit__code">{c.title}</span>
                <span className="unit__name">{c.subtitle}</span>
              </h3>
              <p className="unit__body">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      {variant === 'narrative' && (
        <ol className="narrative">
          {items.map((c) => (
            <li key={c.key} className="narrative__step">
              <p className="narrative__position">{c.position}</p>
              <h3 className="narrative__title">{c.title}</h3>
              <p className="narrative__body">{c.body}</p>
            </li>
          ))}
        </ol>
      )}

      {variant === 'pillars' && (
        <ul className="pillars">
          {items.map((c) => (
            <li key={c.title} className="pillar">
              <h3 className="pillar__title">{c.title}</h3>
              <p className="pillar__body">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      {variant === 'values' && (
        <ul className="values">
          {items.map((c) => (
            <li key={c.title} className="value">
              <h3 className="value__title">{c.title}</h3>
              <p className="value__body">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      {variant === 'topics' && (
        <ul className="topics">
          {items.map((c) => (
            <li key={c.title} className="topic">
              <h3 className="topic__title">{c.href ? <Link href={c.href}>{c.title}</Link> : c.title}</h3>
              <p className="topic__body">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
