import type { MediaBlock } from '@/lib/types';
import { Section } from '../Section';

export function MediaSection({ block }: { block: MediaBlock }) {
  const noteId = `${block.id}-action-note`;
  return (
    <Section id={block.id} surface={block.surface}>
      <div className="feature">
        {block.images?.length ? (
          <div className={`feature__media lab-feature-photos lab-feature-photos--${Math.min(block.images.length, 2)}`}>
            {block.images.map((im) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={im.url} src={im.url} alt={im.alt} loading="lazy" />
            ))}
          </div>
        ) : (
          <div className="feature__media" role="img" aria-label={block.mediaAlt}>
            <div className="iso" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className="placeholder-tag" aria-hidden="true">
              Segnaposto media
            </span>
          </div>
        )}
        <div className="feature__text">
          <p className="feature__label">{block.label}</p>
          <h2 id={`${block.id}-title`} className="feature__title">
            {block.heading}
          </h2>
          <p className="feature__body">{block.body}</p>
          {block.action && (
            <div className="actions">
              <a
                className={`btn btn--${block.action.priority}`}
                href={block.action.href}
                {...(block.action.external ? { target: '_blank', rel: 'noopener' } : {})}
              >
                {block.action.label}
                {block.action.external && <span className="visually-hidden"> (si apre in una nuova scheda)</span>}
              </a>
            </div>
          )}
          {block.pendingAction && (
            <div className="pending">
              <span className="pending__action" aria-describedby={noteId}>
                {block.pendingAction.label}
              </span>
              <p id={noteId} className="pending__note">
                {block.pendingAction.note}
              </p>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
