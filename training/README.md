# Training and evaluation

English | [简体中文](./README.zh-CN.md) | [Evaluation reports](./reports/README.md)

[Install dependencies](../playground/README.md#install-dependencies) first. Run all commands from the project root.

```sh
pnpm run train
pnpm run evaluate
pnpm run test
pnpm run build
```

By default, training reads all `.jsonl` files directly under `training/data/train/` in filename order. Run `pnpm run train ./titles.jsonl` to replace the default annotations with your own. You can pass multiple paths. Training overwrites [`src/model/weights.json`](../src/model/weights.json). Training and inference share [`src/features/index.ts`](../src/features/index.ts), so retrain after changing the feature order. The model selects a title and its boundaries from up to eight candidates per post. Rules handle episode parsing and conflict checks. For missing titles or episode numbers, fix candidate extraction first and add regression tests.

<!-- training-stats -->

The default generator produces 3875 synthetic samples before manual annotations are added. The current weights contain 45 structured coefficients (including the intercept) and character n-gram coefficients.

<!-- /training-stats -->

Run `pnpm run train:stats` to update the counts in both training guides. Add `--check` to check for stale counts without editing the guides. Both commands leave the weights unchanged.

Training skips posts with no candidates. For each remaining post, softmax includes all candidates and a fallback with a fixed score of zero. The target is the candidate that matches all annotated fields, or the fallback if the annotation requests it or no candidate matches. Each character n-gram counts once per post when building the vocabulary, even if it appears in multiple candidates. Training runs for 1,500 epochs of full-batch gradient descent.

Run `pnpm run train --synthetic-only` to train on synthetic samples alone, then run `pnpm run train` to restore the default model.

The `pnpm run evaluate` command pools new-account samples in `test/` with the other samples in that directory. Only evaluation and data isolation checks use `holdout/`. Evaluation reports its accuracy separately.

## Early character n-gram experiment

The table shows results before the latest data expansion. The evaluation compared the [original weights](./baseline.json), two control models trained during evaluation, and the weights in use at the time. All four used the same candidate parser, 0.8 threshold, and field matching criteria. The original dataset contained 420 synthetic examples and 79 annotations. The expansion added 60 synthetic negative examples asking about release dates, links, and reviews.

| Training examples | Features                      | Original test set | Regression set | Simulated posts | Simulated naming errors / misses |
| ----------------- | ----------------------------- | ----------------- | -------------- | --------------- | -------------------------------- |
| 499               | Structured (original weights) | 45/45 (100%)      | 31/31 (100%)   | 5/12 (41.67%)   | 7 / 0                            |
| 499               | Structured + character        | 45/45 (100%)      | 31/31 (100%)   | 5/12 (41.67%)   | 7 / 0                            |
| 559               | Structured                    | 24/45 (53.33%)    | 15/31 (48.39%) | 8/12 (66.67%)   | 0 / 4                            |
| 559               | Structured + character        | 45/45 (100%)      | 31/31 (100%)   | 11/12 (91.67%)  | 1 / 0                            |

The original test set expected 21 accepted titles and 24 fallbacks. With the expanded data alone, the structured model fell back on all 21 release posts. Adding character features eliminated naming errors and misses on both the original test set and the regression set.

The [simulated posts](./data/diagnostic/intent.jsonl) include five release announcements and seven questions stored separately from the training files. The first model trained on the expanded data got nine right. After reviewing errors and varying the endings of synthetic questions, the model got 11 right. It still classified “《月色》第9集几号开播呀” as a release announcement. These development examples share some wording with the training templates. Use a freshly collected held-out set to measure gains on real posts.

The extractor derives [character features](../src/features/ngrams.ts) from post text after removing titles, URLs, and account names. It extracts sequences of two to four consecutive Chinese characters and counts each sequence once per post. It keeps sequences found in at least three training candidates and applies L2 regularization to character weights with a coefficient of 0.0005. The formatted weights file grew from 141 to 3,267 bytes.

## Datasets and results

The original annotations in [`training/data/`](./data) fall into three groups. Default training uses `train/`, regression checks use `regression/`, and held-out tests use `test/`. Evaluation and tests automatically read every `.jsonl` file directly inside these directories in filename order. Evaluation also reads simulated posts from [`diagnostic/`](./data/diagnostic) the same way and reports their results separately.

The early dataset included 294 annotated X posts and two user submissions. The `source` field points to a public post, an X account, or a TwStalker page containing the post, or has the value `user`. The `mirror` field records the Sotwe mirror for this round. Excerpts omit some links, promotional copy, and plot details. Mirror pages change over time, and some accounts include reposts. Annotators used the text alone without checking the videos.

### Round 3: Long posts

This round added 70 distinct texts from public X mirrors on TwStalker across 52 accounts. Of these accounts, 44 had not appeared in the source fields of the first two rounds. Annotators accepted 41 titles and marked 29 fallbacks. Negative examples included production tutorials, trailers, requests for title suggestions, marketing, and discussions. Some texts were longer versions of earlier excerpts. Counts refer to individual text records.

Each record preserves the text shown on the mirror, including ads, references to earlier episodes, emoji, hashtags, and links. Mirrors may merge lines, shorten links, or truncate text. Three visibly truncated records carry the `visibleOnly` flag. In the new data, `source` points to the X author or post, and `mirror` points to the collection page. Some posts contain adult content and third-party promotional links. Training treats these as text and never opens the links.

| Dataset                                                                      | Original | Updated parser with original weights | Final |
| ---------------------------------------------------------------------------- | -------- | ------------------------------------ | ----- |
| [Additional training](./data/train/posts.jsonl)                              | 19/30    | 29/30                                | 30/30 |
| [Regression checks](./data/regression/posts.jsonl)                           | 9/15     | 15/15                                | 15/15 |
| [Development evaluation split by account and title](./data/test/posts.jsonl) | 10/15    | 14/15                                | 15/15 |

Annotators labeled the first 60 posts before measuring the baseline. Error analysis led to parser changes that merge Chinese and English numbering for the same episode, consolidate repeated promotions, recognize episode titles immediately after numbers, and distinguish earlier episodes and update schedules from current episodes. Retraining added features for requests for title suggestions and requests for more episodes. On the 15 development cases, retraining fixed one error where the model treated a request for suggestions as an official title.

Annotators labeled [10 more posts](./data/test/after-training.jsonl) after retraining. Three covered other episodes of the same series. The original version got seven right. On its first run, the updated version correctly named four posts, correctly fell back on five, and incorrectly named one post about production costs. A parser fix for production narratives without Chinese title brackets brought the regression result to 10/10. The final regression score includes investigated cases. Measure real-world accuracy on fresh data held out from debugging.

Evaluation checks episode titles only when explicitly annotated.

### Round 2: Excerpts

This round added 60 X excerpts, with 44 for training, one for regression, and 15 held out by source account and series title. Evaluation requires an exact match on series title, season, first and last episodes, and part, or a correct fallback. A miss occurs when the model falls back on a post that should receive a title. Naming errors include incorrect titles or numbers and accepting a candidate when fallback was expected.

| New held-out set                                                     | Correct | Naming errors | Misses |
| -------------------------------------------------------------------- | ------- | ------------- | ------ |
| Original parser and weights                                          | 12/15   | 2             | 1      |
| Updated parser and original weights, new feature weights set to zero | 14/15   | 1             | 0      |
| Updated parser and retrained weights                                 | 15/15   | 0             | 0      |

The final results included eight accepted titles and seven fallbacks. The held-out set was small and used excerpts. The table lists training and regression results separately. Future evaluations should include full posts from additional accounts.

| File             | Purpose                                            | Correct with direct candidate acceptance | Correct with model | Model accepted / fell back |
| ---------------- | -------------------------------------------------- | ---------------------------------------- | ------------------ | -------------------------- |
| dev.jsonl        | Initial training                                   | 5/5                                      | 5/5                | 4 / 1                      |
| x-train.jsonl    | Additional training                                | 38/44                                    | 44/44              | 27 / 17                    |
| feedback.jsonl   | Two user submissions and one community interaction | 3/3                                      | 3/3                | 3 / 0                      |
| regression.jsonl | Initial parser regression checks                   | 8/8                                      | 8/8                | 6 / 2                      |
| review.jsonl     | Initial feature tuning                             | 4/5                                      | 5/5                | 2 / 3                      |
| test.jsonl       | Initial held-out set                               | 5/5                                      | 5/5                | 1 / 4                      |
| x-test.jsonl     | Additional held-out set                            | 14/15                                    | 15/15              | 8 / 7                      |

## Annotation format

Each JSONL line must contain an object with a nonblank string `text` and a required `series`. Additional metadata such as `source` is preserved.

- For fallback, set `series` to `null` and omit the five fields below or set them to `null`.
- For a match, use a nonblank series title. The following fields are optional and accept `null`.
  - `season`, `episode` and `episodeEnd` must be positive safe integers. A range requires both endpoints with `episodeEnd > episode`.
  - `part` accepts `上`, `中` or `下`.
  - `episodeTitle` must be a nonblank string. Omit it to skip the title check or set it to `null` to require no episode title.

## Annotation guidelines

- Keep the actual series title when square brackets enclose download instructions. For example, label 《大嫂》第 1 集 as episode 1 even when the post directs readers to the profile for downloads.
- Ignore links pointing elsewhere for earlier episodes. For 《琼明神女录》第 18 至 20 集 with “前17集完整版在下方”, keep episodes 18–20. Use fallback when multiple sets of numbers appear without a clear reference.
- Label an explicit range immediately after a title, such as “最新1-22”, as a compilation. Use fallback for cloud storage shares that only report release progress, such as “更17集”, and for bundles mixing bonus and regular episodes. Release progress is a model feature. An explicit “第17集” can still identify episode 17 independently.
