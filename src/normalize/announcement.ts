import {
  RE_ANNOUNCED_EPISODE,
  RE_ANNOUNCEMENT_HINT,
  RE_DOUBLE_RELEASE_QUOTE,
  RE_EPISODE_OF_ANNOUNCEMENT,
  RE_EPISODE_TOTAL_HEADING,
  RE_FREE_EPISODE_ANNOUNCEMENT,
  RE_FULL_DRAMA_ANNOUNCEMENT,
  RE_LIVE_EPISODE_ANNOUNCEMENT,
  RE_QUOTED_EPISODE_ANNOUNCEMENT,
  RE_TAGGED_KOREAN_DRAMA,
  RE_TAGGED_VIDEO_EDITION,
  RE_TOMORROW_EPISODE,
} from '../constants/announcement.ts'
import { RE_PLATFORM_SCHEDULE } from '../constants/context.ts'
import { RE_ENGLISH_EPISODE_MARKER } from '../constants/episode.ts'

/**
 * Identify release statements and keep unexplained numbers for conflict detection.
 * @param text - Post without URLs or mentions
 * @returns Post marking the work and current release number
 */
export function normalizeAnnouncement(text: string) {
  if (text.includes('集')) {
    if (!text.includes('全集') && !text.includes('双更模式')) {
      return text
    }

    return text
      .replace(RE_FULL_DRAMA_ANNOUNCEMENT, 'AI短剧《$1》 ')
      .replace(RE_DOUBLE_RELEASE_QUOTE, ' ')
  }

  if (text.includes('話動画版')) {
    // Video editions may append dialogue to episode titles. Split only when the series matches the hashtag.
    return text.replace(RE_TAGGED_VIDEO_EDITION, '《$1》第$2集《$3》')
  }

  if (
    !RE_ENGLISH_EPISODE_MARKER.test(text)
    || !RE_ANNOUNCEMENT_HINT.test(text)
  ) {
    return text
  }

  return markEnglishSeries(text)
}

/**
 * Distinguish episode numbers followed by “of” and a title or total. Identify titles between story openings and download ads.
 * @param text - Post with English episode numbers
 * @returns Release statement for the shared number parser
 */
function markEnglishSeries(text: string) {
  const numbered = text
    .replace(RE_EPISODE_OF_ANNOUNCEMENT, '《$2》EP$1')
    .replace(
      RE_EPISODE_TOTAL_HEADING,
      (match, episode: string, total: string, title: string) =>
        Number(episode) <= Number(total) ? `《${title}》EP${episode} #` : match,
    )
    .replace(RE_QUOTED_EPISODE_ANNOUNCEMENT, '《$1》EP$2')
    .replace(RE_LIVE_EPISODE_ANNOUNCEMENT, '$1 《$2》EP$3')

  // Check the required literal before searching for emoji and title boundaries.
  const marked = numbered.includes(' Follow us for more free episodes')
    ? numbered.replace(RE_FREE_EPISODE_ANNOUNCEMENT, '$1 《$2》EP$3')
    : numbered

  const post = marked.replace(RE_TAGGED_KOREAN_DRAMA, '《$1》')

  // Ignore later platform schedules only after identifying both the episode and series.
  const release = RE_ANNOUNCED_EPISODE.exec(post)

  if (!release) {
    return post
  }

  const end = release.index + release[0].length

  return (
    post.slice(0, end)
    + post
      .slice(end)
      .replace(RE_PLATFORM_SCHEDULE, ' ')
      .replace(RE_TOMORROW_EPISODE, ' ')
  )
}
