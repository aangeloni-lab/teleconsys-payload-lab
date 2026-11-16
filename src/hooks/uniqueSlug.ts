import type { CollectionBeforeValidateHook } from 'payload'

// WordPress usa un unico spazio di indirizzi per pagine e articoli (/nome/):
// in Payload sono due collection, quindi lo slug deve restare unico tra le due.
export const uniqueSlugAcross =
  (other: 'pages' | 'posts'): CollectionBeforeValidateHook =>
  async ({ data, req, originalDoc }) => {
    const slug = data?.slug ?? originalDoc?.slug
    if (!slug || slug === 'home') return data
    const clash = await req.payload.find({
      collection: other,
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      req,
    })
    if (clash.totalDocs > 0 && !data?.parent) {
      throw new Error(`Lo slug "${slug}" è già usato nella collection "${other}": l'URL /${slug}/ sarebbe ambiguo.`)
    }
    return data
  }
