import { extractTitleCandidates } from '../../src/extract/candidates.ts'
import { extractVideoTitle } from '../../src/index.ts'
import { predict } from '../../src/model/predict.ts'
import baselineWeights from '../baseline.json' with { type: 'json' }
import { createSyntheticSamples, fitModel } from './fit.ts'
import { listSampleFiles, matchesSample, readSamples } from './samples.ts'
import type { Sample } from './samples.ts'

/**
 * Both control models use the same annotations as default training.
 */
const trainingFiles = listSampleFiles('train')

/**
 * Reuse manual annotations and omit either the added questions or character features in each control.
 */
const trainingAnnotations = trainingFiles.flatMap(readSamples)

/**
 * Original training data with character features.
 */
const originalDataModel = fitModel([
  ...createSyntheticSamples(false),
  ...trainingAnnotations,
])

/**
 * Expanded data with structured features only.
 */
const structuredOnlyModel = fitModel(
  [...createSyntheticSamples(), ...trainingAnnotations],
  false,
)

/**
 * Hold the parser fixed and omit each new training batch in turn to measure its contribution.
 * @param filename - Training file to exclude
 * @returns Weights trained on the remaining samples
 */
function fitWithoutFile(filename: string) {
  return fitModel([
    ...createSyntheticSamples(),
    ...trainingFiles
      .filter(file => !file.endsWith(`/${filename}`))
      .flatMap(readSamples),
  ])
}

/**
 * Control excluding the previous batch of new accounts.
 */
const withoutNewPosts = fitWithoutFile('new-x.jsonl')

/**
 * Control excluding the latest release posts while retaining the same synthetic samples.
 */
const withoutReleases = fitWithoutFile('x-release.jsonl')

/**
 * Report independent new-account tests and synthetic posts separately.
 */
const evaluationGroups = [
  { label: '训练标注', files: trainingFiles },
  { label: '回归', files: listSampleFiles('regression') },
  { label: '留出测试', files: listSampleFiles('test') },
  { label: '新账号独立测试', files: listSampleFiles('holdout') },
  ...listSampleFiles('diagnostic').map(file => ({
    label: file,
    files: [file],
  })),
]

for (const { label, files } of evaluationGroups) {
  if (!files.length) {
    continue
  }

  const samples = files.flatMap(readSamples)

  const multiple = samples.filter(
    sample => extractTitleCandidates(sample.text).length > 1,
  )

  console.log(label, '多候选文案', multiple.length, '条')
  console.table([
    evaluateSamples(
      '首个候选',
      samples,
      sample => extractTitleCandidates(sample.text)[0],
    ),
    evaluateSamples('原权重', samples, sample =>
      predict(sample, { weights: { structured: baselineWeights, grams: {} } }),
    ),
    evaluateSamples('原数据加字符特征', samples, sample =>
      predict(sample, { weights: originalDataModel }),
    ),
    evaluateSamples('扩充数据仅结构特征', samples, sample =>
      predict(sample, { weights: structuredOnlyModel }),
    ),
    evaluateSamples('排除 new-x', samples, sample =>
      predict(sample, { weights: withoutNewPosts }),
    ),
    evaluateSamples('排除 x-release', samples, sample =>
      predict(sample, { weights: withoutReleases }),
    ),
    evaluateSamples('当前模型', samples, extractVideoTitle, true),
  ])
}

reportHoldout(
  'X 剧名排序独立测试',
  ['x-ranking.jsonl', 'x-ranking-extra.jsonl'],
  {
    multi: '多个名称',
    promo: '宣传前缀',
    boundary: '剧名边界',
  },
)
reportHoldout('X 发布状态与编号盲测集复测', ['x-blind.jsonl'], {
  notice: '播前通知',
  recap: '往期回顾',
  season: '季号',
  number: '编号核对',
  release: '正片与相关内容',
})
reportHoldout('X 回顾、季号和副标题盲测集复测', ['x-next.jsonl'], {
  recap: '回顾与摘要',
  season: '季号与跨季发布',
  subtitle: '单集标题与其他名称',
  release: '正片发布',
})
reportHoldout('X 平台、单集标题和跨季发布盲测集复测', ['x-role.jsonl'], {
  platform: '剧名与平台',
  subtitle: '单集标题',
  related: '预告与相关内容',
  season: '季号与跨季发布',
})

/**
 * Group by collection batch and predefined ambiguity labels to keep denominators consistent across models.
 * @param title - Evaluation table name
 * @param filenames - Independent sample files for this evaluation
 * @param groups - Annotation categories and Chinese labels
 */
function reportHoldout(
  title: string,
  filenames: string[],
  groups: Record<string, string>,
) {
  const files = listSampleFiles('holdout').filter(file =>
    filenames.some(name => file.endsWith(`/${name}`)),
  )
  const samples = files.flatMap(readSamples)

  if (!samples.length) {
    return
  }

  console.log(title)
  console.table([
    ...files.map(file =>
      evaluateSamples(file, readSamples(file), extractVideoTitle),
    ),
    ...Object.entries(groups).map(([focus, label]) =>
      evaluateSamples(
        label,
        samples.filter(sample => 'focus' in sample && sample.focus === focus),
        extractVideoTitle,
      ),
    ),
    evaluateSamples('全部', samples, extractVideoTitle),
  ])
}

/**
 * Compute exact field accuracy and count incorrect names and missed detections separately.
 * @param model - Rule or model name displayed in the table
 * @param samples - Annotations for the same purpose
 * @param predictTitle - Candidate extraction or model inference
 * @param logMismatches - Whether to print misclassified samples for this model
 * @returns Counts and accuracy
 */
function evaluateSamples(
  model: string,
  samples: Sample[],
  predictTitle: (sample: Sample) => Omit<Sample, 'text'> | undefined,
  logMismatches = false,
) {
  let correctCount = 0
  let wrongTitleCount = 0
  let missedCount = 0
  let acceptedCount = 0

  for (const sample of samples) {
    const prediction = predictTitle(sample)
    const hasTitle = prediction?.series != null

    acceptedCount += Number(hasTitle)

    if (matchesSample(sample, prediction)) {
      correctCount++
      continue
    }

    if (hasTitle) {
      wrongTitleCount++
    } else {
      missedCount++
    }

    if (logMismatches) {
      const { text, series, episode, season, episodeEnd, part, episodeTitle } =
        sample

      console.log(
        text,
        '期望',
        { series, episode, season, episodeEnd, part, episodeTitle },
        '实际',
        prediction,
      )
    }
  }

  return {
    model,
    total: samples.length,
    correct: correctCount,
    accuracy: `${((100 * correctCount) / samples.length).toFixed(2)}%`,
    accepted: acceptedCount,
    wrongTitle: wrongTitleCount,
    missed: missedCount,
  }
}
