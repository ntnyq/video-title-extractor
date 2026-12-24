import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'tsdown'
import { LANGUAGE } from './src/constants/language.ts'
import { splitWeights } from './src/model/split.ts'
import type { ModelWeights } from './src/types/model.ts'

export default defineConfig({
  clean: true,
  dts: true,
  entry: ['src/index.ts', 'src/lazy.ts'],
  platform: 'neutral',
  plugins: [
    {
      load(id) {
        const part = /[/\\]src[/\\]model[/\\]weights[/\\](\w+)\.ts$/u.exec(
          id,
        )?.[1]

        if (
          part !== 'base'
          && part !== LANGUAGE.english
          && part !== LANGUAGE.japanese
        ) {
          return null
        }

        // 在构建时替换源码中的分组操作，监听重新训练写入的完整模型。
        const file = resolve('src/model/weights.json')

        this.addWatchFile(file)
        const parts = splitWeights(
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- 源码入口静态导入同一份训练产物并检查其类型。
          JSON.parse(readFileSync(file, 'utf8')) as ModelWeights,
        )

        return `export default ${JSON.stringify(parts[part])}`
      },
      name: 'split-model-weights',
    },
  ],
})
