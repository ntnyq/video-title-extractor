import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['『星の旅』全12話 第4話「夜明け」', '星の旅', 4],
  [
    'River Road is now live! #RiverRoad Watch the full series at https://example.com',
    'River Road',
    null,
  ],
  [
    '《归舟》远航的少年终于回到故乡。村里早已变了模样 #星海短剧 #原创 #星海漫剧',
    '归舟',
    null,
  ],
  ['《Just Dropped》EP6', 'Just Dropped', 6],
] as const)('识别发布标题 %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    episode,
    fallback: false,
  })
})

it('区分英文单集标题、剧名和频道署名', () => {
  const text = '#WebSeries Episode 7: Last Stop | River Road | North Studios'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: 'River Road',
    episode: 7,
    episodeTitle: 'Last Stop',
  })
})

it.each([
  'We just released Episode 8',
  "I've uploaded EP4",
  '@studio just dropped episode 5',
  '#ShortDrama Episode 9',
  'River Road is live! #RiverRoads Watch the full show',
  'River Road is live! #RiverRoad Watch the trailer',
  '《归舟》推荐给大家。看完后很感动 #星海短剧 #星海漫剧',
  '《归舟》少年终于回到故乡。村里早已变了模样 #星海短剧 #远山漫剧',
  '『星の旅』全12話 第4話 『夜の海』第5話',
])('拒绝缺少剧名、发布依据或集数冲突的文案 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
