import { extractVideoTitle } from 'video-title-extractor'
import { expect, it } from 'vitest'
import { initialSettings, reasons } from '../src/constants/extraction'
import type { Settings } from '../src/types/extraction'
import { createPreview, settingsError } from '../src/utils/extraction'
import { predictionRow, samples } from '../src/utils/samples'

const text = '《末日求生》第12集'
const range = '《末日求生》第1至12集'

function predict(settings: Partial<Settings>, post = text) {
  return createPreview({ ...initialSettings, ...settings })(post)
}

it('默认预览与公开 API 一致', () => {
  expect(settingsError(initialSettings)).toBe('')

  for (const post of [text, range, '第三集来了！']) {
    expect(predict({}, post)).toStrictEqual(extractVideoTitle({ text: post }))
  }
})

it.each([
  [{ minConfidence: '1' }, text, 'low-confidence'],
  [{ minConfidenceGap: '1' }, '【新剧速递】《南城》第3集', 'ambiguous'],
  [{ mediaCount: '2' }, text, 'multiple-media'],
  [{ maxPostLength: '5' }, text, 'post-too-long'],
  [{ minSeriesLength: '5' }, text, 'series-too-short'],
  [{ maxSeriesLength: '3' }, text, 'series-too-long'],
  [{ includeSeries: '其他剧名' }, text, 'series-not-included'],
  [
    { includeSeries: '末日求生', excludeSeries: '风铃\n 末日求生 ' },
    text,
    'series-excluded',
  ],
  [{ requireEpisode: true }, '《末日求生》全集', 'missing-episode'],
  [{ requireSeason: true }, text, 'missing-season'],
  [{ allowEpisodeRange: false }, range, 'episode-range'],
  [{ allowPart: false }, '《末日求生》第12集（上）', 'part'],
  [{ minEpisode: '2' }, range, 'episode-out-of-bounds'],
  [{ maxEpisode: '11' }, range, 'episode-out-of-bounds'],
  [{ keyword: '求生' }, text, 'rejected'],
  [{}, '第三集来了！', 'no-candidate'],
] as const)('调试参数 %j · %s', (settings, post, reason) => {
  const result = predict(settings, post)

  expect(result).toHaveProperty('reason', reason)
  expect(reasons[reason]).toBeTruthy()
})

it('按行匹配名单，在检查正文长度前移除前缀', () => {
  const values = {
    mediaCount: '2',
    allowMultipleMedia: true,
    includeSeries: ' 风铃\r\n末日求生\n',
    prefix: '【独播】',
    maxPostLength: String(text.length),
  }

  expect(predict(values, `【独播】${text}`)).toStrictEqual(
    extractVideoTitle({ text }),
  )
  expect(predict({ includeSeries: '  \n ' }).series).toBe('末日求生')
})

it('重算复核差异时保留原始标注，导出回退标注时省略调试字段', () => {
  const saved = predictionRow(text, predict({}))
  const progress = { queue: [text], records: new Map([[text, saved]]) }
  const rejected = predict({ requireSeason: true })
  const review = samples(progress, new Map([[text, rejected]]), true)

  expect(review[0]?.prediction).toHaveProperty('reason', 'missing-season')
  expect(review[0]?.saved?.series).toBe('末日求生')
  expect(predictionRow(text, rejected)).toStrictEqual({ text, series: null })
  expect(samples(progress, new Map([[text, predict({})]]), true)).toHaveLength(
    0,
  )
})

it.each([
  { minConfidence: '' },
  { minConfidence: '-0.1' },
  { minConfidenceGap: '1.1' },
  { mediaCount: '0' },
  { maxPostLength: '1.5' },
  { minSeriesLength: '61' },
  { minEpisode: '5', maxEpisode: '4' },
])('配置无效时显示错误 · %j', values => {
  expect(settingsError({ ...initialSettings, ...values })).toBeTruthy()
})
