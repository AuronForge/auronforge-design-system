import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const requireLastPushApproval = args.includes('--require-last-push-approval')
const repoFlagIndex = args.indexOf('--repo')
let repo = repoFlagIndex >= 0 ? args[repoFlagIndex + 1] : process.env.GITHUB_REPOSITORY

function buildRuleset({ name, includePatterns }) {
  return {
    name,
    target: 'branch',
    enforcement: 'active',
    conditions: {
      ref_name: {
        include: includePatterns,
        exclude: [],
      },
    },
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'pull_request',
        parameters: {
          required_approving_review_count: 1,
          dismiss_stale_reviews_on_push: true,
          require_code_owner_review: false,
          require_last_push_approval: requireLastPushApproval,
          required_review_thread_resolution: true,
        },
      },
      {
        type: 'required_status_checks',
        parameters: {
          strict_required_status_checks_policy: true,
          do_not_enforce_on_create: false,
          required_status_checks: [
            {
              context: 'Quality Gate Verdict',
            },
          ],
        },
      },
    ],
  }
}

const rulesets = [
  buildRuleset({
    name: 'gitflow-main-protection',
    includePatterns: ['refs/heads/main'],
  }),
  buildRuleset({
    name: 'gitflow-develop-and-release-protection',
    includePatterns: ['refs/heads/develop', 'refs/heads/release/*'],
  }),
]

if (dryRun) {
  console.log(JSON.stringify({ repo: repo ?? '<owner>/<repo>', rulesets }, null, 2))
  process.exit(0)
}

if (!repo) {
  try {
    repo = execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner'], {
      encoding: 'utf8',
    }).trim()
  } catch {
    console.error(
      'Não foi possível detectar o repositório remoto. Informe --repo <owner>/<repo> ou autentique o GitHub CLI (gh auth login).',
    )
    process.exit(1)
  }
}

const existingRaw = execFileSync('gh', ['api', `repos/${repo}/rulesets`], {
  encoding: 'utf8',
})
const existing = JSON.parse(existingRaw)

const tempDir = mkdtempSync(join(tmpdir(), 'af-rulesets-'))
try {
  for (const payload of rulesets) {
    const payloadFile = join(tempDir, `${payload.name}.json`)
    writeFileSync(payloadFile, JSON.stringify(payload, null, 2), 'utf8')

    const found = Array.isArray(existing)
      ? existing.find(item => item.name === payload.name)
      : undefined

    if (found) {
      execFileSync(
        'gh',
        ['api', '--method', 'PUT', `repos/${repo}/rulesets/${found.id}`, '--input', payloadFile],
        { stdio: 'inherit' },
      )
      console.log(`[rulesets] Atualizado: ${payload.name} (#${found.id}) em ${repo}`)
    } else {
      execFileSync(
        'gh',
        ['api', '--method', 'POST', `repos/${repo}/rulesets`, '--input', payloadFile],
        { stdio: 'inherit' },
      )
      console.log(`[rulesets] Criado: ${payload.name} em ${repo}`)
    }
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true })
}
