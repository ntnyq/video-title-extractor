import { expect, it } from 'vitest'
import { changePost, nextTarget } from '../src/utils/changePost'
import { initialProgress } from '../src/utils/storage'

const saved = { text: '甲', series: '新剧名', episode: 3 }
const previous = {
  ...initialProgress(),
  text: '甲',
  queue: ['甲', '乙'],
  draft: {
    series: '新剧名',
    season: '',
    episode: '3',
    episodeEnd: '',
    part: '',
  },
}

it('保存当前正文的标注后进入下一条，不修改原进度', () => {
  const next = changePost(previous, nextTarget(previous), saved)

  expect(next.records.get('甲')).toStrictEqual(saved)
  expect(next.text).toBe('乙')
  expect(next.index).toBe(1)
  expect(next.draft).toBeNull()
  expect(previous.records.size).toBe(0)
  expect(previous.draft.series).toBe('新剧名')
})

it('保存并导入时优先保留刚保存的同一正文标注', () => {
  const rows = [
    { text: '丙', series: null },
    { text: '甲', series: '旧剧名' },
  ]
  const next = changePost(
    previous,
    { text: '丙', queue: ['丙', '甲'], index: 0, rows },
    saved,
  )

  expect(next.records.get('甲')).toStrictEqual(saved)
  expect(next.records.get('丙')).toStrictEqual(rows[0])
  expect(next.queue).toStrictEqual(['丙', '甲'])
})

it('放弃修改时不会保存草稿', () => {
  const next = changePost(previous, { text: '' })

  expect(next.records.size).toBe(0)
  expect(next.draft).toBeNull()
})

it('队列末尾只保存当前标注并停留在最后一条', () => {
  const last = { ...previous, queue: ['乙', '甲'], index: 1 }
  const next = changePost(last, nextTarget(last), saved)

  expect(next.records.get('甲')).toStrictEqual(saved)
  expect(next.index).toBe(1)
  expect(next.text).toBe('甲')
  expect(next.draft).toBeNull()
})

it('相邻正文相同时仍按队列位置前进', () => {
  const repeated = { ...previous, queue: ['甲', '甲'] }

  expect(nextTarget(repeated)).toStrictEqual({ text: '甲', index: 1 })
})

it.each([
  { queue: ['甲', '乙'], index: 0, expected: '乙' },
  { queue: ['乙', '甲'], index: 1, expected: '甲' },
])(
  '队列索引 $index 的标注改为回退后显示正文「$expected」',
  ({ queue, index, expected }) => {
    const current = {
      ...previous,
      queue,
      index,
      records: new Map([['甲', saved]]),
    }
    const fallback = { text: '甲', series: null }
    const next = changePost(current, nextTarget(current), fallback)

    expect(next.records.get('甲')).toStrictEqual(fallback)
    expect(next.index).toBe(1)
    expect(next.text).toBe(expected)
    expect(next.draft).toBeNull()
  },
)
