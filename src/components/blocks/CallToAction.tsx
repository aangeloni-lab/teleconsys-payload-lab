import type { CtaBlock } from '@/lib/types';
import { Actions } from '../ActionLink';
import { PeopleFrames } from '../PeopleFrames';
import { Section } from '../Section';

export function CallToAction({ block }: { block: CtaBlock }) {
  return (
    <Section id={block.id} surface={block.surface} className={`section--cta-${block.variant}`}>
      <div className={`cta cta--${block.variant}`}>
        <div className="cta__text">
          <h2 id={`${block.id}-title`} className="cta__title">
            {block.heading}
          </h2>
          {block.body && <p className="cta__body">{block.body}</p>}
          <Actions actions={block.actions} />
        </div>
        {block.variant === 'people' && (
          <PeopleFrames label="Segnaposto: fotografie di persone al lavoro, asset approvati da definire." images={block.images} />
        )}
      </div>
    </Section>
  );
}
