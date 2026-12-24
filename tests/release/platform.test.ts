import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  [
    'Episode 2 just dropped. Watch Moon Lake – Episode 2 only on Stream. Download the app.',
    2,
  ],
  [
    'Episode 3 - Moon Lake Created for the short drama awards. Watch out for episode 4',
    3,
  ],
  [
    'Moon Lake, part 4/8. Part 4 of 8. More episodes on profile. Previous episode: https://example.org',
    4,
  ],
])('保留推广和往期链接前的本集编号 %s', (text, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: 'Moon Lake',
    episode,
  })
})

it.each([
  'Episode 3 just dropped. Watch Moon Lake – Episode 2 only on Stream.',
  'Moon Lake, part 4/8. Part 5 of 8. More episodes on profile.',
  'Moon Lake, part 9/8. More episodes on profile.',
  'Watch from EP1 https://example.org',
  '《南山》才2集就被我刷完了！ #AI短剧',
])('排除冲突编号、起看提示和观后感 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
