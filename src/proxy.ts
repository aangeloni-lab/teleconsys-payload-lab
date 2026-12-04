import { NextResponse, type NextRequest } from 'next/server'

// Instradamento degli URL storici di teleconsys.it, prima che Next.js risolva la pagina.
// 1. redirect 301 della collection "Redirect" (dal foglio di inventario)
// 2. regole generiche per gli archivi automatici di WordPress
// 3. 410 per gli URL eliminati di proposito
// 4. vecchi percorsi /wp-content/uploads/ serviti dai file migrati
// 5. barra finale obbligatoria, come su WordPress

type Table = { redirects: Record<string, string>; gone: string[]; media: Record<string, string> }
let cache: { at: number; table: Table; gone: Set<string> } | null = null
const TTL = 30_000

// La tabella si legge sempre dal server stesso, qualunque sia il dominio della richiesta.
const INTERNAL = process.env.INTERNAL_URL || `http://127.0.0.1:${process.env.PORT || 3000}`

async function table(_origin?: string) {
  if (cache && Date.now() - cache.at < TTL) return cache
  const res = await fetch(`${INTERNAL}/routing-lookup`, { cache: 'no-store' })
  const t = (await res.json()) as Table
  cache = { at: Date.now(), table: t, gone: new Set(t.gone) }
  return cache
}

const RULES: Array<[RegExp, string | 410]> = [
  [/^\/author\//, 410],
  [/^\/\d{4}\/\d{2}\/(page\/\d+\/)?$/, '/news/'],
  [/^\/category\/(insights\/)?news\//, '/news/'],
  [/^\/category\/(insights\/)?magazine\//, '/magazine/'],
  [/^\/category\//, '/news/'],
  [/^\/(blocks|featured_item|featured_item_category|staff|staff_entries|testimonial|portfolio)\//, 410],
  [/^\/blog\/page\//, 410],
]

const withSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`)

// ---------- sito privato ----------
// Con SITE_PRIVATE=1 ogni pagina richiede l'accesso all'admin di Payload: chi non è collegato va al login
// e poi torna alla pagina che cercava. Gli account si gestiscono in Admin → Utenti.
const sessions = new Map<string, number>() // token → valido fino a
const SESSION_TTL = 60_000

async function isLoggedIn(req: NextRequest) {
  const token = req.cookies.get('payload-token')?.value
  if (!token) return false
  const until = sessions.get(token)
  if (until && until > Date.now()) return true
  try {
    const res = await fetch(`${INTERNAL}/api/users/me`, { headers: { cookie: `payload-token=${token}` }, cache: 'no-store' })
    const data = (await res.json()) as { user?: unknown }
    if (!data.user) return false
    sessions.set(token, Date.now() + SESSION_TTL)
    return true
  } catch {
    return false
  }
}

async function privateGate(req: NextRequest) {
  if (process.env.SITE_PRIVATE !== '1') return null
  if (await isLoggedIn(req)) return null
  const back = req.nextUrl.pathname + req.nextUrl.search
  const login = new URL('/admin/login', req.nextUrl.origin)
  login.searchParams.set('redirect', back)
  return NextResponse.redirect(login, 302)
}

// Versione inglese: gli indirizzi /en/... portano l'intestazione x-locale, letta dalle pagine e dal layout.
// L'intestazione x-path serve al layout per il selettore di lingua (indirizzo della pagina nell'altra lingua).
function pass(req: NextRequest) {
  const p = req.nextUrl.pathname
  const h = new Headers(req.headers)
  h.set('x-path', p)
  if (p === '/en' || p.startsWith('/en/')) h.set('x-locale', 'en')
  else h.delete('x-locale')
  return NextResponse.next({ request: { headers: h } })
}

export async function proxy(req: NextRequest) {
  const url = req.nextUrl
  const path = decodeURI(url.pathname)
  const host = (req.headers.get('host') || '').toLowerCase()

  const gate = await privateGate(req)
  if (gate) return gate

  // Vecchio magazine: quando magazine.teleconsys.it punta a questo server, ogni articolo
  // porta alla sua nuova casa su www; tag, autori e pagine elenco portano a /magazine/.
  if (host.startsWith('magazine.')) {
    const t = await table()
    const to =
      t.table.redirects[`magazine:${path}`] ??
      t.table.redirects[`magazine:${path.replace(/\/$/, '')}`] ??
      '/magazine/'
    const www = `${url.protocol}//${host.replace(/^magazine\./, 'www.')}`
    return NextResponse.redirect(new URL(to, www), 301)
  }

  // Link brevi di WordPress: /?p=123 → articolo corrispondente
  if (path === '/' && url.searchParams.has('p')) {
    const t = await table(url.origin)
    const to = t.table.redirects[`/?p=${url.searchParams.get('p')}`]
    if (to) return NextResponse.redirect(new URL(to, url.origin), 301)
  }

  if (path === '/') return pass(req)

  const t = await table(url.origin)
  const key = withSlash(path)
  const isFile = /\.[a-z0-9]{2,5}$/i.test(path)

  const direct =
    (url.search ? t.table.redirects[path + url.search] : undefined) ??
    t.table.redirects[path] ?? (isFile ? undefined : t.table.redirects[key])
  if (direct) return NextResponse.redirect(new URL(direct, url.origin), 301)

  if (path.startsWith('/wp-content/uploads/')) {
    const file = t.table.media[path]
    if (file) return NextResponse.rewrite(new URL(file, url.origin))
    return t.gone.has(path) ? new NextResponse('Gone', { status: 410 }) : NextResponse.next()
  }

  if (t.gone.has(path) || (!isFile && t.gone.has(key))) {
    return new NextResponse('Questa pagina è stata rimossa.', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }

  for (const [rx, to] of RULES) {
    if (rx.test(key)) {
      if (to === 410) return new NextResponse('Questa pagina è stata rimossa.', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8' } })
      return NextResponse.redirect(new URL(to, url.origin), 301)
    }
  }

  if (!isFile && !path.endsWith('/')) return NextResponse.redirect(new URL(key + url.search, url.origin), 301)
  return pass(req)
}

export const config = {
  matcher: ['/((?!admin|api|_next|brand/|routing-lookup|seed-upload|backup|anteprima|favicon.ico).*)'],
}
