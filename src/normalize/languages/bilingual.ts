import {
  RE_AI_BL_TAG,
  RE_AI_BL_TAGGED_TITLE,
  RE_BL_DRAMA_LABEL,
  RE_BRACKETED_HANGUL_TITLE,
  RE_COMPLETE_LIST_INTRO,
  RE_DASH_TRANSLATED_TITLE,
  RE_DRAMA_PIPE_TITLE,
  RE_TRANSLATED_HAN_NAME,
  RE_UPPERCASE_AFTER_HAN,
  RE_UPPERCASE_AFTER_HANGUL,
  RE_UPPERCASE_OUT_NOW,
} from '../../constants/bilingual.ts'
import { RE_BILINGUAL_SEASON_RANGE } from '../../constants/collection.ts'
import { CHINESE_DIGITS, RE_EP_FRAGMENT } from '../../constants/episode.ts'

/**
 * Prefer a standalone Chinese translation in bilingual posts. Otherwise keep the English title before EP.
 * @param text - Post without links or accounts
 * @returns Post with explicit title boundaries
 */
export function normalizeBilingualTitle(text: string) {
  if (!RE_AI_BL_TAG.test(text)) {
    return text
  }

  if (RE_COMPLETE_LIST_INTRO.test(text)) {
    return text.replace(RE_TRANSLATED_HAN_NAME, '《$1》')
  }

  return text.replace(RE_AI_BL_TAGGED_TITLE, '《$1》')
}

/**
 * Convert foreign titles and explicit translation boundaries to the common series and episode format.
 * @param text - Post without accounts or links
 * @returns Release post retaining titles and numbers
 */
export function normalizeTranslatedHeading(text: string) {
  if (!RE_EP_FRAGMENT.test(text)) {
    return text
  }

  const heading = text.includes('-')
    ? text.replace(RE_DASH_TRANSLATED_TITLE, '《$1》')
    : text
  const release = heading.includes('is OUT NOW')
    ? heading.replace(RE_UPPERCASE_OUT_NOW, ' 《$1》$2 ')
    : heading
  const post = release.includes('短剧')
    ? release.replace(RE_BILINGUAL_SEASON_RANGE, (_, ...captures: string[]) => {
        const [season, start, end, title, ordinal] = captures

        return CHINESE_DIGITS.indexOf(ordinal ?? '') === Number(season)
          ? `《${title}》第${season}季第${start}-${end}集`
          : `《${title}》第${season}季第${ordinal}季第${start}-${end}集`
      })
    : release

  if (!RE_BL_DRAMA_LABEL.test(post)) {
    return post
  }

  return post
    .replace(RE_UPPERCASE_AFTER_HAN, '$1《$2》')
    .replace(RE_BRACKETED_HANGUL_TITLE, '《$1》')
    .replace(RE_UPPERCASE_AFTER_HANGUL, '$1 《$2》')
    .replace(RE_DRAMA_PIPE_TITLE, 'Drama | 《$1》')
}
