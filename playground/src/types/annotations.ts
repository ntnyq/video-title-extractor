import type { VideoTitleResult } from 'video-title-extractor'
import type { draftFields } from '../constants/annotations'

/**
 * Extraction result for one post under the current settings.
 */
export type Prediction = VideoTitleResult

/**
 * JSONL row. An omitted series title means unannotated, and null indicates fallback.
 */
export interface Annotation {
  text: string
  series?: string | null
  season?: number | null
  episode?: number | null
  episodeEnd?: number | null
  episodeTitle?: string | null
  part?: string | null
}

/**
 * Annotation fields available in the editor.
 */
export type Field = (typeof draftFields)[number]

/**
 * Raw unsaved inputs, including older drafts without an episode title.
 */
export type Draft = Record<Exclude<Field, 'episodeTitle'>, string> & {
  episodeTitle?: string
}

/**
 * Locally saved annotations, review progress, and current draft.
 */
export interface Progress {
  reviewOrigin?: string | null
  filename?: string
  reviewed?: Record<string, string>
  records: Map<string, Annotation>
  queue: string[]
  index: number
  text: string
  draft: Draft | null
}

/**
 * Post switch details and callback to run afterward.
 */
export interface Target {
  reviewOrigin?: string | null
  filename?: string
  reviewed?: Record<string, string>
  text: string
  index?: number
  queue?: string[]
  rows?: Annotation[]
  feedback?: string
  after?: (() => void) | undefined
}

/**
 * Queued sample with prediction, annotation status, and differing fields.
 */
export interface Sample {
  text: string
  index: number
  prediction: Prediction
  saved: Annotation | undefined
  status: string
  changes: Field[]
}
