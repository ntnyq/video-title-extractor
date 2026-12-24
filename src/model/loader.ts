import {
  LANGUAGE,
  LANGUAGE_ORDER,
  OPTIONAL_LANGUAGES,
} from '../constants/language.ts'
import type { VideoTitleLanguage } from '../types/lazy.ts'
import type { ModelWeights } from '../types/model.ts'
import { indexWeights } from './gram-index.ts'
import base from './weights/base.ts'

/**
 * Keep two explicit dynamic imports so bundlers emit separate language modules.
 */
const imports = {
  [LANGUAGE.english]: () => import('./weights/en.ts'),
  [LANGUAGE.japanese]: () => import('./weights/ja.ts'),
}

/**
 * Cache loading tasks and combined models per extractor.
 * @param preload - Languages used for every prediction
 * @returns Methods for selecting weights, loading languages, and checking status
 */
export function createLoader(preload: readonly VideoTitleLanguage[]) {
  const active = new Set(preload)
  const loaded = new Set<VideoTitleLanguage>([LANGUAGE.chinese])
  const tasks = new Map<VideoTitleLanguage, Promise<ModelWeights['grams']>>()
  const models = new Map<string, Promise<ModelWeights>>()

  function load(language: VideoTitleLanguage) {
    if (language === LANGUAGE.chinese) {
      return Promise.resolve(base.grams)
    }

    return cachedTask(tasks, language, async () => {
      const module = await imports[language]()

      loaded.add(language)

      return module.default
    })
  }

  async function warm(languages: readonly VideoTitleLanguage[] = [...active]) {
    await Promise.all(languages.map(load))
  }

  // Handle initialization failures and retry when the language is first needed.
  warm().catch(() => undefined)

  async function select(detected: readonly VideoTitleLanguage[]) {
    // Combine in fixed order and exclude unrelated cached languages from scoring.
    const languages = OPTIONAL_LANGUAGES.filter(
      language => active.has(language) || detected.includes(language),
    )

    return cachedTask(models, languages.join(','), async () => {
      const weights = languages.length
        ? combineWeights(await Promise.all(languages.map(load)))
        : base

      return indexWeights(weights)
    })
  }

  return {
    select,
    methods: {
      preload: warm,
      loadedLanguages() {
        return LANGUAGE_ORDER.filter(language => loaded.has(language))
      },
    },
  }
}

/**
 * Merge coefficients once per language combination, preserving the shared model.
 * @param parts - Additional character weights enabled for this input
 * @returns Reusable scoring parameters
 */
function combineWeights(parts: ModelWeights['grams'][]): ModelWeights {
  const grams = { ...base.grams }

  for (const part of parts) {
    Object.assign(grams, part)
  }

  return {
    structured: base.structured,
    grams,
  }
}

/**
 * Share concurrent loads for each language or combination and allow retries after failures.
 * @param cache - Tasks owned by this extractor
 * @param key - Language ID or ordered combination key
 * @param create - Initial load or weight merge operation
 * @returns Shared asynchronous result
 */
function cachedTask<K, V>(
  cache: Map<K, Promise<V>>,
  key: K,
  create: () => Promise<V>,
) {
  const pending = cache.get(key)

  if (pending) {
    return pending
  }

  const task = create().catch((error: unknown) => {
    cache.delete(key)

    throw error
  })

  cache.set(key, task)

  return task
}
