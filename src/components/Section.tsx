import type { ReactNode } from 'react';
import type { Surface } from '@/lib/types';

export function Section({
  id,
  surface = 'base',
  className = '',
  children,
}: {
  id: string;
  surface?: Surface;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`section surface-${surface} ${className}`}>
      <div className="container">{children}</div>
    </section>
  );
}

export function SectionHead({
  id,
  heading,
  intro,
  hidden = false,
}: {
  id: string;
  heading: string;
  intro?: string;
  hidden?: boolean;
}) {
  if (hidden) {
    return (
      <h2 id={`${id}-title`} className="visually-hidden">
        {heading}
      </h2>
    );
  }
  return (
    <div className="section-head">
      <h2 id={`${id}-title`} className="section-head__title">
        {heading}
      </h2>
      {intro && <p className="section-head__intro">{intro}</p>}
    </div>
  );
}
