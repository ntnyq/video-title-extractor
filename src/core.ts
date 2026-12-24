import { indexWeights } from './model/gram-index.ts'
import { copyOptions } from './model/options.ts'
import { predict } from './model/predict.ts'
import base from './model/weights/base.ts'
import en from './model/weights/en.ts'
import ja from './model/weights/ja.ts'
import type {
  VideoTitleInput,
  VideoTitleOptions,
  VideoTitleResult,
} from './types/public.ts'

/**
 * The synchronous entry point always uses character weights for all languages.
 */
const weights = indexWeights({
  structured: base.structured,
  grams: { ...base.grams, ...en, ...ja },
})

/**
 * Extract a short drama title and episode, keeping the original naming strategy for low or ambiguous scores.
 * @param input - Post associated with the video
 * @returns The confidence field holds the candidate score or zero if no candidate was found.
 * @example
 * ```typescript
 * import { extractVideoTitle } from 'video-title-extractor'
 * const result = extractVideoTitle({ text: 'AI短剧《末日求生》第十二集' })
 * console.log(result.series, result.episode) // 末日求生 12
 * ```
 */
export function extractVideoTitle(input: VideoTitleInput): VideoTitleResult
/**
 * Set acceptance criteria for a single extraction.
 * @param input - Post associated with the video
 * @param options - Extraction policy for this call only
 * @returns Accepted result or fallback reason
 * @example
 * ```typescript
 * import { extractVideoTitle } from 'video-title-extractor'
 * const result = extractVideoTitle({ text: '《末日求生》全集' }, { requireEpisode: true })
 * if (result.fallback) console.log(result.reason) // 'missing-episode'
 * ```
 */
export function extractVideoTitle(
  input: VideoTitleInput,
  // oxlint-disable-next-line typescript/unified-signatures -- Keep the single-argument overload compatible with the index passed by posts.map(extractVideoTitle).
  options?: VideoTitleOptions,
): VideoTitleResult
export function extractVideoTitle(
  input: VideoTitleInput,
  options: VideoTitleOptions = {},
): VideoTitleResult {
  return predict(input, { weights, options })
}

/**
 * Create a single-argument extractor with fixed settings, copying title lists at creation time.
 * @param options - Shared extraction policy
 * @returns Extractor suitable for use as an array map callback
 * @example
 * ```typescript
 * import { createVideoTitleExtractor } from 'video-title-extractor'
 * const extract = createVideoTitleExtractor({ requireEpisode: true })
 * console.log(extract({ text: '《末日求生》全集' }).fallback) // true
 * ```
 */
export function createVideoTitleExtractor(options: VideoTitleOptions = {}) {
  const config = copyOptions(options)

  return (input: VideoTitleInput) => extractVideoTitle(input, config)
}
