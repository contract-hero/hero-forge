import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  appendFileSync, chmodSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const scripts = dirname(fileURLToPath(import.meta.url))
const read = (file: string) => readFileSync(file, 'utf8')

function fixture(t: TestContext) {
  const home = realpathSync(mkdtempSync(join(tmpdir(), 'forge grill ')))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const bin = join(home, '.local/bin')
  const skill = join(home, '.agents/skills/forge-grill-with-docs')
  const env = { ...process.env, HOME: home, PATH: `${bin}:${process.env.PATH}` }
  const run = (cmd: string, ...args: string[]) => spawnSync(cmd, args, { cwd: home, env, encoding: 'utf8' })
  const install = () => run(process.execPath, join(scripts, 'install-codex-grill.ts'))
  return { home, bin, skill, run, install }
}

test('install one self-contained Codex skill from the two live disciplines', (t) => {
  const { skill, install } = fixture(t)
  const result = install()
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(dirname(skill)), ['forge-grill-with-docs'])
  const prompt = read(join(skill, 'SKILL.md'))
  assert.match(prompt, /^---\nname: forge-grill-with-docs\n/)
  assert.doesNotMatch(prompt, /Call the Skill tool|AskUserQuestion/)
  for (const name of ['productivity/grilling', 'engineering/domain-modeling']) {
    const source = read(join(scripts, '../skills', name, 'SKILL.md'))
    const body = source.slice(source.indexOf('\n---\n') + 5).trim()
    assert.ok(body && prompt.includes(body), name)
  }
  for (const file of ['GLOSSARY-FORMAT.md', 'ADR-FORMAT.md']) {
    assert.equal(read(join(skill, file)), read(join(scripts, '../skills/engineering/domain-modeling', file)))
  }
})

test('refresh restores the prompt, both formats and the executable launcher', (t) => {
  const { skill, bin, install } = fixture(t)
  const first = install()
  assert.equal(first.status, 0, first.stderr)
  const command = join(bin, 'forge-grill')
  const files = [join(skill, 'SKILL.md'), join(skill, 'ADR-FORMAT.md'), join(skill, 'GLOSSARY-FORMAT.md'), command]
  const current = files.map(read)
  for (const file of files) appendFileSync(file, '\n# stale content\n')
  chmodSync(command, 0o644)

  const refresh = install()
  assert.equal(refresh.status, 0, refresh.stderr)
  assert.deepEqual(files.map(read), current)
  assert.equal(statSync(command).mode & 0o777, 0o755)
})

for (const name of ['SKILL.md', 'ADR-FORMAT.md', 'GLOSSARY-FORMAT.md', 'forge-grill']) {
  test(`refresh refuses a symlink at ${name} without changing its target`, (t) => {
    const { home, skill, bin, install } = fixture(t)
    const first = install()
    assert.equal(first.status, 0, first.stderr)
    const file = join(name === 'forge-grill' ? bin : skill, name)
    const sentinel = join(home, 'sentinel')
    // Keep ownership markers intact so only the symlink check rejects the refresh.
    renameSync(file, sentinel)
    appendFileSync(sentinel, '\n# keep this content\n')
    chmodSync(sentinel, 0o644)
    const before = read(sentinel)
    symlinkSync(sentinel, file)

    const refresh = install()
    assert.equal(refresh.status, 1, refresh.stderr)
    assert.ok(refresh.stderr.includes(file), refresh.stderr)
    assert.ok(lstatSync(file).isSymbolicLink())
    assert.equal(read(sentinel), before)
    assert.equal(statSync(sentinel).mode & 0o777, 0o644)
  })
}

test('forge-grill launches interactive Codex in the caller’s repo with one literal prompt', (t) => {
  const { home, bin, install, run } = fixture(t)
  const result = install()
  assert.equal(result.status, 0, result.stderr)
  writeFileSync(join(bin, 'codex'), '#!/bin/sh\npwd\nprintf "%s\\n" "$@"\nexit 17\n', { mode: 0o755 })
  const topic = 'Design "carts" & $(exit 4) $HOME'
  for (const [args, model, input] of [
    [[], 'gpt-6.3-astra', ''],
    [[topic], 'gpt-6.3-astra', ' ' + topic],
    [['--model', 'gpt-6.2-astra', 'two', 'words'], 'gpt-6.2-astra', ' two words'],
  ] as const) {
    const launch = run('forge-grill', ...args)
    assert.equal(launch.status, 17, launch.stderr)
    assert.equal(launch.stdout, `${home}\n--model\n${model}\n$forge-grill-with-docs${input}\n`)
  }
  assert.equal(run('forge-grill', '--model').status, 2)
  assert.match(run('forge-grill', '--help').stdout, /gpt-6\.3-astra/)
})

test('installation leaves unrelated commands and skill directories alone', (t) => {
  const { home, bin, skill, install } = fixture(t)
  mkdirSync(bin, { recursive: true })
  const command = join(bin, 'forge-grill')
  writeFileSync(command, 'my command')
  assert.notEqual(install().status, 0)
  assert.equal(read(command), 'my command')
  rmSync(command)
  mkdirSync(dirname(skill), { recursive: true })
  symlinkSync(home, skill)
  writeFileSync(join(home, 'SKILL.md'), 'my skill')
  assert.notEqual(install().status, 0)
  assert.equal(read(join(home, 'SKILL.md')), 'my skill')
  rmSync(skill)
  mkdirSync(skill)
  const file = join(skill, 'SKILL.md')
  const original = '---\nname: forge-grill-with-docs\n---\nMy own instructions'
  writeFileSync(file, original)
  assert.notEqual(install().status, 0)
  assert.equal(read(file), original)
})
