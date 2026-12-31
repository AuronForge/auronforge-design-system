import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const number = '0|[1-9][0-9]*'
const prerelease = `(?:${number}|[0-9]*[a-zA-Z-][a-zA-Z0-9-]*)`
const semver = new RegExp(
  String.raw`^(?:${number})(?:\.(?:${number})){2}(?:-${prerelease}(?:\.${prerelease})*)?(?:\+[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*)?$`,
)

export function checkVersion(version, lock) {
  if (typeof version !== 'string' || !semver.test(version)) {
    throw new Error('Versão SemVer inválida: ' + version)
  }
  if (
    lock !== undefined &&
    (lock?.version !== version || lock?.packages?.['']?.version !== version)
  ) {
    throw new Error('Versões divergentes entre package.json e package-lock.json')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const read = file => JSON.parse(readFileSync(file, 'utf8'))
  if (process.argv.length > 2) checkVersion(process.argv[2])
  else checkVersion(read('package.json').version, read('package-lock.json'))
}
