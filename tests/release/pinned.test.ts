import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['『夜航』第4話配信開始！ぜひ第3話から続けて見てね', '夜航'],
  ['『夜航』第4話配信開始！第5話も鋭意制作中', '夜航'],
  ['Episode 4 of Blue Harbor is up! Episode 5 drops tomorrow', 'Blue Harbor'],
  ['Episode 4 of Home is here!', 'Home'],
  ['Episode 4 is here: “Night Watch - The Letter”', 'Night Watch'],
])('识别连载帖的当前剧集 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 4 })
})

it.each([
  '『夜航』第4話配信開始！第5話配信開始！',
  '「夜航」第4話の背景資料 #制作日記',
  'Episode 4 of Blue Harbor is up! Episode 5 is up!',
  'Trailer for Episode 4 Full episode in comments',
])('排除独立编号冲突、制作日记和预告 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
