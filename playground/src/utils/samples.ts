import { draftFields } from '../constants/annotations'
import type {
  Annotation,
  Prediction,
  Field,
  Progress,
  Sample,
} from '../types/annotations'

/**
 * Serialize annotations and predictions in field order.
 *
 * @param row - Annotation row to validate or compare
 * @param prediction - Model prediction
 * @returns Signature used to check whether a review is still valid.
 */
export function signature(row: Annotation, prediction: Prediction) {
  return JSON.stringify(draftFields.map(key => [row[key], prediction[key]]))
}

/**
 * Compare a saved annotation with the current prediction.
 *
 * @param row - Annotation row to validate or compare
 * @param prediction - Model prediction
 * @returns Names of fields with differing values.
 */
export function differences(row: Annotation, prediction: Prediction) {
  return draftFields.filter(key => (row[key] ?? null) !== prediction[key])
}

/**
 * Classify a discrepancy for review.
 *
 * @param key - Annotation field name
 * @returns Filter category for the field.
 */
export function category(key: Field) {
  return key === 'series' || key === 'episodeTitle' ? '剧名差异' : '集数差异'
}

/**
 * Convert a prediction to a storable annotation.
 *
 * @param text - Original post text
 * @param prediction - Model prediction
 * @returns Annotation row with a null series title on fallback.
 */
export function predictionRow(
  text: string,
  prediction: Prediction,
): Annotation {
  if (prediction.fallback) {
    return {
      text,
      series: null,
    }
  }

  const { series, season, episode, episodeEnd, part, episodeTitle } = prediction

  return {
    text,
    series,
    season,
    episode,
    episodeEnd,
    part,
    episodeTitle,
  }
}

/**
 * Determine annotation status from saved records.
 *
 * @param saved - Saved annotation
 * @returns Status label displayed in the queue.
 */
function statusOf(saved: Annotation | undefined) {
  if (!saved) {
    return '未标注'
  }

  return saved.series === null ? '已回退' : '已标注'
}

/**
 * Build the annotation queue or list discrepancies still awaiting review.
 *
 * @param progress - Current annotation progress
 * @param predictions - Predictions keyed by post text
 * @param review - Whether to include only pending reviews
 * @returns Samples with their original queue positions.
 */
export function samples(
  progress: Pick<Progress, 'records' | 'queue' | 'reviewed'>,
  predictions: Map<string, Prediction>,
  review: boolean,
) {
  const { records, queue, reviewed } = progress
  const positions = new Map(queue.map((text, index) => [text, index]))
  const items: Sample[] = []
  const source = review ? Array.from(records.keys()) : queue

  source.forEach((text, index) => {
    const prediction = predictions.get(text)
    const saved = records.get(text)

    if (!prediction) {
      return
    }

    const changes = saved ? differences(saved, prediction) : []

    if (
      review
      && (!changes.length
        || !saved
        || reviewed?.[text] === signature(saved, prediction))
    ) {
      return
    }

    items.push({
      text,
      index: review ? (positions.get(text) ?? queue.length + index) : index,
      prediction,
      saved,
      status: statusOf(saved),
      changes,
    })
  })

  return items
}

/**
 * Match a sample by annotation status or discrepancy category.
 *
 * @param item - Sample to filter
 * @param filter - Status or discrepancy category
 * @returns Whether the sample matches the current filter.
 */
function matches(item: Sample, filter: string) {
  if (filter === '缺失字段') {
    return item.changes.some(
      key => item.saved?.[key] == null || item.prediction[key] == null,
    )
  }

  return (
    filter === '全部'
    || filter === item.status
    || item.changes.some(key => category(key) === filter)
  )
}

/**
 * Filter samples and search post text and series titles.
 *
 * @param items - Candidate samples
 * @param query - Search term
 * @param filter - Status or discrepancy category
 * @param lowFirst - Whether to show low-confidence samples first
 * @returns Matches in original order or ascending confidence order.
 */
export function filterSamples(
  items: Sample[],
  query: string,
  filter: string,
  lowFirst: boolean,
) {
  const needle = query.trim().toLowerCase()
  const result = items.filter(
    item =>
      matches(item, filter)
      && [item.text, item.saved?.series, item.prediction.series].some(
        value => value?.toLowerCase().includes(needle) === true,
      ),
  )

  if (lowFirst) {
    return result.toSorted(
      (a, b) => a.prediction.confidence - b.prediction.confidence,
    )
  }

  return result
}
