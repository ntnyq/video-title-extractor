import { expect, it, vi } from 'vitest'
import { extractTitleCandidates } from '../../src/extract/candidates.ts'
import {
  createVideoTitleExtractor,
  extractVideoTitle,
} from '../../src/index.ts'
import type {
  VideoTitleFallbackReason,
  VideoTitleOptions,
  VideoTitleResult,
} from '../../src/index.ts'
import { predict } from '../../src/model/predict.ts'

const input = { text: '《末日求生》第12集' }
const ranked = { text: '【新剧速递】《南城》第3集' }

function expectFallback(
  result: VideoTitleResult,
  reason: VideoTitleFallbackReason,
) {
  expect(result.fallback && result.reason).toBe(reason)
  expect(result).toMatchObject({
    category: 'unknown',
    method: 'fallback',
    fallback: true,
    series: null,
    title: null,
    season: null,
    episode: null,
    episodeEnd: null,
    part: null,
    episodeTitle: null,
  })
}

it('默认配置保留单参数调用和回退结果的枚举字段', () => {
  expect(extractVideoTitle(input)).toMatchObject({
    series: '末日求生',
    episode: 12,
  })
  const posts = [input, { text: '' }]

  expect(posts.map(extractVideoTitle)).toStrictEqual(
    posts.map(createVideoTitleExtractor()),
  )

  expect(posts.map(createVideoTitleExtractor())).toStrictEqual(
    posts.map(post => extractVideoTitle(post, {})),
  )
  const result = extractVideoTitle({ text: '' })

  expectFallback(result, 'no-candidate')
  expect(result.confidence).toBe(0)
  expect(Object.keys(result)).not.toContain('reason')
  expect(JSON.stringify(result)).not.toContain('reason')
})

it('仅对有效视频数量执行预处理，放开多视频限制后每帖仍返回一个结果', () => {
  const preprocess = vi.fn<NonNullable<VideoTitleOptions['preprocess']>>(
    (text: string) => text,
  )
  const post = { ...input, mediaCount: 2 }

  expectFallback(extractVideoTitle(post, { preprocess }), 'multiple-media')
  expectFallback(
    extractVideoTitle(
      { ...input, mediaCount: 0 },
      { preprocess, allowMultipleMedia: true },
    ),
    'invalid-media-count',
  )
  expect(preprocess).not.toHaveBeenCalled()
  expect(extractVideoTitle(post, { allowMultipleMedia: true })).toStrictEqual(
    extractVideoTitle(input),
  )
})

it('先预处理原文，再按 UTF-16 码元检查长度和规范化', () => {
  const text = '🔥《末日求生》第１２集'
  const preprocess = vi.fn<NonNullable<VideoTitleOptions['preprocess']>>(
    (raw: string) => raw.slice(2),
  )
  const maxPostLength = input.text.length

  expectFallback(
    extractVideoTitle({ text }, { maxPostLength }),
    'post-too-long',
  )
  expect(
    extractVideoTitle({ text }, { preprocess, maxPostLength }),
  ).toStrictEqual(extractVideoTitle(input))
  expect(preprocess).toHaveBeenCalledWith(text)
  const long = { text: input.text.padEnd(30001) }

  expectFallback(extractVideoTitle(long), 'post-too-long')
  expect(extractVideoTitle(long, { maxPostLength: 30001 }).episode).toBe(12)
})

it('候选提取支持单独放宽剧名长度', () => {
  const series = '春'.repeat(61)
  const text = `《${series}》第12集`

  expect(extractTitleCandidates(text)).toHaveLength(0)
  expect(extractTitleCandidates(text, { maxSeriesLength: 61 })).toHaveLength(1)
  expect(extractVideoTitle({ text }, { maxSeriesLength: 61 }).series).toBe(
    series,
  )
})

it('阈值包含边界，单候选忽略分差，拒绝最高分后保留原概率', () => {
  const original = extractVideoTitle(input)

  expect(
    extractVideoTitle(input, {
      minConfidence: original.confidence,
      minConfidenceGap: 1,
    }),
  ).toStrictEqual(original)
  const best = extractVideoTitle(ranked)

  expect(best.series).toBe('南城')

  const cases: [VideoTitleOptions, VideoTitleFallbackReason][] = [
    [{ minConfidenceGap: 1 }, 'ambiguous'],
    [{ excludeSeries: ['南城'] }, 'series-excluded'],
    [{ includeSeries: ['新剧速递'] }, 'series-not-included'],
  ]

  for (const [options, reason] of cases) {
    const result = extractVideoTitle(ranked, options)

    expect(result.confidence).toBe(best.confidence)
    expectFallback(result, reason)
  }
})

it('降低阈值仍要求唯一最高分且胜过回退项', () => {
  const options = { minConfidence: 0 }
  const weights = { structured: [1], grams: {} }

  expectFallback(predict(input, { weights }), 'low-confidence')
  expect(predict(input, { weights, options }).episode).toBe(12)
  expectFallback(predict(ranked, { weights, options }), 'ambiguous')
  expectFallback(
    predict(input, { weights: { structured: [-1], grams: {} }, options }),
    'low-confidence',
  )
})

it.each([
  ['第12集', { minConfidence: 1 }, 'low-confidence'],
  ['第12集', { minSeriesLength: 5 }, 'series-too-short'],
  ['第12集', { maxSeriesLength: 3 }, 'series-too-long'],
  ['第12集', { includeSeries: [] }, 'series-not-included'],
  [
    '第12集',
    { includeSeries: ['末日求生'], excludeSeries: ['末日求生'] },
    'series-excluded',
  ],
  ['全集', { requireEpisode: true }, 'missing-episode'],
  ['第12集', { requireSeason: true }, 'missing-season'],
  ['第1至12集', { allowEpisodeRange: false }, 'episode-range'],
  ['第12集（上）', { allowPart: false }, 'part'],
  ['第1至12集', { minEpisode: 2 }, 'episode-out-of-bounds'],
  ['第1至12集', { maxEpisode: 11 }, 'episode-out-of-bounds'],
] as const)('按条件回退 · %s %j', (suffix, options, reason) => {
  const accept = vi.fn<NonNullable<VideoTitleOptions['accept']>>(() => true)
  const post = { text: `《末日求生》${suffix}` }
  const result = extractVideoTitle(post, { ...options, accept })

  expectFallback(result, reason)
  expect(result.confidence).toBe(extractVideoTitle(post).confidence)
  expect(accept).not.toHaveBeenCalled()
})

it('集数限制包含边界，允许无集号的全集', () => {
  const extract = createVideoTitleExtractor({
    minSeriesLength: 4,
    maxSeriesLength: 4,
    minEpisode: 1,
    maxEpisode: 12,
  })

  expect(extract({ text: '《末日求生》第1至12集' })).toMatchObject({
    episode: 1,
    episodeEnd: 12,
  })
  expect(extract({ text: '《末日求生》全集' }).fallback).toBe(false)
  expect(
    extractVideoTitle({ text: '《末日求生》S02E03' }, { requireSeason: true }),
  ).toMatchObject({ season: 2, episode: 3 })
})

it('工厂复制配置和名单，回调接收通过检查的结果', () => {
  const includeSeries = ['末日求生']
  const options: VideoTitleOptions = {
    includeSeries,
    accept: result => result.episode !== 12,
  }
  const extract = createVideoTitleExtractor(options)

  includeSeries.length = 0
  options.minConfidence = 1
  expectFallback(extract(input), 'rejected')
  expect(extract({ text: '《末日求生》第11集' }).episode).toBe(11)
  expect(createVideoTitleExtractor()(input).episode).toBe(12)
})

it.each(['preprocess', 'accept'] as const)('原样传递 %s 的异常', key => {
  const error = new Error(key)
  const fail = () => {
    throw error
  }
  const options = { [key]: fail }
  let thrown: unknown

  try {
    extractVideoTitle(input, options)
  } catch (cause) {
    thrown = cause
  }

  expect(thrown).toBe(error)
})
