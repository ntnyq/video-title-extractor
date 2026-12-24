import { assert, expect, it } from 'vitest'
import {
  collectCandidateHashtags,
  extractTitleCandidates,
} from '../../src/extract/candidates.ts'
import { parseTitleContext } from '../../src/extract/context.ts'
import { maskHeadingTitles } from '../../src/extract/heading.ts'
import { findBracketedSeriesNames } from '../../src/extract/series.ts'
import { extractFeatures } from '../../src/features/index.ts'

it('连续扫描时跳过标签，保留重复剧名的原始位置', () => {
  const text = '🎬【短剧】《𠮷野》第3集《𠮷野》'

  const positions = [text.indexOf('《'), text.lastIndexOf('《')]

  for (const [input, expected] of [
    [text, positions],
    ['【上】', []],
    [text, positions],
  ] as const) {
    const matches = findBracketedSeriesNames(input)

    expect(matches.map(match => match.index)).toStrictEqual(expected)
    expect(matches.every(match => match.input === input)).toBe(true)
  }
})

it.each([
  ['【短剧】', '【短剧】', [], null],
  ['《南城》第3集', '◆第3集', ['《南城》'], null],
  ['《南城》第3集《上》', '◆第3集', ['《南城》'], '上'],
  ['《南城》第3集《南城》', '◆第3集◆', ['《南城》'], null],
  [
    '【栏目】《南城》第3集《夜渡》',
    '◆◆第3集',
    ['【栏目】', '《南城》'],
    '夜渡',
  ],
] as const)(
  '遮蔽剧名时保留副标题与重复剧名的区别 %s',
  (text, body, titles, subtitle) => {
    expect(maskHeadingTitles(text)).toMatchObject({ body, titles, subtitle })
  },
)

it.each([
  '【新剧速递】《求定名》第3集 #求定名合集',
  '【求定名】《南城》第3集 #求定名',
  '【栏目】南城 第3集',
  '长安 朝歌 晚风 故人 孤城 新月 远山 南城 第3集已经上线 社群讨论',
])('同一文案内复用正文扫描的特征与逐候选计算一致 %s', text => {
  const post = parseTitleContext(text)

  assert(post)
  const tags = collectCandidateHashtags(post)
  const candidates = extractTitleCandidates(text)

  expect(candidates.length).toBeGreaterThan(1)

  for (const candidate of candidates) {
    const name = post.names.find(item => item.series === candidate.series)

    assert(name)
    expect(candidate.features).toStrictEqual(
      extractFeatures(post, name, tags?.has(`#${name.series}`) === true),
    )
  }
})
