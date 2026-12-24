import type { VideoTitleOptions } from 'video-title-extractor'
import { createVideoTitleExtractor } from 'video-title-extractor'
import type { Settings } from '../types/extraction'

/**
 * Validate confidence and extraction limits.
 *
 * @param values - Extraction settings form
 * @returns First validation error or an empty string on success.
 */
export function settingsError(values: Settings) {
  for (const value of [values.minConfidence, values.minConfidenceGap]) {
    if (!value || !(Number(value) >= 0 && Number(value) <= 1)) {
      return '置信度和分差须在 0 到 1 之间'
    }
  }

  return limitsError(values)
}

/**
 * Check positive integer constraints and bounds.
 *
 * @param values - Extraction settings form
 * @returns Range error or an empty string on success.
 */
function limitsError(values: Settings) {
  const limits = [
    values.mediaCount,
    values.maxPostLength,
    values.maxSeriesLength,
    values.minSeriesLength || '1',
    values.minEpisode || '1',
    values.maxEpisode || '1',
  ]

  if (
    limits.some(
      value => !Number.isSafeInteger(Number(value)) || Number(value) < 1,
    )
  ) {
    return '视频数量、长度和集数须为正整数'
  }

  if (Number(values.minSeriesLength) > Number(values.maxSeriesLength)) {
    return '剧名最小长度不能超过最大长度'
  }

  if (
    values.maxEpisode
    && Number(values.minEpisode) > Number(values.maxEpisode)
  ) {
    return '最小集数不能超过最大集数'
  }

  return ''
}

/**
 * Split series titles entered one per line.
 *
 * @param value - Input value
 * @returns Trimmed titles with blank lines removed.
 */
function names(value: string) {
  return value
    .split(/\r?\n/u)
    .map(line => line.trim())
    .filter(Boolean)
}

/**
 * Create an extractor shared by the workspace and review queue.
 *
 * @param values - Extraction settings form
 * @returns Function that predicts from post text.
 */
export function createPreview(values: Settings) {
  const {
    prefix,
    keyword,
    allowMultipleMedia,
    requireEpisode,
    requireSeason,
    allowEpisodeRange,
    allowPart,
  } = values
  const options: VideoTitleOptions = {
    minConfidence: Number(values.minConfidence),
    minConfidenceGap: Number(values.minConfidenceGap),
    maxPostLength: Number(values.maxPostLength),
    maxSeriesLength: Number(values.maxSeriesLength),
    allowMultipleMedia,
    requireEpisode,
    requireSeason,
    allowEpisodeRange,
    allowPart,
    excludeSeries: names(values.excludeSeries),
  }

  if (values.includeSeries.trim()) {
    options.includeSeries = names(values.includeSeries)
  }

  if (values.minSeriesLength) {
    options.minSeriesLength = Number(values.minSeriesLength)
  }

  if (values.minEpisode) {
    options.minEpisode = Number(values.minEpisode)
  }

  if (values.maxEpisode) {
    options.maxEpisode = Number(values.maxEpisode)
  }

  if (prefix) {
    options.preprocess = text =>
      text.startsWith(prefix) ? text.slice(prefix.length) : text
  }

  if (keyword) {
    options.accept = result => !result.series.includes(keyword)
  }

  const extract = createVideoTitleExtractor(options)
  const mediaCount = Number(values.mediaCount)

  return (text: string) => extract({ text, mediaCount })
}
