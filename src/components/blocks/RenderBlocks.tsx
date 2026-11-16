import type { Block } from '@/lib/types';
import { CallToAction } from './CallToAction';
import { CardGrid } from './CardGrid';
import { ContentList } from './ContentList';
import { FormSection } from './FormSection';
import { Hero } from './Hero';
import { MediaSection } from './MediaSection';
import { MetricGroup } from './MetricGroup';
import { RichTextSection } from './RichTextSection';

/* Mirrors how a Payload `layout` blocks field is rendered: one switch, one component per blockType. */
export function RenderBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block) => {
        switch (block.blockType) {
          case 'hero':
            return <Hero key={block.id} block={block} />;
          case 'richText':
            return <RichTextSection key={block.id} block={block} />;
          case 'metricGroup':
            return <MetricGroup key={block.id} block={block} />;
          case 'cardGrid':
            return <CardGrid key={block.id} block={block} />;
          case 'media':
            return <MediaSection key={block.id} block={block} />;
          case 'contentList':
            return <ContentList key={block.id} block={block} />;
          case 'cta':
            return <CallToAction key={block.id} block={block} />;
          case 'form':
            return <FormSection key={block.id} block={block} />;
        }
      })}
    </>
  );
}
