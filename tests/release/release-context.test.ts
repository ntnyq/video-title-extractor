import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['《月桥》第二季第3集 附第一季全集 主页下载App', '月桥', 2, 3],
  ['《月桥》第3集 上一回他跑了，这一回他留下', '月桥', null, 3],
  ['《月桥》EP03 已经制作完成，现已上线', '月桥', null, 3],
  ['月桥》第3集 #月桥 #AI短剧', '月桥', null, 3],
  ['月桥3 今晚上线 #月桥 #AI漫剧', '月桥', null, 3],
  ['[AI Drama] Moon Bridge EP.03', 'Moon Bridge', null, 3],
  ['〈Moon Bridge〉 EP.03', 'Moon Bridge', null, 3],
  ['《달빛》 EP.03 《Moonlight》 #AIDrama', '달빛', null, 3],
  ['《月桥》第3集「点击置顶链接下载App观看完整版」', '月桥', null, 3],
] as const)('识别发布信息 %s', (text, series, season, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, season, episode })
})

it.each([
  '《月桥》EP03 已经制作完成，等待上线',
  '《月桥》第二季第3集 第一季第1集',
  '《月桥》海外版（7，11，13）完整版',
  '《月桥》更至12＋加长版 完整版 #AI漫剧',
  '《月桥》第3集 加长片段',
  '《月桥》未完结 #AI漫剧 https://example.org',
  '《달빛》 EP.03 《Moonlight》 EP.04',
  '月桥9 分钟 #月桥 #AI短剧',
  '12集剧情反转 《月桥》#月桥第十三集',
])('排除冲突、预告和资源进度 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('区分斜线中的副标题和合集范围', () => {
  expect(
    extractVideoTitle({ text: '#北山/迟到的信/EP7-EP8合輯 #AI短剧' }),
  ).toMatchObject({
    series: '北山',
    episode: 7,
    episodeEnd: 8,
  })
})

it('分离推广标签与剧名中的季号', () => {
  expect(
    extractVideoTitle({ text: '〖热门爽剧〗《风声第四季》一口气看完 #AI漫剧' }),
  ).toMatchObject({
    series: '风声',
    season: 4,
    episode: null,
  })
})
