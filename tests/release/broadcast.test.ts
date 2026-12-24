import { expect, it } from 'vitest'
import { extractTitleCandidates } from '../../src/extract/candidates.ts'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  'TVアニメ『空の街』第9話 振り返りダイジェスト公開',
  '『空の街』第9話 劇中歌「星の歌」',
  '『空の街』第9話 今夜22:00より放送されます',
  '《青湾》第九集，將在12月首播',
])('保留候选供模型区分正片和宣传内容 %s', text => {
  expect(extractTitleCandidates(text).length).toBeGreaterThan(0)
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('在作品话题和单集标题之间排序', () => {
  const text = '#空の街 第3期 雪国篇 第5話「風」配信中'

  expect(extractTitleCandidates(text).map(item => item.series)).toStrictEqual(
    expect.arrayContaining(['風', '空の街']),
  )
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '空の街',
    episode: 5,
    season: 3,
    episodeTitle: '風',
  })
})

it.each([
  [
    '《青湾》第二季：离岛 第9集《渡船》',
    { series: '青湾', episode: 9, season: 2, episodeTitle: '渡船' },
  ],
  [
    '『空の街』第9話「風」本編配信中',
    { series: '空の街', episode: 9, episodeTitle: '風' },
  ],
  ['#アニメ 第3話「空の街」', { series: '空の街', episode: 3 }],
  ['远方part2第三集 Episode 3', { series: '远方part2', episode: 3 }],
  [
    '第2期全話配信 『空の街』第3期放送に向けて 第1話～第10話 第4話～第8話（配信中）',
    { series: '空の街', season: 2, episode: 4, episodeEnd: 8 },
  ],
] as const)('识别实际发布的剧名与编号 %s', (text, expected) => {
  expect(extractVideoTitle({ text })).toMatchObject(expected)
})

it.each([
  '《远方》第3集 Part 2',
  '《远方》第3集Part2',
  '远方part2第三集 Episode 4',
  '第2期全話配信 『空の街』第3期放送に向けて 第1話～第10話 第4話～第11話（配信中）',
  '第2期全話配信 『空の街』第3期放送に向けて 第1話～第10話 第4話～第8話（予定）',
  '第2期全話配信 『空の街』第1期放送に向けて 第1話～第10話 第4話～第8話（配信中）',
])('存在分段、范围越界或季号冲突时回退 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('成对装饰符内的剧名关联其后的话数，保留单集引语', () => {
  const text = '／ TVアニメ『#海の音』 ＼ 第3話「春」配信中'

  expect(
    extractTitleCandidates(text).map(candidate => candidate.series),
  ).toStrictEqual(['海の音'])
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '海の音',
    episode: 3,
    episodeTitle: '春',
  })
})
