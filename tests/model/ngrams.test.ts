import { expect, it } from 'vitest'
import { extractNgrams } from '../../src/features/ngrams.ts'
import { extractVideoTitle } from '../../src/index.ts'
import { indexWeights } from '../../src/model/gram-index.ts'
import { fitModel } from '../../training/scripts/fit.ts'

it('按汉字码点提取二至四元组，去重并保留标点边界', () => {
  expect([...extractNgrams('甲乙丙丁，甲乙！𠮷野')]).toStrictEqual([
    '甲乙',
    '甲乙丙',
    '甲乙丙丁',
    '乙丙',
    '乙丙丁',
    '丙丁',
    '𠮷野',
  ])
})

it('按文档频率筛选片段，排除剧名及单篇重复片段', () => {
  const { grams } = fitModel(
    ['首播首播首播', '', ''].map(suffix => ({
      text: `《长安》第1集 今晚上线 ${suffix}`,
      series: '长安',
      episode: 1,
    })),
  )

  expect(grams['今晚上线']).toBeGreaterThan(0)
  expect(grams).not.toHaveProperty('首播')
  expect(grams).not.toHaveProperty('长安')
})

it('对相同剧名和集数区分发布与询问', () => {
  const text = '《青崖》第九集'

  expect(extractVideoTitle({ text }).fallback).toBe(false)

  for (const suffix of ['什么时候播', '好看吗', '有人有链接吗']) {
    expect(extractVideoTitle({ text: text + suffix }).fallback).toBe(true)
  }
})

it('多次调用时只使用文案中首个集号的英文上下文', () => {
  const text = 'eP2 is live Episode 3 tomorrow'

  expect([...extractNgrams(text)]).toStrictEqual(['en:is', 'en:is live'])
  expect([...extractNgrams('第2集 Episode 3 tomorrow')]).toStrictEqual([])
  expect([...extractNgrams(text)]).toStrictEqual(['en:is', 'en:is live'])
})

it('按码点索引共享前缀，保留缺少二元组权重的长特征及累加顺序', () => {
  const weights = indexWeights({
    structured: [],
    grams: {
      𠮷野山川: 3,
      𠮷野山: -2,
      山川: 1,
      'en:is live': 4,
    },
  })
  const text = 'EP2 is live 𠮷野山川！𠮷野山川 春夏秋冬'
  const weighted = (grams: Set<string>) =>
    [...grams].filter(gram => Object.hasOwn(weights.grams, gram))

  expect(weights.gramLengths).toStrictEqual(
    new Map([
      ['𠮷野', 4],
      ['山川', 2],
    ]),
  )
  expect(weighted(extractNgrams(text, weights.gramLengths))).toStrictEqual(
    weighted(extractNgrams(text)),
  )
  expect([...extractNgrams('春夏秋冬', weights.gramLengths)]).toStrictEqual([])
})

it('不同语言组合分别索引相同前缀，训练仍枚举完整序列', () => {
  const base = indexWeights({ structured: [], grams: { 明日: 1 } })
  const mixed = indexWeights({
    structured: [],
    grams: { 明日: 1, 明日から: 2 },
  })
  const text = '明日から'

  expect([...extractNgrams(text, base.gramLengths)]).toStrictEqual(['明日'])
  expect(extractNgrams(text, mixed.gramLengths).has(text)).toBe(true)
  expect(extractNgrams(text).size).toBe(6)
})

it('字符前缀索引只用于推理，序列化时只保留模型参数', () => {
  const weights = {
    structured: [1],
    grams: { 明日: 2 },
  }
  const indexed = indexWeights(weights)

  expect(indexed.gramLengths?.get('明日')).toBe(2)
  expect(JSON.stringify(indexed)).toBe(JSON.stringify(weights))
  expect(weights).not.toHaveProperty('gramLengths')
})

it('长混排文案中的重复片段按首次出现顺序提取，保留尾部新特征', () => {
  const run = '𠮷野山川。風の音。한글 '
  const text = `EP2 is live ${run.repeat(24)}最終話`
  const single = `EP2 is live ${run}最終話`
  const weights = indexWeights({
    structured: [],
    grams: { 𠮷野山川: 1, 風の音: 2, 最終話: 3 },
  })

  for (const lengths of [undefined, weights.gramLengths]) {
    expect([...extractNgrams(text, lengths)]).toStrictEqual([
      ...extractNgrams(single, lengths),
    ])
  }
})

it('同一片段在不同候选中按各自首次出现的顺序计分', () => {
  const weights = indexWeights({
    structured: [],
    grams: { 山川: 1, 𠮷野山川: 2, 明日から: 3 },
  })

  for (const lengths of [undefined, weights.gramLengths]) {
    const runs = new Map<string, string[]>()

    for (const text of [
      '山川。𠮷野山川。明日から EP2 is live',
      '明日から。𠮷野山川。第2集 EP2 tomorrow',
      '𠮷野山川。山川。明日から s2 E3 is live',
    ]) {
      expect([...extractNgrams(text, lengths, runs)]).toStrictEqual([
        ...extractNgrams(text, lengths),
      ])
    }

    expect(runs.get('𠮷野山川')).toContain('山川')
  }
})
