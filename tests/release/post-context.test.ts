import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  '《风声》06 分钟 #AI剧',
  '《风声》06 月首播 #AI剧',
  '《风声》03｜制作花絮 #AI短剧',
  '《风声 E07》第八集',
  '『风声』第八集，『白塔』第八集',
  '《风声》第八集，《白塔》第八集',
  '《风声》第八集，前七集',
  '《风声》第八集讨论',
])('保留时长、日期、讨论和候选冲突的回退行为 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  '《风声》第8集，前7集完整版在下方，主页下载 App',
  '《风声》第8集，放送前两集。讨论群：https://example.org',
  '『风声』第八集 这和上一集是两回事',
  '《风声 E08》 这次他能活过危机吗',
  '《风声》08｜今晚更新\n#AI短剧',
])('保留本集标题与编号 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '风声',
    episode: 8,
  })
})
