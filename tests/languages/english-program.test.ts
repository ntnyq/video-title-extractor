import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['Episode 5 of last season’s Silver Lake is out now!', 'Silver Lake'],
  ["Episode 5 of this season's “Silver Lake” is out now!", 'Silver Lake'],
  ['Episode 5 of This Season’s Best is live!', 'This Season’s Best'],
  ['Watch Episode 5 of Silver Lake WITH @guest.', 'Silver Lake'],
  ['Watch Episode 5 of Silver Lake with @guest!', 'Silver Lake'],
  [
    'Watch Episode 5 of “Someone to Live with” on YouTube',
    'Someone to Live with',
  ],
  ['Watch Episode 5 of my series #SilverLake with #Jane', 'SilverLake'],
  ['Stream Episode 5 of our #Travel show #SilverLake with #Jane', 'SilverLake'],
  [
    'Watch Episode 5 of Silver Lake, an Atlas+ Original Production, now on YouTube',
    'Silver Lake',
  ],
  ['Watch Episode 5 of “Watch” on YouTube', 'Watch'],
])('从英文节目发布文案中提取剧名 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    episode: 5,
    fallback: false,
  })
})

it.each([
  'That final scene of episode 5 was incredible.',
  'The opening of episode 5 made me cry.',
  'Watch Episode 5 of #Travel #Lake #Jane',
  'You can stream episode 5 of my #Travel show with #Jane',
  'Stream Episode 5 of our #Travel show #SilverLake. Episode 6 is out too.',
])('排除英文剧情评价、缺少剧名和集号冲突的文案 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
