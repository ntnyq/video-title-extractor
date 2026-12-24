# Extraction benchmarks

[简体中文](./README.zh-CN.md)

Run from the package root after installing dependencies.

```sh
pnpm run bench
pnpm run bench -t "archive group|archive headings|serial pipeline$|extraction$"
pnpm run bench -t "archive rule"
pnpm run bench -t "serial pipeline|archive headings|extraction$"
pnpm run bench -t "raw cleaning|Unicode normalization|episode links|noise removal|body exclusions|early fallback"
pnpm run bench -t "platform headings|release announcements|archive headings|title references|release format|final heading rules"
pnpm run bench -t "heading normalization|heading parsing|candidate generation|extraction$"
pnpm run bench -t "character features"
pnpm run bench -t "long posts|multiple candidates|mixed scripts|combined stress"
pnpm run bench -t "episode misses|competing scores|shared body scores"
pnpm run bench -t "headings|heading parsing|release fields|pinned releases|Japanese episodes|Korean subtitles|collections"
pnpm run bench -t "title matching|title masking|candidate boundaries|boundary features|candidate assembly|competing candidates"
```

[extract.bench.ts](./extract.bench.ts) uses the Vitest 5 benchmark fixture. Each iteration processes one batch. Vitest reports latency in milliseconds per batch and throughput in batches per second. Divide the mean batch time by the input count to estimate mean time per item. Percentiles describe whole batches.

| Test                            | Input per iteration                                                                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| extraction                      | All posts from [holdout](../training/data/holdout/) in filename and row order, passed to the synchronous API with default options           |
| long posts                      | Raw posts of at least 512 UTF-16 code units                                                                                                 |
| multiple candidates             | Posts with at least two candidates after validation and deduplication                                                                       |
| mixed scripts                   | Cleaned posts with at least two groups among runs of three or more ASCII letters, Han, kana and Hangul                                      |
| combined stress                 | One synthetic post of 3,676 UTF-16 code units with eight candidates and a Chinese, Japanese, English and Korean paragraph repeated 64 times |
| raw cleaning                    | Raw posts through NFKC, catch-up list handling, URL and mention removal, invisible character removal and trimming                           |
| Unicode normalization           | NFKC alone on raw posts                                                                                                                     |
| episode links                   | Normalized posts checked for verified lists of earlier episodes                                                                             |
| noise removal                   | Posts after catch-up list handling, including URL, mention and invisible character removal and trimming                                     |
| body exclusions                 | All masked bodies from standalone heading parsing, checked for video categories, numbered parts and Korean review links                     |
| early fallback                  | Raw posts that returned no title context, including conflicting headings and missing episode numbers                                        |
| character features              | One title-masked context per candidate generated from those posts                                                                           |
| serial pipeline                 | All serial rules after marking release fields                                                                                               |
| serial pipeline pinned releases | Pinned releases, previews and finales after platform rewrites                                                                               |
| serial pipeline follow-ups      | Multilingual headings and follow-up prompts after pinned releases                                                                           |
| platform headings               | Playback pointers, part fractions, platform titles and repeated episode numbers after release field marking                                 |
| release announcements           | Chinese, Japanese and English announcements and Korean title credits after platform, pinned and follow-up rules                             |
| archive group …                 | Seven batches grouped by the original archive filters, including misses                                                                     |
| archive rule …                  | One positive case per archive rewrite, repeated 128 times per batch across 23 tests                                                         |
| archive headings                | Collections, repeated ranges, Roman numerals and Thai season codes after announcement handling                                              |
| title references                | Repeated names, adaptation credits, download prompts and missing opening marks after serial and language rules                              |
| release format                  | Hashtags, seasons, decorations, ranges and edition numbers after title reference cleanup                                                    |
| final heading rules             | Title fields, badges, adjacent numbers and holiday specials after release formatting                                                        |
| heading normalization           | Complete heading normalization on cleaned posts                                                                                             |
| heading parsing                 | Cleaned posts through heading normalization, program detection, subtitle separation and title masking                                       |
| release fields                  | Name fields, comma-separated titles, collection numbers and HD labels                                                                       |
| pinned releases                 | Japanese and English episodes, trailers and finales in pinned posts                                                                         |
| English headings                | Premieres, channel credits, creator announcements and bracketed titles                                                                      |
| Chinese headings                | Drama tags, season numbers, episode subtitles and progress notices                                                                          |
| Japanese episodes               | Broadcast lists, episode labels, subtitles and ranges                                                                                       |
| Korean subtitles                | Korean titles and English subtitle markers                                                                                                  |
| translated headings             | Bilingual titles, translation boundaries and multilingual episode ranges                                                                    |
| collections                     | Compilations, full videos and bilingual installment numbers                                                                                 |
| serial normalization            | Serial release rules alone on cleaned posts                                                                                                 |
| program titles                  | Normalized headings before separating program titles and seasons                                                                            |
| episode parsing                 | Masked bodies and completion flags from successfully parsed contexts                                                                        |
| episode misses                  | Cleaned posts without a match for the explicit episode regex, passed to findEpisodeInfo with the completion flag off                        |
| bare episode lookup             | All cleaned posts passed directly to the bare-number matcher to measure the cost of misses                                                  |
| shared posts                    | Each post after Unicode normalization and removal of links and accounts                                                                     |
| follow-ups                      | The same cleaned posts for multilingual releases and follow-up notices                                                                      |
| episode references              | The same cleaned posts for episode references in the body                                                                                   |
| title matching                  | Match paired delimiters in normalized, program-marked headings and exclude labels and download prompts                                      |
| title masking                   | The same headings through matching, deduplication, subtitle selection, conflict checks and masking                                          |
| candidate boundaries            | Generate names and prefixes from precomputed headings, hashtags and episode details                                                         |
| boundary features               | Punctuation, prefix, hashtag and episode associations per proposed name                                                                     |
| candidate assembly              | Validate, deduplicate, mask and extract structured features from parsed posts                                                               |
| competing candidates            | Assemble only posts with multiple proposed names before validation, sharing scans within each post                                          |
| long candidate assembly         | Assemble eight candidates from the parsed combined stress post, excluding scoring                                                           |
| candidate generation            | Raw posts through parsing, title validation and structured feature extraction                                                               |
| structured features             | Preparsed contexts and proposed names before validation and deduplication                                                                   |
| model scoring                   | Nonempty candidate groups, including character features, linear scores, probabilities and acceptance checks                                 |
| competing scores                | Precomputed holdout groups with at least two candidates, scored with the indexed full model                                                 |
| shared body scores              | Eight candidates sharing 64 distinct Han runs in one synthetic post to isolate reuse across candidates                                      |
| model indexing                  | Build the prefix index for one loaded full model                                                                                            |

File reads, model loading and input preparation happen outside the timed loops. The first five tests call the synchronous API and include parsing and scoring. The remaining tests isolate individual functions. Each test warms up for at least 300 ms and 5 iterations, then measures at least 1,000 ms and 20 iterations.

## Archive processing

The comparison used 947 fixed holdout posts and identical weights on an Apple M5 Pro with Node.js 24.24.0, pnpm 12.30.1 and Vitest 5.1.2. The [original branch conditions](./archive.ts) assign each post to one group after announcement normalization. Posts that now return early stay in their original group. The 23 separate `archive rule` cases check expected output before timing 128 calls to the full archive function on one input per batch. These cases cover rewrites absent from the holdout set.

Of 223 numbered posts, 144 contained `of` and only three changed. The new filter checks for required wording, separators, codes and tags before checking episode numbers. Of 42 Japanese posts containing `話「`, only one had a matching emoji separator. Checking the separator first avoids scanning for title boundaries on the others.

Vitest ran the baseline, optimized version, optimized version and baseline in that order. Each column averages the two reported means in milliseconds per batch. Each group includes the cost of routing its posts.

| Test                            | Posts |   Before |    After |
| ------------------------------- | ----: | -------: | -------: |
| archive group numbered          |   223 |  0.15500 |  0.05765 |
| archive group anime             |   189 |  0.09840 |  0.06240 |
| archive group collections       |    53 |  0.01390 |  0.00920 |
| archive group season            |     1 |  0.00030 |  0.00030 |
| archive group title misses      |   185 |  0.03495 |  0.02880 |
| archive group episode misses    |   168 |  0.03260 |  0.02990 |
| archive group collection misses |   128 |  0.01695 |  0.01580 |
| archive headings                |   947 |  0.38235 |  0.23200 |
| serial pipeline                 |   947 |  2.42730 |  2.23210 |
| extraction                      |   947 | 20.12755 | 23.17360 |

Each row below compares adjacent versions with one change. A fresh Node.js process alternated the two versions for eight warm-up rounds and 32 measured rounds of 20 batches each. Compare median time per batch within each row.

| Change                                                      | Before (ms) | After (ms) | Faster rounds |
| ----------------------------------------------------------- | ----------: | ---------: | ------------: |
| Narrow the numbered title filter                            |     0.44869 |    0.35075 |            32 |
| Check titles before episode numbers                         |     0.28463 |    0.26465 |            29 |
| Check Japanese tags, katakana labels and quotes             |     0.27908 |    0.26238 |            25 |
| Check emoji separators and subtitle markers                 |     0.25356 |    0.24219 |            27 |
| Select collection rules by hashtags and completion suffixes |     0.24428 |    0.24308 |            18 |
| Narrow the collection filter                                |     0.22975 |    0.22716 |            20 |
| Select numbered rewrites by required markers                |     0.22118 |    0.21500 |            27 |

Alternating the baseline and final versions directly reduced archive time from 0.45540 to 0.29392 ms (35.5%). Serial normalization and extraction ran for 64 measured rounds of five batches and one batch respectively. Serial normalization fell from 2.39808 to 2.19484 ms (8.5%) and extraction from 20.56767 to 20.20765 ms (1.8%, faster in 50 rounds). All seven steps matched baseline output on 5,419 archive inputs covering raw samples, actual stage inputs and combined cases.

The final version also matched all 2,793 frozen samples and all 2,812 samples in the updated workspace against their respective baselines. Checks included candidate lists and every output field, including confidence, with defaults and with `{ requireEpisode: true, minConfidence: 0.95 }`.

### Variation in Vitest extraction times

The earlier 15.2% increase compared medians of five independent means per version on 939 posts. The baseline took 18.6098 ms and the optimized version took 21.4367 ms. The five optimized means ranged from 18.0176 to 29.6568 ms, with a maximum batch time of 88.5180 ms in the slowest run. The original logs lack CPU and system load measurements, so the precise cause remains unknown.

We restored those two source snapshots, inputs and weights and ran only `extraction$` in 12 fresh Vitest processes ordered ABBA, BAAB, ABBA (A for baseline, B for optimized). Median means were 20.1140 and 20.0205 ms. The 15.2% increase did not recur. Eight additional diagnostic runs recorded wall time and thread CPU time. The same baseline averaged 18.69 and 33.47 ms per batch in its fastest and slowest runs, with 18.67 and 31.06 ms of thread CPU time. Both CPU time and time off CPU varied.

Repeating the extraction-only sequence on the current 947 posts gave median means of 20.9455 and 19.3530 ms, reversing the direction seen in the four runs above. Variation across processes exceeded the time saved by the archive changes. For small differences, alternate versions within one process and report stage timings alongside extraction.

## Serial normalization

The comparison used a fixed set of 939 holdout posts and identical weights on an Apple M5 Pro with Node.js 24.24.0, pnpm 12.30.1 and Vitest 5.1.2. Three new benchmarks replay the preceding stages before timing. The archive stage reuses `archive headings`. The original `serial normalization`, `pinned releases` and `follow-ups` still take cleaned posts directly.

Each column changes one module from the previous version. Values are medians of five Vitest means in milliseconds per batch. The serial pipeline includes the first three rows, and extraction includes the pipeline.

| Test                            | Baseline | Archive | + Follow-ups | + Pinned releases |
| ------------------------------- | -------: | ------: | -----------: | ----------------: |
| archive headings                |   0.4218 |  0.3956 |       0.3850 |            0.3786 |
| serial pipeline follow-ups      |   0.3877 |  0.3514 |       0.3096 |            0.3095 |
| serial pipeline pinned releases |   0.3461 |  0.3376 |       0.3541 |            0.2646 |
| serial pipeline                 |   2.5607 |  2.4519 |       2.6724 |            2.5040 |
| extraction                      |  18.6098 | 19.1072 |      19.7591 |           21.4367 |

Archive rules check for markers such as `全集`, `从第` and `#第` before scanning collections and repeated ranges. Follow-up rules check for required text in each language. Pinned releases scan Japanese episode tails only for relevant notices and retain finales labeled with just `EP.`. Replacement order is unchanged.

Vitest extraction means ranged from 18.02 to 44.69 ms, with the final median 15.2% higher than baseline. A separate comparison rotated all four versions in one Node.js process for 12 warm-up rounds and 64 measured rounds. Relative to the preceding version, median batch time fell from 0.4468 to 0.4335 ms for archives, 0.3975 to 0.3422 ms for follow-ups and 0.3492 to 0.2613 ms for pinned releases. Serial normalization took 3.3117, 3.2724, 3.1758 and 3.0955 ms respectively, a 6.5% reduction overall. Extraction fell from 20.0219 to 19.6784 ms, a 1.7% reduction.

Each step matched the baseline across 2,770 train, regression, test, holdout and diagnostic samples. Comparisons covered normalization outputs, candidate lists and every extraction field including confidence under both defaults and `{ requireEpisode: true, minConfidence: 0.95 }`.

After updating the samples and weights and separating the Japanese helpers, we repeated the rotation on 947 fixed holdout posts. Each round timed one extraction batch, five serial batches and 30 batches per substage. Median time per batch fell from 2.5493 to 2.3472 ms for serial normalization (7.9%) and from 20.4666 to 20.0673 ms for extraction (2.0%). Compared with the preceding step, archive timing was nearly unchanged (0.3752 vs. 0.3750 ms), follow-ups fell from 0.3626 to 0.3092 ms and pinned releases from 0.3443 to 0.2551 ms. All 2,793 updated samples matched the corresponding baseline.

## Full-text scans during heading normalization

Both versions used the same 914 holdout posts and model weights on an Apple M5 Pro with Node.js 26.15.1 and Vitest 5.1.2. The six new benchmarks replay preceding rules before timing each stage. In separate Vitest runs, mean batch time fell from 6.2422 to 5.5467 ms for heading normalization and from 19.2407 to 17.0252 ms for extraction.

The table uses a separate comparison alternating both versions in one Node.js process to reduce variation between runs. Each of three rounds included 15 warm-ups and 41 measured iterations. Values are the median of the three round medians in milliseconds per batch. The baseline isolated reference cleanup and final rules in their original order for individual timing. Stages overlap.

| Test                  |   Before |    After | Time saved |
| --------------------- | -------: | -------: | ---------: |
| platform headings     |  0.26417 |  0.17100 |      35.3% |
| release announcements |  0.29179 |  0.20546 |      29.6% |
| archive headings      |  0.42742 |  0.33317 |      22.1% |
| title references      |  0.37717 |  0.12138 |      67.8% |
| release format        |  0.30687 |  0.23329 |      24.0% |
| final heading rules   |  0.42817 |  0.15554 |      63.7% |
| serial normalization  |  2.59383 |  2.30121 |      11.3% |
| heading normalization |  6.66779 |  5.59500 |      16.1% |
| heading parsing       |  8.74754 |  7.65812 |      12.5% |
| candidate generation  | 14.28721 | 13.15571 |       7.9% |
| extraction            | 17.52925 | 16.34350 |       6.8% |

- Reference cleanup skipped 705 posts and the final rules skipped 583. Later checks inspect the current text because earlier replacements may introduce title marks. For example, `劇名:明月 E02|第2集` gains title marks before E02 is separated.
- Platform rules distinguish playback instructions, English titles and converted Chinese episode markers. Announcement and archive checks retain language precedence. Release formatting checks for 第, 都齐了 and a leading `#` independently.
- Serial normalization still accounts for about 41% of heading normalization time. At about 0.33 ms per batch, archive processing is the slowest of the six new benchmarks.

Across 2,706 repository samples, normalized text, parsed headings, candidates and features, synchronous and asynchronous results, confidence and fallback reasons matched. Synchronous checks also covered `{ requireEpisode: true, minConfidence: 0.95 }`. A further 4,400 generated combinations matched on stage outputs, parsing, candidates and default synchronous results.

After the samples and weights changed, both versions were checked again with identical updated weights. All 2,739 repository samples matched. The performance table retains the original 914-post batch.

## Text cleaning and fallback before candidate assembly

The Vitest 5.1.2 runs used the same 899 holdout posts, extraction rules and weights on an Apple M5 Pro with Node.js 26.15.1. Each version ran three times, reversing the order in the second round. Times are the median of three batch means in milliseconds. The stages overlap.

| Test                  | Inputs |  Before |   After | Time reduction |
| --------------------- | -----: | ------: | ------: | -------------: |
| extraction            |    899 | 20.1118 | 21.9924 |          -9.4% |
| raw cleaning          |    899 |  0.2677 |  0.2635 |           1.6% |
| Unicode normalization |    899 |  0.1361 |  0.1374 |          -1.0% |
| episode links         |    899 |  0.0454 |  0.0295 |          35.0% |
| noise removal         |    899 |  0.0942 |  0.0672 |          28.7% |
| body exclusions       |    873 |  0.1708 |  0.0858 |          49.8% |
| early fallback        |    200 |  2.6402 |  2.2595 |          14.4% |
| candidate generation  |    899 | 14.9887 | 15.0492 |          -0.4% |

NFKC still runs first. Of 101 posts with links, only two had a linked episode number requiring release heading parsing. For 635 posts, cleanup skipped URL, mention and invisible character replacement and only trimmed whitespace. Checking for ASCII before NFKC increased latency in isolation and was discarded.

Of 200 posts returning no context, 25 lacked numbering, completion and hashtag cues and skipped heading parsing. The original post still supplies full-video links. After title masking, numbered parts use a separate scan and Korean review checks require the source label “출처”.

Baseline end-to-end means varied from 19.09 to 28.65 ms across processes. Three additional Node.js runs alternated both versions in the same process for 30 warm-up rounds and 100 measured rounds each. Taking the median of the three medians, early fallback fell from 2.5994 to 2.4643 ms, candidate generation from 15.2087 to 14.9707 ms and end-to-end time from 18.2754 to 18.0900 ms (about 1.0%). The two methods disagree on the direction of the end-to-end change, so the overall gain remains uncertain.

In the full suite, heading parsing averaged 8.3127 ms per batch, including heading normalization at 6.0116 ms. The full-text scan comparison above covers the subsequent optimization.

Across 2,668 training, regression, test, diagnostic and holdout rows, cleaned text, parsed contexts, ordered candidates and features, and synchronous and asynchronous outputs matched, including confidence and fallback reasons. A further 7,200 generated combinations matched on cleaning, contexts, candidates and default synchronous results. The repository sample comparison also covered `{ requireEpisode: true, minConfidence: 0.95 }`.

## Title matching, masking and candidate features

The comparison fixed 856 holdout posts, parsing rules and model weights. A temporary Vitest suite rotated variant order on an Apple M5 Pro with Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2. Each run warmed up for at least 250 ms and 8 iterations, then measured at least 800 ms and 60 iterations. Values are the median of three run medians, each over the last 60 iterations, in ms per batch. Stage timings overlap.

| Test                    | Inputs |   Before |    After | Time saved |
| ----------------------- | -----: | -------: | -------: | ---------: |
| title matching          |    856 |  0.15819 |  0.07388 |      53.3% |
| title masking           |    856 |  0.45375 |  0.29108 |      35.9% |
| heading parsing         |    856 |  9.33119 |  9.04967 |       3.0% |
| candidate boundaries    |    671 |  0.11902 |  0.10915 |       8.3% |
| boundary features       |    673 |  0.03625 |  0.03448 |       4.9% |
| structured features     |    673 |  1.63115 |  1.28229 |      21.4% |
| candidate assembly      |    671 |  1.89944 |  1.46333 |      23.0% |
| competing candidates    |     61 |  0.21706 |  0.14071 |      35.2% |
| long candidate assembly |      1 |  0.10660 |  0.03646 |      65.8% |
| candidate generation    |    856 | 16.28800 | 15.62367 |       4.1% |
| extraction              |    856 | 20.78533 | 19.53873 |       6.0% |

- Filtering labels during matching brought the masking batch to 0.35846 ms. Returning early for no matches and reusing the masked body for a single match without a subtitle reduced it to 0.29108 ms.
- Only a single bracketed program label with an episode marker needs an adjacent work lookup. Boundary features check for book title marks once. Japanese title positions are needed only when multiple placeholders precede the episode.
- Assembly of 61 competing posts dropped from 0.21706 to 0.18323 ms after precomputing English review phrases, to 0.17054 ms after skipping discussion cleanup without 讨论, and to 0.14483 ms after sharing lowercase text and negative indicators. A changed body is evaluated separately, including when the series matches only the beginning of a longer hashtag.
- Structured features are timed per name in isolation. Candidate assembly preserves reuse within a post. The long post is synthetic.

Candidate order, features and both entry points matched on 2,592 repository samples. Synchronous results matched on 4,007 generated inputs. Another 10,000 combinations matched on title offsets, masked bodies, candidates and extraction results.

## Normalization before candidate generation

A temporary Vitest comparison used 848 holdout posts and fixed weights on an Apple M5 Pro with Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2. Each iteration alternated the order of the two versions and processed the same batch once per version. Each run warmed up for at least 250 ms and 8 iterations, then measured at least 800 ms and 40 iterations. Values are median ms per batch across three run medians, each taken over the last 40 iterations.

Individual language functions receive cleaned posts in isolation and the preceding rules’ output in the full pipeline. Timings overlap because serial normalization includes pinned releases and follow-ups, and heading parsing includes normalization. Candidate generation and extraction start from raw posts.

| Test                  |   Before |    After | Time saved |
| --------------------- | -------: | -------: | ---------: |
| release fields        |  0.25821 |  0.07771 |      69.9% |
| pinned releases       |  0.35925 |  0.30990 |      13.7% |
| English headings      |  0.22604 |  0.07813 |      65.4% |
| Chinese headings      |  0.56479 |  0.26085 |      53.8% |
| translated headings   |  0.11400 |  0.06219 |      45.4% |
| collections           |  0.08921 |  0.04610 |      48.3% |
| shared posts          |  0.42319 |  0.19750 |      53.3% |
| follow-ups            |  0.46015 |  0.34602 |      24.8% |
| serial normalization  |  3.00956 |  2.57773 |      14.3% |
| heading normalization |  7.99321 |  6.20012 |      22.4% |
| heading parsing       | 11.02031 |  9.14510 |      17.0% |
| candidate generation  | 18.36077 | 16.37717 |      10.8% |
| extraction            | 21.90242 | 19.69140 |      10.1% |

Each filter checks for characters or phrases required by the corresponding rules. English premiere detection and shared-post hashtag checks remain independent, so mixed posts can still trigger several languages in sequence. French episode labels, Japanese references and HD rules run only with their required markers. Extra checks for Japanese brackets and missing opening title marks increased latency in separate trials and were removed.

A separate `pnpm run bench` run measured means of 0.2412 ms per batch for Japanese episodes and 0.0340 ms for Korean subtitles. Both kept their existing checks. Japanese episodes require 話 or 配信中, and Korean subtitles require an opening parenthesis.

Normalized text, candidate order, features and synchronous and asynchronous outputs matched on 2,564 repository samples. Synchronous results matched on 4,007 generated inputs. Individual normalization functions also matched on 10,000 mixed-script combinations.

## Explicit episode misses and character features across candidates

A temporary Vitest comparison used the same 838 holdout posts and weights on an Apple M5 Pro with Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2. Each iteration rotated variant order and ran one identical batch per variant. Each of three runs warmed up for at least 400 ms and 12 iterations, then measured at least 1,800 ms and 80 iterations. Values are the median of the three run medians, each taken over the last 80 iterations, in ms per batch.

| Test               | Inputs |   Before |    After | Time saved |
| ------------------ | -----: | -------: | -------: | ---------: |
| episode misses     |    147 |  0.18590 |  0.11717 |      37.0% |
| episode parsing    |    661 |  0.61096 |  0.46171 |      24.4% |
| program titles     |    838 |  1.22512 |  1.17312 |       4.2% |
| character features |    651 |  2.36240 |  2.34121 |       0.9% |
| competing scores   |     59 |  0.53450 |  0.41675 |      22.0% |
| shared body scores |      1 |  0.30969 |  0.09602 |      69.0% |
| model scoring      |    582 |  2.11729 |  1.97200 |       6.9% |
| extraction         |    838 | 23.40825 | 23.09877 |       1.3% |

- A private global regex reads successive matches directly. This alone reduced the miss batch to 0.14815 ms and the parsed batch to 0.44769 ms. Filtering for possible markers then saved 0.03098 ms on misses and added 0.01402 ms on parsed inputs. Misses are selected after cleaning. Range normalization and bare numbers can still yield episodes.
- Program titles need EP or 話. English features need EP or S followed by a digit. Both filters retain the original first-match precedence.
- The 128 candidates in 59 groups contained 655 Han or kana runs after title masking, with 357 distinct runs when counted per post. The English filter alone brought competing scores to 0.52362 ms. Reusing character features for exact runs reduced that to 0.41675 ms. The cache lives for one scoring call with multiple candidates. Each candidate retains its own deduplication and summation order. The synthetic post has 64 distinct runs so reuse occurs across candidates.

Candidate order, structured features, indexed and unindexed character feature order, and synchronous and asynchronous outputs matched on the updated set of 2,536 repository samples. Synchronous results also matched on 4,007 generated inputs, including confidence and fallback reasons. Episode parsing, program titles and character features matched on 10,000 additional combinations of episode markers, prefixes and suffixes.

## Long posts, competing candidates and mixed scripts

The comparison fixed 828 holdout posts and one set of weights. The three holdout subsets can overlap. Script groups are a proxy for language mixing, so a Japanese post with both Han and kana qualifies. Only five of the 17 long posts produced candidates. The synthetic case measures repeated processing of a long body during candidate scoring.

A temporary Vitest suite rotated the execution order of four variants on an Apple M5 Pro with Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2. Each round ran the same batch once per variant. Warmup lasted at least 500 ms and 12 rounds, followed by at least 2,200 ms and 64 measured rounds. Values are median ms per batch over the last 64 rounds. Changes are cumulative and reductions compare the final version with the baseline.

| Scenario            | Posts | Baseline | English rule filters | Shared release features | Deduplicated runs | Time saved |
| ------------------- | ----: | -------: | -------------------: | ----------------------: | ----------------: | ---------: |
| extraction          |   828 |  25.1495 |              23.7941 |                 24.5797 |           24.2865 |       3.4% |
| long posts          |    17 |   1.5669 |               1.4792 |                  1.5034 |            1.4698 |       6.2% |
| multiple candidates |    59 |   2.2298 |               2.1695 |                  2.1769 |            2.1273 |       4.6% |
| mixed scripts       |   317 |   8.7252 |               8.5402 |                  8.5483 |            8.5654 |       1.8% |
| combined stress     |     1 |   1.0363 |               1.0353 |                  0.8931 |            0.3385 |      67.3% |

Three English rules check required phrases before matching emoji and title boundaries. The first valid candidate computes three release indicators shared by all names. When there are more than 16 Han or kana runs, duplicate runs are skipped in first-occurrence order before generating N-grams. Sharing and deduplication helped most on the repetitive synthetic input. The mixed subset was fastest after the English filters alone.

Candidate order, features and synchronous and asynchronous outputs matched on 2,495 repository samples. Synchronous outputs also matched on 4,006 generated inputs, including confidence and fallback reasons.

## Multilingual normalization and episode parsing

The comparison used an Apple M5 Pro, Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2. A temporary Vitest `bench.compare` suite interleaved variants over five rounds with the same 756 holdout posts and weights. Each round warmed up for at least 200 ms and 4 iterations, then measured at least 600 ms and 20 iterations. Values are medians of five run means in ms per batch.

| Function               | Inputs | Baseline | Optimized | Reduction |
| ---------------------- | -----: | -------: | --------: | --------: |
| `extractVideoTitle`    |    756 |   22.811 |    20.466 |     10.3% |
| `normalizePostHeading` |    756 |    9.650 |     7.475 |     22.5% |
| `normalizeSerialPost`  |    756 |    3.643 |     3.068 |     15.8% |
| `normalizeFollowups`   |    756 |    0.735 |     0.425 |     42.2% |
| `markProgramTitle`     |    756 |    1.120 |     0.931 |     16.9% |
| `findEpisodeInfo`      |    589 |    0.666 |     0.545 |     18.1% |
| `findBareEpisode`      |    756 |    2.874 |     0.116 |     96.0% |

The timings overlap. In normal extraction, bare-number lookup runs only on drama-tagged posts without an explicit episode. The last row calls it on every input, so its isolated savings cannot be added to the pipeline total.

| Changes enabled in order                                                             | Full extraction (ms) |
| ------------------------------------------------------------------------------------ | -------------------: |
| Baseline                                                                             |               22.811 |
| Match zero-padded numbers only at the end of the leading hashtag, preserving offsets |               21.766 |
| Reuse season offsets and stop on a second season                                     |               21.460 |
| Skip rules without required EP, parenthesis, season or holiday markers               |               20.994 |
| Check English title separators and next-episode cues first                           |               20.549 |
| Separate multilingual headings from English catch-up notices in the original order   |               20.316 |
| Skip season processing in quoted titles and schedules without season markers         |               20.466 |

The last step reduced program title processing time while the full Vitest median rose by 0.150 ms. A separate Node.js check rotated seven variants for 70 rounds after 14 warm-up rounds. The last two batch medians were 20.146 and 20.145 ms, a negligible difference.

At each step, normalized headings, parsed contexts and full results matched on 2,375 samples. Final checks also covered candidates, confidence, fallback reasons and the async entry. Another 4,000 combinations of mixed-language headings, repeated numbers and season conflicts matched the baseline.

## Candidate generation, structured features and scoring

On an Apple M5 Pro with Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2, we fixed the weights and 752 holdout posts. Vitest `bench.compare` interleaved variants over five rounds. Each round warmed up for at least 300 ms and 5 iterations, then measured at least 900 ms and 30 iterations. Values are medians of five run means in ms per batch. The stages overlap, so their times are not additive.

| Function                 | Inputs | Baseline | Optimized | Reduction |
| ------------------------ | -----: | -------: | --------: | --------: |
| `extractVideoTitle`      |    752 |   22.656 |    21.601 |      4.7% |
| `extractTitleCandidates` |    752 |   18.397 |    17.633 |      4.2% |
| `extractFeatures`        |    603 |    1.253 |     1.144 |      8.7% |
| `selectBestCandidate`    |    525 |    2.562 |     1.766 |     31.1% |

Full extraction changed as each optimization was enabled.

1. The baseline took 22.656 ms. Appending directly to the candidate array and allocating a deduplication set only for competing names gave 22.078 ms.
2. Reusing lowercase text within release and commentary checks and matching only the first episode for reviews gave 22.210 ms.
3. Indexing the longest weighted sequence by its first two Unicode code points and skipping unmatched prefixes gave 21.601 ms.

Step 2 reduced isolated feature time in all five rounds, while median full extraction rose by 0.132 ms compared with step 1. A separate Node.js check rotated the execution order over 80 rounds after 12 warm-up rounds. Median batch times for the baseline and each step were 22.017, 21.864, 21.618 and 20.677 ms respectively. Step 2 beat step 1 in 58 rounds.

The full model index has 1,518 prefixes and took 0.346 ms on average to build in a separate benchmark. The synchronous entry builds it at load time. Each asynchronous extractor caches it per language combination. Scoring reuses the index for 593 candidates in 525 groups. The `character features` test still enumerates all features as training does.

Checks covered candidate order, structured features, confidence and fallback reasons at each step on 2,348 samples, plus the asynchronous entry. Across 1,795 candidate contexts, scoring visited 31,054 distinct features summed per context, down from 118,638. Weighted features and their accumulation order, training features and extraction results matched the baseline.

## First episode matching and normalization

`pnpm run bench` disables the Vitest Vite module runner to avoid repeated export getter overhead in timed loops. Several normalization tests share cleaned posts. In the full pipeline, earlier stages rewrite their inputs, so the isolated times are not additive.

This round used an Apple M5 Pro, Node.js 26.15.1, pnpm 12.30.1 and Vitest 5.1.2. A temporary Vitest `bench.compare` suite interleaved variants with the same 714 holdout posts and weights. Each round warmed up for at least 300 ms and 5 iterations, then measured at least 800 ms and 25 iterations. Values are medians of five run means in ms per batch.

| Function             | Inputs | Baseline | Optimized | Reduction |
| -------------------- | -----: | -------: | --------: | --------: |
| `extractVideoTitle`  |    714 |   23.063 |    22.696 |      1.6% |
| `extractNgrams`      |    563 |    2.239 |     2.166 |      3.2% |
| `normalizeFollowups` |    714 |    0.844 |     0.726 |     13.9% |
| `normalizePostText`  |    714 |    0.666 |     0.153 |     77.0% |

Full extraction started at 23.063 ms. A non-global regex for the first episode brought the mean-time median to 23.472 ms. Skipping follow-up rules without required markers gave 23.187 ms. Skipping irrelevant episode references gave 22.696 ms. The final version was faster in 4 of five rounds. Run-to-run variation affects individual steps.

The first change alone took slightly longer in the full Vitest benchmark. A separate Node.js check rotated the four versions over 80 rounds after 12 warm-up rounds. Median batch times in the same order were 22.964, 22.927, 22.303 and 21.695 ms. The first change beat the baseline in 51 rounds with a small overall effect.

Each step matched the baseline on 2,261 samples using both defaults and `{ requireEpisode: true, minConfidence: 0.95 }`. Checks covered all result fields including confidence, candidate lists, both normalization outputs and ordered character features for 1,731 candidate contexts.

## Earlier results for character features and shared posts

Apple M5 Pro, Node.js 26.15.1, pnpm 12.30.1, Vitest 5.1.2. The table shows the median of six run means in ms per batch. The three versions ran sequentially in all six possible orders on the same data and weights.

| Function              | Inputs | Baseline | N-grams only | N-grams and regex | Reduction |
| --------------------- | -----: | -------: | -----------: | ----------------: | --------: |
| `extractVideoTitle`   |    682 |   27.787 |       27.020 |            25.149 |      9.5% |
| `extractNgrams`       |    540 |    3.325 |        2.231 |             2.214 |     33.4% |
| `normalizeSharedPost` |    682 |    0.767 |        0.762 |             0.403 |     47.5% |

Mean extraction times ranged from 26.30 to 36.05 ms across baseline runs and from 24.87 to 33.59 ms across final runs.

The first change builds 2–4-grams incrementally in Unicode code point order. The second skips hashtag collection and two title patterns when neither EP- nor EP. occurs. The last column compares the combined changes with the baseline.

Both versions matched the baseline on all 2,226 rows from train, regression, test, holdout and diagnostic. The comparison covered every default API field including confidence, normalized shared posts and the ordered features of 1,706 candidate contexts.

For a new comparison, keep the machine load, runtime, sample files and weights fixed. Change one implementation at a time. Check the input counts in the output before comparing the mean column. Run `pnpm run test` separately for correctness.
