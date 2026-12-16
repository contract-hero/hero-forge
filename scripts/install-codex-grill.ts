// Assemble a standalone skill so a plugin update or removal of this checkout
// cannot break a running interview. Run again to refresh the installed copy.
import { chmodSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const skills = join(dirname(fileURLToPath(import.meta.url)), '../skills')
const grill = join(skills, 'engineering/grill-with-docs')
const domain = join(skills, 'engineering/domain-modeling')
const dest = join(homedir(), '.agents/skills/forge-grill-with-docs')
const command = join(homedir(), '.local/bin/forge-grill')
const read = (file: string) => readFileSync(file, 'utf8')
const stat = (path: string) => lstatSync(path, { throwIfNoEntry: false })

function body(folder: string) {
  const file = join(folder, 'SKILL.md')
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n([\s\S]+)$/.exec(read(file))
  if (!match?.[1]?.trim()) throw new Error(`Missing skill body in ${file}`)
  return match[1].trim()
}

const marker = '<!-- Installed by Hero Forge. Refresh with scripts/install-codex-grill.ts. -->'
const prompt = read(join(grill, 'codex.md'))
  .replace('{{grilling}}', () => body(join(skills, 'productivity/grilling')))
  .replace('{{domain-modeling}}', () => body(domain))

const files = new Map([
  [join(dest, 'SKILL.md'), `${prompt.trimEnd()}\n\n${marker}\n`],
  [join(dest, 'ADR-FORMAT.md'), read(join(domain, 'ADR-FORMAT.md'))],
  [join(dest, 'GLOSSARY-FORMAT.md'), read(join(domain, 'GLOSSARY-FORMAT.md'))],
  [command, read(join(grill, 'forge-grill.sh'))],
])

// Check both destinations before writing either. Do not follow an existing
// skill or command symlink into another installation.
const dir = stat(dest)
if (dir && !dir.isDirectory()) throw new Error(`Refusing to replace ${dest}`)
for (const path of files.keys()) {
  const entry = stat(path)
  if (entry && !entry.isFile()) throw new Error(`Refusing to replace ${path}`)
}
const installed = join(dest, 'SKILL.md')
if (dir && (!stat(installed) || !read(installed).includes(marker))) {
  throw new Error(`Unrecognised skill in ${dest}`)
}
if (stat(command) && !read(command).startsWith('#!/usr/bin/env bash\n# Hero Forge Codex launcher\n')) {
  throw new Error(`Another command already exists at ${command}`)
}

mkdirSync(dest, { recursive: true })
mkdirSync(dirname(command), { recursive: true })
for (const [path, content] of files) writeFileSync(path, content)
chmodSync(command, 0o755)
console.log(`Installed ${dest} and ${command}`)
