import { expect, it } from 'vitest'
import * as announcement from '../../src/constants/announcement.ts'
import * as archive from '../../src/constants/archive.ts'
import * as bilingual from '../../src/constants/bilingual.ts'
import * as chinese from '../../src/constants/chinese.ts'
import * as collection from '../../src/constants/collection.ts'
import {
  MAX_SERIES_LENGTH,
  MAX_TITLE_CODE_POINTS,
} from '../../src/constants/config.ts'
import * as contextPatterns from '../../src/constants/context.ts'
import * as english from '../../src/constants/english.ts'
import * as episode from '../../src/constants/episode.ts'
import * as followups from '../../src/constants/followups.ts'
import * as japanese from '../../src/constants/japanese.ts'
import * as korean from '../../src/constants/korean.ts'
import {
  MIN_NGRAM_LENGTH,
  RE_CHARACTER_NGRAM_RUN,
} from '../../src/constants/ngrams.ts'
import * as pinned from '../../src/constants/pinned.ts'
import * as platform from '../../src/constants/platform.ts'
import * as post from '../../src/constants/post.ts'
import * as release from '../../src/constants/release.ts'
import * as serial from '../../src/constants/serial.ts'
import * as series from '../../src/constants/series.ts'
import * as sharing from '../../src/constants/sharing.ts'

it.each([
  announcement.RE_EPISODE_OF_ANNOUNCEMENT,
  announcement.RE_EPISODE_TOTAL_HEADING,
  announcement.RE_FREE_EPISODE_ANNOUNCEMENT,
  announcement.RE_QUOTED_EPISODE_ANNOUNCEMENT,
  archive.RE_TAGGED_AI_EPISODE,
  english.RE_BRACKETED_ENGLISH_TITLE,
  english.RE_BRACKETED_EP_CODE,
  english.RE_CREATOR_COMPLETION_HEADING,
  english.RE_LIVE_PREMIERE_TITLE,
  platform.RE_CREDITED_EPISODE_TITLE,
  platform.RE_EXCLUSIVE_PLATFORM_TITLE,
  platform.RE_PLATFORM_RELEASE_HEADING,
  platform.RE_UPPERCASE_EPISODE_OF,
  platform.RE_UPPERCASE_EPISODE_TITLE,
])('英文标题单独匹配的首字符计入长度上限 %s', pattern => {
  expect(pattern.source).toContain(`,${MAX_SERIES_LENGTH - 1}}`)
})

it.each([
  bilingual.RE_DASH_TRANSLATED_TITLE,
  bilingual.RE_DRAMA_PIPE_TITLE,
  english.RE_AI_BL_RELEASE_TITLE,
  platform.RE_ICON_EPISODE_TITLE,
  release.RE_EPISODE_PART_FRACTION,
  serial.RE_ICON_SERIAL_EPISODE,
])('英文标题整体匹配时使用完整长度上限 %s', pattern => {
  expect(pattern.source).toContain(`{2,${MAX_SERIES_LENGTH}}`)
})

it.each([
  archive.RE_QUOTED_ARCHIVE_EPISODE,
  bilingual.RE_BRACKETED_HANGUL_TITLE,
  chinese.RE_DRAMA_ARC,
  chinese.RE_ENCLOSED_TAG_EPISODE,
  chinese.RE_SERIES_UPDATE_EPISODE,
  chinese.RE_UNCUT_SERIES_TAG,
  chinese.RE_ENCLOSED_DRAMA_EPISODE,
  chinese.RE_DRAMA_EDITION_HEADING,
  chinese.RE_DRAMA_STORY_UPDATE,
  chinese.RE_TAG_PREFIXED_DRAMA,
  chinese.RE_DRAMA_RANGE_HEADING,
  chinese.RE_NUMBERED_DRAMA_PART,
  chinese.RE_PROFILE_SEQUEL_TAG,
  chinese.RE_RECOMMENDED_DRAMA,
  chinese.RE_SEASON_TAG_EPISODE,
  chinese.RE_SUBTITLE_BEFORE_EPISODE,
  chinese.RE_TAGGED_LINK_EPISODE,
  collection.RE_TAGGED_DRAMA_COLLECTION,
  sharing.RE_DASHED_BRACKETED_EPISODE,
  collection.RE_DRAMA_COLLECTION,
  followups.RE_KOREAN_RELEASE_HEADING,
  followups.RE_WATCH_AFTER_EPISODE_TOTAL,
  japanese.RE_AI_GENRE_TITLE,
  japanese.RE_POSSESSIVE_ANIME_TITLE,
  japanese.RE_SHORT_SERIES_TITLE,
  korean.RE_DASHED_KOREAN_EPISODE,
  korean.RE_SUBTITLED_KOREAN_TITLE,
  pinned.RE_ART_STYLE_EPISODE,
  pinned.RE_EPISODE_OF_LIVE_TITLE,
  post.RE_REPEATED_DRAMA_TITLE,
  release.RE_REPEATED_SEASON_RELEASE,
  release.RE_TAG_CONFIRMED_EPISODE,
  serial.RE_BRACKETED_SERIAL_EPISODE,
  serial.RE_CURLY_QUOTED_SERIAL,
  serial.RE_JAPANESE_SHORT_DRAMA_TITLE,
  serial.RE_QUOTED_SERIES_EPISODE,
  serial.RE_SPANISH_EPISODE,
  series.RE_EMOJI_FRAMED_TITLE,
  series.RE_MISSING_OPENING_TITLE_MARK,
  series.RE_TRANSLATED_EP_HEADING,
  sharing.RE_BRACKETED_DRAMA_EPISODE,
  sharing.RE_ENGLISH_KOREAN_TITLE,
  sharing.RE_HYPHENATED_EPISODE_UPDATE,
  sharing.RE_SQUARE_BRACKETED_DRAMA,
])('标题量词按 Unicode 码点限制长度 %s', pattern => {
  expect(pattern.unicode).toBe(true)
  expect(pattern.source).toContain(`,${MAX_TITLE_CODE_POINTS}}`)
})

it.each([
  chinese.RE_PARENTHESIZED_DRAMA,
  serial.RE_DASHED_LATIN_TITLE,
  serial.RE_SERIAL_SEASON_CODE,
])('首字符占用一个码点 %s', pattern => {
  expect(pattern.source).toContain(`{1,${MAX_TITLE_CODE_POINTS - 1}}`)
})

it('频道标题中的单集名和系列名分别计入首字符', () => {
  const suffix = `{0,${MAX_TITLE_CODE_POINTS - 1}}?`

  expect(english.RE_CHANNEL_EPISODE_HEADING.source.split(suffix)).toHaveLength(
    3,
  )
})

it.each([
  [sharing.RE_DASHED_BRACKETED_EPISODE, 1],
  [chinese.RE_DRAMA_EDITION_HEADING, 1],
  [chinese.RE_DRAMA_INSTALLMENT, 1],
  [chinese.RE_DRAMA_ARC, 1],
  [chinese.RE_PARENTHESIZED_DRAMA, 1],
  [chinese.RE_ENCLOSED_DRAMA_EPISODE, 1],
  [chinese.RE_DRAMA_STORY_UPDATE, 1],
  [contextPatterns.RE_NUMBERED_WATCH_PROMPT, 1],
  [episode.RE_EPISODE, 2],
  [episode.RE_SEASON, 1],
  [episode.RE_NAMED_SEASON, 2],
] as const)('季数和集数的序数片段与定义一致 %s', (pattern, count) => {
  expect(pattern.source.split(episode.ORDINAL_PATTERN)).toHaveLength(count + 1)
})

it('首次匹配与全局匹配使用相同的集数规则', () => {
  expect(chinese.RE_FIRST_DRAMA_INSTALLMENT.source).toBe(
    chinese.RE_DRAMA_INSTALLMENT.source,
  )
  expect(chinese.RE_FIRST_DRAMA_INSTALLMENT.global).toBe(false)
  expect(episode.RE_FIRST_EPISODE.source).toBe(episode.RE_EPISODE.source)
  expect(episode.RE_FIRST_EPISODE.flags).toBe('i')
  expect(episode.RE_EPISODE.flags).toBe('gi')
})

it.each([
  ['第十二集至第十三集', '第十二集至第十三集'],
  [' 共20集 第3集', '第3集'],
  [' ( 共20集 ) S2E3-4', 'S2E3-4'],
])('标题后的总集数不改变集数捕获组 %s', (suffix, marker) => {
  const match = episode.RE_NUMBERED_TITLE_SUFFIX.exec(suffix)

  expect(match?.[0]).toBe(suffix)
  expect(match?.slice(1)).toStrictEqual(
    episode.RE_FIRST_EPISODE.exec(marker)?.slice(1),
  )
})

it.each([episode.RE_LINKED_EPISODE, episode.RE_EPISODE_HEADING])(
  '链接和标题使用相同的集数范围 %s',
  pattern => {
    const ordinal = episode.ORDINAL_PATTERN.replace('0-9', '\\d')

    expect(pattern.source).toContain(ordinal)
    expect(pattern.source).toContain(`\\d{1,${episode.MAX_EPISODE_DIGITS}}`)
  },
)

it.each([
  chinese.RE_TAG_PREFIXED_DRAMA,
  chinese.RE_ENCLOSED_TAG_EPISODE,
  chinese.RE_SERIES_UPDATE_EPISODE,
  collection.RE_TAGGED_DRAMA_COLLECTION,
  chinese.RE_PAIRED_DRAMA_EPISODES,
  episode.RE_ARABIC_DIGITS,
  episode.RE_CHINESE_DIGITS,
  series.RE_TRANSLATED_EP_HEADING,
  sharing.RE_HYPHENATED_EPISODE_UPDATE,
])('集数位数符合数字解析上限 %s', pattern => {
  expect(pattern.source).toContain(`{1,${episode.MAX_EPISODE_DIGITS}}`)
})

it.each([
  chinese.RE_NUMBERED_DRAMA_PART,
  episode.RE_BARE_EPISODE,
  post.RE_DRAMA_PIPE_NUMBER,
  release.RE_ATTACHED_EPISODE_NUMBER,
  release.RE_EXTENDED_RELEASE_NUMBER,
  release.RE_REGIONAL_EDITION_NUMBER,
  release.RE_SEPARATED_EPISODE_NUMBER,
  release.RE_TAGGED_COLLECTION_NUMBER,
  release.RE_TV_EDITION_NUMBER,
  release.RE_UNLABELED_RELEASE_NUMBER,
])('无集数单位的编号遵循独立位数上限 %s', pattern => {
  expect(pattern.source).toContain(`,${episode.MAX_BARE_EPISODE_DIGITS}}`)
})

it('区间两端使用相同的位数限制，非零首位计入总位数', () => {
  const bare = `\\d{1,${episode.MAX_BARE_EPISODE_DIGITS}}`
  const digits = `\\d{1,${episode.MAX_EPISODE_DIGITS}}`

  expect(chinese.RE_DRAMA_RANGE_HEADING.source.split(bare)).toHaveLength(3)
  expect(episode.RE_BARE_EPISODE_RANGE.source.split(bare)).toHaveLength(3)
  expect(sharing.RE_SERIAL_RANGE_SUFFIX.source.split(bare)).toHaveLength(3)
  expect(collection.RE_DRAMA_COLLECTION.source).toContain(
    `${digits}[-–]${digits}`,
  )
  expect(release.RE_TAG_CONFIRMED_EPISODE.source).toContain(
    `[1-9]\\d{0,${episode.MAX_BARE_EPISODE_DIGITS - 1}}`,
  )
})

it.each([chinese.RE_SLASH_DRAMA_TAG, chinese.RE_PROFILE_EPISODE_TAG])(
  '短剧标签的前缀长度一致 %s',
  pattern => {
    expect(pattern.source).toContain(
      `{1,${chinese.MAX_DRAMA_LABEL_LENGTH}}短剧`,
    )
  },
)

it.each([
  collection.RE_COMPLETE_ARCHIVE_RANGE,
  collection.RE_REPEATED_ARCHIVE_RANGE,
])('合集复述范围的上下文和集数间隔各自受限 %s', pattern => {
  expect(pattern.source).toContain(
    `{0,${collection.MAX_ARCHIVE_CONTEXT_LENGTH}}`,
  )
  expect(pattern.source).toContain(`{0,${collection.MAX_ARCHIVE_RANGE_GAP}}`)
})

it('字符片段和标题分别按码点检查长度边界', () => {
  const run = '𠮷'.repeat(MIN_NGRAM_LENGTH)
  const title = '𠮷'.repeat(MAX_TITLE_CODE_POINTS)

  expect(
    '𠮷'.repeat(MIN_NGRAM_LENGTH - 1).match(RE_CHARACTER_NGRAM_RUN),
  ).toBeNull()
  expect(run.match(RE_CHARACTER_NGRAM_RUN)).toStrictEqual([run])
  expect(
    series.RE_MISSING_OPENING_TITLE_MARK.exec(`${title}》第1集`)?.[1],
  ).toBe(title)
  expect(series.RE_MISSING_OPENING_TITLE_MARK.test(`${title}𠮷》第1集`)).toBe(
    false,
  )
})

it('方括号标题首字母占一个位置，超长时不截取部分标题', () => {
  const title = 'A'.repeat(MAX_SERIES_LENGTH)

  expect(english.RE_BRACKETED_ENGLISH_TITLE.exec(`[${title}] EP1`)?.[1]).toBe(
    title,
  )
  expect(english.RE_BRACKETED_ENGLISH_TITLE.test(`[${title}B] EP1`)).toBe(false)
})

it('合集范围在两个上限处保留集数，超过任一上限时停止匹配', () => {
  const context = '𠮷'.repeat(collection.MAX_ARCHIVE_CONTEXT_LENGTH)
  const gap = '字'.repeat(collection.MAX_ARCHIVE_RANGE_GAP)
  const heading = '《青山》8集一次看完'
  const range = `从第1集${gap}到第8集`
  const pattern = collection.RE_COMPLETE_ARCHIVE_RANGE

  expect(pattern.exec(heading + context + range)?.slice(1)).toStrictEqual([
    '《青山》',
    '8',
  ])
  expect(pattern.test(`${heading}${context}字${range}`)).toBe(false)
  expect(pattern.test(`${heading}${context}从第1集${gap}字到第8集`)).toBe(false)
})

it('无单位范围保留两个端点并限制剧名和集号长度', () => {
  const title = '𠮷'.repeat(MAX_TITLE_CODE_POINTS)
  const end = '9'.repeat(episode.MAX_BARE_EPISODE_DIGITS)
  const range = `1-${end} 完整版`
  const pattern = chinese.RE_DRAMA_RANGE_HEADING

  expect((title + range).replace(pattern, '《$1》')).toBe(
    `《${title}》${range}`,
  )
  expect(pattern.test(`${title}𠮷${range}`)).toBe(false)
  expect(pattern.test(`${title}1-${end}9 完整版`)).toBe(false)
  expect(pattern.test(`${title}1${end}-2 完整版`)).toBe(false)
})

it('发布方、话题后的剧名和集号在长度上限内保留完整字段', () => {
  const publisher = '星'.repeat(chinese.MAX_DRAMA_LABEL_LENGTH)
  const title = '𠮷'.repeat(MAX_TITLE_CODE_POINTS)
  const episodeCode = '9'.repeat(episode.MAX_EPISODE_DIGITS)
  const edition = `${publisher}短剧|${title}(高清版)第九集`
  const tagged = `#故事 #短剧 ${title} EP${episodeCode}`

  expect(
    chinese.RE_DRAMA_EDITION_HEADING.exec(edition)?.slice(1),
  ).toStrictEqual([`${publisher}短剧|`, title])
  expect(chinese.RE_DRAMA_EDITION_HEADING.test(`星${edition}`)).toBe(false)
  expect(chinese.RE_TAG_PREFIXED_DRAMA.exec(tagged)?.slice(1)).toStrictEqual([
    '#故事 #短剧 ',
    title,
  ])
  expect(chinese.RE_TAG_PREFIXED_DRAMA.test(`${tagged}9`)).toBe(false)
  expect(
    chinese.RE_TAG_PREFIXED_DRAMA.test(tagged.replace(title, `${title}𠮷`)),
  ).toBe(false)
})

it('主页完整版的首位非零数字计入集号长度', () => {
  expect(chinese.RE_PROFILE_FULL_EPISODE.source).toContain(
    `{0,${episode.MAX_BARE_EPISODE_DIGITS - 1}}`,
  )
})

it('括号内的剧名按码点计算首字和后续字符', () => {
  const title = `${'𠮷'.repeat(MAX_TITLE_CODE_POINTS - 1)}2`

  expect(chinese.RE_PARENTHESIZED_DRAMA.exec(`(${title}):第 2 集`)?.[1]).toBe(
    title,
  )
  expect(chinese.RE_PARENTHESIZED_DRAMA.test(`(${title}3):第 2 集`)).toBe(false)
})

it('冒号和篇名计入完整剧名的码点上限', () => {
  const arc = ':归途篇'
  const title = '𠮷'.repeat(MAX_TITLE_CODE_POINTS - arc.length) + arc

  expect(chinese.RE_DRAMA_ARC.exec(`${title} 第2集`)?.[1]).toBe(title)
  expect(chinese.RE_DRAMA_ARC.test(`云${title} 第2集`)).toBe(false)
})

it('括号标题和合集话题按码点限制长度并保留编号', () => {
  const title = '𠮷'.repeat(MAX_TITLE_CODE_POINTS)
  const bracketed = sharing.RE_DASHED_BRACKETED_EPISODE
  const tagged = collection.RE_TAGGED_DRAMA_COLLECTION

  expect(bracketed.exec(`〖${title}-第十二集〗`)?.slice(1)).toStrictEqual([
    title,
    '第十二集',
  ])
  expect(bracketed.test(`〖${title}甲-第十二集〗`)).toBe(false)
  expect(tagged.exec(`#${title} 1234-1235合集`)?.slice(1)).toStrictEqual([
    title,
    '1234',
    '1235',
  ])
  expect(tagged.test(`#${title}甲 12-15合集`)).toBe(false)
  expect(tagged.test(`#${title} 12345-12346合集`)).toBe(false)
})
