import type { RichTextBlock } from '@/lib/types';
import { Section } from '../Section';

export function RichTextSection({ block }: { block: RichTextBlock }) {
  return (
    <Section id={block.id} surface={block.surface}>
      <div className={`richtext richtext--${block.variant}`}>
        <h2 id={`${block.id}-title`} className="richtext__heading">
          {block.heading}
        </h2>
        <div className={`richtext__body ${block.paragraphs.join(' ').length > 220 ? 'richtext__body--long' : ''}`}>
          {block.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          {block.terms && (
            <div className="terms">
              <h3 className="terms__label">{block.terms.label}</h3>
              <ul className="terms__list">
                {block.terms.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
