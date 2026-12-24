import {
  RE_COMBINED_EPISODE_TITLE,
  RE_DRAMA_EDITION_HEADING,
  RE_FIRST_DRAMA_INSTALLMENT,
  RE_DRAMA_STORY_UPDATE,
  RE_TAG_PREFIXED_DRAMA,
  RE_EPISODE_BEFORE_SUBTITLE,
  RE_SUBTITLE_BEFORE_EPISODE,
} from '../constants/chinese.ts'
import { RE_TAGGED_DRAMA_COLLECTION } from '../constants/collection.ts'
import {
  RE_EPISODE_HEADING,
  RE_FIRST_EPISODE,
  RE_FIRST_LINKED_EPISODE,
  RE_LINKED_EPISODE,
  RE_SINGLE_DIGIT_DRAMA_HEADING,
} from '../constants/episode.ts'
import {
  RE_CATCH_UP_LABEL,
  RE_EPISODE_LINK_HINT,
  RE_EPISODE_LINK_SEPARATOR,
  RE_LEADING_EPISODE_LINK,
} from '../constants/links.ts'
import {
  RE_AI_DRAMA_SYNOPSIS_NUMBER,
  RE_DRAMA_LABEL,
} from '../constants/post.ts'
import { parseOptionalOrdinal } from '../utils/number.ts'

/**
 * Identify catch-up lists before URL removal erases the pairing of numbers and links.
 * @param text - Post with normalized punctuation
 * @returns Post retaining the release heading and any unlinked or conflicting numbers
 */
export function stripEpisodeLinks(text: string) {
  // Most URLs are unrelated to earlier episodes. Avoid parsing a heading without a linked number.
  if (
    !text.includes('/')
    || !RE_EPISODE_LINK_HINT.test(text)
    || !RE_FIRST_LINKED_EPISODE.test(text)
  ) {
    return text
  }

  // Split a quoted title and subtitle before locating the release number.
  const post = text.replace(RE_COMBINED_EPISODE_TITLE, '《$1》$2《$3》')
  const heading = readReleaseHeading(post)

  if (!heading) {
    return text
  }

  const { current, offset } = heading

  if (current === null || !(current > 0)) {
    return text
  }

  return post.slice(0, offset) + stripEarlierLinks(post.slice(offset), current)
}

/**
 * Read the release number before URL removal erases the earlier episode links.
 * @param text - Post with normalized punctuation and links intact
 * @returns Parsed number and end of the heading, or undefined when no heading matches
 */
function readReleaseHeading(text: string) {
  const drama = readDramaHeading(text)

  if (drama) {
    return drama
  }

  const tagged =
    RE_SINGLE_DIGIT_DRAMA_HEADING.exec(text)
    ?? RE_EPISODE_BEFORE_SUBTITLE.exec(text)
  const subtitled = RE_SUBTITLE_BEFORE_EPISODE.exec(text)
  const heading =
    tagged
    ?? subtitled
    ?? RE_AI_DRAMA_SYNOPSIS_NUMBER.exec(text)
    ?? RE_EPISODE_HEADING.exec(text)

  if (!heading) {
    return undefined
  }

  // Pipe-separated headings place the number after the subtitle in capture three.
  let number = heading[1] ?? heading[2]

  if (subtitled) {
    number = subtitled[3]
  } else if (tagged) {
    number = tagged[2]
  }

  return {
    current: parseOptionalOrdinal(number),
    offset: heading.index + heading[0].length,
  }
}

/**
 * Locate the current episode in a drama heading before stripping earlier links.
 * @param text - Post with normalized punctuation and links intact
 * @returns First episode number and offset after the episode or compilation marker
 */
function readDramaHeading(text: string) {
  const collection = RE_TAGGED_DRAMA_COLLECTION.exec(text)

  // Only episodes before the start of the released range qualify as earlier links.
  if (collection) {
    return {
      current: parseOptionalOrdinal(collection[2]),
      offset: collection[0].length,
    }
  }

  if (!RE_DRAMA_LABEL.test(text)) {
    return undefined
  }

  const title =
    RE_DRAMA_EDITION_HEADING.exec(text)
    ?? RE_DRAMA_STORY_UPDATE.exec(text)
    ?? RE_TAG_PREFIXED_DRAMA.exec(text)

  if (!title) {
    const installment = RE_FIRST_DRAMA_INSTALLMENT.exec(text)

    return installment
      ? {
          current: parseOptionalOrdinal(installment[1]),
          offset: installment.index + installment[0].length,
        }
      : undefined
  }

  // Skip tags and publisher names before reading the adjacent episode.
  const start = title[0].length
  const episode = RE_FIRST_EPISODE.exec(text.slice(start))

  if (!episode || text.slice(start, start + episode.index).trim()) {
    return undefined
  }

  return {
    current: parseOptionalOrdinal(episode[1] ?? episode[4]),
    offset: start + episode.index + episode[0].length,
  }
}

/**
 * Preserve an unlabeled index when every episode has its own link.
 * @param tail - Text following the release number
 * @param current - Released episode number
 * @returns Body without a verified list of earlier links
 */
function stripEarlierLinks(tail: string, current: number) {
  const links = [...tail.matchAll(RE_LINKED_EPISODE)]
  const first = links[0]

  if (!first) {
    return tail
  }

  // A list of equally linked episodes has no distinct release without an archive label.
  const prefix = tail.slice(0, first.index)
  const label = RE_CATCH_UP_LABEL.exec(prefix)

  if (!label && (links.length < 2 || RE_LEADING_EPISODE_LINK.test(prefix))) {
    return tail
  }

  const end = findListEnd(tail, links, first.index, current)

  return end === undefined
    ? tail
    : `${tail.slice(0, label?.index ?? first.index)} ${tail.slice(end)}`
}

/**
 * Verify that each consecutive link refers to a lower episode number.
 * @param tail - Text following the heading
 * @param links - Number and URL pairs in source order
 * @param start - Offset of the first pair
 * @param current - Released episode number
 * @returns Offset after the last link, or undefined for conflicting entries
 */
function findListEnd(
  tail: string,
  links: RegExpExecArray[],
  start: number,
  current: number,
) {
  let end = start

  for (const link of links) {
    // Preserve unrelated releases separated by another title or prose.
    if (!RE_EPISODE_LINK_SEPARATOR.test(tail.slice(end, link.index))) {
      return undefined
    }

    end = link.index + link[0].length
    const number = parseOptionalOrdinal(link[1] ?? link[2])

    if (number === null || !(number > 0 && number < current)) {
      return undefined
    }
  }

  return end
}
