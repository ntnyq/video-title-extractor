import { expect, it } from 'vitest'
import { findBareEpisode, findEpisodeInfo } from '../../src/extract/episode.ts'
import { normalizePostHeading } from '../../src/normalize/index.ts'
import { markProgramTitle } from '../../src/normalize/program.ts'

it('话题后的集号保留原文位置和空白，连续调用互不影响', () => {
  const tag = '#𠮷野🎬'
  const text = `${tag}  03 故事`

  for (const input of [text, '#云  03 故事', text]) {
    const match = findBareEpisode(input)

    expect(match?.index).toBe(input.indexOf('  03'))
    expect(match?.input).toBe(input)
    expect(match?.[0]).toBe('  03')
    expect(match?.[1]).toBe('03')
  }
})

it.each([
  '前缀 #风云 01 故事',
  '#风云#星河 01 故事',
  '#风云 剧情 01 故事',
  '#风云 10 故事',
])('只在开头话题的末尾匹配带前导零的集号 %s', text => {
  expect(findBareEpisode(text)).toBeNull()
})

it('开头话题后的编号不匹配时仍识别末尾集号', () => {
  expect(findBareEpisode('#风云 剧情 12 #AI短剧')?.[1]).toBe('12')
})

it('移除总集数和季号后保留集数范围和标记位置', () => {
  const info = findEpisodeInfo('共12集 第二季 ◆ 第4-5集', false)

  expect(info?.episodeNumbers).toStrictEqual({
    season: 2,
    episode: 4,
    episodeEnd: 5,
  })
  expect(info?.episodeText).toBe('◆ 第4-5集')
  expect(info?.episodeMarker?.index).toBe(2)
})

it.each(['◆ 第2季 S2E3', '第1季 ◆ 第2季 第3集', '第1季 第1季 第3集'])(
  '保留不同格式和重复季号的冲突判断 %s',
  text => {
    expect(findEpisodeInfo(text, false)).toBeUndefined()
  },
)

it.each([
  ['🎬Blue River: Episode 5', '《Blue River》EP5'],
  ['🎬 Moon and Sea. Episode 1 is free.', '《Moon and Sea》EP1 is free.'],
  [
    '🎬 Blue River EP4 Follow us for more free episodes.',
    '🎬 《Blue River》EP4 Follow us for more free episodes.',
  ],
  ['。|MOON BAY EP4', '。《MOON BAY》第4集'],
  ['MOON BAY : Episode 3 Follow for Episode 4', '《MOON BAY》 Episode 3'],
  ['🎬 달빛 (eng sub) EP.3', '《달빛》 EP.3'],
  ['《冬 シーズン2》第3話', '《冬》第2季第3話'],
  ['《Moon S2》EP3', '《Moon》第2季EP3'],
  ['《海 第2シリーズ》第四話', '《海》第2季第四話'],
  ['远山新春特辑第1集—《云》', '《远山》第1集《云》'],
  ['Season 1, episode 2-3 #AI短剧 #风云第一季', '《风云》第1季第2-3集'],
  ['第3集 Missed Episode 2: What? Catch up', '第3集 Missed: What? Catch up'],
])('多语言标题按原顺序规范化 %s', (text, expected) => {
  expect(markProgramTitle(normalizePostHeading(text)).trim()).toBe(expected)
})

it('连续扫描冲突、未命中和重复集号时保留首个匹配位置', () => {
  for (const text of [
    '◆ 2話 第3集',
    '◆ 手记',
    '◆ Episode notes',
    '◆ 第2话和第3话',
  ]) {
    expect(findEpisodeInfo(text, false)).toBeUndefined()

    const info = findEpisodeInfo('◆ 2話 第2集', false)

    expect(info?.episodeMarker?.index).toBe(2)
    expect(info?.episodeMarker?.[0]).toBe('2話')
    expect(info?.episodeNumbers.episode).toBe(2)
  }
})

it.each([
  ['◆ 第二回', 2],
  ['◆ 第三话', 3],
  ['◆ s2 E7', 7],
  ['◆ eP. 4', 4],
  ['◆ 04 #AI短剧', 4],
  ['◆ 1-3', 1],
])('集号预筛选保留显式和补全后的编号 %s', (text, episode) => {
  expect(findEpisodeInfo(text, false)?.episodeNumbers.episode).toBe(episode)
})

it('没有显式集号时保留全集标记，先出现的中文集号阻止后续英文标题改写', () => {
  expect(findEpisodeInfo('◆ 完结', true)?.episodeNumbers.episode).toBeNull()
  const text = '第2集 Moon Bay Episode 4'

  expect(markProgramTitle(text)).toBe(text)
})
