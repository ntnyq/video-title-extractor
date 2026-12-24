import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each(
  ['train', 'regression'].flatMap(group =>
    readSamples(`training/data/${group}/x-arc-posts.jsonl`),
  ),
)('复测新账号的发布标题 $text', sample => {
  expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
})

it.each([
  ['《#云归 EP-3》 #AI短剧', '云归'],
  ['云归 EP-3 〖全系列更新〗 #AI短剧', '云归'],
  ['《云归》3完整版主页置顶', '云归'],
  ['〖云归-第3集〗', '云归'],
  ['（云归）：第三集来了！', '云归'],
  ['云归：重启篇 第三集 #AI短剧', '云归:重启篇'],
  ['AI短剧《云归｜ 第三集 山雨》', '云归'],
])('保留往期链接之前的当集 %s', (heading, series) => {
  const post = `${heading} 往期：第一集 https://t.co/demo1 `

  expect(
    extractVideoTitle({ text: `${post}第二集 https://t.co/demo2` }),
  ).toMatchObject({ series, episode: 3 })
  expect(
    extractVideoTitle({ text: `${post}第四集 https://t.co/demo4` }).fallback,
  ).toBe(true)
})

it.each([
  '《云归》大结局预告 #AI短剧 https://t.co/demo',
  '#云归〖未删减版〗 全集预告 #AI短剧',
  '《云归》EP03 剧照 #AI短剧',
  '《云归》第 3 & 5 集',
  '《云归》第 3 & 3 集',
  '《云归》第 3 & 2 集',
  '（云归）：第三集预告',
  '《云归》看完整版点这里：https://t.co/demo',
  '《云归》点击免费完整版👉 https://t.co/demo #AI短剧',
])('排除预告、非连续编号和站外引导 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(['看完整版点这里', '点击免费完整版'])(
  '保留单集发布后的站外观看提示 %s',
  prompt => {
    expect(
      extractVideoTitle({
        text: `《云归》第3集 ${prompt}：https://t.co/demo`,
      }),
    ).toMatchObject({ series: '云归', episode: 3 })
  },
)

it.each([
  '🎬《云归》大结局 更多精彩短剧 https://t.co/demo #AI短剧',
  '#云归〖未删减版〗 全集直达 https://t.co/demo #AI短剧',
])('保留无集号的结局和全集标题 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '云归',
    episode: null,
    episodeEnd: null,
  })
})

it('拆分竖线后的单集名并保留当集', () => {
  const text =
    'AI短剧《云归｜ 第三集 山雨》 往期：第1集 https://t.co/demo1 第2集 https://t.co/demo2'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '云归',
    episode: 3,
    episodeTitle: '山雨',
  })
})

it.each([
  ['〖雾中来信—第十二集〗', 12, null],
  ['〖雾中来信 - 第 8 集〗 #AI短剧', 8, null],
  ['#雾中来信 12-15合集', 12, 15],
  ['#雾中来信 ２ ～ ５ 合集 全集18集', 2, 5],
])('区分标题、当集和合集范围 %s', (text, episode, episodeEnd) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '雾中来信',
    episode,
    episodeEnd,
  })
})

it.each([
  '〖雾中来信-第8集〗预告',
  '〖雾中来信-第8集-第9集〗',
  '〖雾中来信-第8集〗 第9集',
  '#雾中来信 5-2合集',
  '#雾中来信 2-5合集 第9集',
  '#雾中来信 2-5合集预告',
  '#短剧 2-5合集',
  '#热门短剧 2-5合集',
])('拒绝预告、冲突编号和无剧名合集 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  ['〖雾中来信-第3集〗', null],
  ['#雾中来信 3-4合集', 4],
  ['《雾中来信》第3-4集', 4],
  ['《雾中来信》第三至四集合集', 4],
])('在往期链接和全剧入口前保留发布编号 %s', (heading, episodeEnd) => {
  const text = `${heading} 往期：第1集 https://t.co/one 第2集 https://t.co/two 全集9集欢迎进站观看：https://t.co/all`

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '雾中来信',
    episode: 3,
    episodeEnd,
  })
  expect(
    extractVideoTitle({ text: text.replace('第2集', '第5集') }).fallback,
  ).toBe(true)
})
