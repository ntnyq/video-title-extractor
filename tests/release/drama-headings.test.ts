import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each(
  ['x-counts', 'x-episode-posts'].flatMap(file =>
    readSamples(`training/data/holdout/${file}.jsonl`),
  ),
)('复测短剧集号、版本和发布语境 $text', sample => {
  expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
})

it.each([
  ['改编自《旧梦》，原创短剧《归舟》其三 #AI短剧', '归舟', 3],
  ['短剧《山河》其四', '山河', 4],
  ['魔改《聊斋·香玉》，国风短剧《香玉》其一。 #AI短剧', '香玉', 1],
  ['漫劇《山河》其十二👇 #漫劇', '山河', 12],
  ['#古装 #AI漫剧 春风渡 EP8~她说「等我回来」', '春风渡', 8],
  ['#短劇 #愛情 風起 EP5 他說了「我還在」', '風起', 5],
  ['星河短剧｜江上月（导演剪辑版）第六集', '江上月', 6],
  ['江上月（高清版）EP3 #短剧', '江上月', 3],
  ['春天来了，第九集 剧情已更新！完整版 #AI短剧', '春天来了', 9],
  ['课程还没结束。看《晚钟》第4集，精彩剧情点击观看 #短剧 #晚钟', '晚钟', 4],
  ['《归舟（成人版）》第二集 #短剧', '归舟(成人版)', 2],
  ['星河短剧｜江上月（外传）第二集', '江上月(外传)', 2],
] as const)('识别剧名边界并保留正文中的集号 %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode })
})

it.each([
  '短剧《归舟》其一，画面精致，其二，配乐动听',
  '短剧《归舟》其中一段故事 #AI短剧',
  '短剧《归舟》其一是画风，其二是剧情 #AI短剧',
  '短剧《归舟》其一、其二均为构图问题',
  '#悬疑 #短剧 长桥 EP3 via @channel #剧评 第4集',
  '#悬疑 #短剧 长桥 EP3 via @channel #预告',
  '短剧《归舟》其三 预告 #AI短剧',
  '短剧《归舟》其三 第4集 #AI短剧',
  '#古装 #AI漫剧 春风渡 EP8 她说「等我回来」 EP9',
  '课程推荐：看《晚钟》第4集，学习分镜 #短剧',
  '短剧制作教学课程。看《晚钟》第4集，精彩剧情点击观看 #短剧 #晚钟',
  '春天来了，第九集 预告 #短剧',
])('排除枚举、冲突编号、教学和预告 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(
  ['train', 'regression'].flatMap(group =>
    readSamples(`training/data/${group}/x-installments.jsonl`),
  ),
)('核对短剧当集、附赠内容与推广文案 $text', sample => {
  expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
})

it.each([
  '《春风渡 第五集》预告 #AI短剧',
  '《春风渡》S2EP5更新 EP6加长版 + 25min特别篇',
  '《春风渡》S2EP5更新 + 25min特别篇',
])('保留预告、集号冲突和独立特别篇 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
