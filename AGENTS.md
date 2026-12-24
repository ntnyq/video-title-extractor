# Repository Guidelines

## Project Structure

- `src/index.ts` exports the public API. `src/core.ts` loads the default model. Training and inference share the candidate extraction logic in `src/extract/candidates.ts` and the feature order in `src/features/index.ts`. `src/features/ngrams.ts` extracts character features. `src/model/weights.json` stores the model weights.
- `tests/` groups library tests by public API (`api/`), model and candidate ranking (`model/`), language (`languages/`), episode numbering (`episodes/`), and release scenarios (`release/`). `playground/src/` contains the React annotation interface and styles. Its tests live in `playground/tests/`.
- `training/scripts/` contains the training and evaluation scripts. Under `training/data/`, `train/` holds training samples, `regression/` holds regression cases, and `test/` holds the held-out samples.

## Setup and Development

Use Node.js LTS and the pnpm version specified in `package.json`. Run commands from the repository root.

- `pnpm install --frozen-lockfile` installs dependencies from the lockfile.
- `pnpm run dev` starts tsdown in watch mode and rebuilds on source changes.
- `pnpm run play:dev` starts Vite and opens the annotation interface.
- `pnpm run build` writes JavaScript and type declarations to `dist/`.

## Code Style and Naming

Use ES modules, two-space indentation, single quotes, LF line endings, and no trailing semicolons in TypeScript. Use camelCase for functions and variables and PascalCase for types and React components. Run `pnpm run format` to format with Oxfmt and `pnpm run lint:agent` for concise Oxlint diagnostics.

After editing source or dotenv files, follow the [comment guidelines](.agents/rules/comments.md) and use the global `$add-comments` skill. Complete the comment review before running final checks.

### Matching Constants

Keep fixed word and phrase lists in `src/constants/`, grouped by language or extraction rule. Use descriptive `UPPER_SNAKE_CASE` names and multiline JSDoc explaining what each list matches. Keep collections built from input text or caller options local to the code that uses them.

- Use `ReadonlySet<string>` and `.has()` for exact membership checks.
- Use `readonly string[]` for prefix, suffix and substring matching, priority searches, and index-based mappings.
- Use `as const` when the code relies on literal types or tuple structure, such as paired title quotes.

Preserve case, punctuation, leading and trailing spaces, and entry order when moving a list. Share a constant only when the rules use the same terms for the same purpose.

### Regular Expressions

- Keep fixed extraction, normalization and scoring patterns in `src/constants/`. Group them by language or rule and reuse an existing pattern when its purpose, flags and capture groups agree. Keep simple operations such as whitespace splitting inline.
- Use regex literals for fixed rules, including rules that repeat a simple character class or ordinal fragment. Preserve existing literals during refactors and test shared fragments against their reference source.
- Reserve `new RegExp()` for runtime inputs, independent copies, flag variants of a complete pattern, or combinations of complete patterns. Derive flag variants from `.source` and use `String.raw` for templates that combine patterns with regex escapes. Build input-independent combinations once after their dependencies.
- Name regular expressions `RE_UPPER_SNAKE_CASE` and reusable source fragments `UPPER_SNAKE_CASE_PATTERN`. Let TypeScript infer their types. Use multiline JSDoc to describe the rule and the meaning of captures in group order.
- Use shared patterns without `g` or `y` for single-match `.test()` and `.exec()` calls. Keep independent instances for scans that advance or set `lastIndex`. Clone caller-supplied patterns before changing their state. Use a separate global variant for operations such as `.matchAll()` and `.replaceAll()`.
- Preserve the pattern source, flags, capture order, backreferences and replacement order during refactors. Check both numbered replacements and callback arguments when changing capture groups.

#### Regular Expression Quantifiers

- Reuse a numeric limit only when the matched field, unit and boundary agree. Count the repeated atom, which may be a character, a digit or a whole group. A mandatory first character consumes one position from a title limit.
- Keep numeric quantifiers in regex literals. Verify shared bounds against the corresponding constants or existing source fragments in tests. Do not convert a literal to `new RegExp()` to interpolate a limit or deduplicate a fragment.
- Check single-code-unit title characters against `MAX_SERIES_LENGTH` and Unicode title spans that allow supplementary characters against `MAX_TITLE_CODE_POINTS`. Keep these static bounds separate from the caller’s `maxSeriesLength` check.
- Keep fixed formats, structural repetitions and independent context limits inline. Preserve minimums, maximums and greedy or lazy matching. Compare the compiled sources and flags, then check boundary inputs, captures and replacements.

### Numeric Constants

- Keep global limits and defaults in `src/constants/config.ts`. Put business thresholds, feature windows and algorithm parameters in the relevant module under `src/constants/`. Share a value across training and inference when both depend on the same rule.
- Use `UPPER_SNAKE_CASE` and let TypeScript infer the numeric type. Document the purpose, unit and inclusive or exclusive boundary in multiline JSDoc. For performance thresholds, explain when and why the algorithm switches.
- Derive offsets from the matched string’s `.length` and related limits from their underlying constants. Keep independent thresholds separate even when their current values coincide.
- Keep ordinary indexes, capture group positions, structural counts and arithmetic factors inline. Leave generated model weights in the model data. Review regular expression quantifiers separately from numeric constants.
- Preserve values, comparison operators and the order of splitting, filtering and slicing during refactors. Check inputs at and around each affected boundary.

## Testing and Model Evaluation

Name Vitest files `*.test.ts`, as in `tests/model/ngrams.test.ts`. The project has no coverage threshold. When fixing an extraction error, add a regression case with the original input and the expected series title and episode number or fallback result.

- Run `pnpm run test:changed` after source changes. Use `pnpm run test:changed origin/main` to include branch changes and `pnpm run test:watch` for continuous testing during development.
- Run `pnpm run test:failed` after fixing failing tests. Vitest exits with code 1 if it has no recorded failures.
- Run the full suite when changing samples read at runtime or when the scope of a change is unclear.

Evaluation and tests automatically read all `.jsonl` files directly inside `training/data/train/`, `training/data/regression/`, and `training/data/test/`. Evaluation reports separate metrics for all `.jsonl` files directly inside `training/data/diagnostic/`. By default, training reads annotations only from `train/`. After changing the feature order, run `pnpm run train` to regenerate and overwrite the weights, then run `pnpm run evaluate` to compare results.

## Evaluation Reports

Save each new Markdown report in one subdirectory of `training/reports/`. Choose the category by the main question the report evaluates.

- `accounts/` covers new accounts, account-level comparisons, and independent evaluations across accounts.
- `titles/` covers title extraction, title boundaries, and candidate ranking.
- `episodes/` covers seasons, episode numbers, ranges, chapters, and parts.
- `release/` covers release status and how to distinguish releases from trailers, promotions, and other posts.
- `links/` covers references to earlier episodes, compilations, catch-up prompts, and links to videos or downloads.

When adding, moving, renaming, or removing a report, update both [the English index](./training/reports/README.md) and [the Chinese index](./training/reports/README.zh-CN.md) in the same change. List each report once under its directory heading with a relative link and a short summary in the index language. Keep the categories in the order above and sort entries by filename within each category. In `training/README.md` and `training/README.zh-CN.md`, keep only the link to the corresponding report index for report navigation.

Before finishing, verify that both indexes list the same report paths in the same order, cover every report exactly once, and contain no broken relative links.

## Commits and Pull Requests

Before finishing, run each command separately in the order below. Run type checks directly and preserve their original output and exit status.

1. `pnpm run format:check` checks formatting.
2. `pnpm run lint` checks code style.
3. `pnpm run typecheck` checks types in the library and annotation interface.
4. `pnpm run test` runs the full test suite.
5. `pnpm run build` verifies the build.

Follow the initial commit `chore: init commit` by using an English type prefix and a short summary, such as `fix: preserve episode ranges`. Explain the reason for the change and the verification results in pull requests. Link related issues. Include screenshots for UI changes and sample inputs with before-and-after outputs for extraction changes.

Before optimizing performance, measure a baseline. Change one variable at a time and repeat measurements in the same environment under the same load. Report both sets of measurements and revert experimental changes that reduce performance.
