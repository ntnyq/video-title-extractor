import { MIN_NGRAM_LENGTH } from '../constants/ngrams.ts'
import type { ModelWeights } from '../types/model.ts'

/**
 * Index the longest weighted sequence per two-code-point prefix once per loaded model.
 * @param weights - Final weights after combining the selected languages
 * @returns Inference weights sharing the original coefficients
 */
export function indexWeights(weights: ModelWeights): ModelWeights {
  const gramLengths = new Map<string, number>()

  for (const gram of Object.keys(weights.grams)) {
    // English features use whole words and bypass character segmentation.
    if (gram.startsWith('en:')) {
      continue
    }

    const chars = Array.from(gram)
    const prefix = chars.slice(0, MIN_NGRAM_LENGTH).join('')
    const length = gramLengths.get(prefix) ?? 0

    if (chars.length > length) {
      gramLengths.set(prefix, chars.length)
    }
  }

  // Keep runtime metadata out of serialized models and copies of the coefficients.
  return Object.defineProperty({ ...weights }, 'gramLengths', {
    value: gramLengths,
    enumerable: false,
  })
}
