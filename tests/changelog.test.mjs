import { describe, expect, it } from 'vitest'
import {
  formatReleaseSection,
  parseConventionalCommit,
  upsertChangelogContent,
} from '../scripts/generate-changelog.mjs'

describe('generate-changelog', () => {
  it('faz parse de commits convencionais com escopo e breaking change', () => {
    const feat = parseConventionalCommit({
      hash: '1234567890abcdef',
      subject: 'feat(button): adicionar variante ghost',
    })
    expect(feat).toEqual({
      hash: '1234567',
      type: 'feat',
      scope: 'button',
      breaking: false,
      subject: 'adicionar variante ghost',
    })

    const breaking = parseConventionalCommit({
      hash: 'abcdef1234567890',
      subject: 'refactor(theme)!: renomear token primário',
    })
    expect(breaking.breaking).toBe(true)
    expect(breaking.type).toBe('refactor')
  })

  it('formata seção de release agrupando por categoria e ignorando chore(release)', () => {
    const commits = [
      parseConventionalCommit({ hash: '1111111', subject: 'feat(card): novo layout' }),
      parseConventionalCommit({ hash: '2222222', subject: 'hotfix(modal): corrigir foco' }),
      parseConventionalCommit({ hash: '3333333', subject: 'chore(release): preparar v0.6.0' }),
    ]

    const md = formatReleaseSection({
      version: '0.6.0',
      date: '2026-12-30',
      commits,
    })

    expect(md).toContain('## [v0.6.0] - 2026-12-30')
    expect(md).toContain('### ✨ Novidades (Features)')
    expect(md).toContain('- **card:** novo layout (`1111111`)')
    expect(md).toContain('### 🐛 Correções (Fixes & Hotfixes)')
    expect(md).toContain('- **modal:** corrigir foco (`2222222`)')
    expect(md).not.toContain('chore(release)')
  })

  it('insere nova versão no topo e substitui versão existente de forma idempotente', () => {
    const v1 = formatReleaseSection({
      version: '0.5.0',
      date: '2026-12-01',
      commits: [parseConventionalCommit({ hash: 'aaaaaaa', subject: 'feat: base' })],
    })
    const doc1 = upsertChangelogContent('', v1, '0.5.0')
    expect(doc1).toContain('# Changelog')
    expect(doc1).toContain('## [v0.5.0] - 2026-12-01')

    const v2 = formatReleaseSection({
      version: '0.6.0',
      date: '2026-12-30',
      commits: [parseConventionalCommit({ hash: 'bbbbbbb', subject: 'fix: ajuste' })],
    })
    const doc2 = upsertChangelogContent(doc1, v2, '0.6.0')
    expect(doc2.indexOf('## [v0.6.0]')).toBeLessThan(doc2.indexOf('## [v0.5.0]'))

    const v2Updated = formatReleaseSection({
      version: '0.6.0',
      date: '2026-12-31',
      commits: [parseConventionalCommit({ hash: 'ccccccc', subject: 'feat: novo' })],
    })
    const doc3 = upsertChangelogContent(doc2, v2Updated, '0.6.0')
    expect(doc3.match(/## \[v0\.6\.0\]/g)?.length).toBe(1)
    expect(doc3).toContain('## [v0.6.0] - 2026-12-31')
    expect(doc3).toContain('## [v0.5.0] - 2026-12-01')
  })
})
