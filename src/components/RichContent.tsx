import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import React from 'react'
import { slugify, textOf } from '@/lib/strati-data'

// I titoli h2 ricevono un id, così l'indice "In questo articolo" porta alla sezione giusta.
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    const level = Tag === 'h1' ? 'h2' : Tag // un solo h1 per pagina: quello del titolo
    const H = level as 'h2'
    return (
      <H id={level === 'h2' ? slugify(textOf(node)) : undefined}>{nodesToJSX({ nodes: node.children })}</H>
    )
  },
})

export function RichContent({ data }: { data: any }) {
  if (!data) return null
  return <RichText data={data} converters={converters} className="rich" disableContainer={false} />
}
