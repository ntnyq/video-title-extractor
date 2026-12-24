import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['[Winter Bay] EP 03 #AIDrama', 'Winter Bay', 3, null],
  [
    '新发现WINTER BAY EP.1 / AI BL DRAMA https://t.co/foo',
    'WINTER BAY',
    1,
    null,
  ],
  ['冬湾 - Winter Bay – EP04 | AI Short Drama', '冬湾', 4, null],
  [
    '『冬の湾』全12話 本日「第4話〜第6話」公開！ 第4話「雪」 第5話「氷」 第6話「花」',
    '冬の湾',
    4,
    6,
  ],
  ['『冬の湾』第4話・第5話 本日公開！', '冬の湾', 4, 5],
  ['〖AIアニメ〗冬の湾 第7話 本編はこちら https://t.co/foo', '冬の湾', 7, null],
  ['『冬の湾』第5話「雪」 公開中', '冬の湾', 5, null],
  [
    '第6話まで作って、第2話を作り直しました。『冬の湾』新第2話「雪」',
    '冬の湾',
    2,
    null,
  ],
  ['Watch Episode 3 of Winter Bay! #AIseries', 'Winter Bay', 3, null],
] as const)(
  '提取多语言剧名与实际发布范围 %s',
  (text, series, episode, episodeEnd) => {
    expect(extractVideoTitle({ text })).toMatchObject({
      series,
      episode,
      episodeEnd,
    })
  },
)

it.each([
  '『冬の湾』第4話・第6話 公開！',
  '『冬の湾』第4話〜第5話 公開！ 第6話「雪」',
  '『冬の湾』第5話 次回予告',
  '『冬の湾』第5話 リハーサル風景',
  '『冬の湾』第5話「雪」第2部より。',
  '『冬の湾』メインテーマ「雪」 第3話から',
  '《Winter Bay》EP.08 공개에 앞서',
  '《Winter Bay》EP.08 Official Teaser',
  'Season 2, episode 1-8 #AI短剧 #冬湾第三季',
])('排除非正片与冲突范围 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
