import { expect, it, vi } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { createAsyncVideoTitleExtractor, LANGUAGE } from '../../src/lazy.ts'
import { createDetector } from '../../src/model/detect.ts'
import { indexWeights } from '../../src/model/gram-index.ts'
import { createLoader } from '../../src/model/loader.ts'
import { predict } from '../../src/model/predict.ts'
import weights from '../../src/model/weights.json' with { type: 'json' }
import { listSampleFiles, readSamples } from '../../training/scripts/samples.ts'

const japanese = { text: '第4話「存在進化」 振り返り' }

it('语言常量兼容原有的语言代码和加载顺序', async () => {
  const extract = createAsyncVideoTitleExtractor({
    languages: {
      preload: [LANGUAGE.japanese, LANGUAGE.english, LANGUAGE.chinese],
    },
  })

  await extract.preload()
  expect(extract.loadedLanguages()).toStrictEqual(['zh', 'en', 'ja'])
})

it.each(['train', 'regression', 'test', 'holdout'] as const)(
  '两个入口与完整模型的 %s 结果一致',
  async group => {
    const extract = createAsyncVideoTitleExtractor()

    for (const input of listSampleFiles(group).flatMap(readSamples)) {
      const expected = predict(input, { weights })

      for (const result of [extractVideoTitle(input), await extract(input)]) {
        expect({ input, result }).toStrictEqual({ input, result: expected })
        expect(Object.getOwnPropertyDescriptor(result, 'reason')).toStrictEqual(
          Object.getOwnPropertyDescriptor(expected, 'reason'),
        )
      }
    }
  },
)

it.each([
  ['君の名', true],
  ['君と世界中', true],
  ['#君の名 １２😂 https://example.com @account', true],
  ['这是我最近看的の一部短剧', false],
  ['第１２話', true],
  ['配信中', true],
  ['放送開始', true],
  ['《末日求生》第十二集', false],
  ['长文案中仅有两个假名あア也会命中', true],
  ['https://example.com/かな @user', false],
] as const)('默认日语检测 %s', (text, hit) => {
  expect(createDetector({})(text).includes('ja')).toBe(hit)
})

it('只调整日语数量阈值时保留默认比例和表达式', () => {
  const detect = createDetector({ detection: { ja: { minChars: 3 } } })

  expect(detect('这是一段很长的中文文案あい')).toStrictEqual([])
  expect(detect('这是一段很长的中文文案あいう')).toStrictEqual(['ja'])
  expect(detect('君の名')).toStrictEqual(['ja'])
  expect(detect('第12話')).toStrictEqual(['ja'])
})

it('仅调整英文词数时保留字母比例和最少字母数', () => {
  const detect = createDetector({
    preload: [],
    dynamic: ['en'],
    detection: { en: { minWords: 2 } },
  })

  expect(detect('abc')).toStrictEqual([])
  expect(detect('abcd')).toStrictEqual(['en'])
  expect(detect('长篇中文文案 a b')).toStrictEqual(['en'])
})

it('追加日语正则时保留默认正则和阈值，并隔离正则状态', () => {
  const pattern = /新番/gu
  const detect = createDetector({
    detection: { ja: { extraPatterns: [pattern] } },
  })

  expect(detect('新番')).toStrictEqual(['ja'])
  expect(detect('新番')).toStrictEqual(['ja'])
  expect(pattern.lastIndex).toBe(0)
  expect(detect('第12話')).toStrictEqual(['ja'])
  expect(detect('君の名')).toStrictEqual(['ja'])
  expect(detect('这是一段很长的中文文案あい')).toStrictEqual(['ja'])
  expect(createDetector({})('新番')).toStrictEqual([])
})

it('同时指定两组正则时先替换再追加', () => {
  const detect = createDetector({
    detection: { ja: { patterns: [/特番/u], extraPatterns: [/新番/u] } },
  })

  expect(detect('第12話')).toStrictEqual([])
  expect(detect('特番')).toStrictEqual(['ja'])
  expect(detect('新番')).toStrictEqual(['ja'])
})

it('按语言覆盖阈值，支持比例下限和重复匹配', () => {
  const pattern = /新番/gu
  const detect = createDetector({
    preload: [],
    dynamic: ['ja', 'en'],
    detection: {
      ja: {
        minChars: undefined,
        minRatio: 0.5,
        minRatioChars: 2,
        patterns: [pattern],
      },
      en: { minWords: 2 },
    },
  })

  expect(detect('の')).toStrictEqual([])
  expect(detect('第12話 あい中文长标题')).toStrictEqual([])
  expect(detect('あい中文')).toStrictEqual(['ja'])
  expect(detect('新番 One Two')).toStrictEqual(['en', 'ja'])
  expect(detect('新番 One Two')).toStrictEqual(['en', 'ja'])
  expect(pattern.lastIndex).toBe(0)
})

it('可单独关闭默认表达式、比例和词数判断', () => {
  const detect = createDetector({
    preload: [],
    dynamic: ['en', 'ja'],
    detection: {
      ja: { patterns: [], minRatio: undefined },
      en: { minWords: undefined },
    },
  })

  expect(detect('第12話')).toStrictEqual([])
  expect(detect('君の名')).toStrictEqual([])
  expect(detect('あい')).toStrictEqual(['ja'])
  expect(detect('a b c')).toStrictEqual([])
  expect(detect('abcd')).toStrictEqual(['en'])
})

it('英文可按词数或字母占比触发，并排除账号和链接', () => {
  const detect = createDetector({ preload: [], dynamic: ['ja', 'en'] })

  expect(detect('abc @name https://example.com')).toStrictEqual([])
  expect(detect('abcd中文かな')).toStrictEqual(['en', 'ja'])
  expect(detect('一段很长的中文 a b c')).toStrictEqual(['en'])
})

it('并发提取共享加载任务，手动预加载和历史命中均不改变后续评分', async () => {
  const selected: 'ja'[] = []
  const extract = createAsyncVideoTitleExtractor({
    languages: { detect: () => selected },
  })

  await extract.preload()
  expect(extract.loadedLanguages()).toStrictEqual(['zh', 'en'])
  const before = await extract(japanese)

  expect(before).toMatchObject({
    fallback: false,
    series: '存在進化',
    episode: 4,
  })
  selected.push('ja')
  const results = await Promise.all([
    extract(japanese),
    extract(japanese),
    extract.preload(['ja']),
  ])

  expect(results[0]).toMatchObject({ fallback: true, reason: 'low-confidence' })
  expect(results[1]).toStrictEqual(results[0])
  selected.length = 0
  expect(await extract(japanese)).toStrictEqual(before)
  expect(extract.loadedLanguages()).toStrictEqual(['zh', 'en', 'ja'])
})

it('自定义检测仅启用允许的语言，预处理和校验沿用同步顺序', async () => {
  const detect = vi.fn<(text: string) => readonly ['en', 'ja']>(() => [
    'en',
    'ja',
  ])
  const preprocess = vi.fn<(text: string) => string>(() => '第１２話 @user')
  const extract = createAsyncVideoTitleExtractor({
    languages: { preload: [], dynamic: ['ja'], detect },
    preprocess,
  })

  await extract({ text: '', mediaCount: 2 })
  expect(preprocess).not.toHaveBeenCalled()
  await extract({ text: '' })
  expect(preprocess).toHaveBeenCalledTimes(1)
  expect(detect).toHaveBeenCalledWith('第12話')
  expect(extract.loadedLanguages()).toStrictEqual(['zh', 'ja'])
  expect(
    createAsyncVideoTitleExtractor({
      languages: { preload: [] },
    }).loadedLanguages(),
  ).toStrictEqual(['zh'])
})

it('禁用动态检测时仍使用常驻权重，创建时复制名单', async () => {
  const excludeSeries = ['末日求生']
  const extract = createAsyncVideoTitleExtractor({
    languages: { preload: ['ja'], dynamic: [] },
    excludeSeries,
  })

  excludeSeries.length = 0
  expect(await extract(japanese)).toStrictEqual(extractVideoTitle(japanese))
  expect(await extract({ text: '《末日求生》第十二集' })).toMatchObject({
    fallback: true,
    reason: 'series-excluded',
  })
})

it('超长正文在检测前回退，手动预加载不启用动态语言', async () => {
  const detect = vi.fn<() => ['ja']>(() => ['ja'])
  const extract = createAsyncVideoTitleExtractor({
    languages: { preload: [], detect },
    maxPostLength: 1,
  })

  await extract.preload(['en'])
  expect(await extract(japanese)).toMatchObject({
    fallback: true,
    reason: 'post-too-long',
  })
  expect(detect).not.toHaveBeenCalled()
  expect(extract.loadedLanguages()).toStrictEqual(['zh', 'en'])
})

it('并发请求复用相同组合的模型，独立缓存不同组合', async () => {
  const loader = createLoader([])
  const [first, second] = await Promise.all([
    loader.select(['ja', 'en']),
    loader.select(['en', 'ja']),
  ])

  expect(first).toBe(second)
  expect(await loader.select(['ja', 'en'])).toBe(first)
  expect(await loader.select(['ja'])).not.toBe(first)
  expect(first).toStrictEqual(indexWeights(weights))
})
