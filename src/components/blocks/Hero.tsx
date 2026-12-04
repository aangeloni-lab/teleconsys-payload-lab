import { t } from '@/lib/i18n'
import { getLocale } from '@/lib/locale-server'
import Link from 'next/link';
import type { HeroBlock } from '@/lib/types';
import { Actions } from '../ActionLink';
import { BandArtwork } from '../Artwork';
import { BackgroundVideo } from '../BackgroundVideo';
import { PeopleFrames } from '../PeopleFrames';
import { Reticolo } from '../Reticolo';

export async function Hero({ block }: { block: HeroBlock }) {
  const locale = await getLocale()
  const surface = block.surface ?? 'base';
  const hasVisual = block.visual && block.visual !== 'none' && block.visual !== 'band';
  // con un video vero il testo sta sopra il filmato, come nei banner di WordPress
  const overlay = block.visual === 'band' && !!block.video;
  return (
    <>
    <section
      className={`hero hero--${block.variant} ${overlay ? 'hero--overlay surface-deep' : `surface-${surface}`}`}
      aria-labelledby="page-title"
    >
      {overlay && (
        <>
          <BackgroundVideo className="bgvideo--cover" src={block.video!.url} poster={block.video!.poster} />
          <div className="hero__scrim" aria-hidden="true" />
        </>
      )}
      {(overlay || surface === 'deep') && <Reticolo />}
      <div className={`container hero__inner ${hasVisual ? 'hero__inner--with-visual' : ''}`}>
        <div className="hero__text">
          {block.breadcrumbs && (
            <nav aria-label={t('Percorso', locale)} className="breadcrumbs">
              <ol>
                {block.breadcrumbs.map((b, i) => (
                  <li key={b.label + i}>
                    {b.href ? (
                      <Link href={b.href}>{b.label}</Link>
                    ) : (
                      <span aria-current={i === block.breadcrumbs!.length - 1 ? 'page' : undefined}>{b.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {block.cue && <p className="hero__cue">{block.cue}</p>}
          <h1 id="page-title" className="hero__title">
            {block.heading}
          </h1>
          {block.intro && <p className="hero__intro">{block.intro}</p>}
          <Actions actions={block.actions} />
        </div>

        {block.visual === 'stack' && block.stackItems && (
          <nav className="stack" aria-label={t('Aree di offerta', locale)}>
            <ul className="stack__list">
              {block.stackItems.map((item, i) => (
                <li
                  key={item.label}
                  className={`stack__plate ${item.href === block.stackCurrentHref ? 'is-current' : ''}`}
                  style={{ ['--i' as string]: i }}
                >
                  <Link href={item.href} aria-current={item.href === block.stackCurrentHref ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {block.visual === 'band' && !block.video && (
          <BandArtwork label="Segnaposto media: panoramica astratta di sale e reti. Asset approvato da definire." />
        )}

        {block.visual === 'people' && (
          <PeopleFrames label="Segnaposto: composizione fotografica di persone Teleconsys, asset approvati da definire." />
        )}
      </div>
    </section>
    </>
  );
}
