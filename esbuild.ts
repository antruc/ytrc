import fs from 'fs-extra'
import { parse, HTMLElement as ParserElement } from 'node-html-parser'
import * as esbuild from 'esbuild'
import open from 'open'

// 'development' for `npm run dev`. `npm run build` passes nothing: production.
process.env.NODE_ENV = process.argv[2]

// Copies public/ and injects the bundle tags here, not in public/index.html,
// because file names differ per build (app.js vs app.min.js).
async function copyAndWrite(outdir: string, outfile: string): Promise<void> {
  await fs.emptyDir(outdir)
  await fs.copy('public', outdir)

  const html: string = await fs.readFile(`${outdir}/index.html`, 'utf8')
  const root: ParserElement = parse(html)

  const head: ParserElement | null = root.querySelector('head')
  if (head) {
    head.insertAdjacentHTML(
      'beforeend',
      `  <link rel="stylesheet" href="app${outfile}.css" />
`
    )
  }

  const body: ParserElement | null = root.querySelector('body')
  if (body) {
    body.insertAdjacentHTML(
      'beforeend',
      `  <script src="app${outfile}.js"></script>
`
    )
  }

  const index: string = root.toString()
  await fs.writeFile(`${outdir}/index.html`, index)
}

if (process.env.NODE_ENV === 'development') {
  await copyAndWrite('www', '')

  // External SVGs: public/img is copied as is, so CSS URLs must stay untouched
  const ctx = await esbuild.context({
    entryPoints: ['./src/app.ts'],
    bundle: true,
    target: ['esnext'],
    external: ['*.svg'],
    define: { 'window.IS_DEVELOPMENT': 'true' },
    outdir: 'www'
  })

  await ctx.watch()
  console.log('Build finished, watching for changes...')

  await ctx.serve({
    servedir: 'www'
  })
  // esbuild's default port. It picks another one if 8000 is busy.
  console.log('Local: http://localhost:8000')

  await open('http://localhost:8000')
} else {
  await copyAndWrite('static', '.min')

  await esbuild.build({
    entryPoints: ['./src/app.ts'],
    bundle: true,
    minify: true,
    target: ['esnext'],
    external: ['*.svg'],
    // Constant condition, lets minify drop reload.js from the bundle
    define: { 'window.IS_DEVELOPMENT': 'false' },
    outfile: 'static/app.min.js'
  })
  console.log('Build finished')
}
