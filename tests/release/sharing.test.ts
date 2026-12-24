import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { normalizeSharedPost } from '../../src/normalize/sharing.ts'

it.each([
  ['云舟eP-7加更 #云舟', '《云舟》EP7加更 #云舟'],
  ['MOON BAY 달빛 EP.3 #MOONBAY #달빛', ' 《MOON BAY》EP.3 #MOONBAY #달빛'],
  ['云舟EP-7加更 #星河', '云舟EP-7加更 #星河'],
  ['云舟EP7 #云舟', '云舟EP7 #云舟'],
])('按集号标记和匹配的标签确认剧名 %s', (text, expected) => {
  expect(normalizeSharedPost(text)).toBe(expected)
})

it.each([
  ['[云舟]第五集 #AI短片', { series: '云舟', episode: 5 }],
  ['本周连载 〖云舟第六集〗#AI动画', { series: '云舟', episode: 6 }],
  ['《云舟》EP02_下集 主页下载', { series: '云舟', episode: 2, part: '下' }],
  [
    '《云舟》EP.08《夜渡》 #AI短剧',
    { series: '云舟', episode: 8, episodeTitle: '夜渡' },
  ],
  [
    '《云舟》第二季 EP06 主页看往期 #云舟 #第二季 #EP06',
    { series: '云舟', episode: 6, season: 2 },
  ],
  ['云舟EP-7加更 #云舟 #AI短剧', { series: '云舟', episode: 7 }],
  [
    'Created the AI series “Moon Bay” Ep 3 #AIDrama',
    { series: 'Moon Bay', episode: 3 },
  ],
  ['《云舟》EP3 杀青宴上的秘密 #AI短剧', { series: '云舟', episode: 3 }],
] as const)('区分分享文案中的剧名和附注 %s', (text, expected) => {
  expect(extractVideoTitle({ text })).toMatchObject(expected)
})

it.each([
  '《云舟》第二季 EP06 #第三季 #EP06',
  '《云舟》EP02《夜渡》EP03',
  '《云舟》EP03 Highlights 1/2 Watch all episodes',
  '《云舟》Special EP.1',
  '《云舟》EP.2 외전',
  '《云舟》EP.2 已杀青，敬请期待',
  '『夜の船』第3話 鋭意制作中',
])('排除冲突季号、精选片段和制作通知 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
