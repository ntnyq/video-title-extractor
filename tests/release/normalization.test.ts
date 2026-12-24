import { expect, it } from 'vitest'
import { normalizeFollowups } from '../../src/normalize/followups.ts'
import { normalizePostHeading } from '../../src/normalize/index.ts'
import { normalizePostText } from '../../src/normalize/post.ts'

it.each([
  ['第3集 云舟 🎬', '《云舟》第3集 '],
  ['〈달빛〉 2화 공개', '《달빛》第2集 공개'],
  ['成功2回の記録', '成功の記録'],
  ['第3話 第2話は引用元', '第3話 往期'],
  ['第3集 ep4 drops tomorrow', '第3集 next release'],
  ['第3集 第4集', '第3集 第4集'],
])('保留多语言发布和后续集数提示的处理顺序 %s', (text, expected) => {
  expect(normalizeFollowups(text)).toBe(expected)
})

it.each([
  ['回顾 EP2', '往期'],
  ['往期链接: EP1-2', '往期'],
  ['想看完整版的评论区扣1', ' '],
  ['上一回', ' '],
  ['短剧 第3節', '短剧 第3集'],
  ['短剧 第3节', '短剧 第3集'],
  ['EP3 EP4', 'EP3 EP4'],
])('处理省略中文集号的引用和分节编号 %s', (text, expected) => {
  expect(normalizePostText(text)).toBe(expected)
})

it.each([
  ['EP3加长版搭配10分钟特别篇', 'EP3加长版附加内容'],
  ['云舟 ſ2 EP3', '《云舟》S2E3'],
  [
    'Moon Bay is live watch the full show #MoonBay',
    '《Moon Bay》全集 is live watch the full show #MoonBay',
  ],
  [
    'Moon Bay is live watch the full show #Sky',
    'Moon Bay is live watch the full show #Sky',
  ],
  [
    'MOON BAY 🎬 I just completed Episode 4 of my show',
    '《MOON BAY 》EP4  show',
  ],
  ['"Sky" | Capítulo 3', '《Sky》EP3'],
  ['蓝天 - The Sky — EP5', '《蓝天》EP5'],
  ['春,夏 EP3', '《春,夏》EP3'],
  ['雨夜5集高清全集', '《雨夜》全集'],
  ['Moon Bay · EP. 7/7 THE FINALE', '《Moon Bay》第7集'],
  ['🎙️ episode5: Moon Bay', ' episode5: Moon Bay'],
  ['[Moon Bay] EP3', '《Moon Bay》EP3'],
  [
    'EP3: Last Train | Moon Bay | Silver Studios',
    '《Moon Bay》EP3《Last Train》 Silver Studios',
  ],
  ['《云舟|第3集 夜渡》', '《云舟》第3集《夜渡》'],
  ['MOON BAY — Épisode 4', '《MOON BAY》EP4'],
  ['云舟》第3集 #云舟', '《云舟》第3集 #云舟'],
  ['云舟》第3集 #别名', '云舟》第3集 #别名'],
  ['MOON BAY EP3 is OUT NOW', ' 《MOON BAY》EP3 '],
  ['EP2 of "Blue Moon" is live', '《Blue Moon》第2集 is live'],
  ['AI短剧:云舟 1-3合集', '《云舟》1-3集合集'],
  ['駅では1話5分の物語', '駅では毎話数分の物語'],
])('多语言预筛选保留标题边界、空白和集号 %s', (text, expected) => {
  expect(normalizePostHeading(text)).toBe(expected)
})
