import { expect, it } from 'vitest'
import { normalizeAnnouncement } from '../../src/normalize/announcement.ts'
import { normalizeArchivePost } from '../../src/normalize/archive.ts'
import {
  finalizeHeading,
  normalizeTitleReferences,
} from '../../src/normalize/index.ts'
import { normalizePlatformPost } from '../../src/normalize/platform.ts'
import { normalizeReleaseFormat } from '../../src/normalize/release.ts'

it.each([
  ['Watch from EP3', 'Watch from the start'],
  ['Road, Part 2/3 more episodes', '《Road》第2集 more episodes'],
  ['! The Road – Ep. 3 Now on', '! 《The Road》第3集 Now on'],
  ['THE ROAD Episode 3 Episode 4 is coming', '《THE ROAD》第3集 next episode'],
] as const)('处理平台播放提示与后续集号 %s', (text, expected) => {
  expect(normalizePlatformPost(text)).toBe(expected)
})

it.each([
  ['AI短剧 旧梦 全集放送', 'AI短剧《旧梦》 全集放送'],
  ['「春风」双更模式 第1集', ' 双更模式 第1集'],
  ['! Night - episode 3 is now live', '! 《Night》EP3 is now live'],
  [
    '! Night EP2 Follow us for more free episodes',
    '! 《Night》EP2 Follow us for more free episodes',
  ],
  ['[AI DRAMA] NIGHT - 밤| EP.2 #NIGHT', '《NIGHT》EP.2 #NIGHT'],
  ['《剧》EP3 Episode 4 tomorrow', '《剧》EP3  '],
  ['Episode 3 of Night is here', '《Night》EP3 is here'],
] as const)('处理发布公告与播出计划 %s', (text, expected) => {
  expect(normalizeAnnouncement(text)).toBe(expected)
})

it.each([
  ['《回家》3集全集', '《回家》全集'],
  ['第1-2集从第1集到第2集', '第1-2集'],
  ['第1-2集#第1到2集', '第1-2集'],
  ['NIGHT e2 #AIseries', '《NIGHT》EP2 #AIseries'],
  ['The Road. Episode 3 is free', ' 《The Road》EP3 is free'],
  ['Watch THE ROAD on X EP4', 'Watch 《THE ROAD》 on X EP4'],
  ['Ep 2 of Blue, our new', '《Blue》EP2 our new'],
  ['Episode #4', 'EP4'],
  ['Episode 5 | Night', '《Night》EP5 '],
  ['THE ROAD Episode IV:', '《THE ROAD》EP4:'],
  ['ไทย SS2 EP3', '《ไทย》S2E3'],
  ['SS2 EP3 A #ไทย', '《ไทย》S2E3 A '],
  ['(EP2/3) ไทย ', '《ไทย》EP2 '],
] as const)('处理归档编号与重复范围 %s', (text, expected) => {
  expect(normalizeArchivePost(text)).toBe(expected)
})

it.each([
  ['《长安》同作者改编《长安》里', '同作者改编作品里'],
  ['2集+加长,加长片段完整版', '2集+加长,加长内容完整版'],
  ['〖山河〗短剧《山河》', '《山河》'],
  ['来自「山河」的故事', ' 的故事'],
  ['「点击主页下载」', ' '],
  ['山河》第3集 #山河', '《山河》第3集 #山河'],
  ['山河》第3集 #春风', '山河》第3集 #春风'],
] as const)('处理剧名引用与话题确认 %s', (text, expected) => {
  expect(normalizeTitleReferences(text)).toBe(expected)
})

it.each([
  ['🚀明月🚀第1集', '《明月》第1集'],
  ['1到3集都齐了《长安》', '《长安》1到3集'],
  ['#风筝 / 独家原创 / EP4', '《风筝》EP4'],
] as const)('处理特殊发布格式 %s', (text, expected) => {
  expect(normalizeReleaseFormat(text)).toBe(expected)
})

it.each([
  ['劇名:明月 E02|第2集', '《明月》EP02第2集'],
  ['〖漫画〗全集 FULL - 春天💝', '《春天》全集 '],
  ['《长安》〖大結局〗', '《长安》 '],
  ['剧名:#边城 类型:', '《边城》 类型:'],
  ['《明月 E02》', '《明月》EP02'],
  ['《山河》12|短剧', '《山河》第12集|短剧'],
  ['《明月》02今夜 #AI漫剧', '《明月》第02集今夜 #AI漫剧'],
  ['假日春节特辑第3集——《远方》', ' 《假日》第3集《远方》'],
] as const)('处理版本标记与剧名字段 %s', (text, expected) => {
  expect(finalizeHeading(text)).toBe(expected)
})
