import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  '《夜航》第三集，正式上线。前两集连播，第一集免费观看中。#AI短剧',
  '《夜航》第3集已上线，第2集免费试看 https://t.co/demo',
  '《夜航》第三集上线，第一集免费开放，第二集免费观看。',
])('保留明确上线的单集 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '夜航',
    episode: 3,
    episodeEnd: null,
  })
})

it.each([
  '《夜航》第三集上线，第四集免费观看。',
  '《夜航》第三集上线，第一集也已上线。',
  '《夜航》第三集上线，第1-2集免费观看。',
  '《夜航》第三集上线，第一集免费观看。第4集',
  '《夜航》第三集，第一集免费观看。',
  '谁懂，第一集她就认出了失散的弟弟。#AI短剧',
])('保留集号冲突或观后感的回退结果 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
