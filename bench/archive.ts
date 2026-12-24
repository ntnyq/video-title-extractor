import {
  RE_ARCHIVE_EPISODE_HINT,
  RE_COMPLETE_SEASON_LABEL,
} from '../src/constants/archive.ts'

/**
 * Freeze the previous collection filter so newly rejected inputs stay in the same batch.
 */
const RE_BASELINE_COLLECTION_HINT = /〖|^[A-Z]|全集|从第|#第/u

/**
 * Preserve the original numbered heading cohort, including unrelated uses of “of”.
 */
const RE_BASELINE_TITLE_HINT =
  /#ai|\. Episode |^Watch | of |Episode #|^Episode | Episode [IV]|SS\d|^\(EP/iu

/**
 * Classify each post by the first applicable branch before the archive optimizations.
 * @param text - Output of announcement normalization
 * @returns Stable benchmark group for this post
 */
function archiveGroup(text: string) {
  if (RE_COMPLETE_SEASON_LABEL.test(text)) {
    return 'season'
  }

  if (text.includes('集')) {
    return RE_BASELINE_COLLECTION_HINT.test(text)
      ? 'collections'
      : 'collection misses'
  }

  if (text.includes('話') || text.includes('本編第')) {
    return 'anime'
  }

  if (!RE_ARCHIVE_EPISODE_HINT.test(text)) {
    return 'episode misses'
  }

  return RE_BASELINE_TITLE_HINT.test(text) ? 'numbered' : 'title misses'
}

/**
 * Partition the holdout posts without changing file order within a group.
 * @param posts - Inputs to the archive stage
 * @returns Nonempty batches keyed by the original branch
 */
export function groupArchivePosts(posts: readonly string[]) {
  const groups = new Map<string, string[]>()

  for (const text of posts) {
    const name = archiveGroup(text)
    const batch = groups.get(name)

    if (batch) {
      batch.push(text)
    } else {
      groups.set(name, [text])
    }
  }

  return groups
}

/**
 * Exercise each rewrite even when the holdout batch has no matching heading.
 * Each tuple gives the benchmark name, input and expected archive output.
 */
export const archiveRules = [
  ['season label', '春風〖完結〗〖S2〗', '《春風》第2季全集'],
  [
    'translation',
    '〖Night〗 EP2第2集〖夜色〗 #夜色',
    '《夜色》 EP2第2集 #夜色',
  ],
  ['joined titles', 'THE ROAD归途第3集', '《归途》第3集'],
  ['episode count', '《归途》3集全集', '《归途》全集'],
  ['repeated title', '归途 归途1-3有全集', '《归途》第1-3集全集'],
  [
    'complete range',
    '《归途》3集一次看完从第1集到第3集',
    '《归途》第1-3集一次看完',
  ],
  ['prose range', '第1-3集从第1集到第3集', '第1-3集'],
  ['hashtag range', '第1-3集#第1到3集', '第1-3集'],
  ['main episode', '#春風 本編第2回「約束」', '《春風》第2集《約束》'],
  ['katakana', 'テレビアニメ第2話です', '『テレビ』第2話です'],
  ['quoted episode', '『春風 第2話』', '『春風』第2話'],
  ['icon', '春風 🌸 第2話「約束」', ' 『春風』第2話「約束」'],
  [
    'recap',
    '「春風」第2話 前回までのあらすじ「約束」',
    '「春風」第2話 前回までのあらすじ ',
  ],
  ['AI tag', 'NIGHT E2 #AIseries', '《NIGHT》EP2 #AIseries'],
  ['sentence', 'The Road. Episode 3 is free', ' 《The Road》EP3 is free'],
  ['watch on X', 'Watch THE ROAD on X EP4', 'Watch 《THE ROAD》 on X EP4'],
  ['introduction', 'Ep 2 of Blue, our new', '《Blue》EP2 our new'],
  ['hash number', 'Episode #4', 'EP4'],
  ['pipe finale', 'Episode 5 (FINALE) | Night', '《Night》EP5 '],
  ['Roman number', 'THE ROAD Episode IV:', '《THE ROAD》EP4:'],
  ['Thai season', 'ไทย SS2 EP3', '《ไทย》S2E3'],
  ['Thai hashtag', 'SS2 EP3 A #ไทย', '《ไทย》S2E3 A '],
  ['Thai fraction', '(EP2/3) ไทย ', '《ไทย》EP2 '],
] as const
