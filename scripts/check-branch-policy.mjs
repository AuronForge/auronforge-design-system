import { appendFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const CONVENTIONAL_PR_TITLE_REGEX =
  /^(feat|fix|hotfix|release|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: \S.*$/i

/**
 * Valida a matriz de origem -> destino do GitFlow:
 * - feature/* -> develop
 * - develop | fix/* | bugfix/* -> release/*
 * - release/* | hotfix/* -> main
 * - hotfix/* | release/* | main | backmerge/* -> develop (backport / sync)
 */
export function validateBranchPolicy({ headRef, baseRef }) {
  if (!headRef || !baseRef) {
    return {
      ok: false,
      reason: `Branches de origem/destino não informadas (head="${headRef ?? ''}", base="${baseRef ?? ''}").`,
    }
  }

  if (baseRef === 'main') {
    const allowed = headRef.startsWith('release/') || headRef.startsWith('hotfix/')
    return allowed
      ? {
          ok: true,
          rule: `${headRef} -> main (permitido: apenas release/* ou hotfix/*)`,
        }
      : {
          ok: false,
          reason: `PR bloqueado pelo GitFlow: "${headRef}" não pode abrir PR direto para "main". Apenas branches "release/*" e "hotfix/*" podem ter "main" como destino.`,
        }
  }

  if (baseRef === 'develop') {
    const allowed =
      headRef.startsWith('feature/') ||
      headRef.startsWith('hotfix/') ||
      headRef.startsWith('release/') ||
      headRef.startsWith('backmerge/') ||
      headRef === 'main'
    return allowed
      ? {
          ok: true,
          rule: `${headRef} -> develop (permitido: feature/*, hotfix/*, release/*, backmerge/* ou main)`,
        }
      : {
          ok: false,
          reason: `PR bloqueado pelo GitFlow: "${headRef}" não pode abrir PR para "develop". Use "feature/*", "hotfix/*", "release/*" ou back-merge de "main".`,
        }
  }

  if (baseRef.startsWith('release/')) {
    const allowed =
      headRef === 'develop' || headRef.startsWith('fix/') || headRef.startsWith('bugfix/')
    return allowed
      ? {
          ok: true,
          rule: `${headRef} -> ${baseRef} (permitido: develop, fix/* ou bugfix/*)`,
        }
      : {
          ok: false,
          reason: `PR bloqueado pelo GitFlow: "${headRef}" não pode abrir PR para "${baseRef}". Apenas "develop", "fix/*" ou "bugfix/*" são aceitos em branches de release.`,
        }
  }

  return {
    ok: false,
    reason: `Branch alvo "${baseRef}" não faz parte dos destinos gerenciados pelo GitFlow (develop, release/*, main).`,
  }
}

export function validatePrTitle(title) {
  const normalized = (title ?? '').trim()
  if (!normalized) {
    return {
      ok: false,
      reason: 'Título do PR está vazio.',
    }
  }

  if (!CONVENTIONAL_PR_TITLE_REGEX.test(normalized)) {
    return {
      ok: false,
      reason: `Título do PR "${normalized}" não segue Conventional Commits. Exemplos válidos: "feat: adicionar componente Tabs", "fix(button): corrigir foco", "release: v0.6.0", "hotfix: corrigir contraste".`,
    }
  }

  return { ok: true }
}

function runCli() {
  const headRef = process.env.PR_HEAD_REF ?? process.argv[2] ?? ''
  const baseRef = process.env.PR_BASE_REF ?? process.argv[3] ?? ''
  const prTitle = process.env.PR_TITLE ?? process.argv[4] ?? ''

  const branchCheck = validateBranchPolicy({ headRef, baseRef })
  const titleCheck = prTitle ? validatePrTitle(prTitle) : { ok: true }

  const summaryLines = [
    '### GitFlow & PR Policy Check',
    `- **Origem (` + '`head`' + `):** \`${headRef || '(vazio)'}\``,
    `- **Destino (` + '`base`' + `):** \`${baseRef || '(vazio)'}\``,
    prTitle ? `- **Título:** \`${prTitle}\`` : null,
    `- **Política de Branch:** ${branchCheck.ok ? `Aprovada (${branchCheck.rule})` : `Reprovada — ${branchCheck.reason}`}`,
    prTitle
      ? `- **Conventional Title:** ${titleCheck.ok ? 'Aprovado' : `Reprovado — ${titleCheck.reason}`}`
      : null,
  ].filter(Boolean)

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryLines.join('\n') + '\n')
  }

  if (!branchCheck.ok) {
    console.error(`::error title=GitFlow Branch Policy::${branchCheck.reason}`)
  }
  if (!titleCheck.ok) {
    console.error(`::error title=Conventional PR Title::${titleCheck.reason}`)
  }

  if (!branchCheck.ok || !titleCheck.ok) {
    process.exit(1)
  }

  console.log(`[branch-policy] OK — ${headRef} -> ${baseRef}`)
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isDirectExecution) {
  runCli()
}
