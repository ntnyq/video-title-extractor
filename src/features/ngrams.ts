import { RE_FIRST_EPISODE } from '../constants/episode.ts'
import {
  ANNOUNCEMENT_VERBS,
  BROADCAST_DELAY_PHRASES,
  COMMENTARY_LABELS,
  COMMENTARY_PREFIXES,
  EPISODE_WORD_SPLIT_LIMIT,
  FUTURE_RELEASE_VERBS,
  MAX_NGRAM_LENGTH,
  MIN_NGRAM_LENGTH,
  RATING_CONTEXT_WORD_LIMIT,
  RATING_WORDS,
  RELEASE_CONTEXT_END,
  REVIEW_WORDS,
  RE_CHARACTER_NGRAM_RUN,
  RE_ENGLISH_EPISODE_HINT,
  SCHEDULE_DAY_WORDS,
  SCHEDULE_PHRASES,
  SCHEDULE_TIME_WORDS,
  SEGMENT_DEDUP_THRESHOLD,
} from '../constants/ngrams.ts'
import { isRelease } from '../normalize/languages/en.ts'

/**
 * Extract phrases after English season and episode codes and Han or kana 2–4-grams for one candidate.
 * @param context - Text without titles, URLs, or accounts
 * @param lengths - Optional inference index. Training enumerates every sequence.
 * @param runs - Character features shared by candidates for one post and model
 * @returns Distinct character sequences
 */
export function extractNgrams(
  context: string,
  lengths?: ReadonlyMap<string, number>,
  runs?: Map<string, string[]>,
) {
  const grams = new Set<string>()

  // Only learn words next to the first episode number to limit the influence of later schedules and platforms.
  const episode = RE_ENGLISH_EPISODE_HINT.test(context)
    ? RE_FIRST_EPISODE.exec(context)
    : null

  if (episode?.[4] !== undefined) {
    addEpisodeWords(grams, context, episode)
  }

  const segments = context.match(RE_CHARACTER_NGRAM_RUN)

  if (!segments) {
    return grams
  }

  // Repeated runs add no new features. Keep first occurrence order and avoid a second set on short posts.
  const runsToProcess =
    segments.length > SEGMENT_DEDUP_THRESHOLD ? new Set(segments) : segments

  for (const segment of runsToProcess) {
    if (runs) {
      addSharedRun(grams, segment, runs, lengths)
    } else {
      addCharacterNgrams(grams, segment, lengths)
    }
  }

  return grams
}

/**
 * Reuse exact runs after title masking, in each candidate's own order.
 * @param grams - Ordered features of this candidate
 * @param segment - Contiguous run of Han or kana characters
 * @param runs - Features indexed by run for this post and model
 * @param lengths - Longest weighted sequence per prefix
 */
function addSharedRun(
  grams: Set<string>,
  segment: string,
  runs: Map<string, string[]>,
  lengths?: ReadonlyMap<string, number>,
) {
  const features = runs.get(segment)

  if (features) {
    for (const gram of features) {
      grams.add(gram)
    }

    return
  }

  const emitted: string[] = []

  addCharacterNgrams(grams, segment, lengths, emitted)
  runs.set(segment, emitted)
}

/**
 * Extend prefixes in code point order to preserve the model's summation order.
 * @param grams - Ordered features for this candidate
 * @param segment - Contiguous run of Han or kana characters
 * @param lengths - Longest weighted sequence for each prefix, if indexed
 * @param emitted - Optional list of all grams from this run, including ones seen in previous runs
 */
function addCharacterNgrams(
  grams: Set<string>,
  segment: string,
  lengths?: ReadonlyMap<string, number>,
  emitted?: string[],
) {
  const chars = Array.from(segment)

  for (let start = 0; start + MIN_NGRAM_LENGTH <= chars.length; start++) {
    let gram = chars[start] ?? ''

    for (let offset = 1; offset < MIN_NGRAM_LENGTH; offset++) {
      gram += chars[start + offset] ?? ''
    }

    const max = lengths ? lengths.get(gram) : MAX_NGRAM_LENGTH

    // An unweighted bigram may still begin a weighted trigram or four-gram.
    if (max === undefined) {
      continue
    }

    recordGram(grams, gram, emitted)

    for (
      let size = MIN_NGRAM_LENGTH + 1;
      size <= max && start + size <= chars.length;
      size++
    ) {
      gram += chars[start + size - 1] ?? ''
      recordGram(grams, gram, emitted)
    }
  }
}

/**
 * Record even a duplicate gram because another candidate may mask its earlier occurrence.
 * @param grams - Ordered features of this candidate
 * @param gram - Current character sequence
 * @param emitted - Features to replay for the same run in subsequent candidates
 */
function recordGram(grams: Set<string>, gram: string, emitted?: string[]) {
  grams.add(gram)
  emitted?.push(gram)
}

/**
 * Check timing and release verbs near the current episode to avoid treating Next in a translation as a preview.
 * @param opening - First words after the current episode number
 * @returns Whether a future broadcast or release is scheduled
 */
function isScheduled(opening: string[]) {
  const [first, second] = opening
  const scheduled = opening.some(word => SCHEDULE_TIME_WORDS.has(word))
  const announcement = opening.some(word => ANNOUNCEMENT_VERBS.has(word))
  const future = first === 'will' && FUTURE_RELEASE_VERBS.has(second ?? '')

  return (
    future
    || scheduled
    || (announcement && (opening.includes('this') || opening.includes('next')))
  )
}

/**
 * Distinguish a scheduled release from an invitation to watch an already available episode.
 * @param opening - First words following the episode and title
 * @returns Whether a future time directly qualifies the release verb
 */
function hasReleaseTime(opening: string[]) {
  const [verb, status, time, day] = opening

  if (verb !== 'is' || (status !== 'out' && status !== 'live')) {
    return false
  }

  return (
    SCHEDULE_TIME_WORDS.has(time ?? '')
    || ((time === 'this' || time === 'next')
      && SCHEDULE_DAY_WORDS.has(day ?? ''))
  )
}

/**
 * Distinguish viewer comments, post-release invitations, and later schedules.
 * @param grams - Distinct features for this post
 * @param words - English words after the first episode number
 * @returns Whether the opening indicates availability
 */
function addEnglishContext(grams: Set<string>, words: string[]) {
  // Ignore the next episode’s schedule when assessing the current episode.
  const nextEpisode = words.findIndex(
    word => word === 'episode' || word === 'ep',
  )
  // Removing the title from episode-first text leaves the release predicate directly after “of”.
  const opening = words.slice(
    words[0] === 'of' ? 1 : 0,
    nextEpisode < 0
      ? RELEASE_CONTEXT_END
      : Math.min(nextEpisode, RELEASE_CONTEXT_END),
  )
  const phrase = opening.join(' ')
  const scheduled = hasReleaseTime(opening)
  const available = isRelease(phrase) && !scheduled

  if (!available) {
    if (
      words.some(word => REVIEW_WORDS.has(word))
      || COMMENTARY_PREFIXES.some(cue => phrase.startsWith(cue))
    ) {
      grams.add('en:commentary')
    }

    if (
      scheduled
      || isScheduled(opening)
      || BROADCAST_DELAY_PHRASES.some(cue => phrase.includes(cue))
    ) {
      grams.add('en:scheduled')
    }
  }

  return available
}

/**
 * Words after the episode number may miss a review or hiatus notice before the title.
 * @param grams - Current candidate’s context features
 * @param prefix - Text before the episode number with the candidate removed
 */
function addEnglishPrefix(grams: Set<string>, prefix: string) {
  if (COMMENTARY_LABELS.some(label => prefix.startsWith(label))) {
    grams.add('en:commentary')
  }

  if (SCHEDULE_PHRASES.some(label => prefix.includes(label))) {
    grams.add('en:scheduled')
  }
}

/**
 * Record preceding programs and schedules and following phrases to limit the effect of viewer reactions.
 * @param grams - Features for this post
 * @param context - Post without candidate titles
 * @param episode - First English episode number
 */
function addEpisodeWords(
  grams: Set<string>,
  context: string,
  episode: RegExpExecArray,
) {
  const tail = context.slice(episode.index + episode[0].length).toLowerCase()
  const words = tail.split(/[^a-z]+/u, EPISODE_WORD_SPLIT_LIMIT).filter(Boolean)
  const [first, second] = words
  const prefix = context.slice(0, episode.index).toLowerCase().trim()

  const available = addEnglishContext(grams, words)

  addEnglishPrefix(grams, prefix)

  // Look within the opening clause for rating sources and scores several words from the episode number.
  if (
    !available
    && words
      .slice(0, RATING_CONTEXT_WORD_LIMIT)
      .some(word => RATING_WORDS.has(word))
  ) {
    grams.add('en:rating')
  }

  // “Is now” in a ranking update gives no release information.
  if (
    first !== undefined
    && (available || first !== 'is' || second !== 'now')
  ) {
    grams.add(`en:${first}`)

    if (second !== undefined) {
      grams.add(`en:${first} ${second}`)
    }
  }
}
