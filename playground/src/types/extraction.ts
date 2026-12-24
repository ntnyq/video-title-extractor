import type { initialSettings } from '../constants/extraction'

/**
 * Values in the extraction settings form.
 */
export type Settings = typeof initialSettings

/**
 * Values and update handlers shared by settings groups.
 */
export interface Controls {
  values: Settings
  change: (values: Settings) => void
}
