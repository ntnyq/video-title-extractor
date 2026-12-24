import { RE_KANA_CHARACTER } from '../constants/language.ts'
import type { ModelWeights } from '../types/model.ts'

/**
 * Group by character feature rules. Pure Han and structured features always contribute.
 * @param weights - Full jointly trained model
 * @returns Shared model and two disjoint coefficient sets
 */
export function splitWeights(weights: ModelWeights) {
  const base: ModelWeights = { structured: weights.structured, grams: {} }
  const en: ModelWeights['grams'] = {}
  const ja: ModelWeights['grams'] = {}

  for (const [gram, value] of Object.entries(weights.grams)) {
    if (gram.startsWith('en:')) {
      en[gram] = value
    } else if (RE_KANA_CHARACTER.test(gram)) {
      ja[gram] = value
    } else {
      base.grams[gram] = value
    }
  }

  return {
    base,
    en,
    ja,
  }
}
