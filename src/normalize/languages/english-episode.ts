import { MAX_SERIES_LENGTH } from '../../constants/config.ts'
import {
  ANNOUNCED_TITLE_CUES,
  AVAILABILITY_PHRASES,
  FUTURE_RELEASE_PHRASES,
  ORIGINAL_PROGRAM_TYPES,
  PLAYBACK_BOUNDARY_PHRASES,
  PLAYBACK_VERBS,
  RELEASE_SENTENCE_ENDINGS,
  RE_EPISODE_FIRST_TITLE,
  RE_SERIES_DESCRIPTION,
  RE_TAGGED_SERIES_CREDIT,
  RE_TRAILING_GUEST_CREDIT,
  SERIES_SYNOPSIS_BOUNDARIES,
  SYNOPSIS_PREDICATES,
  TAGGED_SERIES_LABELS,
  TAGGED_SERIES_PREFIXES,
  TITLE_BOUNDARY_PHRASES,
  TITLE_SEARCH_LENGTH_MULTIPLIER,
} from '../../constants/english-episode.ts'
import {
  ANNOUNCEMENT_CLOSINGS,
  GENERIC_SERIES_NAMES,
  GENERIC_SYNOPSIS_SUBJECTS,
  TITLE_QUOTES,
} from '../../constants/english.ts'
import { RE_ARABIC_DIGITS, RE_EPISODE } from '../../constants/episode.ts'
import { RE_HASHTAG } from '../../constants/post.ts'
import { RE_LETTER } from '../../constants/series.ts'
import {
  isAbbreviation,
  isIcon,
  isRelease,
  quotedTitle,
  splitShortSeason,
  stripArticle,
  unwrapTitle,
  withoutCast,
} from './en.ts'

/**
 * Handle hashtags, quotes, and short season codes after leading episode numbers, preserving quoted punctuation.
 * @param field - Raw field after the leading episode number
 * @returns Delimited title and optional season or undefined without a valid title
 */
function leadingTitle(field: string) {
  const { name: raw, season } = splitShortSeason(
    unwrapTitle(withoutCast(field)),
  )
  const name = stripArticle(unwrapTitle(raw))
  const lower = name.toLowerCase()

  if (lower.startsWith('season ') || GENERIC_SERIES_NAMES.has(lower)) {
    return undefined
  }

  // Allow decimal points in prices and exclude subsequent sentences from titles.
  const title =
    quotedTitle(name)
    ?? (RE_LETTER.test(name)
    && RE_EPISODE_FIRST_TITLE.test(name)
    && name.split(' ').every((word, index, words) => {
      // Allow a single numeric ratio, excluding dates and slash-separated program names.
      if (word.includes('/')) {
        const parts = word.split('/')

        return (
          parts.length === 2 && parts.every(part => RE_ARABIC_DIGITS.test(part))
        )
      }

      return (
        !word.endsWith('.')
        || index === words.length - 1
        || isAbbreviation(word, word.length - 1)
      )
    })
      ? `《${name}》`
      : undefined)

  return title === undefined ? undefined : title + season
}

/**
 * Recognize an exclamation followed by a space or emoji in a viewing invitation.
 * @param lower - Lowercase episode suffix
 * @param end - Possible end of the title
 * @returns Whether the punctuation ends the invitation
 */
function isPlaybackEnding(lower: string, end: number) {
  return (
    lower[end] === '!'
    && (lower[end + 1] === ' ' || isIcon(lower.slice(end + 1)))
  )
}

/**
 * Distinguish sentence breaks and playback credits from punctuation inside a title.
 * @param lower - Lowercase episode suffix
 * @param end - Possible end of the title
 * @param standalone - Whether the title can end without a release predicate
 * @param playback - Whether a playback instruction or availability notice introduces the title
 * @returns Whether the remaining text falls outside the title
 */
function isTitleBoundary(
  lower: string,
  end: number,
  standalone: boolean,
  playback: boolean,
) {
  // Decimal points in prices do not end titles.
  if (
    standalone
    && lower[end] === '.'
    && !isAbbreviation(lower, end)
    && !RE_ARABIC_DIGITS.test(lower.charAt(end + 1))
  ) {
    return true
  }

  if (TITLE_BOUNDARY_PHRASES.some(cue => lower.startsWith(cue, end))) {
    return true
  }

  return playback && isPlaybackBoundary(lower, end)
}

/**
 * Check only the next comma-delimited field so earlier commas stay in the title.
 * @param tail - Lowercase text after a comma
 * @returns Whether the field credits an original program to a platform
 */
function isPlatformCredit(tail: string) {
  const [field = ''] = tail.split(',', 1)
  const credit = field.trim()

  return (
    !credit.includes('\n')
    && ORIGINAL_PROGRAM_TYPES.some(type => credit.endsWith(` original ${type}`))
  )
}

/**
 * Recognize trailing decorations without consuming words after an icon.
 * @param tail - Text following a possible title boundary
 * @returns Whether the suffix contains only icons and their separators
 */
function hasOnlyIcons(tail: string) {
  let found = false

  for (const char of tail) {
    if (char === ' ' || char === '\uFE0F') {
      continue
    }

    if (!isIcon(char)) {
      return false
    }

    found = true
  }

  return found
}

/**
 * Separate viewing instructions and credits from punctuation belonging to the title.
 * @param lower - Lowercase episode suffix
 * @param end - Possible end of the title
 * @returns Whether a playback note or closing decoration follows
 */
function isPlaybackBoundary(lower: string, end: number) {
  return (
    isPlaybackEnding(lower, end)
    || (lower[end] === ' ' && hasOnlyIcons(lower.slice(end + 1)))
    || (lower[end] === ',' && isPlatformCredit(lower.slice(end + 1)))
    || PLAYBACK_BOUNDARY_PHRASES.some(cue => lower.startsWith(cue, end))
  )
}

/**
 * Prefer the release predicate as the title boundary. Accept standalone titles after a genre or playback cue.
 * @param rest - Text starting with “of” after the episode number
 * @param start - Title offset after the preposition or genre field
 * @param playback - Whether playback or availability is explicit
 * @returns End offset or a negative value if absent
 */
function titleEnd(rest: string, start: number, playback: boolean) {
  // Allow space for seasons, credits, and decorations before checking the stripped title length.
  const limit = Math.min(
    MAX_SERIES_LENGTH * TITLE_SEARCH_LENGTH_MULTIPLIER,
    rest.length - 1,
  )
  const lower = rest.toLowerCase()

  const standalone = playback || start > ' of '.length

  for (let end = start + 1; end <= limit; end++) {
    if (isTitleBoundary(lower, end, standalone, playback)) {
      return end
    }

    if (rest[end] !== ' ') {
      continue
    }

    // A trailer may already be available while the episode itself is still scheduled.
    if (FUTURE_RELEASE_PHRASES.some(cue => lower.startsWith(cue, end))) {
      return -1
    }

    if (isRelease(lower.slice(end + 1))) {
      return end
    }
  }

  return standalone ? rest.length : -1
}

/**
 * Read an explicit subject following a viewing prompt or a series announcement.
 * @param sentence - Text starting with the release predicate
 * @returns Title and text remaining after removing the subject, when unambiguous
 */
function announcedSubject(sentence: string) {
  const lower = sentence.toLowerCase()

  if (!isRelease(lower)) {
    return undefined
  }

  for (const cue of ANNOUNCED_TITLE_CUES) {
    // Restrict the search to the opening, before unrelated links and credits.
    const at = lower.slice(0, MAX_SERIES_LENGTH).indexOf(cue)

    if (at < 0) {
      continue
    }

    const start = at + cue.length
    const end = lower.indexOf(cue.endsWith('. ') ? '.' : ' is ', start)
    const field = sentence.slice(start, end)
    const lowerField = field.toLowerCase()

    if (
      end <= start
      || field.search(RE_EPISODE) >= 0
      || field === lowerField
      || ANNOUNCEMENT_CLOSINGS.has(lowerField)
    ) {
      continue
    }

    const title = leadingTitle(field)

    if (title !== undefined) {
      return {
        title,
        tail: sentence.slice(0, start) + sentence.slice(end),
      }
    }
  }

  return undefined
}

/**
 * Select the tag immediately after a series label while preserving credits and later numbers.
 * @param field - Text following the episode preposition
 * @returns Tagged title and remaining text for an explicit series introduction
 */
function taggedSeries(field: string) {
  // A category tag may precede the label. Only the tag directly after it names the program.
  const lower = field.toLowerCase()

  if (!TAGGED_SERIES_PREFIXES.some(prefix => lower.startsWith(prefix))) {
    return undefined
  }

  for (const tag of field.matchAll(RE_HASHTAG)) {
    if (tag.index > MAX_SERIES_LENGTH) {
      break
    }

    const intro = lower.slice(0, tag.index).trimEnd()

    if (intro.includes('.') || intro.search(RE_EPISODE) >= 0) {
      break
    }

    if (TAGGED_SERIES_LABELS.some(label => intro.endsWith(label))) {
      return {
        title: tag[0].slice(1),
        tail: field.slice(tag.index + tag[0].length),
      }
    }
  }

  return undefined
}

/**
 * Use an explicitly labeled hashtag or a quoted name after a playback instruction or a notice that the episode is out.
 * @param rest - Episode suffix starting with “of”
 * @returns Title and unconsumed text or undefined without a matching label or quote
 */
function playbackTitle(rest: string) {
  const field = rest.slice(' of '.length)
  const close = TITLE_QUOTES.find(([open]) => open === field[0])?.[1]

  if (close === undefined) {
    return taggedSeries(field)
  }

  let end = field.indexOf(close, 1)

  while (end > 0 && RE_LETTER.test(field.charAt(end + 1))) {
    end = field.indexOf(close, end + 1)
  }

  if (end < 2 || field.slice(0, end).search(RE_EPISODE) >= 0) {
    return undefined
  }

  return {
    title: field.slice(1, end),
    tail: field.slice(end + 1),
  }
}

/**
 * Skip an introductory quoted episode subtitle before the series name.
 * @param synopsis - First sentence after the release announcement
 * @returns Text beginning with the subject, preserving unpaired quotes
 */
function skipSubtitle(synopsis: string) {
  const intro = 'In '

  if (synopsis.startsWith(intro)) {
    const close = TITLE_QUOTES.find(
      ([open]) => synopsis[intro.length] === open,
    )?.[1]

    if (close) {
      const start = intro.length + 1
      const end = synopsis.indexOf(close, start)

      if (
        end > start
        && (synopsis[end - 1] === ',' || synopsis[end + 1] === ',')
      ) {
        return synopsis
          .slice(end + (synopsis[end + 1] === ',' ? 2 : 1))
          .trimStart()
      }
    }
  }

  return synopsis
}

/**
 * Locate a title used as the subject of a synopsis after a standalone release sentence.
 * @param rest - Original text after the episode number
 * @param boundaries - Phrases or separators allowed after the subject
 * @returns Marked title and remaining synopsis or undefined without a clear subject
 */
function synopsisTitle(rest: string, boundaries: readonly string[]) {
  const sentence = rest.trimStart()
  const announcement = announcedSubject(sentence)

  if (announcement) {
    return announcement
  }

  const boundary = Math.min(
    ...RELEASE_SENTENCE_ENDINGS.map(mark => sentence.indexOf(mark)).filter(
      index => index >= 0,
    ),
  )

  if (
    !Number.isFinite(boundary)
    || !isRelease(sentence.slice(0, boundary).toLowerCase())
    || sentence.slice(0, boundary).search(RE_EPISODE) >= 0
  ) {
    return undefined
  }

  const synopsis = skipSubtitle(sentence.slice(boundary + 1).trimStart())
  const limits = boundaries
    .map(verb => synopsis.indexOf(verb))
    .filter(index => index > 0 && index <= MAX_SERIES_LENGTH)
  const end = Math.min(...limits)
  const subject = synopsis.slice(0, end)

  // Keep other numbered announcements outside the title for conflict checks.
  if (
    !Number.isFinite(end)
    || subject.search(RE_EPISODE) >= 0
    || subject === subject.toLowerCase()
    || GENERIC_SYNOPSIS_SUBJECTS.has(subject)
  ) {
    return undefined
  }

  const title = leadingTitle(subject)

  return title === undefined
    ? undefined
    : {
        title,
        tail:
          sentence.slice(0, sentence.length - synopsis.length)
          + synopsis.slice(end),
      }
}

/**
 * Exclude guest credits and medium labels outside quoted program names.
 * @param raw - Field between the episode and the release details
 * @returns Marked title or undefined if the field has no usable name
 */
function programTitle(raw: string) {
  const field = raw.replace(RE_TRAILING_GUEST_CREDIT, '')

  // A medium label outside paired quotes belongs to the announcement.
  const quoted = field.toLowerCase().endsWith(' podcast')
    ? quotedTitle(field.slice(0, -' podcast'.length))
    : undefined

  return quoted ?? leadingTitle(field)
}

/**
 * Separate an unquoted program from its quoted episode title, with or without a guest credit.
 * @param raw - Episode subject before the release predicate
 * @returns Both marked fields or undefined when the quote names the program itself
 */
function programWithSubtitle(raw: string) {
  const field = withoutCast(raw)
  const quoted = quotedTitle(field.endsWith(',') ? field.slice(0, -1) : field)
  const split = quoted?.indexOf('《') ?? -1

  if (quoted === undefined || split <= 0) {
    return undefined
  }

  const program = quoted.slice(0, split).trimEnd()

  const initial = program.charAt(0)
  const lower = program.toLowerCase()
  // Generic introductions such as “the podcast” refer to the name inside the quotes.
  const generic = TAGGED_SERIES_PREFIXES.some(prefix =>
    TAGGED_SERIES_LABELS.some(
      label =>
        lower === prefix + label.trimStart()
        || lower === `${prefix}new${label}`,
    ),
  )

  if (
    generic
    || (initial === initial.toLowerCase() && !RE_ARABIC_DIGITS.test(initial))
  ) {
    return undefined
  }

  const title = leadingTitle(program)

  if (title === undefined) {
    return undefined
  }

  return {
    title,
    subtitle: quoted.slice(split),
  }
}

/**
 * Replace a generic series description with the name from the next sentence.
 * @param tail - Release predicate and following synopsis
 * @returns Episode fields preserving the release text for schedule and conflict checks
 */
function seriesSynopsis(tail: string) {
  const synopsis = synopsisTitle(tail, SERIES_SYNOPSIS_BOUNDARIES)

  return (
    synopsis && {
      title: synopsis.title,
      tail: ` ${synopsis.tail}`,
      subtitle: '',
    }
  )
}

/**
 * Extract a title between the preposition and the release predicate without consuming later numbers.
 * @param rest - Text starting at the end of the episode marker
 * @param playback - Whether playback or availability is explicit
 * @returns Marked program and optional subtitle, with the remaining release statement
 */
function episodeField(rest: string, playback: boolean) {
  const lower = rest.toLowerCase()
  const separator = ': '
  const colon = lower.indexOf(separator)
  const start =
    colon > 0 && lower.slice(0, colon).endsWith(' series')
      ? colon + separator.length
      : ' of '.length
  const end = titleEnd(rest, start, playback)

  // Keep later episode announcements outside title marks so conflicts remain visible.
  if (end <= start || rest.slice(0, end).search(RE_EPISODE) >= 0) {
    return undefined
  }

  // A host credit can follow the sentence containing the actual title.
  const host = lower.indexOf('. with ', start)
  const tail = rest.slice(end)
  const field = rest
    .slice(start, host > start && host < end ? host : end)
    .trim()

  // Keep commas in the name and remove only a trailing, tagged program description.
  const raw = field.replace(RE_TAGGED_SERIES_CREDIT, '')

  if (RE_SERIES_DESCRIPTION.test(raw)) {
    return seriesSynopsis(tail)
  }

  const named = programWithSubtitle(raw)

  if (named) {
    return {
      ...named,
      tail,
    }
  }

  const title = programTitle(raw)

  return title === undefined ? undefined : { title, tail, subtitle: '' }
}

/**
 * Locate the title after “of” or in a following synopsis, keeping other numbers for conflict checks.
 * @param text - Post containing English episode numbers
 * @param episode - First episode match
 * @returns Post with title marked or undefined without clear boundaries
 */
export function leadingEpisode(text: string, episode: RegExpExecArray) {
  const offset = episode.index + episode[0].length
  const rest = text.slice(offset)
  const lower = rest.toLowerCase()

  if (!lower.startsWith(' of ')) {
    // A title before the number takes precedence over a later synopsis.
    if (RE_LETTER.test(text.slice(0, episode.index))) {
      return undefined
    }

    const synopsis = synopsisTitle(rest, SYNOPSIS_PREDICATES)

    return synopsis
      ? `${text.slice(0, episode.index)}${synopsis.title} ${episode[0]} ${synopsis.tail}`
      : undefined
  }

  const prefix = text.slice(0, episode.index)
  const before = prefix.toLowerCase().trimEnd()
  const instruction = PLAYBACK_VERBS.some(
    verb =>
      before.endsWith(verb)
      && !RE_LETTER.test(before.charAt(before.length - verb.length - 1)),
  )
  const available = AVAILABILITY_PHRASES.some(cue => before.includes(cue))
  const playback = instruction || available ? playbackTitle(rest) : undefined

  if (playback) {
    return `${prefix}《${playback.title}》 ${episode[0]}${playback.tail}`
  }

  const field = episodeField(rest, instruction || available)

  return field === undefined
    ? undefined
    : `${prefix}${field.title} ${episode[0]}${field.subtitle}${field.tail}`
}
