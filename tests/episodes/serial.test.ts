import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  [
    '风雨桥 风雨桥第19集更新了，最新一集已上线。需要的看主页 #风雨桥第19集',
    '风雨桥',
    19,
  ],
  ['Northern Sky — Episode 5 Follow for Episode 6', 'Northern Sky', 5],
  [
    'The city slept. NIGHT TRAIN — Episode 2 Episode 3 coming.',
    'NIGHT TRAIN',
    2,
  ],
  ['Lost Town S2 EP.05', 'Lost Town', 5],
  ['〖AIアニメ 第4話 公開〗 『星空』「行こう」 第4話「冬」', '星空', 4],
  ['ショートドラマ 雪の旅 第一話「朝」 よろしくお願いします。', '雪の旅', 1],
  ['"El camino" | Capítulo 7', 'El camino', 7],
])('提取连载正文中的本集 %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode })
})

it.each([
  'Northern Sky — Episode 5 Follow for Episode 9',
  'Northern Sky — Episode 5 Episode 6',
  'TEASER Ep 12 NORTH STAR',
  'A little glimpse from Ep 2 of North Star',
  '『空の色』第3話「雨」 #AI漫画',
])('保留独立编号冲突并排除预告和漫画 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
