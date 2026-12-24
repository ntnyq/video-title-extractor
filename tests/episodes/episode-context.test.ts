import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['《远山｜第六集 重逢》 #AI漫剧', '远山', 6, null],
  ['AI短剧：远山 3-8合集', '远山', 3, 8],
  [
    '第4集开场，主角回乡。目前已更新至13集 https://t.co/test #远山 #AI短剧',
    '远山',
    4,
    null,
  ],
  [
    '《遠山》第二世｜第 3／7 回（話 7–9） Part 3 of 7 (Ep. 7–9) 第 2 回（話 4–6）在同一個帳號往下滑',
    '遠山',
    7,
    9,
  ],
  ['〖AI/BL〗EP.04 “Return” 🌙—Blue River—🌙 #AIBL', 'Blue River', 4, null],
  ['🎬 푸른 강 - 3화 #푸른강 #AI드라마', '푸른 강', 3, null],
  ['《Blue River》EP 06 #AIBL 两人又开始专业讨论了', 'Blue River', 6, null],
] as const)('根据发布上下文识别 %s', (text, series, episode, episodeEnd) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    episode,
    episodeEnd,
  })
})

it.each([
  '《遠山》第二世｜第 3／7 回（話 7–9） Part 3 of 7 (Ep. 7–10)',
  '《Blue River》EP 06 #AIBL 剧情讨论，大家看过吗？',
  '第7集:《远山》2-5集',
  '『夜風』第3話「別れ」の裏側',
  '#AI短剧 #AI创作者支持计划 第七集',
  '🎬 푸른 강 - 3화 #푸른강변 #AI드라마',
])('排除编号冲突、制作过程与话题误匹配 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
