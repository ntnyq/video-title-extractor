import { expect, it } from 'vitest'
import { extractTitleCandidates } from '../../src/extract/candidates.ts'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it('让平台和剧名共同参与排序，忽略总集数', () => {
  const text = '〖新着〗 『空の家』 連続ドラマ「夏の空」（全10話）第3話公開中'

  expect(extractTitleCandidates(text).map(item => item.series)).toContain(
    '空の家',
  )
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '夏の空',
    episode: 3,
  })
})

it.each([
  [
    'TVアニメ #夏の空 第3話「春」配信中',
    { series: '夏の空', episode: 3, episodeTitle: '春' },
  ],
  [
    '夏の空 第3話「春」公開しました',
    { series: '夏の空', episode: 3, episodeTitle: '春' },
  ],
  [
    '第2期放送決定 『夏の空』 第1期全話配信中',
    { series: '夏の空', season: 1, episode: null },
  ],
  [
    '第2期第3話～第5話 放送中 #夏の空 第3期は明日放送',
    { series: '夏の空', season: 2, episode: 3, episodeEnd: 5 },
  ],
  ['第5話 見逃し配信中 #夏の空', { series: '夏の空', episode: 5 }],
  ['第5話を公開しました！ 『夏の空』', { series: '夏の空', episode: 5 }],
] as const)('识别在播季和剧名 %s', (text, result) => {
  expect(extractVideoTitle({ text })).toMatchObject(result)
})

it.each([
  '『夏の空』第2期全話配信中 第1期全話配信中',
  '『夏の空』第2期第5話放送中 第1期第3話も公開',
  '『夏の空』第1期～第3期全話配信中',
  '『夏の空』第1期放送決定 第2期制作中',
  '『夏の空』第5話 総集編',
  '『夏の空』第3話〖雪の日〗 あらすじ',
  '「夏の空」第3話「雪の日」スタッフ・キャスト公開',
])('排除排期歧义与相关内容 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  ['『青い海』Season 2 Episode 4', 2, 4],
  ['『青い海』SEASON2 EP3', 2, 3],
  ['『青い海』シーズン２ 全12話 配信中', 2, null],
  ['『青い海』第2シリーズ全12話 第3話配信中', 2, 3],
  ['『青い海』Season 3 制作決定！ シーズン2 全12話 配信中', 2, null],
  ['『青い海』第1期全24話配信中！ 第2期制作決定', 1, null],
])('按季区分整季和单集 %s', (text, season, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '青い海',
    season,
    episode,
    episodeEnd: null,
  })
})

it.each([
  '『青い海』第2シリーズ全12話',
  '『青い海』第1期・第2期全24話配信中',
  '『青い海』Season 1 & Season 2 全話配信中',
  '『青い海』シーズン1 第3話配信中 Season 2 第1話放送中',
  '『青い海』昨日第3話「夜」、今日第5話「朝」を公開しました',
  '『青い海』昨日第3話「夜」、今日第4話「朝」放送予定',
])('缺少在播依据或发布编号冲突时回退 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-role.jsonl'))(
  '复测剧名与排期 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)
