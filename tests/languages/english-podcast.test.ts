import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  'Episode 4 of City Voices “Lost Time” is out now.',
  'Watch Episode 4 of City Voices “Lost Time” on YouTube',
  'Episode 4 of City Voices “Lost Time”, featuring Ana, is live.',
])('区分节目名与单集标题 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: 'City Voices',
    episode: 4,
    episodeTitle: 'Lost Time',
  })
})

it.each([
  ['Watch Episode 4 of the 2nd Act 🎧✨', '2nd Act'],
  ['Episode 4 of 5 on 5 is out now', '5 on 5'],
  ['Episode 4 of In 3/4 Time is out now', 'In 3/4 Time'],
  ['Episode 4 of The Podcast “Under Glass” is out now.', 'Under Glass'],
  ['Episode 4 of City Voices is live now. Join us next Friday.', 'City Voices'],
])('保留数字节目名和已发布的节目 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 4 })
})

it.each([
  'Episode 4 of 12/03/2025 Recap is out now',
  'Rewatching Season 3, Episode 4 of City Voices',
  'Costume appreciation for Season 3, Episode 4',
  'Episode 4 of City Voices is live this Friday at noon',
  'Episode 4 of “Under Glass” is live next weekend',
])('排除日期、带季号的评论和直播排期 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
