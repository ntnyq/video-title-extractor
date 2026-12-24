import {
  ABBREVIATIONS,
  MIN_TITLE_PREFIX_WORDS,
  MIN_UPPERCASE_TITLE_WORDS,
  PLAYBACK_CUE_WORDS,
  PLAYBACK_VERB_PREFIXES,
  RELEASE_FIELD_LABELS,
  RELEASE_INTRO_PREFIXES,
  RELEASE_PREDICATES,
  RETURN_INVITATIONS,
  RE_AI_BL_RELEASE_TITLE,
  RE_BRACKETED_ENGLISH_TITLE,
  RE_BRACKETED_EP_CODE,
  RE_CHANNEL_EPISODE_HEADING,
  RE_CREATOR_COMPLETION_HEADING,
  RE_ENGLISH_TITLE_CHARACTERS,
  RE_ENGLISH_HEADING_HINT,
  RE_FULL_SHOW_INVITATION,
  RE_LIVE_PREMIERE_TITLE,
  RE_SINGLE_ICON,
  SEASON_QUALIFIERS,
  SENTENCE_TERMINATORS,
  TITLE_QUOTES,
} from '../../constants/english.ts'
import { RE_ARABIC_DIGITS, RE_SEASON } from '../../constants/episode.ts'
import { RE_HASHTAG } from '../../constants/post.ts'
import { RE_LETTER } from '../../constants/series.ts'
import { normalizeSchedule } from '../schedule.ts'

/**
 * Mark title boundaries in English announcements and square-bracketed headings.
 * @param text - Post after Japanese schedule processing
 * @returns Post retaining EP numbers
 */
export function normalizeEnglishHeading(text: string) {
  // Confirm an unnumbered premiere with a matching title tag and a full-show invitation.
  const premiere = text.includes('#')
    ? RE_LIVE_PREMIERE_TITLE.exec(text)?.[1]
    : undefined

  if (premiere !== undefined && RE_FULL_SHOW_INVITATION.test(text)) {
    const tag = premiere.replaceAll(' ', '').toLowerCase()

    if (text.toLowerCase().match(RE_HASHTAG)?.includes(`#${tag}`) === true) {
      return `《${premiere}》全集${text.slice(premiere.length)}`
    }
  }

  if (!RE_ENGLISH_HEADING_HINT.test(text)) {
    return text
  }

  return (
    text
      // A channel credit distinguishes the middle series field from the leading episode title.
      .replace(RE_CHANNEL_EPISODE_HEADING, '《$3》EP$1《$2》 ')
      .replace(RE_CREATOR_COMPLETION_HEADING, '《$1》EP$3 $2')
      .replace(RE_BRACKETED_ENGLISH_TITLE, '《$1》')
      .replace(RE_BRACKETED_EP_CODE, '《$1》EP$2 ')
  )
}

/**
 * Extract a dash-separated title following English promotional copy.
 * @param text - Release post after collection and program title processing
 * @returns Post retaining the series and episode number
 */
export function normalizeEnglishRelease(text: string) {
  return text.replace(RE_AI_BL_RELEASE_TITLE, '《$2》$1 ')
}

/**
 * Separate an adjacent S season code from the title and keep ranges and notes after the episode.
 * @param heading - Text before the episode number
 * @returns Title and optional season after removing separator commas
 */
export function splitShortSeason(heading: string) {
  const prefix = heading.endsWith(',')
    ? heading.slice(0, -1).trimEnd()
    : heading
  const start = prefix.lastIndexOf(' ') + 1
  const token = prefix.slice(start).toUpperCase()
  const seasonCode = token.startsWith('SE') ? 'SE' : 'S'
  const digits = token.slice(seasonCode.length)

  if (token.startsWith(seasonCode) && RE_ARABIC_DIGITS.test(digits)) {
    return {
      name: prefix.slice(0, start).trimEnd(),
      season: `第${digits}季`,
    }
  }

  return {
    name: prefix,
    season: '',
  }
}

/**
 * Prefer paired quotes to avoid closing titles at possessive apostrophes.
 * @param heading - Heading after season removal
 * @returns Text with outer quotes converted to title marks or undefined for incomplete boundaries
 */
export function quotedTitle(heading: string) {
  for (const [open, close] of TITLE_QUOTES) {
    if (!heading.endsWith(close)) {
      continue
    }

    const start = heading.startsWith(open)
      ? 0
      : heading.lastIndexOf(` ${open}`) + 1

    if (heading[start] === open && start < heading.length - 1) {
      const title = heading.slice(start + 1, -1).trim()

      return title ? `${heading.slice(0, start)}《${title}》` : undefined
    }
  }

  return undefined
}

/**
 * Find a launch sentence separated from the episode by punctuation or icons.
 * @param field - Heading before a released episode
 * @param released - Whether the episode has a release predicate
 * @returns Marked subject or undefined when another clause intervenes
 */
function launchTitle(field: string, released: boolean) {
  if (!released) {
    return undefined
  }

  const lower = field.toLowerCase()
  const cue = lower.lastIndexOf(' starts here.')

  // A return invitation can name the series in the sentence before the release.
  if (field.endsWith('.') && !field.includes('《')) {
    const start = sentenceStart(field)
    const invitation = RETURN_INVITATIONS.find(phrase =>
      lower.startsWith(phrase, start),
    )

    if (invitation !== undefined) {
      const subject = stripArticle(field.slice(start + invitation.length, -1))

      if (subject && subject !== subject.toLowerCase()) {
        return `${field.slice(0, -subject.length - 1)}《${subject}》.`
      }
    }
  }

  if (
    !field.includes('《')
    && cue > 0
    && !RE_LETTER.test(field.slice(cue + ' starts here.'.length))
  ) {
    const subject = field.slice(0, cue)
    const at = sentenceStart(subject)

    return `${subject.slice(0, at)}《${subject.slice(at)}》${field.slice(cue)}`
  }

  return undefined
}

/**
 * Use sentence endings and lead-ins to locate titles while preserving internal commas and colons.
 * @param heading - Text before the season and episode
 * @param tail - Release details after the episode number
 * @param hasSeason - Whether a season separates the title and episode
 * @returns Clearly separated title or the standard candidate when uncertain
 */
function releaseTitle(heading: string, tail: string, hasSeason: boolean) {
  const field = heading.endsWith('|') ? heading.slice(0, -1).trimEnd() : heading
  const released = isRelease(tail)
  const quoted = quotedTitle(field) ?? launchTitle(field, released)

  if (quoted !== undefined) {
    return quoted
  }

  const start = releaseStart(field, released)

  const title = field.slice(start).trim()

  return (start > 0 || ((hasSeason || released) && hasInternalColon(title)))
    && !title.endsWith('.')
    && RE_ENGLISH_TITLE_CHARACTERS.test(title)
    ? `${field.slice(0, start)}《${title}》`
    : undefined
}

/**
 * Find consecutive uppercase words after unpunctuated plot summaries and preserve short title prefixes.
 * @param field - Original text before the episode number
 * @returns Uppercase title offset or zero to keep the entire field
 */
function uppercaseStart(field: string) {
  const words = field.split(' ')
  let index = words.length

  while (index && isUpperWord(words[index - 1] ?? '')) {
    index--
  }

  if (
    index
    && words.length - index >= MIN_UPPERCASE_TITLE_WORDS
    && index >= MIN_TITLE_PREFIX_WORDS
    && words.slice(0, index).some(word => word !== word.toUpperCase())
  ) {
    return field.length - words.slice(index).join(' ').length
  }

  return 0
}

/**
 * Distinguish release field colons from colons within titles.
 * @param title - Candidate without the lead-in
 * @returns Whether to keep text on both sides of the colon
 */
function hasInternalColon(title: string) {
  const label = title.slice(0, title.indexOf(':')).toLowerCase()

  return title.includes(': ') && !RELEASE_FIELD_LABELS.has(label)
}

/**
 * Preserve periods inside names, initials and common English abbreviations.
 * @param text - Heading or episode suffix
 * @param at - Offset of the period
 * @returns Whether this period belongs to the preceding word
 */
export function isAbbreviation(text: string, at: number) {
  const token = text.slice(text.lastIndexOf(' ', at) + 1, at)

  return (
    token.length === 1
    || ABBREVIATIONS.has(token.toLowerCase())
    || (token.includes('.') && !token.endsWith('..'))
  )
}

/**
 * Scan backward for the announcement, skipping periods in initials and common honorifics.
 * @param heading - Title and preceding sentences
 * @returns Start of the last sentence
 */
function sentenceStart(heading: string) {
  for (let i = heading.length - 1; i > 0; i--) {
    if (heading[i] === '\n') {
      return i + 1
    }

    if (
      heading[i + 1] !== ' '
      || !SENTENCE_TERMINATORS.has(heading.charAt(i))
    ) {
      continue
    }

    if (heading[i] !== '.' || !isAbbreviation(heading, i)) {
      return i + 2
    }
  }

  return 0
}

/**
 * Exclude numbers and separators alone to keep years out of uppercase titles.
 * @param word - Space-delimited word
 * @returns Whether the word contains letters and all are uppercase
 */
function isUpperWord(word: string) {
  return word !== word.toLowerCase() && word === word.toUpperCase()
}

/**
 * Detect current availability for both leading and trailing episode numbers.
 * @param tail - Lowercase second half of the announcement
 * @returns Whether the text starts with a complete release phrase
 */
export function isRelease(tail: string) {
  return RELEASE_PREDICATES.some(
    label =>
      tail.startsWith(label) && !RE_LETTER.test(tail.charAt(label.length)),
  )
}

/**
 * Require an imperative or invitation before skipping a playback verb inside a heading.
 * @param before - Lowercase text immediately preceding the verb
 * @returns Whether the verb starts a playback instruction
 */
function isPlaybackCue(before: string) {
  const prefix = before.trimEnd()

  return (
    !RE_LETTER.test(prefix.slice(-1))
    || PLAYBACK_CUE_WORDS.has(prefix.slice(prefix.lastIndexOf(' ') + 1))
  )
}

/**
 * Locate the title after a decorative separator even without a sentence break.
 * @param heading - Text before the episode
 * @returns UTF-16 offset after the last separator, or zero
 */
function afterIcon(heading: string) {
  let start = 0
  let offset = 0

  for (const char of heading) {
    offset += char.length

    if (char === '🎬' || (isIcon(char) && heading[offset] === ' ')) {
      start = offset
    }
  }

  return start
}

/**
 * Skip introductory sentences only for explicit releases and preserve title punctuation.
 * @param heading - Title and introduction
 * @param released - Whether a predicate indicates availability
 * @returns Title offset or zero for the start of the line
 */
function releaseStart(heading: string, released: boolean) {
  let start = afterIcon(heading)
  const lower = heading.toLowerCase()

  for (const verb of PLAYBACK_VERB_PREFIXES) {
    const at = lower.lastIndexOf(verb)

    if (at >= 0 && isPlaybackCue(lower.slice(0, at))) {
      start = Math.max(start, at + verb.length)
    }
  }

  const sentence = sentenceStart(heading)

  if (
    released
    || lower.slice(0, sentence).trimEnd().endsWith('now streaming!')
  ) {
    start = Math.max(start, sentence)

    if (RELEASE_INTRO_PREFIXES.some(word => lower.startsWith(word))) {
      start = Math.max(start, heading.indexOf(', ') + 1)
    }

    if (!start) {
      return uppercaseStart(heading)
    }
  }

  return start
}

/**
 * Strip hashtag prefixes and paired icons while preserving trailing exclamation marks.
 * @param field - Title field between the episode number and release predicate
 * @returns Text without outer decorations
 */
export function unwrapTitle(field: string) {
  const chars = Array.from(field.replaceAll('\uFE0F', ''))
  const first = chars[0]

  const title =
    first !== undefined && first === chars.at(-1) && isIcon(first)
      ? chars.slice(1, -1).join('').trim()
      : field

  return title.startsWith('#') ? title.slice(1) : title
}

/**
 * Detect standalone decorative icons with optional emoji variation selectors.
 * @param token - Single title token
 * @returns Whether the token is an icon
 */
export function isIcon(token: string) {
  return RE_SINGLE_ICON.test(token)
}

/**
 * Strip cast credits. Removing account mentions may leave only “featuring”.
 * @param field - Title field before the release predicate
 * @returns Text retaining title and season
 */
export function withoutCast(field: string) {
  if (quotedTitle(field) !== undefined) {
    return field
  }

  const credit = ` ${field.toLowerCase()} `.indexOf(' featuring ')

  return credit <= 0 ? field : field.slice(0, credit).trimEnd()
}

/**
 * Remove a season qualifier or lowercase article before a capitalized or digit-led name.
 * Keep the article in quoted names, lowercase titles and titles starting with The.
 * @param field - Unquoted field or title including its original quotation marks
 * @returns Title with its original spelling
 */
export function stripArticle(field: string) {
  // Preserve title-case possessives such as “This Season’s Best”.
  const prefix = field
    .slice(0, "the previous season's ".length)
    .replace('’', "'")
  const qualifier = SEASON_QUALIFIERS.find(word =>
    prefix.startsWith(`${word} season's `),
  )

  if (qualifier !== undefined) {
    return field.slice(qualifier.length + " season's ".length)
  }

  const article = 'the '

  if (!field.startsWith(article)) {
    return field
  }

  const initial = field.charAt(article.length)

  return initial !== initial.toLowerCase() || RE_ARABIC_DIGITS.test(initial)
    ? field.slice(article.length)
    : field
}

/**
 * Strip decorations and availability notices around season numbers while retaining the numbers.
 * @param heading - Preceding text with standardized season codes
 * @returns Title and season adjacent to the episode number
 */
function seasonHeading(heading: string) {
  const [season] = heading.matchAll(RE_SEASON)

  if (!season) {
    return heading
  }

  const end = season.index + season[0].length
  const after = heading.slice(end).trim()
  const before = heading.slice(0, season.index).trimEnd()

  if (after === '—' || after === '–' || !after) {
    const last = before.slice(before.lastIndexOf(' ') + 1)

    if (before !== last && isIcon(last)) {
      return `${before.slice(0, -last.length).trimEnd()}${season[0]}`
    }
  }

  const title = separatedTitle(before, after)

  return title ? `《${title}》${season[0]}` : heading
}

/**
 * Extract pipe-delimited titles and preserve posts with extra numbers for conflict checks.
 * @param before - Field before the season number
 * @param after - Release details between season and episode numbers
 * @returns Standalone title or an empty string
 */
function separatedTitle(before: string, after: string) {
  if (
    isRelease(after.toLowerCase())
    && before.endsWith('|')
    && !before.includes('季')
  ) {
    const title = before.slice(0, -1).split('|').at(-1)?.trim()

    if (
      title !== undefined
      && !title.includes('《')
      && !after.includes('季')
      && !after.includes('第')
    ) {
      return title
    }
  }

  return ''
}

/**
 * Reuse season and episode offsets to split English announcements and retain other numbers for conflict checks.
 * @param text - Post with standard title marks applied
 * @param episode - First English episode match
 * @returns Post with title, season, and episode separated
 */
export function markEnglishEpisode(text: string, episode: RegExpExecArray) {
  const original = normalizeSchedule(text.slice(0, episode.index)).trimEnd()
  const heading = seasonHeading(original)
  const { name, season } = splitShortSeason(heading)
  const [longSeason] = name.matchAll(RE_SEASON)
  const prefix =
    longSeason && name.endsWith(longSeason[0])
      ? name.slice(0, longSeason.index).trimEnd()
      : name
  const tail = text
    .slice(episode.index + episode[0].length)
    .trimStart()
    .toLowerCase()
  const marked = releaseTitle(prefix, tail, prefix !== name || !!season)

  if (marked === undefined && !season && heading === original) {
    return text
  }

  return `${marked ?? prefix}${name.slice(prefix.length)}${season} ${text.slice(episode.index)}`
}
