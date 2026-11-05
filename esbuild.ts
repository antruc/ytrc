import fs from 'fs-extra'
import { parse, HTMLElement as ParserElement } from 'node-html-parser'
import * as esbuild from 'esbuild'
import open from 'open'

process.env.NODE_ENV = process.argv[2]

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
    define: { 'window.IS_DEVELOPMENT': 'false' },
    outfile: 'static/app.min.js'
  })
  console.log('Build finished')
}
