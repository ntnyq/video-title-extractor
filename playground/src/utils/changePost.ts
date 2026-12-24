import type { Annotation, Progress, Target } from '../types/annotations'

/**
 * Select the post to display after saving.
 *
 * @param progress - Current annotation progress
 * @param progress.text - Current post text
 * @param progress.index - Current queue index
 * @param progress.queue - Post texts in import order
 * @returns Next post or the current post at the end of the queue.
 */
export function nextTarget({
  text,
  index,
  queue,
}: Pick<Progress, 'text' | 'index' | 'queue'>): Target {
  const next = queue[index + 1]

  if (next === undefined) {
    return {
      text,
    }
  }

  return {
    text: next,
    index: index + 1,
  }
}

/**
 * Merge annotated rows, keeping the latest entry for each post.
 *
 * @param previous - Previous state
 * @param rows - Annotation rows to merge
 * @returns Updated records ordered by most recent write.
 */
function mergeRows(previous: Map<string, Annotation>, rows: Annotation[]) {
  const records = new Map(previous)

  for (const row of rows) {
    if (row.series !== undefined) {
      records.delete(row.text)
      records.set(row.text, row)
    }
  }

  return records
}

/**
 * Switch posts and clear the current draft.
 *
 * @param previous - Previous state
 * @param target - Destination and additional actions
 * @param saved - Saved annotation
 * @returns Progress after merging imported rows and the latest save.
 */
export function changePost(
  previous: Progress,
  target: Target,
  saved?: Annotation,
): Progress {
  const {
    text,
    queue = previous.queue,
    index = previous.index,
    rows = [],
  } = target
  const changes = saved ? [...rows, saved] : rows

  return {
    ...previous,
    ...(target.reviewOrigin !== undefined && {
      reviewOrigin: target.reviewOrigin,
    }),
    ...(target.filename !== undefined && { filename: target.filename }),
    ...(target.reviewed && { reviewed: target.reviewed }),
    records: changes.length
      ? mergeRows(previous.records, changes)
      : previous.records,
    text,
    index,
    queue,
    draft: null,
  }
}
