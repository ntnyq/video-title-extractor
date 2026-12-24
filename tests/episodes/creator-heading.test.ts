import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['风云录-我是掌门！第三集。个人原创短剧。', '风云录-我是掌门!', 3, null],
  ['《旧城》P2｜作者：小舟 #AI短片', '旧城', 2, null],
  ['叫《旧城》，这是第2集《旧信》。', '旧城', 2, '旧信'],
  ['《旧城》第三集。這是很特別的一集。', '旧城', 3, null],
] as const)(
  '提取创作者文案中的标题与集号 %s',
  (text, series, episode, episodeTitle) => {
    expect(extractVideoTitle({ text })).toMatchObject({
      series,
      episode,
      episodeTitle,
    })
  },
)

it.each([
  '《旧城》P2｜作者：小舟 第3集 #AI短片',
  '《旧城》P2｜作者：小舟 预告片 #AI短片',
  '《旧城》第三集。另见第一集。',
])('保留预告和编号冲突的回退行为 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
