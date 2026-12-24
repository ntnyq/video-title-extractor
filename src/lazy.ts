import { DEFAULT_PRELOAD_LANGUAGES } from './constants/language.ts'
import { createDetector } from './model/detect.ts'
import { createLoader } from './model/loader.ts'
import { copyOptions } from './model/options.ts'
import { predictText, prepareInput } from './model/predict.ts'
import type {
  AsyncVideoTitleOptions,
  AsyncVideoTitleExtractor,
} from './types/lazy.ts'
import type { VideoTitleInput, VideoTitleResult } from './types/public.ts'

export { LANGUAGE } from './constants/language.ts'
export type {
  AsyncVideoTitleExtractor,
  AsyncVideoTitleOptions,
  LanguageDetectionOptions,
  VideoTitleLanguage,
  VideoTitleLanguageOptions,
} from './types/lazy.ts'
export type { VideoTitleInput, VideoTitleResult } from './types/public.ts'

/**
 * Create an asynchronous extractor that selects language weights from post text.
 * @param options - Acceptance policy and language loading settings
 * @returns Async function with language preloading and status queries
 * @example
 * ```typescript
 * import { createAsyncVideoTitleExtractor } from 'video-title-extractor/lazy'
 * const extract = createAsyncVideoTitleExtractor()
 * await extract.preload()
 * console.log(extract.loadedLanguages()) // ['zh', 'en']
 * const result = await extract({ text: '《末日求生》第十二集' })
 * console.log(result.episode) // 12
 * ```
 */
export function createAsyncVideoTitleExtractor(
  options: AsyncVideoTitleOptions = {},
): AsyncVideoTitleExtractor {
  const { languages = {}, ...policy } = options
  const config = copyOptions(policy)
  const detect = createDetector(languages)
  const loader = createLoader(languages.preload ?? DEFAULT_PRELOAD_LANGUAGES)

  async function extract(input: VideoTitleInput): Promise<VideoTitleResult> {
    const text = prepareInput(input, config)

    if (typeof text !== 'string') {
      return text
    }

    const weights = await loader.select(detect(text))

    return predictText(text, { weights, options: config })
  }

  return Object.assign(extract, loader.methods)
}
