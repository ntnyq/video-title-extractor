import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each(
  ['train', 'regression', 'holdout'].flatMap(group =>
    readSamples(`training/data/${group}/x-serial-ai.jsonl`),
  ),
)('识别 AI 短剧的发布、角色图与推广文案 $text', sample => {
  expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
})

it.each([
  '第一集 https://t.co/demo1 第二集 https://t.co/demo2',
  '第一集 x.com/story/sta… 第二集 x.com/story/sta…',
  '第2集 x.com/story/st… 第1集 x.com/story/…',
])('保留逐集链接前的单数字集号 %s', links => {
  const text = `江南旧事 3 #AI短剧 往期：${links}`

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '江南旧事',
    episode: 3,
  })
})

it('保留未来集号与当集的冲突', () => {
  const text =
    '江南旧事 3 #AI短剧 第2集 https://t.co/demo2 第4集 https://t.co/demo4'

  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  ['AI漫劇《遠山》｜初次相遇 ０７ 🌙 #漫劇', '遠山', 7, '初次相遇'],
  ['《江南旧事》 | 雨夜来客 12 #AI短剧', '江南旧事', 12, '雨夜来客'],
  ['江南旧事 08 — 雨夜来客 #AI漫剧', '江南旧事', 8, '雨夜来客'],
  ['遠山 15-初次相遇 #ai短劇', '遠山', 15, '初次相遇'],
] as const)(
  '分离两位集号与单集标题 %s',
  (text, series, episode, episodeTitle) => {
    expect(extractVideoTitle({ text })).toMatchObject({
      series,
      episode,
      episodeTitle,
    })
  },
)

it.each([
  '江南旧事 00-雨夜来客 #AI短剧',
  '江南旧事 08-12月排期 #AI短剧',
  '江南旧事 08-下集预告 #AI短剧',
  'AI短劇《遠山》| 幕後花絮 07 🎬 #AI短劇',
  '江南旧事 08-雨夜来客 #AI短剧 第9集',
  '江南旧事 08-第九集 #AI短剧',
  'AI短剧《江南旧事》| 第九集 08 🎬 #AI短剧',
  '江南旧事 08-雨夜来客 #摄影',
  'AI短剧《江南旧事》| 雨夜来客 08分钟 #AI短剧',
])('排除无效集号、日期、宣传内容和不明确的编号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  '长安夜雨 03-故人归来 #AI短剧',
  'AI短剧 《长安夜雨》| 故人归来 03 #AI短剧',
])('区分副标题旁的当集编号和链接中的集号 %s', heading => {
  const text = `${heading} 第2集 https://t.co/demo2`

  expect(
    extractVideoTitle({ text: `${text} 第1集 https://t.co/demo1` }),
  ).toMatchObject({
    series: '长安夜雨',
    episode: 3,
  })
  expect(
    extractVideoTitle({ text: `${text} 第4集 https://t.co/demo4` }).fallback,
  ).toBe(true)
})

it.each(
  ['train', 'regression'].flatMap(group =>
    readSamples(`training/data/${group}/x-subtitles.jsonl`),
  ),
)('区分当集发布、附赠特别篇与推广文案 $text', sample => {
  expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
})

it.each([
  '《长安夜雨》S2 EP5 特别篇',
  '《长安夜雨》S2 EP5 正式更新 EP6加长版搭配25分钟特别篇',
])('保留独立特别篇和集号冲突 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(['《风声》3 旧事重提 #AI短剧', '《风声》03旧事重提 #AI漫剧'])(
  '清理逐集链接前读取剧名后的当集编号 %s',
  heading => {
    const text = `${heading} 第1集 https://t.co/demo1`

    expect(
      extractVideoTitle({ text: `${text} 第2集 https://t.co/demo2` }),
    ).toMatchObject({
      series: '风声',
      episode: 3,
    })
    expect(
      extractVideoTitle({ text: `${text} 第4集 https://t.co/demo4` }).fallback,
    ).toBe(true)
  },
)

it.each([
  '《风声》10分钟完整版 #AI短剧',
  '《风声》10万播放 #AI短剧',
  '《风声》10 月首播 #AI剧',
])('排除时长、播放量和日期中的数字 %s', text => {
  expect(extractVideoTitle({ text }).episode).toBeNull()
})

it('保留题材标签后的剧名', () => {
  const text = '〖AI古风BL双男主漫剧〗《风声》第三集'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '风声',
    episode: 3,
  })
})

it.each(
  ['train', 'regression'].flatMap(group =>
    readSamples(`training/data/${group}/x-compact.jsonl`),
  ),
)('识别紧随剧名的集号、连发区间和无标题文案 $text', sample => {
  expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
})

it('保留缩略链接中晚于当集的集号', () => {
  const text =
    '《风声》3 旧事重提 #AI短剧 第1集 x.com/story/sta… 第4集 x.com/story/sta…'

  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-ai-drama.jsonl'))(
  '复测中文短剧的版本说明、更新状态和集号范围 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  '雾中来信 第六集【全剧更新】',
  '#雾中来信 EP06 〖未刪減版〗',
  '雾中来信 第6集【高清版】',
  '雾中来信 第6集〖更新至第6集〗',
])('保留说明前的剧名 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '雾中来信',
    episode: 6,
  })
})

it.each(['雾中来信3-12 完整版 #短剧', '雾中来信03~12 全集 #AI漫剧'])(
  '识别紧接剧名的无单位集号范围 %s',
  text => {
    expect(extractVideoTitle({ text })).toMatchObject({
      series: '雾中来信',
      episode: 3,
      episodeEnd: 12,
    })
  },
)

it.each([
  '雾中来信12-3 完整版 #短剧',
  '雾中来信3-12月排期 #短剧',
  '决赛比分 3-12 完整版 #短剧',
  '决赛比分3-12 完整版 #短剧',
  '雾中来信 第6集〖更新至第7集〗',
  '雾中来信3-12 完整版 #短剧 第13集',
  '雾中来信3-12 预告 #短剧',
])('排除倒序、日期、比分、集号冲突和预告 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('保留剧名和单集标题中的版本用语', () => {
  expect(extractVideoTitle({ text: '【高清版】第六集' }).series).toBe('高清版')
  expect(
    extractVideoTitle({ text: '《雾中来信》第六集《未删减版》' }).episodeTitle,
  ).toBe('未删减版')
})

it('按 NFKC 核对预期剧名，保留标点和集号校验', () => {
  const sample = { text: '《迷城：回声》EP6', series: '迷城：回声', episode: 6 }
  const prediction = extractVideoTitle(sample)

  expect(prediction.series).toBe('迷城:回声')
  expect(matchesSample(sample, prediction)).toBe(true)
  expect(matchesSample(sample, { ...prediction, series: '迷城回声' })).toBe(
    false,
  )
  expect(matchesSample(sample, { ...prediction, episode: 7 })).toBe(false)
})
