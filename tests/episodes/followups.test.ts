import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  [
    '《夜航》 Episode 3 is here! Missed Episode 2: Fog? Catch up here https://example.org',
    3,
  ],
  ['『夜航』第5話公開しました。↓第4話は引用元', 5],
  ['《夜航》第7集 【点击主页链接下载App更多精彩】', 7],
])('识别附带往期说明或广告的当前集 %s', (text, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series: '夜航', episode })
})

it.each([
  '《夜航》 Episode 3 is here! Episode 5',
  '『夜航』第5話公開しました。第4話公開しました。',
  '《夜航》 Episode 3 Save the date',
])('拒绝冲突编号或定档预告 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
