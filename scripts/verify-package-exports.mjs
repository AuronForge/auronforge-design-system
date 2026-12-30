import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'))

const expectedComponentExports = [
  'ActionGroup',
  'Badge',
  'BrandLockup',
  'BrandLogo',
  'BulletList',
  'Button',
  'ContactItem',
  'ContactSection',
  'Divider',
  'DotSeparator',
  'Eyebrow',
  'HeroSection',
  'Icon',
  'IconButton',
  'Link',
  'PageShell',
  'PillarCard',
  'PillarGrid',
  'PrincipleMark',
  'Section',
  'SectionHeader',
  'SiteFooter',
  'SiteHeader',
  'SkipLink',
  'StepTrack',
  'TimelineSection',
  'TimelineStep',
  'Typography',
  'VisuallyHidden',
]

function verifyFile(relativePath) {
  const fullPath = resolve(rootDir, relativePath)
  assert.ok(existsSync(fullPath), `Export ausente em disco: ${relativePath}`)
  const size = statSync(fullPath).size
  assert.ok(size > 0, `Export vazio (0 bytes): ${relativePath}`)
}

for (const [subpath, target] of Object.entries(pkg.exports ?? {})) {
  if (typeof target === 'string') {
    verifyFile(target)
  } else if (target && typeof target === 'object') {
    for (const [condition, conditionTarget] of Object.entries(target)) {
      assert.equal(
        typeof conditionTarget,
        'string',
        `Condição inválida em exports["${subpath}"].${condition}`,
      )
      verifyFile(conditionTarget)
    }
  }
}

const compiledReact = await import(new URL('../dist/react.js', import.meta.url).href)
for (const componentName of expectedComponentExports) {
  assert.equal(
    typeof compiledReact[componentName],
    'function',
    `Componente público não exportado em dist/react.js: ${componentName}`,
  )
}

console.log(
  `[verify:exports] OK — ${Object.keys(pkg.exports).length} entrypoints e ${expectedComponentExports.length} componentes verificados em dist/.`,
)
