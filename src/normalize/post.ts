import {
  RE_COMPLETE_SERIES_COUNT,
  RE_CURRENT_EPISODE_DESCRIPTION,
  RE_EPISODE_COMMENT,
  RE_EPISODE_POLL,
  RE_EPISODE_REFERENCE_HINT,
  RE_EXTERNAL_FULL_VERSION,
  RE_GENERIC_EPISODE_REFERENCE,
  RE_NON_RELEASE_EPISODE_PHRASE,
  RE_PREVIOUS_EPISODES,
  RE_PREVIOUS_EPISODES_LOCATION,
  RE_PREVIOUS_EPISODE_COUNT,
  RE_PREVIOUS_EP_CODES,
  RE_RELATIVE_EPISODE,
  RE_THIS_EPISODE,
  RE_UPDATE_SCHEDULE,
} from '../constants/context.ts'
import { RE_EPISODE_SECTION } from '../constants/episode.ts'
import { RE_DRAMA_LABEL } from '../constants/post.ts'

/**
 * Remove notes explicitly referring to other content and preserve episode conflicts in the body.
 *
 * @param text - Post with series names masked
 * @returns Text for the current release
 */
export function normalizePostText(text: string) {
  // EP recaps and requests for full versions may omit the Chinese episode unit.
  if (!RE_EPISODE_REFERENCE_HINT.test(text)) {
    return text
  }

  const body = text
    // Exclude idioms and survival durations in plot descriptions from release numbers.
    .replaceAll(RE_NON_RELEASE_EPISODE_PHRASE, ' ')
    .replaceAll(RE_PREVIOUS_EPISODES_LOCATION, ' ')
    .replaceAll(RE_EPISODE_POLL, ' ')
    .replaceAll(RE_CURRENT_EPISODE_DESCRIPTION, '本集')
    // Exclude totals, generic episode counts, and requests for full versions from current release numbers.
    .replaceAll(RE_EXTERNAL_FULL_VERSION, ' ')
    .replaceAll(RE_COMPLETE_SERIES_COUNT, '全集')
    .replaceAll(RE_GENERIC_EPISODE_REFERENCE, ' ')
    .replaceAll(RE_THIS_EPISODE, '本集')
    .replaceAll(RE_UPDATE_SCHEDULE, ' ')
    .replaceAll(RE_PREVIOUS_EPISODE_COUNT, '往期')
    .replaceAll(RE_RELATIVE_EPISODE, '本集')
    .replaceAll(RE_EPISODE_COMMENT, '往期')
    .replaceAll(RE_PREVIOUS_EPISODES, '往期')
    .replaceAll(RE_PREVIOUS_EP_CODES, '往期')

  return RE_DRAMA_LABEL.test(body)
    ? body.replaceAll(RE_EPISODE_SECTION, '第$1集')
    : body
}
