import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['《北城来信14》完整版在主页，下载观看。#北城来信 #AI短剧', '北城来信', 14],
  ['《北城来信14》完整版在主页。#北城来信14 #AI短剧', '北城来信14', null],
  ['AI短剧 海风来信 全集放送 #AI短剧 #海风来信', '海风来信', null],
  [
    '已经进入「现实+短剧」双更模式。《海风来信》第二集现在也已经上线。',
    '海风来信',
    2,
  ],
  ['BLUE RIVER — Episode 4. Follow @director for Episode 5!', 'BLUE RIVER', 4],
  ['Episode 4 of Blue River is here! Watch now.', 'Blue River', 4],
  ['A Rainy Night Episode 7 of 30 · Moon and Sea #anime', 'Moon and Sea', 7],
  ['New story. “My Summer 2030 – Episode 3”', 'My Summer 2030', 3],
  ['🌊風の日記 第20話動画版「雨」 #風の日記 #AIアニメ', '風の日記', 20],
  [
    'Story. Blue River EP4 Follow us for more free episodes. Download our app.',
    'Blue River',
    4,
  ],
  [
    'Episode 3 of 20 Days to Go, an animated series. Episode 4 tomorrow, Episode 9 on River TV from Monday.',
    '20 Days to Go',
    3,
  ],
])('保留当前作品和本次发布集号 %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode })
})

it.each([
  '《北城来信14》完整版在主页，第16集 #北城来信 #AI短剧',
  'BLUE RIVER — Episode 4. Follow @director for Episode 7!',
  'Episode 3 of Blue River is here! Episode 4 is here too!',
  'Who is ready for BLUE RIVER episode 3?',
  'AI剧集《北城来信》期待第二集。',
  'Music Series : Blue River - EP3',
])('保留编号冲突并排除观众评论和非剧集 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
