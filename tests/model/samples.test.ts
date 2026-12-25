import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { readSamples } from '../../training/scripts/samples.ts'

const directory = mkdtempSync(join(tmpdir(), 'video-title-samples-'))
const file = join(directory, 'samples.jsonl')
const sample = { text: '《月色》第1集', series: '月色' }
const unsafe = Number.MAX_SAFE_INTEGER + 1

afterAll(() => rmSync(directory, { recursive: true }))

it.each([
  { series: null, episode: 1 },
  { series: null, season: 1 },
  { series: null, part: '上' },
  { series: null, episodeTitle: '初遇' },
  { series: '' },
  { series: '　 ' },
  { text: ' ' },
  { episodeEnd: 2 },
  { episode: null, episodeEnd: 2 },
  { episode: 2, episodeEnd: 1 },
  { episode: 2, episodeEnd: 2 },
  { episode: unsafe },
  { episode: 1, episodeEnd: unsafe },
  { season: unsafe },
  { season: 0 },
  { episode: -1 },
  { episode: 1.5 },
  { episode: '1' },
  { part: '前' },
  { episodeTitle: 1 },
  { episodeTitle: ' ' },
])('rejects invalid annotation %j', fields => {
  const line = JSON.stringify({ ...sample, ...fields })

  writeFileSync(file, `${JSON.stringify(sample)}\n${line}\n`)
  expect(() => readSamples(file)).toThrow(line)
})

it('preserves valid annotations and metadata', () => {
  const rows = [
    sample,
    { ...sample, series: null },
    {
      ...sample,
      series: null,
      season: null,
      episode: null,
      episodeEnd: null,
      part: null,
      episodeTitle: null,
    },
    { ...sample, season: 1, source: 'manual' },
    { ...sample, episode: 1, episodeEnd: Number.MAX_SAFE_INTEGER },
    { ...sample, episode: 1, part: '中', episodeTitle: '初遇' },
  ]

  writeFileSync(file, rows.map(row => JSON.stringify(row)).join('\n'))
  expect(readSamples(file)).toStrictEqual(rows)
})
