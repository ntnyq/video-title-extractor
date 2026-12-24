import { assert, expect, it } from 'vitest'
import { extractTitleCandidates } from '../../src/extract/candidates.ts'
import { parseTitleContext } from '../../src/extract/context.ts'
import { extractFeatures } from '../../src/features/index.ts'
import { extractVideoTitle } from '../../src/index.ts'
import { predict } from '../../src/model/predict.ts'
import { computeCandidateProbabilities } from '../../src/model/probability.ts'
import { fitModel } from '../../training/scripts/fit.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each(readSamples('training/data/diagnostic/ranking.jsonl'))(
  '候选排序 · $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['【新剧速递】《南城》第3集', '新剧速递', '南城'],
  ['独家首播｜风铃 第3集', '独家首播|风铃', '风铃'],
])('改变训练标注后可选取不同候选 · %s', (text, first, second) => {
  expect(extractTitleCandidates(text).map(item => item.series)).toStrictEqual([
    first,
    second,
  ])

  for (const series of [first, second]) {
    const model = fitModel([{ text, series, episode: 3 }])

    expect(predict({ text }, { weights: model }).series).toBe(series)
  }

  expect(
    predict({ text }, { weights: { structured: [1000], grams: {} } }),
  ).toMatchObject({
    fallback: true,
    confidence: 0.5,
  })
})

it('回退选项参与归一化，单候选保持逻辑回归分数', () => {
  expect(computeCandidateProbabilities([])).toStrictEqual([])
  expect(computeCandidateProbabilities([0])).toStrictEqual([0.5])
  expect(computeCandidateProbabilities([1000, -1000])).toStrictEqual([1, 0])
})

it('多个候选只计一次文档频率', () => {
  const { grams } = fitModel([
    {
      text: '栏目精选｜今晚更新 风铃 第三集 现已播出',
      series: '风铃',
      episode: 3,
    },
  ])

  expect(grams).not.toHaveProperty('现已播出')
})

it('同名话题支持保留剧名中的类别词', () => {
  expect(
    extractVideoTitle({ text: '短剧中的故事 第3集 #短剧中的故事' }).series,
  ).toBe('短剧中的故事')
})

it('排除栏目名后保留单集名', () => {
  expect(
    extractVideoTitle({ text: '【推荐】《南风》第3集《初遇》' }),
  ).toMatchObject({ series: '南风', episode: 3, episodeTitle: '初遇' })
})

it.each(['【预告】《小城》第1集', '《天明》EP02 和《夜色》'])(
  '排除预告和并列作品 · %s',
  text => {
    expect(extractVideoTitle({ text }).fallback).toBe(true)
  },
)

it.each([
  ['〖独家〗青空 第３話', '青空', 3],
  ['週末 ==風の便り 第5話==', '風の便り', 5],
  ['「遠い海」第2話 『灯台』', '遠い海', 2],
  ['《新生》1-7集 又名：《长夜》', '新生', 1],
  ['#浮桥 #古装 名称：浮桥 全12集', '浮桥', null],
] as const)('选择有发布依据的剧名 · %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode })
})

it.each([
  '《孤城》第10集《北岸》第10集',
  '「遠い海」第2話 切り抜き',
  '『遠い海』と『灯台』第2話・『雪山』第3話',
  '#浮桥 #古装 名称：另一部作品 全12集',
])('冲突或缺少发布依据时回退 · %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('多候选共享发布特征时保留各剧名的边界和话题特征', () => {
  const text = '【新剧速递】《南城》第3集 Official Teaser #AI漫画 trailer #南城'
  const post = parseTitleContext(text)
  const candidates = extractTitleCandidates(text)

  assert(post)
  expect(candidates.map(item => item.series)).toStrictEqual([
    '新剧速递',
    '南城',
  ])

  for (const candidate of candidates) {
    const name = post.names.find(item => item.series === candidate.series)

    assert(name)
    expect(candidate.features).toStrictEqual(
      extractFeatures(post, name, name.series === '南城'),
    )
  }
})
