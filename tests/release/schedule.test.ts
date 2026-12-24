import { expect, it } from 'vitest'
import { extractNgrams } from '../../src/features/ngrams.ts'
import { extractVideoTitle } from '../../src/index.ts'

it('保留跨汉字和假名的播前提示，数字分隔不同片段', () => {
  const grams = extractNgrams('放送まであと12日')

  expect(grams.has('放送まで')).toBe(true)
  expect(grams.has('まであと')).toBe(true)
  expect(grams.has('あと日')).toBe(false)
})

it.each([
  '《青湾》第8集 将在3月10号更新',
  '《青湾》第8集 往期回顾',
  '『夜明け』第8話の放送まであと3日',
  '《青湾》第8集 - Episode 7',
  '《青湾》第8至9集 - Episode 8-10',
])('播前、回顾或冲突编号回退 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  ['《青湾》第8集，已上线', '青湾', 8, null, null],
  ['《青湾》第8集 - Episode 8', '青湾', 8, null, null],
  ['《青湾》第8集 上集回顾：EP7 https://t.co/xyz', '青湾', 8, null, null],
  ['『夜明け』第3期 第4話〜第7話 配信中', '夜明け', 4, 7, 3],
  ['『夜明け』〖第3話「星」「海」〗', '夜明け', 3, null, null],
  ['第八集 青湾之旅 旅途 #短剧 #青湾', '青湾之旅', 8, null, null],
] as const)('识别正片与范围 %s', (...args) => {
  const [text, series, episode, episodeEnd, season] = args

  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    episode,
    episodeEnd,
    season,
  })
})
