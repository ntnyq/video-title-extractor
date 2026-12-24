import {
  RE_OPENING_BRACKET,
  RE_SPACED_HAN_CHARACTERS,
  RE_TITLE_FIELD_SEPARATOR,
} from '../constants/series.ts'
import type { SeriesNameCandidate } from '../types/candidate.ts'

/**
 * Extract structural features in the same order for training and inference.
 * @param name - Current title and boundary details
 * @param titles - Delimited candidates or an empty array for plain titles
 * @param hasMatchingHashtag - Whether this candidate has a matching hashtag among multiple candidates
 * @returns Number position, title format, and prefix features
 */
export function extractBoundaryFeatures(
  name: SeriesNameCandidate,
  titles: string[],
  hasMatchingHashtag: boolean,
) {
  const {
    series,
    prefix,
    isLinkedToEpisode,
    usesBookTitleMarks,
    isCategoryPrefixStripped,
  } = name

  const multiple = titles.length > 1
  const hasBookTitle = titles.some(title => title.startsWith('《'))

  return [
    // Candidates share release details. Use number position, repeated hashtags, and separators to distinguish boundaries.
    Number(multiple),
    Number(isLinkedToEpisode),
    Number(multiple && usesBookTitleMarks),
    Number(usesBookTitleMarks && RE_OPENING_BRACKET.test(titles[0] ?? '')),
    Number(!usesBookTitleMarks && hasBookTitle),
    Number(hasMatchingHashtag),
    Number(prefix.length > 0),
    Number(RE_TITLE_FIELD_SEPARATOR.test(prefix)),
    Number(titles.length === 0 && RE_TITLE_FIELD_SEPARATOR.test(series)),
    Number(titles.length === 0 && RE_SPACED_HAN_CHARACTERS.test(series)),
    Number(isCategoryPrefixStripped),
    Number(multiple && !hasBookTitle),
    Number(multiple && titles[titles.length - 1]?.startsWith('【')),
  ]
}
