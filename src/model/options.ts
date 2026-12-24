import type { VideoTitleOptions } from '../types/public.ts'

/**
 * Snapshot options to isolate the extractor from later changes to caller-owned lists.
 * @param options - Extraction policy
 * @returns Settings with independent title lists
 */
export function copyOptions(options: VideoTitleOptions) {
  const config = { ...options }

  if (options.includeSeries) {
    config.includeSeries = [...options.includeSeries]
  }

  if (options.excludeSeries) {
    config.excludeSeries = [...options.excludeSeries]
  }

  return config
}
