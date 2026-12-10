import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = new URL('../dist/', import.meta.url)
const siteOrigin = process.env.LANDING_ORIGIN?.trim()
const siteUrl = siteOrigin ? new URL(siteOrigin) : undefined

if (
  siteUrl &&
  (!['http:', 'https:'].includes(siteUrl.protocol) ||
    siteUrl.pathname !== '/' ||
    siteUrl.search ||
    siteUrl.hash ||
    siteUrl.username ||
    siteUrl.password)
) {
  throw new Error('LANDING_ORIGIN must be an HTTP(S) origin, such as https://example.com')
}

const serverDirectory = await mkdtemp(join(root, 'node_modules', '.landing-prerender-'))
try {
  await build({
    root,
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: serverDirectory,
      copyPublicDir: false,
    },
  })
  const { renderLanding } = await import(
    pathToFileURL(join(serverDirectory, 'entry-server.js')).href
  )
  const markup = renderLanding()

  await build({ root })
  const indexFile = new URL('index.html', dist)
  const template = await readFile(indexFile, 'utf8')
  const emptyRoot = '<div id="root"></div>'
  if (!template.includes(emptyRoot)) {
    throw new Error('The landing page template must have an empty #root element')
  }

  let html = template.replace(emptyRoot, () => `<div id="root">${markup}</div>`)
  let robots = 'User-agent: *\nAllow: /\n'

  if (siteUrl) {
    const canonicalUrl = `${siteUrl.origin}/`
    const escapedUrl = canonicalUrl.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    html = html.replace(
      /\s*<\/head>/,
      () => `\n    <link rel="canonical" href="${escapedUrl}" />\n  </head>`,
    )
    robots += `\nSitemap: ${canonicalUrl}sitemap.xml\n`
    await writeFile(
      new URL('sitemap.xml', dist),
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${escapedUrl}</loc></url>
</urlset>
`,
    )
  }

  await Promise.all([writeFile(indexFile, html), writeFile(new URL('robots.txt', dist), robots)])
} finally {
  await rm(serverDirectory, { recursive: true, force: true })
}
