/**
 * Detect HTTP links or bare X links before scanning episode lists.
 */
export const RE_EPISODE_LINK_HINT = /(?:https?:\/\/|x\.com\/)/i

/**
 * Match an archive or catch-up label at the end of the heading.
 */
export const RE_CATCH_UP_LABEL =
  /(?:往期|回顾|补看|上集)(?:链接|合集)?\s*:?\s*$/u

/**
 * Detect a link directly after the current episode with optional punctuation or icons.
 */
export const RE_LEADING_EPISODE_LINK = /^\s*[:|👇🔗]?\s*(?:https?:|x\.com\/)/iu

/**
 * Allow only whitespace and list punctuation between episode links.
 */
export const RE_EPISODE_LINK_SEPARATOR = /^[\s,。;、|]*$/u
