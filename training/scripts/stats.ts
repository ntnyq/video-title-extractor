import { readFileSync, writeFileSync } from 'node:fs'
import weights from '../../src/model/weights.json' with { type: 'json' }
import { createSyntheticSamples } from './fit.ts'

/**
 * Count generated posts before candidate filtering or adding annotations.
 */
const samples = createSyntheticSamples().length

/**
 * The first structured coefficient is the intercept.
 */
const coefficients = weights.structured.length

/**
 * Keep the current generator output separate from historical experiment results.
 */
const summaries = {
  'training/README.md': `The default generator produces ${samples} synthetic samples before manual annotations are added. The current weights contain ${coefficients} structured coefficients (including the intercept) and character n-gram coefficients.`,
  'training/README.zh-CN.md': `默认训练时，脚本先生成 ${samples} 条合成样本，再加入人工标注。当前权重文件包含 ${coefficients} 个结构化系数（含截距）和字符 N-gram 系数。`,
}

/**
 * Only replace the marked paragraph in each training guide.
 */
const RE_STATS = /<!-- training-stats -->[\s\S]*?<!-- \/training-stats -->/gu

for (const [path, summary] of Object.entries(summaries)) {
  const source = readFileSync(path, 'utf8')
  const blocks = source.match(RE_STATS)

  if (blocks?.length !== 1) {
    throw new Error(`${path} 中应有且仅有一个 training-stats 区块`)
  }

  const updated = source.replace(
    RE_STATS,
    `<!-- training-stats -->\n\n${summary}\n\n<!-- /training-stats -->`,
  )

  if (source === updated) {
    continue
  }

  if (process.argv.includes('--check')) {
    console.error(`${path} 统计已过期，请运行 pnpm run train:stats`)
    process.exitCode = 1
  } else {
    writeFileSync(path, updated)
  }
}
