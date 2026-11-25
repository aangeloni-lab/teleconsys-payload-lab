/*
 * Typed block model. Each blockType maps 1:1 to a Payload block slug.
 * Variants are enum fields on the block, not separate content types.
 * Nothing here is a generic row/column/html primitive.
 */

export type Surface = 'base' | 'raised' | 'deep';

export type Action = {
  label: string;
  href: string;
  priority: 'primary' | 'secondary' | 'quiet';
};

type BlockBase = { id: string; surface?: Surface };

/* Payload: Hero */
export type HeroBlock = BlockBase & {
  blockType: 'hero';
  variant: 'home' | 'page' | 'solution' | 'article';
  cue?: string;
  heading: string;
  intro?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: Action[];
  visual?: 'stack' | 'band' | 'people' | 'none';
  /* Hero variant home: the stack visual lists the offering, linked. */
  stackItems?: { label: string; href: string }[];
  stackCurrentHref?: string;
  /** video vero al posto dell'illustrazione della fascia (visual 'band') */
  video?: { url: string; poster?: string };
};

/* Payload: RichTextSection */
export type RichTextBlock = BlockBase & {
  blockType: 'richText';
  variant: 'statement' | 'split';
  heading: string;
  headingVisuallyHidden?: boolean;
  paragraphs: string[];
  terms?: { label: string; items: string[] };
};

/* Payload: MetricGroup (proposed new typed block, see concept doc section E) */
export type Metric = {
  value: number;
  /** 'plus' mostra "Oltre N+"; assente = numero esatto */
  qualifier?: 'plus';
  label: string;
  description: string;
};
export type MetricGroupBlock = BlockBase & {
  blockType: 'metricGroup';
  heading: string;
  items: Metric[];
  /** immagine decorativa sotto i numeri */
  image?: { url: string; alt: string };
};

/* Payload: CardGrid */
export type Card = {
  key?: string;
  title: string;
  subtitle?: string;
  body?: string;
  href?: string;
  position?: string;
};
export type CardGridBlock = BlockBase & {
  blockType: 'cardGrid';
  variant: 'offering' | 'tiles' | 'businessUnits' | 'narrative' | 'pillars' | 'values' | 'topics';
  heading: string;
  intro?: string;
  items: Card[];
  /** foto vere da affiancare alle schede (una ogni due), al posto delle illustrazioni */
  images?: { url: string; alt: string }[];
};

/* Payload: MediaSection */
export type MediaBlock = BlockBase & {
  blockType: 'media';
  variant: 'feature';
  label: string;
  heading: string;
  body: string;
  mediaAlt: string;
  pendingAction?: { label: string; note: string };
  /** immagini vere al posto del segnaposto, e il link dell'azione */
  images?: { url: string; alt: string }[];
  action?: Action & { external?: boolean };
};

/* Payload: ContentList (reserved in contract, activated here) */
export type ContentKind = 'Case study' | 'Evento' | 'News' | 'Magazine';
export type ContentEntry = {
  kind: ContentKind;
  title: string;
  summary: string;
  href: string;
  /* Aggiunti nel laboratorio: dati reali dal CMS */
  image?: { url: string; alt: string } | null;
  meta?: string;
};
export type ContentListBlock = BlockBase & {
  blockType: 'contentList';
  variant: 'feed' | 'capabilityIndex' | 'linkIndex' | 'related' | 'openings';
  heading: string;
  intro?: string;
  entries?: ContentEntry[];
  indexItems?: string[];
  linkGroups?: { label: string; links: { label: string; href: string }[] }[];
  emptySlots?: { label: string; body: string }[];
  emptyState?: { heading: string; body: string; action?: Action };
  footerAction?: Action;
  footerActions?: Action[];
};

/* Payload: CallToAction */
export type CtaBlock = BlockBase & {
  blockType: 'cta';
  variant: 'closing' | 'people';
  heading: string;
  body?: string;
  actions: Action[];
  /** foto vere per la variante 'people' */
  images?: { url: string; alt: string }[];
};

/* Payload: FormBlock (reserved in contract, presentation only) */
export type FormBlock = BlockBase & {
  blockType: 'form';
  family: 'contactOrConsultation' | 'newsletter';
  heading: string;
  intro?: string;
};

export type Block =
  | HeroBlock
  | RichTextBlock
  | MetricGroupBlock
  | CardGridBlock
  | MediaBlock
  | ContentListBlock
  | CtaBlock
  | FormBlock;
