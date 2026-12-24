import {
  RE_EXCLUDED_VIDEO,
  RE_NUMBERED_PART,
  RE_POST_NOISE,
  RE_POST_NOISE_HINT,
} from '../constants/post.ts'
import { exposeReleaseEpisode } from '../normalize/drama.ts'
import { stripEpisodeLinks } from '../normalize/links.ts'

/**
 * Normalize full-width characters and remove links, accounts, and invisible characters.
 *
 * @param postText - Original post text
 * @returns Text for parsing and character feature extraction
 */
export function cleanPostText(postText: string) {
  const heading = exposeReleaseEpisode(postText.normalize('NFKC'))

  return removePostNoise(stripEpisodeLinks(heading))
}

/**
 * Remove URLs, account names and invisible characters after resolving episode links.
 * @param text - Compatibility-normalized text with catch-up lists removed
 * @returns Trimmed text for heading parsing
 */
export function removePostNoise(text: string) {
  return (
    RE_POST_NOISE_HINT.test(text) ? text.replaceAll(RE_POST_NOISE, '') : text
  ).trim()
}

/**
 * Keep the Unicode letter lookbehind for Part numbers separate from the category scan.
 * @param text - Subtitle, heading or masked body at the point of the category check
 * @returns Whether an excluded video category or numbered part occurs
 */
export function isExcludedVideo(text: string) {
  return RE_EXCLUDED_VIDEO.test(text) || RE_NUMBERED_PART.test(text)
}
