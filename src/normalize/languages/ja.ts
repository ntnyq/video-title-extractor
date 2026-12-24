import {
  RE_AI_GENRE_TITLE,
  RE_BRACKETED_SUBTITLES,
  RE_BROADCAST_PAIR,
  RE_BROADCAST_RESCHEDULE,
  RE_CORNER_QUOTED_SUBTITLE,
  RE_DOUBLE_QUOTED_SUBTITLE,
  RE_DRAMA_FOOTER,
  RE_EARLY_RELEASE_EPISODE,
  RE_EPISODE_WITH_SUBTITLE,
  RE_EXPLICIT_EPISODE_RANGE,
  RE_NEWS_PREFIX,
  RE_NORMALIZED_EPISODE_RANGE,
  RE_POSSESSIVE_ANIME_TITLE,
  RE_QUOTED_PLOT_REFERENCE,
  RE_QUOTED_RELEASE_RANGE,
  RE_QUOTED_SPEECH,
  RE_RANGE_SUBTITLE,
  RE_REMADE_EPISODE,
  RE_REPEATED_RELEASE_TAG,
  RE_SEASON_PERIOD,
  RE_SHORT_SERIES_TITLE,
  RE_SLASH_FRAMED_TITLE,
  RE_STANDALONE_CORNER_QUOTE,
  RE_WAVE_EPISODE_RANGE,
  RE_YOUTUBE_CHANNEL,
  RE_YOUTUBE_EDITION,
} from '../../constants/japanese.ts'
import { removeYesterdayEpisode } from '../schedule.ts'

/**
 * Distinguish Japanese series names, episode titles, and totals. Keep other works’ numbers for conflict checks.
 * @param text - Normalized post
 * @returns Post marking the current release range
 */
export function normalizeJapaneseEpisodes(text: string) {
  if (!text.includes('話') && !text.includes('配信中')) {
    return text
  }

  const post = normalizeBroadcastList(removeYesterdayEpisode(text))
    // Normalized slashes still separate titles and episodes. Remove only paired decorations around the heading.
    .replace(RE_SLASH_FRAMED_TITLE, '$1')
    // Japanese serials mark seasons with 期 and episodes with 話. Also handle whole-season streaming notices.
    .replace(RE_SEASON_PERIOD, '$1季')
    // Keep all bracketed numbers for conflict checks when several episode subtitles appear.
    .replace(RE_BRACKETED_SUBTITLES, '$1$2')
    // For repeated release numbers, use the first series hashtag after the link and the quote after the number as the episode title.
    .replace(RE_REPEATED_RELEASE_TAG, '《$3》第$1集《$2》')
    // When genre and title run together, the trailing platform tag only indicates where to watch.
    .replace(RE_YOUTUBE_EDITION, '$1')
    .replace(RE_AI_GENRE_TITLE, '『$1』')
    // When production updates mention a remake, require the heading to repeat the remake episode number.
    .replace(RE_REMADE_EPISODE, '$2第$1話')
    .replace(RE_QUOTED_SPEECH, ' ')
    .replace(RE_POSSESSIVE_ANIME_TITLE, '『$1』')
    .replace(RE_SHORT_SERIES_TITLE, '『$1』')
    .replace(RE_DOUBLE_QUOTED_SUBTITLE, '$1$2集《$3》')
    .replace(RE_QUOTED_RELEASE_RANGE, '$1公開')
    .replace(RE_EARLY_RELEASE_EPISODE, '$1を先行公開')
    .replace(RE_WAVE_EPISODE_RANGE, '$1-$2')
    .replace(RE_QUOTED_PLOT_REFERENCE, ' ')

  // Require explicit genre and total count when the episode comes first and the title comes last.
  const footer = RE_DRAMA_FOOTER.exec(post)

  if (footer && RE_NEWS_PREFIX.test(post)) {
    return post
      .replace(RE_NEWS_PREFIX, '')
      .replace(
        RE_EPISODE_WITH_SUBTITLE,
        (_, episode: string, subtitle: string) =>
          `${footer[1]}第${episode}集《${subtitle}》`,
      )
      .replace(RE_STANDALONE_CORNER_QUOTE, ' ')
  }

  const range = RE_NORMALIZED_EPISODE_RANGE.exec(post)

  if (!range) {
    return post
  }

  // Promotions may list each episode title within a range. Numbers outside the range still conflict.
  return post.replace(RE_RANGE_SUBTITLE, (match, episode: string) =>
    Number(episode) >= Number(range[1]) && Number(episode) <= Number(range[2])
      ? ' '
      : match,
  )
}

/**
 * Separate two consecutive releases from later schedule changes.
 * @param text - Post that may list episode titles
 * @returns Adjacent episodes merged, with nonconsecutive numbers preserved
 */
function normalizeBroadcastList(text: string) {
  if (
    (!text.includes('公開') && !text.includes('本日より配信'))
    || RE_EXPLICIT_EPISODE_RANGE.test(text)
  ) {
    return text
  }

  return text
    .replace(RE_BROADCAST_PAIR, (match, first: string, last: string) =>
      Number(last) === Number(first) + 1 ? `第${first}話-第${last}話` : match,
    )
    .replace(RE_YOUTUBE_CHANNEL, 'YouTube')
    .replace(RE_BROADCAST_RESCHEDULE, '$1 $2配信日を変更')
}

/**
 * Mark a quote immediately after a Japanese episode number as the episode title.
 * @param text - Release post after collection and program title processing
 * @returns Post retaining the series and episode number
 */
export function normalizeJapaneseSubtitle(text: string) {
  return text.replace(RE_CORNER_QUOTED_SUBTITLE, '$1$2集《$3》')
}
