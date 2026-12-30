import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizePath, type Plugin } from 'vite'
import { render } from './theme.ts'

export type AuronforgePluginOptions = {
  rootDir: string
  mode: string
}

export function auronforgePlugin({ rootDir, mode }: AuronforgePluginOptions): Plugin[] {
  const isLib = mode === 'lib'
  const tokensPath = resolve(rootDir, 'src/tokens.json')
  const stylesDir = resolve(rootDir, 'src/styles')
  const docsDir = resolve(rootDir, 'docs')
  const pkgPath = resolve(rootDir, 'package.json')
  const changelogPath = resolve(rootDir, 'CHANGELOG.md')
  const virtualThemePath = normalizePath(resolve(stylesDir, 'theme.css'))
  const normalizedTokensPath = normalizePath(tokensPath)

  const styleFiles = ['atoms.css', 'molecules.css', 'organisms.css', 'templates.css', 'styles.css']

  const tokensPlugin: Plugin = {
    name: 'auronforge:tokens',
    enforce: 'pre',
    resolveId(source, importer) {
      const cleanSource = source.split('?')[0]
      if (
        cleanSource === 'virtual:theme.css' ||
        cleanSource.endsWith('/src/styles/theme.css') ||
        cleanSource.endsWith('\\src\\styles\\theme.css') ||
        (cleanSource === './theme.css' &&
          importer &&
          normalizePath(importer).includes('/src/styles/'))
      ) {
        return virtualThemePath
      }
      return null
    },
    load(id) {
      const cleanId = normalizePath(id.split('?')[0])
      if (cleanId === virtualThemePath) {
        this.addWatchFile(tokensPath)
        return render(tokensPath)
      }
      return null
    },
    transform(code, id) {
      const cleanId = normalizePath(id.split('?')[0])
      const normalizedStylesDir = normalizePath(stylesDir)
      if (
        !cleanId.startsWith(normalizedStylesDir + '/') ||
        !cleanId.endsWith('.css') ||
        !code.includes('@import')
      ) {
        return null
      }

      const resolveCssLayer = (cssContent: string): string =>
        cssContent.replace(
          /@import\s+["']\.\/([\w.-]+\.css)["']\s*;/g,
          (_match, importedFile: string) => {
            if (importedFile === 'theme.css') {
              this.addWatchFile(tokensPath)
              return render(tokensPath)
            }
            const importedPath = resolve(stylesDir, importedFile)
            this.addWatchFile(importedPath)
            return resolveCssLayer(readFileSync(importedPath, 'utf8'))
          },
        )

      return {
        code: resolveCssLayer(code),
        map: null,
      }
    },
    handleHotUpdate(ctx) {
      if (normalizePath(ctx.file) === normalizedTokensPath) {
        const mod = ctx.server.moduleGraph.getModuleById(virtualThemePath)
        if (mod) {
          ctx.server.moduleGraph.invalidateModule(mod)
        }
        ctx.server.ws.send({ type: 'full-reload' })
        return []
      }
      return undefined
    },
    generateBundle() {
      if (!isLib) return

      this.emitFile({
        type: 'asset',
        fileName: 'theme.css',
        source: render(tokensPath),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'tokens.json',
        source: readFileSync(tokensPath, 'utf8'),
      })
      for (const file of styleFiles) {
        this.emitFile({
          type: 'asset',
          fileName: file,
          source: readFileSync(resolve(stylesDir, file), 'utf8'),
        })
      }
    },
  }

  const docsReloadPlugin: Plugin = {
    name: 'auronforge:docs',
    configureServer(server) {
      server.watcher.add([
        tokensPath,
        changelogPath,
        resolve(docsDir, 'instalacao.md'),
        resolve(docsDir, 'uso.md'),
      ])
    },
    handleHotUpdate(ctx) {
      if (ctx.file.endsWith('.md')) {
        ctx.server.ws.send({ type: 'full-reload' })
        return []
      }
      return undefined
    },
    transformIndexHtml(html) {
      if (isLib) return html
      const { version } = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version: string }
      return html.replaceAll('{{version}}', version)
    },
  }

  return [tokensPlugin, docsReloadPlugin]
}
