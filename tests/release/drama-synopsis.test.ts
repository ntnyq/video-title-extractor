import { expect, it } from 'vitest'
import { getNegativeSignals } from '../../src/features/negative.ts'

it.each([
  ['◆第二季 第3集 新的攻略计划悄然展开 #AI短剧', 0],
  ['◆第3集 攻略计划正式启动 教程 #AI短剧', 1],
  ['◆第3集 追剧攻略 #AI短剧', 1],
  ['攻略计划正式启动 ◆第3集 #AI短剧', 1],
  ['◆第3集 攻略计划正式启动', 1],
] as const)('区分剧中计划与攻略类视频 %s', (body, other) => {
  expect(getNegativeSignals(body).other).toBe(other)
})
