import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['🌙北山🌙 第4集到第6集', null, 4, 6],
  ['《北山第二季》12集 #北山第二季 #AI短剧', 2, 12, null],
  ['《北山》第二季 1-12合集 #AI漫剧', 2, 1, 12],
  ['精彩继续 北山 38 迅雷：https://example.org #北山 #AI漫剧', null, 38, null],
  ['《北山》03上新 主页可看前两集 #AI漫剧', null, 3, null],
  ['《北山》79 一集一集更新 #AI漫剧', null, 79, null],
  ['《北山》第二季06｜前5集完整版在下方 #AI漫剧', 2, 6, null],
] as const)('识别连载文案 %s', (text, season, episode, episodeEnd) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '北山',
    season,
    episode,
    episodeEnd,
  })
})

it.each([
  '《北山》36 分钟 #AI短剧',
  '《北山》12 月开播 #AI漫剧',
  '《北山》1-12集+特别篇 #AI短剧',
  '《北山》第二季03上新 #北山第三季 #AI短剧',
  '《北山》12-24-2026 #AI短剧',
  '《北山》更新至 15 集 #AI漫剧',
  '《北山》1080P #AI短剧',
  '《北山》EP05《1998》EP05',
])('排除日期、时长、混合资源和冲突编号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
