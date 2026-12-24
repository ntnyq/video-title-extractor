import type { SeriesNameCandidate } from '../types/candidate.ts'
import type { EpisodeInfo } from '../types/episode.ts'

/**
 * Encode positions relative to episodes so training can weight final titles and leading platforms.
 * @param name - Current candidate
 * @param titles - Bracketed titles in source order
 * @param episodeInfo - Post and number offsets after removing totals
 * @param candidateCount - Total candidates including hashtags
 * @returns Position features for multi-title posts
 */
export function extractRoleFeatures(
  name: SeriesNameCandidate,
  titles: string[],
  episodeInfo: EpisodeInfo,
  candidateCount: number,
) {
  const { episodeText: body, episodeMarker: episodeMatch } = episodeInfo

  if (episodeMatch?.[0].endsWith('話') !== true) {
    return [0, 0, 0]
  }

  const titleMarkerCount =
    body.slice(0, episodeMatch.index).split('◆').length - 1
  // Only a preceding program and work need the relative position of this title.
  const titleIndex =
    titleMarkerCount > 1
      ? titles.findIndex(
          title =>
            title.slice(1, -1).trim().replace(/^#/u, '').trim() === name.series,
        )
      : -1

  return [
    Number(titleMarkerCount > 1 && titleIndex === titleMarkerCount - 1),
    Number(
      titleMarkerCount > 1
        && titleIndex >= 0
        && titleIndex < titleMarkerCount - 1,
    ),
    Number(
      name.opening === '「'
        && titleMarkerCount === 0
        && candidateCount > 1
        && body.startsWith('◆', episodeMatch.index + episodeMatch[0].length),
    ),
  ]
}
