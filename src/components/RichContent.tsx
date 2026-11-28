import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import React from 'react'
import { slugify, textOf } from '@/lib/strati-data'

// I titoli h2 ricevono un id, così l'indice "In questo articolo" porta alla sezione giusta.
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  // Un paragrafo fatto solo di link (es. "Bilancio 2024  Bilancio 2023") diventa una fila di pulsanti:
  // scritti in riga sembravano un unico collegamento (audit 1.2, punto 1).
  paragraph: (args) => {
    const kids = ((args.node.children ?? []) as any[]).filter((c) => !(c.type === 'text' && !String(c.text).trim()))
    const links = kids.filter((c) => (c.type === 'link' || c.type === 'autolink') && c.fields?.url)
    if (kids.length > 1 && links.length === kids.length) {
      return (
        <div className="actions rich__actions">
          {links.map((l, i) => (
            <a
              key={i}
              className={`btn ${i === 0 ? 'btn--primary' : 'btn--secondary'}`}
              href={l.fields.url}
              {...(l.fields.newTab ? { target: '_blank', rel: 'noopener' } : {})}
            >
              {plain(l).trim()}
            </a>
          ))}
        </div>
      )
    }
    const P = defaultConverters.paragraph as any
    return typeof P === 'function' ? P(args) : <p>{args.nodesToJSX({ nodes: args.node.children })}</p>
  },
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    const level = Tag === 'h1' ? 'h2' : Tag // un solo h1 per pagina: quello del titolo
    const H = level as 'h2'
    return (
      <H id={level === 'h2' ? slugify(textOf(node)) : undefined}>{nodesToJSX({ nodes: node.children })}</H>
    )
  },
})

type Node = { type: string; children?: Node[]; text?: string; [k: string]: unknown }

const BULLET = /^\s*[•·▪●◦–]\s*/
const plain = (n: Node) => (textOf(n as any) || '').replace(/\s+/g, ' ').trim()

/**
 * Su WordPress molti elenchi erano paragrafi che iniziano con "•": li trasformiamo in un vero elenco puntato,
 * con la spaziatura delle liste e la semantica giusta per i lettori di schermo.
 */
function bulletsToList(children: Node[]): Node[] {
  const out: Node[] = []
  let run: Node[] = []
  const flush = () => {
    if (run.length >= 2) {
      out.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: run.map((p, i) => ({ ...p, type: 'listitem', value: i + 1, children: stripBullet(p.children ?? []) })),
      })
    } else out.push(...run)
    run = []
  }
  for (const n of children) {
    if (n.type === 'paragraph' && BULLET.test(plain(n))) run.push(n)
    else {
      flush()
      out.push(n)
    }
  }
  flush()
  return out
}

function stripBullet(children: Node[]): Node[] {
  const [first, ...rest] = children
  if (first?.type === 'text' && typeof first.text === 'string') {
    const text = first.text.replace(BULLET, '')
    return text ? [{ ...first, text }, ...rest] : rest
  }
  return children
}

/**
 * Domande frequenti scritte come paragrafi alternati (domanda che finisce con "?", poi la risposta):
 * se tutto il testo segue questo schema, lo mostriamo come elenco a fisarmonica.
 */
function faqPairs(children: Node[]): { q: Node; a: Node[] }[] | null {
  const nodes = children.filter((n) => plain(n))
  const pairs: { q: Node; a: Node[] }[] = []
  for (const n of nodes) {
    const t = plain(n)
    const isQ = n.type === 'paragraph' && t.endsWith('?') && t.length <= 200
    if (isQ) pairs.push({ q: n, a: [] })
    else if (pairs.length) pairs[pairs.length - 1].a.push(n)
    else return null
  }
  if (pairs.length < 2 || pairs.some((p) => !p.a.length)) return null
  return pairs
}

const wrap = (data: any, children: Node[]) => ({ ...data, root: { ...data.root, children } })

export function RichContent({ data, faq = false }: { data: any; faq?: boolean }) {
  if (!data?.root) return null
  const children = bulletsToList(data.root.children ?? [])
  const pairs = faq ? faqPairs(children) : null
  if (pairs) {
    return (
      <div className="rich faq">
        {pairs.map((p, i) => (
          <details key={i} className="faq__item">
            <summary className="faq__q">{plain(p.q)}</summary>
            <div className="faq__a">
              <RichText data={wrap(data, p.a)} converters={converters} disableContainer />
            </div>
          </details>
        ))}
      </div>
    )
  }
  return <RichText data={wrap(data, children)} converters={converters} className="rich" disableContainer={false} />
}
