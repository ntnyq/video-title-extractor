import { expect, test } from 'vitest'
import { MAX_SERIES_LENGTH } from '../src/constants/config.ts'
import { RE_FIRST_EPISODE } from '../src/constants/episode.ts'
import { resolveSeriesSources } from '../src/extract/broadcast.ts'
import {
  buildCandidates,
  collectCandidateHashtags,
  extractTitleCandidates,
} from '../src/extract/candidates.ts'
import { isExcludedBody, parseTitleContext } from '../src/extract/context.ts'
import { findBareEpisode, findEpisodeInfo } from '../src/extract/episode.ts'
import { maskHeadingTitles, parsePostHeading } from '../src/extract/heading.ts'
import {
  collectSeriesNames,
  findBracketedSeriesNames,
} from '../src/extract/series.ts'
import { extractBoundaryFeatures } from '../src/features/boundary.ts'
import { extractFeatures } from '../src/features/index.ts'
import { extractNgrams } from '../src/features/ngrams.ts'
import { extractVideoTitle } from '../src/index.ts'
import { indexWeights } from '../src/model/gram-index.ts'
import { selectBestCandidate } from '../src/model/predict.ts'
import weights from '../src/model/weights.json' with { type: 'json' }
import { normalizeAnnouncement } from '../src/normalize/announcement.ts'
import { normalizeArchivePost } from '../src/normalize/archive.ts'
import { normalizeFollowups } from '../src/normalize/followups.ts'
import {
  finalizeHeading,
  normalizeHeadingContent,
  normalizePostHeading,
  normalizeTitleReferences,
} from '../src/normalize/index.ts'
import { normalizeTranslatedHeading } from '../src/normalize/languages/bilingual.ts'
import { normalizeEnglishHeading } from '../src/normalize/languages/en.ts'
import { normalizeJapaneseEpisodes } from '../src/normalize/languages/ja.ts'
import { normalizeSubtitledRelease } from '../src/normalize/languages/ko.ts'
import { normalizeChineseHeading } from '../src/normalize/languages/zh.ts'
import { stripEpisodeLinks } from '../src/normalize/links.ts'
import { normalizePinnedRelease } from '../src/normalize/pinned.ts'
import { normalizePlatformPost } from '../src/normalize/platform.ts'
import { normalizePostText } from '../src/normalize/post.ts'
import { markProgramTitle } from '../src/normalize/program.ts'
import {
  markReleaseFields,
  normalizeReleaseFormat,
} from '../src/normalize/release.ts'
import { normalizeSerialPost } from '../src/normalize/serial.ts'
import { normalizeSharedPost } from '../src/normalize/sharing.ts'
import { normalizeCollection } from '../src/normalize/title.ts'
import { cleanPostText, removePostNoise } from '../src/utils/text.ts'
import { listSampleFiles, readSamples } from '../training/scripts/samples.ts'
import { archiveRules, groupArchivePosts } from './archive.ts'

/**
 * Prepare each stage's inputs outside the timed loops.
 */
const posts = listSampleFiles('holdout')
  .flatMap(readSamples)
  .map(({ text }) => ({
    text,
  }))

/**
 * Use the same cleaned posts to isolate each normalization function.
 */
const cleaned = posts.map(({ text }) => cleanPostText(text))

/**
 * Replay normalized headings before bracketed seasons and program labels are separated.
 */
const headings = cleaned.map(text => normalizePostHeading(text))

/**
 * Preserve post indices for selecting the multi-candidate cohort.
 */
const candidatesByPost = posts.map(({ text }) => extractTitleCandidates(text))

/**
 * Keep only posts reaching the scoring stage for the isolated scoring benchmark.
 */
const groups = candidatesByPost.filter(group => group.length > 0)

/**
 * Use script groups as a reproducible proxy for mixed-language text after link removal.
 */
const scripts = [
  /[a-z]{3}/i,
  /\p{Script=Han}/u,
  /[\p{Script=Hiragana}\p{Script=Katakana}]/u,
  /\p{Script=Hangul}/u,
]

/**
 * Exercise scoring on a long body even when most long holdout posts yield no candidates.
 */
const stress = {
  text: `长安 朝歌 晚风 故人 孤城 新月 远山 南城 第3集\n${'雨后的街道上空无一人。駅で彼女を待っていた。The last train was late. 기차가 도착했다.\n'.repeat(
    64,
  )}`,
}

/**
 * Keep overlapping cohorts in file order and classify them outside the timed loop.
 */
const scenarios = {
  extraction: posts,
  'long posts': posts.filter(({ text }) => text.length >= 512),
  'multiple candidates': posts.filter(
    (_, i) => (candidatesByPost[i]?.length ?? 0) > 1,
  ),
  'mixed scripts': posts.filter(
    (_, i) =>
      scripts.filter(script => script.test(cleaned[i] ?? '')).length >= 2,
  ),
  'combined stress': [stress],
}

/**
 * Each candidate has its own title-masked context.
 */
const contexts = groups.flatMap(group =>
  group.map(candidate => candidate.context),
)

/**
 * Replay the masked bodies and completion flags of posts that reached title selection.
 */
const parsed = posts.flatMap(({ text }) => {
  const post = parseTitleContext(text)

  return post ? [post] : []
})

/**
 * Include all proposed names before validation to time feature extraction alone.
 */
const inputs = parsed.flatMap(post => {
  const tags = collectCandidateHashtags(post)

  return post.names.map(name => ({
    post,
    name,
    matched: tags?.has(`#${name.series}`) ?? false,
  }))
})

/**
 * Each iteration processes the full input batch. Times are in milliseconds.
 */
const options = {
  warmupTime: 300,
  warmupIterations: 5,
  time: 1000,
  iterations: 20,
}

for (const [label, batch] of Object.entries(scenarios)) {
  test(label, async ({ bench }) => {
    if (label === 'combined stress') {
      expect(extractTitleCandidates(stress.text)).toHaveLength(8)
    }

    const run = extractVideoTitle
    let total = 0

    await bench(`extractVideoTitle × ${batch.length}`, () => {
      for (const post of batch) {
        total += run(post).confidence
      }
    }).run(options)
    expect(total).toBeGreaterThan(0)
  })
}

/**
 * Replay the input of each cleaning step, preserving the production order.
 */
const raw = posts.map(post => post.text)
/**
 * Preserve full-width conversions before checking for linked episodes.
 */
const normalized = raw.map(text => text.normalize('NFKC'))
/**
 * Keep ordinary URLs and mentions for the noise removal benchmark.
 */
const stripped = normalized.map(stripEpisodeLinks)

for (const [label, batch, run] of [
  ['raw cleaning', raw, cleanPostText],
  ['Unicode normalization', raw, (text: string) => text.normalize('NFKC')],
  ['episode links', normalized, stripEpisodeLinks],
  ['noise removal', stripped, removePostNoise],
] as const) {
  test(label, async ({ bench }) => {
    let total = 0

    await bench(`${label} × ${batch.length}`, () => {
      for (const text of batch) {
        total += run(text).length
      }
    }).run(options)
    expect(total).toBeGreaterThan(0)
  })
}

/**
 * Replay every successfully masked body, even if an earlier check could skip parsing.
 */
const bodies = cleaned.flatMap(text => parsePostHeading(text)?.body ?? [])

test('body exclusions', async ({ bench }) => {
  let total = 0

  await bench(`isExcludedBody × ${bodies.length}`, () => {
    for (const body of bodies) {
      total += Number(isExcludedBody(body))
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

/**
 * Measure all exits before candidate assembly, including conflicting headings.
 */
const rejected = raw.filter(text => !parseTitleContext(text))

test('early fallback', async ({ bench }) => {
  let total = 0

  await bench(`parseTitleContext × ${rejected.length}`, () => {
    for (const text of rejected) {
      total += Number(parseTitleContext(text) === undefined)
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('character features', async ({ bench }) => {
  const run = extractNgrams
  let total = 0

  await bench(`extractNgrams × ${contexts.length}`, () => {
    for (const context of contexts) {
      total += run(context).size
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

/**
 * Reconstruct the serial pipeline so each scan sees the actual preceding replacements.
 */
const fields = cleaned.map(markReleaseFields)

/**
 * Apply platform rewrites before measuring pinned release detection.
 */
const pinned = fields.map(normalizePlatformPost)

/**
 * Replay the remaining episode markers after pinned release detection.
 */
const followups = pinned.map(normalizePinnedRelease)

/**
 * Preserve current releases when preparing the announcement inputs.
 */
const announcements = followups.map(normalizeFollowups)

/**
 * Archive rules run on the output of announcement detection.
 */
const archives = announcements.map(normalizeAnnouncement)

for (const [name, text, expected] of archiveRules) {
  test(`archive rule ${name}`, async ({ bench }) => {
    expect(normalizeArchivePost(text)).toBe(expected)
    // Batch short matches to keep timer overhead small relative to each measurement.
    const repetitions = 128
    let total = 0

    await bench(`normalizeArchivePost × ${repetitions}`, () => {
      for (let i = 0; i < repetitions; i++) {
        total += normalizeArchivePost(text).length
      }
    }).run(options)
    expect(total).toBeGreaterThan(0)
  })
}

/**
 * Language-specific rules can introduce title marks needed by later scans.
 */
const content = fields.map(normalizeHeadingContent)

/**
 * Preserve missing opening marks repaired by the reference rules.
 */
const references = content.map(normalizeTitleReferences)

/**
 * Reuse formatted releases for the final title and number scans.
 */
const formatted = references.map(normalizeReleaseFormat)

for (const [name, run, batch = cleaned] of [
  ['serial pipeline', normalizeSerialPost, fields],
  ['serial pipeline pinned releases', normalizePinnedRelease, pinned],
  ['serial pipeline follow-ups', normalizeFollowups, followups],
  ['platform headings', normalizePlatformPost, fields],
  ['release announcements', normalizeAnnouncement, announcements],
  ['archive headings', normalizeArchivePost, archives],
  ...Array.from(
    groupArchivePosts(archives),
    ([group, groupPosts]) =>
      [`archive group ${group}`, normalizeArchivePost, groupPosts] as const,
  ),
  ['title references', normalizeTitleReferences, content],
  ['release format', normalizeReleaseFormat, references],
  ['final heading rules', finalizeHeading, formatted],
  ['heading normalization', normalizePostHeading],
  ['serial normalization', normalizeSerialPost],
  ['release fields', markReleaseFields],
  ['pinned releases', normalizePinnedRelease],
  ['English headings', normalizeEnglishHeading],
  ['Chinese headings', normalizeChineseHeading],
  ['Japanese episodes', normalizeJapaneseEpisodes],
  ['Korean subtitles', normalizeSubtitledRelease],
  ['translated headings', normalizeTranslatedHeading],
  ['collections', normalizeCollection],
  ['shared posts', normalizeSharedPost],
  ['follow-ups', normalizeFollowups],
  ['episode references', normalizePostText],
] as const) {
  test(name, async ({ bench }) => {
    let total = 0

    await bench(`${run.name} × ${batch.length}`, () => {
      for (const text of batch) {
        total += run(text).length
      }
    }).run(options)
    expect(total).toBeGreaterThan(0)
  })
}

/**
 * Exclude normalization and program marking from the two title benchmarks.
 */
const marked = headings.map(text => markProgramTitle(text))

test('title matching', async ({ bench }) => {
  let total = 0

  await bench(`findBracketedSeriesNames × ${marked.length}`, () => {
    for (const text of marked) {
      total += findBracketedSeriesNames(text).length
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('title masking', async ({ bench }) => {
  let total = 0

  await bench(`maskHeadingTitles × ${marked.length}`, () => {
    for (const text of marked) {
      total += maskHeadingTitles(text)?.body.length ?? 0
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

/**
 * Reconstruct the same title sources used by the parser without timing normalization again.
 */
const sources = parsed.flatMap(({ normalizedText, episodeInfo }) => {
  const head = parsePostHeading(normalizedText)

  return head
    ? [
        {
          head,
          options: {
            sources: resolveSeriesSources(head, episodeInfo),
            episodeInfo,
            maxSeriesLength: MAX_SERIES_LENGTH,
          },
        },
      ]
    : []
})

test('candidate boundaries', async ({ bench }) => {
  let total = 0

  await bench(`collectSeriesNames × ${sources.length}`, () => {
    for (const source of sources) {
      total += collectSeriesNames(source.head, source.options).length
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('boundary features', async ({ bench }) => {
  let total = 0

  await bench(`extractBoundaryFeatures × ${inputs.length}`, () => {
    for (const { post, name, matched } of inputs) {
      total += extractBoundaryFeatures(name, post.titles, matched).length
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

/**
 * Replay whole posts so candidates can share scans of the same masked body.
 */
const assembly = {
  'candidate assembly': parsed,
  'competing candidates': parsed.filter(post => post.names.length > 1),
  'long candidate assembly': [parseTitleContext(stress.text)].filter(
    post => post !== undefined,
  ),
}

for (const [label, batch] of Object.entries(assembly)) {
  test(label, async ({ bench }) => {
    let total = 0
    const limits = {}

    await bench(`buildCandidates × ${batch.length}`, () => {
      for (const post of batch) {
        total += buildCandidates(post, limits).length
      }
    }).run(options)
    expect(total).toBeGreaterThan(0)
  })
}

test('heading parsing', async ({ bench }) => {
  let total = 0

  await bench(`parsePostHeading × ${cleaned.length}`, () => {
    for (const text of cleaned) {
      total += parsePostHeading(text)?.body.length ?? 0
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('candidate generation', async ({ bench }) => {
  let total = 0

  await bench(`extractTitleCandidates × ${posts.length}`, () => {
    for (const { text } of posts) {
      total += extractTitleCandidates(text).length
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('structured features', async ({ bench }) => {
  let total = 0

  await bench(`extractFeatures × ${inputs.length}`, () => {
    for (const { post, name, matched } of inputs) {
      total += extractFeatures(post, name, matched).length
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

/**
 * Select misses before timing. Bare numbers and completion markers can still produce a result.
 */
const misses = cleaned.filter(text => !RE_FIRST_EPISODE.test(text))

test('episode misses', async ({ bench }) => {
  let total = 0

  await bench(`findEpisodeInfo × ${misses.length}`, () => {
    for (const text of misses) {
      total += Number(findEpisodeInfo(text, false) === undefined)
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

/**
 * Keep the same eight titles but vary each Han run to isolate reuse across candidates.
 */
const sharedBody = extractTitleCandidates(
  `长安 朝歌 晚风 故人 孤城 新月 远山 南城 第3集\n${Array.from(
    { length: 64 },
    (_, i) => `雨后的街道上${String.fromCharCode(0x4e00 + i)}空无一人。`,
  ).join('')}`,
)

/**
 * Compare ranking on real groups and a long shared body without timing candidate generation.
 */
const scoring = {
  'model scoring': groups,
  'competing scores': groups.filter(group => group.length > 1),
  'shared body scores': [sharedBody],
}

for (const [label, batch] of Object.entries(scoring)) {
  test(label, async ({ bench }) => {
    if (label === 'shared body scores') {
      expect(sharedBody).toHaveLength(8)
    }

    let total = 0
    const config = { weights: indexWeights(weights) }

    await bench(`selectBestCandidate × ${batch.length}`, () => {
      for (const group of batch) {
        total += selectBestCandidate(group, config).confidence
      }
    }).run(options)
    expect(total).toBeGreaterThan(0)
  })
}

test('model indexing', async ({ bench }) => {
  let total = 0

  await bench('indexWeights × 1', () => {
    total += indexWeights(weights).gramLengths?.size ?? 0
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('episode parsing', async ({ bench }) => {
  let total = 0

  await bench(`findEpisodeInfo × ${parsed.length}`, () => {
    for (const { body, episodeInfo } of parsed) {
      total += Number(
        Boolean(findEpisodeInfo(body, episodeInfo.hasCompleteMarker)),
      )
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

test('program titles', async ({ bench }) => {
  let total = 0

  await bench(`markProgramTitle × ${headings.length}`, () => {
    for (const text of headings) {
      total += markProgramTitle(text).length
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})

// Exercise misses on every post, including those normally handled by explicit episode markers.
test('bare episode lookup', async ({ bench }) => {
  let total = 0

  await bench(`findBareEpisode × ${cleaned.length}`, () => {
    for (const text of cleaned) {
      total += Number(Boolean(findBareEpisode(text)))
    }
  }).run(options)
  expect(total).toBeGreaterThan(0)
})
