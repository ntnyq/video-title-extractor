/**
 * Compute softmax probabilities per post with a fixed fallback score of zero.
 * @param scores - Linear scores in candidate order
 * @returns One probability per input score, with remaining mass assigned to fallback
 */
export function computeCandidateProbabilities(scores: number[]) {
  // Subtract the maximum to prevent exponential overflow from accumulated character weights in long posts.
  const offset = Math.max(0, ...scores)
  const expScores = scores.map(score => Math.exp(score - offset))
  const normalizationFactor = expScores.reduce(
    (sum, value) => sum + value,
    Math.exp(-offset),
  )

  return expScores.map(value => value / normalizationFactor)
}
