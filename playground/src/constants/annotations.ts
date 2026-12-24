/**
 * Field order shared by the form, draft comparisons, and review.
 */
export const draftFields = [
  'series',
  'episodeTitle',
  'season',
  'episode',
  'episodeEnd',
  'part',
] as const

/**
 * Chinese labels for annotation fields.
 */
export const labels = {
  series: '剧名',
  episodeTitle: '单集标题',
  season: '季',
  episode: '首集',
  episodeEnd: '末集',
  part: '分段',
}
