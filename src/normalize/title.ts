import {
  RE_COLLECTION_HEADING,
  RE_COLLECTION_PROFILE_REFERENCE,
  RE_COLLECTION_TRANSLATION,
  RE_CURRENT_INSTALLMENT,
  RE_DRAMA_COLLECTION,
  RE_NUMBERED_FULL_VIDEO,
  RE_TAGGED_DRAMA_COLLECTION,
  RE_UNNUMBERED_COLLECTION_QUOTE,
} from '../constants/collection.ts'
import {
  RE_AI_DRAMA_BADGE,
  RE_ANGLE_QUOTED_EP_TITLE,
  RE_BRACKETED_AI_DRAMA,
  RE_COMPACT_EP_HINT,
  RE_HANGUL_EP_HEADING,
  RE_TRANSLATED_EP_HEADING,
  RE_TRANSLATED_EP_SUFFIX,
} from '../constants/series.ts'

/**
 * Handle EP headings with English category prefixes, single title marks, or translations.
 * @param text - Normalized post body
 * @returns Post without category prefixes, retaining the first language’s title
 */
export function normalizeEpisodeHeading(text: string) {
  if (!RE_COMPACT_EP_HINT.test(text)) {
    return text
  }

  const post = text
    // Some posts lead with a number followed by promotional text and a bracketed title.
    .replace(RE_TRANSLATED_EP_HEADING, '《$3》$1 $2')
    .replace(RE_AI_DRAMA_BADGE, '')
    .replace(RE_BRACKETED_AI_DRAMA, '《$1》')
    .replace(RE_ANGLE_QUOTED_EP_TITLE, '《$1》')

  // English translations and episode subtitles after Korean titles may also be quoted. Check independent numbers for conflicts.
  if (!RE_HANGUL_EP_HEADING.test(post)) {
    return post
  }

  return post.replace(RE_TRANSLATED_EP_SUFFIX, '$1 ')
}

/**
 * Distinguish release installments from included episodes and retain other numbers for conflict checks.
 * @param text - Normalized post
 * @returns Post with episode ranges marked
 */
export function normalizeCollection(text: string) {
  // All collection formats specify a compilation, full video or installment count.
  if (
    !text.includes('合集')
    && !text.includes('全片')
    && !text.includes('回(')
  ) {
    return text
  }

  const post = text
    .replace(RE_TAGGED_DRAMA_COLLECTION, '《$1》第$2-$3集合集')
    .replace(RE_DRAMA_COLLECTION, '《$1》$2集合集')
    // The outer number identifies the installment. Require a range, duration, and full-video notice after the title.
    .replace(RE_NUMBERED_FULL_VIDEO, '$1')
  const heading = RE_COLLECTION_HEADING.exec(post)

  if (!heading) {
    return post
  }

  // Merge bilingual labels only when installment, total, and both episode endpoints agree.
  const translation = RE_COLLECTION_TRANSLATION.exec(post)

  if (
    !translation
    || heading.slice(2).some((value, index) => value !== translation[index + 1])
  ) {
    return post
  }

  return post
    .replace(heading[0], () => `${heading[1]}第${heading[4]}-${heading[5]}集`)
    .replace(translation[0], ' ')
    .replace(RE_COLLECTION_PROFILE_REFERENCE, ' ')
    .replace(RE_CURRENT_INSTALLMENT, ' ')
    .replace(RE_UNNUMBERED_COLLECTION_QUOTE, ' ')
}
