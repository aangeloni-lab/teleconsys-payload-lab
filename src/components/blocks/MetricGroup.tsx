import { getLocale } from '@/lib/locale-server'
import type { MetricGroupBlock } from '@/lib/types';
import { Section, SectionHead } from '../Section';

export async function MetricGroup({ block }: { block: MetricGroupBlock }) {
  const locale = await getLocale()
  return (
    <Section id={block.id} surface={block.surface} className="section--tight">
      <SectionHead id={block.id} heading={block.heading} hidden />
      <dl className="metrics">
        {block.items.map((m) => (
          <div key={m.label} className="metric">
            <dt className="metric__label">{m.label}</dt>
            <dd className="metric__value">
              {m.qualifier === 'plus' && <span className="visually-hidden">{locale === 'en' ? 'Over ' : 'Oltre '}</span>}
              {m.value}
              {m.qualifier === 'plus' && (
                <span className="metric__qualifier" aria-hidden="true">
                  +
                </span>
              )}
            </dd>
            <dd className="metric__desc">{m.description}</dd>
          </div>
        ))}
      </dl>
      {block.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="lab-metrics__image" src={block.image.url} alt="" loading="lazy" />
      )}
    </Section>
  );
}
