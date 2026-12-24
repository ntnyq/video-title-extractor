import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each([
  ...readSamples('training/data/holdout/x-season.jsonl'),
  ...readSamples('training/data/holdout/x-serials.jsonl'),
])('复测跨季发布与多语言连载 $text', sample => {
  const result = extractVideoTitle(sample)

  expect(result.fallback).toBe(sample.series === null)
  expect(matchesSample(sample, result)).toBe(true)
})

it.each(['–', '—', '－'])('只移除集号前的分隔符 %s', delimiter => {
  expect(
    extractVideoTitle({ text: `Night–River ${delimiter} Episode 7` }),
  ).toMatchObject({
    series: 'Night–River',
    episode: 7,
  })
})

it('评论引用的外部集号不归入正文中的关联作品', () => {
  const text =
    '「푸른 강」의 전생 이야기. [여름 바다] 정보·감상 Summer Sea | EP 03 | 출처: @YouTube'

  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('保留直接发布的韩文剧名和编号', () => {
  const text = '여름 바다 - 3화 #여름바다 #AI드라마'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '여름 바다',
    episode: 3,
  })
})

it.each([
  [
    'Watch Night River: The City Season 3 Episode 7, out now!',
    'Night River: The City',
    3,
    7,
  ],
  ['『Sea Season 2 Returns』第3話配信中', 'Sea Season 2 Returns', null, 3],
  ['『海の町 シーズン２』第3話公開中', '海の町', 2, 3],
  ['『海の音 Season 3』全話配信中', '海の音', 3, null],
  ['ついに第4話公開です! #海の音', '海の音', null, 4],
  ['#海の音 〖Stream独占配信中〗 第4話配信中', '海の音', null, 4],
  ['アニメ星の海の第3話先行配信が始まりました', '星の海', null, 3],
  ['『海の音』第3話配信開始しました!', '海の音', null, 3],
  ['『海の音』第3話がStreamで公開されました!', '海の音', null, 3],
] as const)('保留发布语境中的剧名及季集号 %s', (...args) => {
  const [text, series, season, episode] = args

  expect(extractVideoTitle({ text })).toMatchObject({ series, season, episode })
})

it.each([
  'Night River Season 3 Episode 7 scores an IMDb rating of 8/10',
  'Night River Season 3 Episode 7 caused buffering on Stream',
  '『海の音』第3話冒頭10分を先行公開',
  '『海の音』第3話が公開されます!',
  '『海の音』第3話にて、先生役で出演させていただきました!',
  '『海の音』第3話の再放送が決定しました!',
  '『海の音 Season 3』第4期第1話配信中',
])('排除评论、出演、节选、未来安排和跨季冲突 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
