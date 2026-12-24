import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['《夜航》第三章——归途 #AI短剧 前2集完整版在下方', 3, null],
  ['《夜航》第三章——归途 #AI短剧 往期：第1-2集见主页', 3, null],
  ['夜航4 下 #AI短剧 #每日更新', 4, '下'],
  ['热剧*免费看 〖夜航〗P31 主页看完整版 #AI短剧', 31, null],
  ['#夜航 /星河短剧 / EP3🔥 #AI短剧', 3, null],
  ['星河短剧 #夜航 海边重逢。完整剧集👉主页 #AI短剧', null, null],
  ['AI漫剧｜〖夜航〗全片🔗https://t.co/abc #夜航', null, null],
] as const)('识别中文短剧的发布范围 %s', (text, episode, part) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '夜航',
    episode,
    episodeEnd: null,
    part,
  })
})

it.each([
  '《夜航》第三章正在制作中 #AI短剧',
  '《夜航》第三章——归途 #AI短剧 第1章——相逢',
  '《夜航》第三章——归途 #AI短剧 第4集',
  '《夜航》全片都是雨景 #AI短剧',
  '《夜航》第三章——归途 #读书笔记',
  '#夜航 / 第26集 / 精华片段 完整版主页免费看 #AI短剧',
])('排除制作进度、冲突编号和非正片 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
