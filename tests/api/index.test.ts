import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import {
  matchesSample,
  readSamples,
  listSampleFiles,
} from '../../training/scripts/samples.ts'

it.each([
  ['🔥AI短剧《末日求生》第十二集，精彩继续！', '末日求生', 12],
  ['重生1998 EP.05 #短剧', '重生1998', 5],
  ['【白夜】第两百零三话', '白夜', 203],
  ['#晚风 第０３集 https://t.co/foo', '晚风', 3],
  ['🎬 短剧：南山 第九十九集', '南山', 99],
  ['《晨光》 第十集 共80集 1080P', '晨光', 10],
  ['《今天我当家》第十集', '今天我当家', 10],
  ['《归途》全集', '归途', null],
  ['短剧《归途》全80集', '归途', null],
  ['《晚钟》第二季 第十集', '晚钟', 10],
  ['第2集《落日》', '落日', 2],
] as const)('提取 %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    title: series,
    episode,
    fallback: false,
  })
})

it.each([
  ['《星河》第二季第1至12集', 2, 1, 12],
  ['星河 S03E04-06', 3, 4, 6],
  ['《星河》S03E04-06', 3, 4, 6],
  ['《星河》第一集到第三集', null, 1, 3],
] as const)('识别范围 %s', (text, season, episode, episodeEnd) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '星河',
    episode,
    season,
    episodeEnd,
  })
})

it('保留分段和单集名', () => {
  expect(extractVideoTitle({ text: '《听潮》第9集（下）' }).part).toBe('下')
  expect(
    extractVideoTitle({ text: '《听潮》第9集：夜航 #短剧' }).episodeTitle,
  ).toBe('夜航')
})

it.each([
  '',
  '《山》第1、2集',
  '《星》EP 01 和 02',
  '《风》EP12.5',
  '请看第12集',
  '2025-01-01 1080P 4K 第2集',
  '第十三集',
  '《孤舟》共80集',
  '《两人》第0集',
  '《风》第10-3集',
  '《花》第三集 第六集',
  '《雨》《光》第四集',
  'AI短剧 第五集',
  '今天终于看到第5集',
  '纪录片《森林》第1集',
  '《旧城》第十二集哪里看',
  'AI短剧制作教程 第2集',
  'Seedance 2.0 4K 2026.12.24',
  '《烟雨》更新预告 第3集',
  '《烟雨》 第1集和第2集',
  '《1998》4K',
  '《回家》第五集花絮',
])('回退 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    fallback: true,
    title: null,
    series: null,
    episode: null,
  })
})
it('多个视频无法分配集数', () => {
  expect(
    extractVideoTitle({ text: '《听潮》第九集', mediaCount: 2 }).fallback,
  ).toBe(true)
})

const trainingFiles = listSampleFiles('train')
const testFiles = listSampleFiles('test')

for (const file of [
  ...trainingFiles,
  ...listSampleFiles('regression'),
  ...testFiles,
]) {
  it.each(readSamples(file))(`${file} · $text`, row => {
    expect(matchesSample(row, extractVideoTitle(row))).toBe(true)
  })
}

it.each([
  ['《大嫂》第1集\\\n\\\n【点击主页链接下载App更多精彩】', '大嫂', 1, null],
  ['【春归】第十八集至第二十集（前十七集合集见评论区）', '春归', 18, 20],
  ['【春归】第18集 到 第20集 完整版（前17集完整版在下方）', '春归', 18, 20],
  ['《这一集》第5集', '这一集', 5, null],
  ['《第一节》 第九集 #短剧', '第一节', 9, null],
  ['《下载链接》第5集〖点击主页下载APP〗', '下载链接', 5, null],
  ['【孤城】第4集【关注主页获取链接】', '孤城', 4, null],
] as const)('保留实际发布信息 %s', (text, series, episode, episodeEnd) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    fallback: false,
    series,
    episode,
    episodeEnd,
  })
})

it.each([
  '《大嫂》第1集【另一部剧】',
  '【春归】第18集到第20集（第17集）',
  '【春归】第18集到第20集 前17集',
  '【春归】（前17集完整版在下方）',
  '【春归】2026-12-24',
  '《瑜伽》第一节',
  '【点击主页下载App】第1集',
  '《春归》最新1-20+番外3',
])('排除广告、日期和冲突集数 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('新增留出集与默认训练集按账号和已标注剧名隔离', () => {
  const training = trainingFiles.flatMap(readSamples)
  const independent = listSampleFiles('holdout').flatMap(readSamples)
  const heldOut = [...testFiles.flatMap(readSamples), ...independent]
  const texts = new Set(training.map(row => row.text.normalize('NFKC').trim()))
  const accounts = new Set(training.map(account))
  const series = new Set(training.map(row => row.series).filter(Boolean))

  expect(training.length).toBeGreaterThan(0)
  expect(heldOut.length).toBeGreaterThan(0)
  expect(independent.length).toBeGreaterThan(0)

  for (const row of independent) {
    const text = row.text.normalize('NFKC').trim()

    expect(texts.has(text)).toBe(false)
    texts.add(text)
  }

  for (const row of heldOut) {
    expect(accounts.has(account(row))).toBe(false)
    expect(series.has(row.series)).toBe(false)
  }
})

function account(row: object) {
  if (!('source' in row) || typeof row.source !== 'string') {
    throw new Error('帖子缺少来源')
  }

  return new URL(row.source).pathname.split('/')[1]?.toLowerCase() ?? ''
}

it.each([
  '《白塔》第七集《归途》\n往期合集：第1-6集见主页\n【点击链接下载App】',
  '《白塔》EP07\n上集回顾：EP06 https://t.co/abc',
  '《白塔》第7集 EP07\n每天更新两集',
  '《白塔》第七集\n前6集完整版在下方\n《白塔》第7集免费观看',
  '剧名：#白塔 类型：#AI短剧\n第7集 更多精彩见主页',
])('识别带广告或往期引用的发布文案 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '白塔',
    episode: 7,
    episodeEnd: null,
  })
})

it.each([
  '《白塔》第7集 EP08',
  '《白塔》第7集《另一部》第7集',
  '《白塔》第7集《另一部》第8集',
  '《白塔》第7集\n《白塔》第8集',
  '《白塔》EP01–03 EP01–04',
  '《白塔》第1集 观后感',
  '往期回顾：第1-6集见主页',
])('保留冲突和非发布帖的回退 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
