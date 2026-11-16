import type { FormBlock } from '@/lib/types';
import { ContactForm } from '../forms/ContactForm';
import { NewsletterForm } from '../forms/NewsletterForm';
import { Section, SectionHead } from '../Section';

export function FormSection({ block }: { block: FormBlock }) {
  return (
    <Section id={block.id} surface={block.surface}>
      <SectionHead id={block.id} heading={block.heading} intro={block.intro} />
      {block.family === 'contactOrConsultation' ? <ContactForm /> : <NewsletterForm />}
    </Section>
  );
}
