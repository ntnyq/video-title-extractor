import {
  RE_AUTHOR_PART_NUMBER,
  RE_BUNDLED_SPECIAL,
  RE_CHINESE_HEADING_HINT,
  RE_COMBINED_EPISODE_TITLE,
  RE_COMPLETED_DRAMA_TAG,
  RE_DRAMA_DIALOGUE,
  RE_DRAMA_EDITION_HEADING,
  RE_DRAMA_INSTALLMENT,
  RE_DRAMA_STORY_UPDATE,
  RE_TAG_PREFIXED_DRAMA,
  RE_DRAMA_RANGE_HEADING,
  RE_EPISODE_BEFORE_SUBTITLE,
  RE_EPISODE_INTRODUCTION,
  RE_LEADING_NUMBERED_TITLE,
  RE_NUMBERED_DRAMA_PART,
  RE_OPENING_UPDATE_TAG,
  RE_PAIRED_DRAMA_EPISODES,
  RE_UNCUT_SERIES_TAG,
  RE_ORIGINAL_DRAMA_HEADING,
  RE_PROFILE_EPISODE_TAG,
  RE_PROFILE_SEQUEL_TAG,
  RE_QUOTED_SEASON_EPISODE,
  RE_RECOMMENDED_DRAMA,
  RE_SEASON_TAG_EPISODE,
  RE_SLASH_DRAMA_TAG,
  RE_SUBTITLE_BEFORE_EPISODE,
  RE_TAGGED_LINK_EPISODE,
} from '../../constants/chinese.ts'
import {
  RE_CHAPTER_NUMBER,
  RE_FIRST_EPISODE,
  RE_NAMED_SEASON,
  RE_PART_CODE,
  RE_SINGLE_DIGIT_DRAMA_HEADING,
} from '../../constants/episode.ts'
import { RE_DRAMA_LABEL } from '../../constants/post.ts'
import { RE_TAG_CONFIRMED_EPISODE } from '../../constants/release.ts'
import { isExcludedVideo } from '../../utils/text.ts'

/**
 * Use relative positions of program labels, series hashtags, and episode numbers to delimit titles.
 * @param text - Post without links
 * @returns Post with series and episode explicitly marked
 */
export function normalizeChineseHeading(text: string) {
  if (!RE_CHINESE_HEADING_HINT.test(text)) {
    return text
  }

  const heading = RE_DRAMA_LABEL.test(text) ? normalizeDramaHeading(text) : text

  return (
    heading
      // Only adjacent numbers describe an inclusive range.
      .replace(
        RE_PAIRED_DRAMA_EPISODES,
        (pair: string, first: string, last: string) =>
          Number(last) === Number(first) + 1 ? `》第${first}至${last}集` : pair,
      )
      .replace(RE_QUOTED_SEASON_EPISODE, '》第$1季第$2集')
      // A timed extra accompanies the main release. Standalone specials remain excluded.
      .replace(RE_BUNDLED_SPECIAL, '$1附加内容')
      // A creator credit after the separator disambiguates short-film part codes.
      .replace(RE_AUTHOR_PART_NUMBER, '》第$1集')
      // Keep a quoted episode subtitle attached to the preceding series.
      .replace(RE_EPISODE_INTRODUCTION, '》')
      // Keep both names for progress notices and unnumbered announcements.
      .replace(RE_NAMED_SEASON, '$1')
      .replace(RE_COMBINED_EPISODE_TITLE, '《$1》$2《$3》')
      .replace(RE_RECOMMENDED_DRAMA, '$1 《$2》第$3集')
      .replace(RE_COMPLETED_DRAMA_TAG, '《$1》 #AI短剧 ')
      // The opening number identifies the current episode. Progress updates promote the link.
      .replace(RE_OPENING_UPDATE_TAG, '《$2》$1 #AI短剧')
      .replace(RE_TAG_CONFIRMED_EPISODE, '《$1》第$2集')
  )
}

/**
 * Keep episode references and trailer labels visible to conflict and release checks.
 * @param subtitle - Chinese text next to a two-digit episode number
 * @returns A marked episode title or unmasked context
 */
function markDramaSubtitle(subtitle: string) {
  return RE_FIRST_EPISODE.test(subtitle) || isExcludedVideo(subtitle)
    ? ` ${subtitle}`
    : `《${subtitle}》`
}

/**
 * Standardize chapters, parts, and resource links in short drama posts, retaining text for conflict checks.
 * @param text - Post tagged as a short drama or comic drama
 * @returns Post marking the series and release range
 */
function normalizeDramaHeading(text: string) {
  // Keep all chapter numbers for conflict checks when a dash introduces the chapter title.
  const post = RE_LEADING_NUMBERED_TITLE.test(text)
    ? text.replaceAll(RE_CHAPTER_NUMBER, '第$1集')
    : text

  // Only reinterpret quoted speech when the tagged EP heading already identifies the series.
  const tagged = RE_TAG_PREFIXED_DRAMA.test(post)
    ? post
        .replace(RE_TAG_PREFIXED_DRAMA, '$1《$2》')
        .replaceAll(RE_DRAMA_DIALOGUE, '“$1”')
    : post

  return (
    tagged
      .replace(RE_UNCUT_SERIES_TAG, '《$1》')
      .replaceAll(RE_DRAMA_INSTALLMENT, '》第$1集')
      .replace(RE_DRAMA_EDITION_HEADING, '$1《$2》')
      .replace(RE_DRAMA_STORY_UPDATE, '《$1》')
      .replace(RE_DRAMA_RANGE_HEADING, '《$1》')
      .replace(
        RE_SUBTITLE_BEFORE_EPISODE,
        (_, heading: string, subtitle: string, episode: string) =>
          `${heading}第${episode}集${markDramaSubtitle(subtitle)}`,
      )
      .replace(
        RE_EPISODE_BEFORE_SUBTITLE,
        (_, series: string, episode: string, subtitle: string) =>
          `《${series}》第${episode}集${markDramaSubtitle(subtitle)}`,
      )
      // A season inside the opening hashtag belongs to the following EP code.
      .replace(RE_SEASON_TAG_EPISODE, '《$1》$2 第$3集')
      // Require the drama tag immediately after a single digit to avoid numbering prose.
      .replace(RE_SINGLE_DIGIT_DRAMA_HEADING, '《$1》第$2集')
      // A pipe separates the numbered title tag from the viewing instructions.
      .replace(RE_TAGGED_LINK_EPISODE, '《$1》第$2集')
      // An original drama credit confirms the opening hyphenated title.
      .replace(RE_ORIGINAL_DRAMA_HEADING, '《$1》')
      .replace(RE_NUMBERED_DRAMA_PART, '《$1》第$2集($3)')
      .replaceAll(RE_PART_CODE, '$1第$2集')
      .replace(RE_SLASH_DRAMA_TAG, '《$1》 ')
      // A leading title tag can label a complete sequel available on the creator's profile.
      .replace(RE_PROFILE_SEQUEL_TAG, '《$1》完整版')
      // The first hashtag after the program name identifies the series. The trailing link offers the complete series.
      .replace(RE_PROFILE_EPISODE_TAG, '《$1》 $2完整版 主页')
  )
}
