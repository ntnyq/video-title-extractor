import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  [
    '（她也没那么高冷）：第一集来了！ 开学第一天就闪婚了怎么办？',
    '她也没那么高冷',
    1,
    null,
  ],
  ['（北风来信2）：第 3 集', '北风来信2', 3, null],
  ['(北风来信): 第十二集', '北风来信', 12, null],
  ['《重生后我操了半个县城》第 6 & 7 集', '重生后我操了半个县城', 6, 7],
  ['《北风来信》 第 2 & 3 集 #AI短剧 EP02、EP03', '北风来信', 2, 3],
  ['《北风来信》第９＆１０集', '北风来信', 9, 10],
  ['《北风来信》第3集 看完整版点这里', '北风来信', 3, null],
  ['《北风来信》完整版', '北风来信', null, null],
])('提取当前发布的剧名和集号 %s', (text, series, episode, episodeEnd) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    episode,
    episodeEnd,
  })
})

it.each([
  '🎬《职场对赌规矩》 🍊看完整版点这里：',
  '《北风来信》完整版点击这里',
  '《北风来信》看完整版請點這裡',
  '《北风来信》第2 & 3集 EP02、EP04',
  '《北风来信》第2 & 3集 EP03、EP02',
  '《北风来信》第2 & 3集 EP02、EP03、EP04',
  '《北风来信》第2 & 4集',
  '《北风来信》第4 & 3集',
])('排除站外引导和冲突集号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
