import { expect, it } from 'vitest'
import { isExcludedBody, parseTitleContext } from '../../src/extract/context.ts'
import { extractVideoTitle } from '../../src/index.ts'
import { cleanPostText } from '../../src/utils/text.ts'

it.each([
  ['  《长安》 第三集  ', '《长安》 第三集'],
  [' ＡＢＣ＠user_1 第３集 ＨＴＴＰＳ：／／x.com/a ', 'ABC 第3集'],
  ['甲\u200B乙\u200C丙\u200D丁\uFEFF戊', '甲乙丙丁戊'],
  [' @中文 @abc_1长安 / @ https:// ', '@中文 长安 / @ https://'],
  ['《长安》第3集 回顾：第1集 https://a.co/1', '《长安》第3集'],
  ['《长安》EP3 往期: EP1 X.COM/a/status/1', '《长安》EP3'],
  ['《长安》第3集 回顾：第4集 https://a.co/4', '《长安》第3集 回顾:第4集'],
])('按规范化、往期链接、账号与不可见字符的顺序清理 %s', (text, expected) => {
  expect(cleanPostText(text)).toBe(expected)
})

it.each([
  ['◆第3集Part-2', true],
  ['◆第3話PART 2', true],
  ['◆第3回part2', true],
  ['◆第三集 Apart 2', false],
  ['◆第三集 新Part2', false],
  ['감상평 EP2 출처:', true],
  ['감상평 EP2', false],
])('按分段边界和韩文出处判断 %s', (body, expected) => {
  expect(isExcludedBody(body)).toBe(expected)
})

it.each([
  '《预告片》第三集',
  '《长安》全集',
  '《长安》短剧 https://a.co/全片🔗https://b.co/',
  'THE NIGHT Episode IV: A Long Road',
  '《长安》１２ #短剧',
])('保留可能含有集号或全集标记的文案 %s', text => {
  expect(parseTitleContext(text)).toBeDefined()
})

it('清理后缺少发布信息时保留无候选回退原因', () => {
  const result = extractVideoTitle({
    text: '《长安》 @user12 https://a.co/EP3',
  })

  expect(result).toMatchObject({
    fallback: true,
    confidence: 0,
    reason: 'no-candidate',
  })
})
