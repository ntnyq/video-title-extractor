# video-title-extractor

English | [简体中文](./README.zh-CN.md)

[![CI](https://github.com/ntnyq/video-title-extractor/workflows/CI/badge.svg)](https://github.com/ntnyq/video-title-extractor/actions)
[![NPM VERSION](https://img.shields.io/npm/v/video-title-extractor.svg)](https://www.npmjs.com/package/video-title-extractor)
[![NPM DOWNLOADS](https://img.shields.io/npm/dy/video-title-extractor.svg)](https://www.npmjs.com/package/video-title-extractor)
[![LICENSE](https://img.shields.io/github/license/ntnyq/video-title-extractor.svg)](https://github.com/ntnyq/video-title-extractor/blob/main/LICENSE)

Extract the series title, season, episode, episode range, and part from Chinese short drama posts. The default entry runs synchronously in the browser with bundled model weights. It requires no runtime dependencies, network access, or GPU. It processes text only and does not analyze video or audio.

## Install

```shell
npm install video-title-extractor
```

```shell
yarn add video-title-extractor
```

```shell
pnpm add video-title-extractor
```

## Plugin integration

```ts
import { extractVideoTitle } from 'video-title-extractor'

const result = extractVideoTitle({
  text: '🔥 AI短剧《末日求生》第十二集，精彩继续！',
  mediaCount: 1,
})
// result.series is "末日求生" and result.episode is 12

function downloadTitle(original: string) {
  if (result.fallback) return original
  const { series, season, episode, episodeEnd, part } = result
  const pad = (n: number) => String(n).padStart(3, '0')
  const range = episodeEnd ? `-${pad(episodeEnd)}` : ''
  return [
    series,
    season && `第${season}季`,
    episode && `第${pad(episode)}${range}集`,
    part,
  ]
    .filter(Boolean)
    .join('-')
}
// downloadTitle('original') returns "末日求生-第012集"
```

Your plugin handles reserved filename characters, duplicate names, and file extensions. The extractor applies NFKC normalization, which converts some full-width punctuation to half-width characters. For posts with multiple videos, set `mediaCount` to the actual video count. It defaults to 1.

| Field                             | Description                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `category`, `method`              | `drama` and `model` for an accepted title, or `unknown` and `fallback` on fallback.                                             |
| `title`, `series`                 | Both contain the series title. On fallback, all title and numbering fields are `null`.                                          |
| `season`, `episode`, `episodeEnd` | Season, first episode, and last episode. Missing values are `null`. A complete work can omit episode numbers.                   |
| `part`, `episodeTitle`            | Part marker (上, 中, or 下) and subtitle introduced by a colon immediately after the episode number. Missing values are `null`. |
| `confidence`                      | Uncalibrated softmax probability of the best candidate, or 0 if there is no candidate.                                          |
| `fallback`                        | `true` by default if there is no unique candidate, the post has multiple videos, or the score is below 0.8.                     |

Supported formats include `第十二集`, `第1至12集`, `S02E03`, and `EP.04`. The extractor also checks standalone two- or three-digit numbers in posts tagged as short dramas. Keep the original filename if the post contains only a synopsis, lacks a title, or lists conflicting titles. Ordinary videos and informal posts without an explicit title can still produce false positives.

## Loading weights by language

The existing `extractVideoTitle` and `createVideoTitleExtractor` APIs use the complete model synchronously. To defer Japanese weights, import the factory from `video-title-extractor/lazy`. It returns a function immediately. Each call returns a `Promise<VideoTitleResult>` with the same extraction options and fallback reasons as the synchronous API.

```ts
import { createAsyncVideoTitleExtractor } from 'video-title-extractor/lazy'

const extract = createAsyncVideoTitleExtractor({
  languages: {
    preload: ['zh', 'en'],
    dynamic: ['ja'],
  },
  requireEpisode: true,
})

await extract.preload()
console.log(extract.loadedLanguages()) // ['zh', 'en']
const result = await extract({ text: '第4話「存在進化」 振り返り' })
console.log(result.fallback) // true
console.log(extract.loadedLanguages()) // ['zh', 'en', 'ja']
```

The shared model (`zh`) always supplies structured features and Han-only character sequences. The example shows the default language configuration. Languages in `preload` start loading at creation and score every post. Languages in `dynamic` score only matching posts, even after loading. Multiple languages can match. Preloading takes precedence if both lists contain a language.

After media validation, user preprocessing and length checks, detection applies NFKC normalization and removes URLs, handles and zero-width characters. Hashtag text counts. Patterns are checked first, then counts and ratios. Any match suffices. Ratios use all Unicode letters as the denominator.

| Language | Default triggers                                                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ja`     | A numbered episode such as 第12話, 配信中 or 放送開始, at least two kana, or at least one kana accounting for 20% or more of letters. Kana include hiragana, katakana and the prolonged sound mark. |
| `en`     | At least three runs of English letters, or at least four English letters accounting for 50% or more of letters. Used when English is dynamic.                                                       |

Each `detection` entry overrides individual fields for that language. Raising Japanese `minChars` to 3 retains the default ratio that matches 君の名 and the pattern that matches 第12話. English keeps its default ratio and minimum letter count.

Use `ja: { extraPatterns: [/新番/u] }` to add a Japanese pattern while keeping the defaults. Both 新番 and 第12話 will match. If you specify both fields, `patterns` replaces the default list first, then `extraPatterns` appends to it. Any matching pattern triggers loading.

To disable pattern matching, pass `patterns: []` and omit `extraPatterns`. Set `minChars`, `minWords` or `minRatio` explicitly to `undefined` to disable that check. For example, `ja: { minChars: 3, minRatio: undefined, patterns: [] }` checks only the kana count. To replace built-in detection, supply `languages.detect(text)` returning an array of language codes. Only codes in `dynamic` are eligible.

```ts
const extractMixed = createAsyncVideoTitleExtractor({
  languages: {
    preload: ['zh'],
    dynamic: ['en', 'ja'],
    detection: {
      ja: { minChars: 3 },
      en: { minWords: 2 },
    },
  },
})
```

`await extract.preload(['ja'])` warms the cache without changing scoring. Omit the argument to wait for the configured preload list. `loadedLanguages()` returns a snapshot of loaded languages. Each instance shares pending loads and combined weights across calls and runs detection on each post. Import failures reject calls waiting for that module.

Training still produces one model. The build splits its weights. To defer loading, import only the lazy entry, preserve dynamic imports and deploy all output files. Cache the modules in advance for offline use. Missed detections can change confidence and fallback decisions. Set `preload: ['zh', 'en', 'ja']` for full-model parity.

## Extraction options

Use `extractVideoTitle(input, options?)` for one post. For batches, `createVideoTitleExtractor(options?)` copies the settings and title lists and returns a one-argument function for `Array.map`. Omitting options or passing `{}` uses the defaults.

```ts
import {
  createVideoTitleExtractor,
  extractVideoTitle,
} from 'video-title-extractor'
import type { VideoTitleOptions } from 'video-title-extractor'

const options: VideoTitleOptions = {
  requireEpisode: true,
  allowEpisodeRange: false,
  allowPart: false,
  preprocess: text => text.replace(/^【独播】/, ''),
  accept: result => result.series !== '每日推荐',
}

const post = { text: '《末日求生》第1至12集' }
const result = extractVideoTitle(post, options)
if (result.fallback) console.log(result.reason) // 'episode-range'

const extract = createVideoTitleExtractor(options)
const results = [post, { text: '【独播】《末日求生》第12集' }].map(extract)
// results.map(item => item.episode) => [null, 12]
```

Lengths count UTF-16 code units. All bounds are inclusive. Both lists accept `readonly string[]` and match the extracted series exactly. Callback exceptions propagate to the caller.

| Option               | Default | Behavior                                                                                             |
| -------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `allowMultipleMedia` | `false` | Allow multiple videos, returning one result per post. The count must be a positive integer.          |
| `preprocess`         | `—`     | Transform raw text synchronously before the length check and built-in normalization.                 |
| `maxPostLength`      | `30000` | Maximum post length after preprocessing.                                                             |
| `minConfidence`      | `0.8`   | Minimum probability of the best candidate, from 0 to 1.                                              |
| `minConfidenceGap`   | `0`     | Minimum probability gap between the top two titles, from 0 to 1. Ignored for a single candidate.     |
| `minSeriesLength`    | `—`     | Minimum series length. Built-in rules apply by default.                                              |
| `maxSeriesLength`    | `60`    | Maximum series length. Raising it above 60 also admits longer candidates for scoring.                |
| `excludeSeries`      | `[]`    | Reject exact matches, even if also included.                                                         |
| `includeSeries`      | `—`     | Allow only exact matches. An empty list rejects every title.                                         |
| `requireEpisode`     | `false` | Require an episode number. Complete works may lack one.                                              |
| `requireSeason`      | `false` | Require a season number.                                                                             |
| `allowEpisodeRange`  | `true`  | Allow episode ranges.                                                                                |
| `allowPart`          | `true`  | Allow part markers such as 上, 中 and 下.                                                            |
| `minEpisode`         | `—`     | Minimum known episode number, checked against the start of a range.                                  |
| `maxEpisode`         | `—`     | Maximum known episode number, checked against the end of a range.                                    |
| `accept`             | `—`     | Check the read-only model result synchronously after all built-in checks. Return false to reject it. |

## Fallback reasons

Even with a lower threshold, the winning title must be unique and beat the model's fallback option. Title, episode and callback checks apply only to the winner. Rejection preserves its probability without reranking. Before scoring, the probability is 0.

Use `fallback` to narrow `VideoTitleResult` to `ModelVideoTitleResult` or `FallbackVideoTitleResult`. On fallback, `result.reason` gives the first failed check as a `VideoTitleFallbackReason`. To preserve existing output, this property is non-enumerable. Object spread and JSON serialization omit it. To persist it, use `{ ...result, reason: result.reason }` in the fallback branch.

- Input checks return `invalid-media-count`, `multiple-media` or `post-too-long`.
- Extraction and scoring return `no-candidate` (including conflicting numbers during parsing), `low-confidence` (below threshold or unable to beat fallback) or `ambiguous` (tied winners or insufficient gap).
- Series checks return `series-too-short`, `series-too-long`, `series-excluded` or `series-not-included`.
- Episode checks return `missing-episode`, `missing-season`, `episode-range`, `part` or `episode-out-of-bounds`.
- A custom rejection returns `rejected`.

## Development

- [Playground and data annotation](./playground/README.md)
- [Training and evaluation](./training/README.md)
- [Extraction benchmarks and performance comparisons](./bench/README.md) · [Archive processing](./bench/README.md#archive-processing) · [Serial normalization](./bench/README.md#serial-normalization) · [Full-text scans during heading normalization](./bench/README.md#full-text-scans-during-heading-normalization)

## License

[MIT](./LICENSE) License © 2026-PRESENT [ntnyq](https://github.com/ntnyq)
