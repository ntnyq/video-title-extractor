import { writeFileSync } from 'node:fs'
import { createSyntheticSamples, fitModel } from './fit.ts'
import { listSampleFiles, readSamples } from './samples.ts'

/**
 * Command-line annotation files replace the default training set.
 */
const args = process.argv.slice(2)

/**
 * Use the default training set when no files are specified.
 */
const files = args.length === 0 ? listSampleFiles('train') : args

/**
 * Skip manual annotations only when --synthetic-only is the sole argument.
 */
const syntheticOnly = args.length === 1 && args[0] === '--synthetic-only'

/**
 * Always include synthetic samples in training.
 */
const trainingSamples = [
  ...createSyntheticSamples(),
  ...(syntheticOnly ? [] : files.flatMap(readSamples)),
]
/**
 * Training and inference share feature definitions.
 */
const weights = fitModel(trainingSamples)

console.log(
  trainingSamples.length,
  '条样本，',
  Object.keys(weights.grams).length,
  '个字符特征',
)
writeFileSync('src/model/weights.json', `${JSON.stringify(weights, null, 2)}\n`)
