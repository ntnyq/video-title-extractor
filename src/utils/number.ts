import {
  CHINESE_DIGITS,
  RE_ARABIC_DIGITS,
  RE_CHINESE_DIGITS,
  RE_CHINESE_ORDINAL,
} from '../constants/episode.ts'

/**
 * Parse one to four digits or a Chinese ordinal below one thousand.
 *
 * @param rawOrdinal - Number after full-width conversion
 * @returns NaN for invalid ordinals
 */
function parseOrdinal(rawOrdinal: string) {
  const normalizedOrdinal = rawOrdinal
    .replaceAll('两', '二')
    .replaceAll('〇', '零')

  if (RE_ARABIC_DIGITS.test(normalizedOrdinal)) {
    return Number(normalizedOrdinal)
  }

  if (RE_CHINESE_DIGITS.test(normalizedOrdinal)) {
    return Number(
      normalizedOrdinal
        .split('')
        .map(digit => CHINESE_DIGITS.indexOf(digit))
        .join(''),
    )
  }

  const ordinalMatch = RE_CHINESE_ORDINAL.exec(normalizedOrdinal)

  if (!ordinalMatch) {
    return Number.NaN
  }

  const [, hundreds, tens, ones] = ordinalMatch

  return (
    CHINESE_DIGITS.indexOf(hundreds ?? '零') * 100
    + CHINESE_DIGITS.indexOf(tens === '' ? '一' : (tens ?? '零')) * 10
    + CHINESE_DIGITS.indexOf(ones ?? '零')
  )
}

/**
 * Keep missing numbers null and defer parse failures to validation.
 *
 * @param rawOrdinal - Ordinal from a capture group
 * @returns Number or null
 */
export function parseOptionalOrdinal(rawOrdinal: string | undefined) {
  return rawOrdinal === undefined ? null : parseOrdinal(rawOrdinal)
}
