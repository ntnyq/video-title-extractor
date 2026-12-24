import {
  RE_DRAMA_ARC,
  RE_ENCLOSED_DRAMA_EPISODE,
  RE_ENCLOSED_TAG_EPISODE,
  RE_PARENTHESIZED_DRAMA,
  RE_PROFILE_FULL_EPISODE,
  RE_SERIES_UPDATE_EPISODE,
} from '../constants/chinese.ts'
import { RE_FIRST_EPISODE } from '../constants/episode.ts'
import { RE_DRAMA_LABEL } from '../constants/post.ts'
import { RE_DASHED_BRACKETED_EPISODE } from '../constants/sharing.ts'

/**
 * Expose the current episode before comparing it with numbers in the linked archive.
 * @param text - Post with normalized punctuation and links intact
 * @returns Post with explicit title boundaries and episode units
 */
export function exposeReleaseEpisode(text: string) {
  const bracketed = RE_DASHED_BRACKETED_EPISODE.exec(text)

  // Quoting a second episode marker as part of the title would hide a numbering conflict.
  if (bracketed?.[1] !== undefined && !RE_FIRST_EPISODE.test(bracketed[1])) {
    return `《${bracketed[1]}》${bracketed[2]}${text.slice(bracketed[0].length)}`
  }

  if (text.startsWith('(')) {
    return text.replace(RE_PARENTHESIZED_DRAMA, '《$1》')
  }

  const post = text.includes('完整版主页')
    ? text.replace(RE_PROFILE_FULL_EPISODE, '$1第$2集')
    : text

  if (!RE_DRAMA_LABEL.test(post)) {
    return post
  }

  if (post.startsWith('《')) {
    return post
      .replace(RE_ENCLOSED_TAG_EPISODE, '《$1》EP$2')
      .replace(RE_ENCLOSED_DRAMA_EPISODE, '《$1》$2')
  }

  return post
    .replace(RE_SERIES_UPDATE_EPISODE, '《$1》EP$2')
    .replace(RE_DRAMA_ARC, '《$1》')
}
