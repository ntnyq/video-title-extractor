import { expect, it } from 'vitest'
import {
  RE_ARCHIVE_ICON_HINT,
  RE_EMOJI_SEPARATED_TITLE,
} from '../../src/constants/archive.ts'
import { normalizeArchivePost } from '../../src/normalize/archive.ts'
import { normalizeFollowups } from '../../src/normalize/followups.ts'
import { normalizePinnedRelease } from '../../src/normalize/pinned.ts'

it('表情符号预筛选与日文标题规则使用相同的分隔符和集号格式', () => {
  const suffix = RE_ARCHIVE_ICON_HINT.source
    .replace(String.raw`\s`, String.raw`\s+`)
    .replace('第', '(?=第')

  expect(RE_EMOJI_SEPARATED_TITLE.source.endsWith(`${suffix})`)).toBe(true)
  expect(RE_ARCHIVE_ICON_HINT.flags).toBe(RE_EMOJI_SEPARATED_TITLE.flags)
})

it.each([
  ['NIGHT E2 #AiDrAmA', '《NIGHT》EP2 #AiDrAmA'],
  ['Ep #2 of Moon, an AI-generated show', '《Moon》EP2 an AI-generated show'],
  ['Episode #4 Episode #5', 'EP4 EP5'],
  ['Episode 5 (FINALE) | Night', '《Night》EP5 '],
  ['THE ROAD Episode III: Episode #4', '《THE ROAD》EP3: EP4'],
  ['Watch THE ROAD on X', 'Watch THE ROAD on X'],
  ['Watch THE ROAD on X e2', 'Watch 《THE ROAD》 on X e2'],
  ['Episode 5 of the season #AI', 'Episode 5 of the season #AI'],
  ['(EP.4/3) ไทย ', '(EP.4/3) ไทย '],
  ['春風 ☀️  第2話「約束」', ' 『春風』第2話「約束」'],
  ['『春風 第2話』', '『春風』第2話'],
  ['旧梦 旧梦1-2有全集从第1集到第2集#第1到2集', '《旧梦》第1-2集全集'],
])('归档预筛选保留匹配顺序和无关编号 %s', (text, expected) => {
  expect(normalizeArchivePost(text)).toBe(expected)
})

it.each([
  ['旧梦〖完結〗〖s2〗', '《旧梦》第2季全集'],
  ['春風 🌸 第2話「約束」', ' 『春風』第2話「約束」'],
  ['第1-3集从第1集到第3集#第1到3集', '第1-3集'],
  ['第1-3集从第1集到第2集#第1到4集', '第1-3集从第1集到第2集#第1到4集'],
  ['《旧梦》3集一次看完从第1集到第3集', '《旧梦》第1-3集一次看完'],
])('按顺序合并归档标题与一致的集号范围 %s', (text, expected) => {
  expect(normalizeArchivePost(text)).toBe(expected)
})

it.each([
  ['。|Night EP2', '。《Night》第2集'],
  ['NIGHT 「第3話:約束」', '《NIGHT》第3集《約束》'],
  ['テレビAIアニメ 第2話', '《テレビ》第2集'],
  ['全3話・第2話公開しました。 Episode 2 〖春風〗', '《春風》第2集'],
  ['第3話公開されました! 明日4話から', '第3話公開されました! 明日から'],
  ['第3話/最終話|EPISODE 3', '第3話'],
])('保留多语言标题并合并重复发布提示 %s', (text, expected) => {
  expect(normalizeFollowups(text)).toBe(expected)
})

it.each([
  ['第2話 第3話予告 第4話', '第2話   第4話'],
  ['Night · EP. 3/3 THE FINALE', '《Night》第3集'],
  ['Night · EP. 2/3 THE FINALE', 'Night · EP. 2/3 THE FINALE'],
  ['Episode 2 of Night is live episode 3 drops tomorrow', '《Night》第2集   '],
  ['《旧梦》第2集 EP3 EPISODE 4 drops tomorrow', '《旧梦》第2集 EP3  '],
  ['〖春風〗 #春 第2話', '#春 『春風』第2話'],
  ['「春風」全3話 先行2話を今日から1日1話公開。 EP.2', '『春風』第2話'],
])('区分置顶帖的当前集号、预告和大结局 %s', (text, expected) => {
  expect(normalizePinnedRelease(text)).toBe(expected)
})
