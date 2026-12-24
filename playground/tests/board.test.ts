import { extractVideoTitle } from 'video-title-extractor'
import { expect, it } from 'vitest'
import { parseRows, readDraft, readForm } from '../src/utils/annotations'
import { highlight } from '../src/utils/highlight'
import {
  filterSamples,
  predictionRow,
  samples,
  signature,
} from '../src/utils/samples'
import { parseProgress } from '../src/utils/storage'

const text = '《小虎和布丁》第六集《飞越灯海》'
const prediction = extractVideoTitle({ text })
const row = { text, series: '小虎和布丁', episode: 6 }
const fallback = '第三集来了！记得关注后续'
const queue = [text, fallback, '《星河》第二季第1至12集 #AI漫剧', text]
const records = new Map([[text, row]])
const predictions = new Map(
  queue.map(value => [value, extractVideoTitle({ text: value })]),
)

it('单集标题在表单、草稿和 JSONL 中往返', () => {
  const data = new FormData()

  data.set('series', '小虎和布丁')
  data.set('episode', '6')
  data.set('episodeTitle', '飞越灯海')
  const saved = readForm(text, data)

  expect(saved?.episodeTitle).toBe('飞越灯海')
  expect(parseRows(JSON.stringify(saved))).toStrictEqual([saved])
  const draft = readDraft(data)

  expect(
    parseProgress(JSON.stringify({ records: [], draft })).draft,
  ).toStrictEqual(draft)
  expect(() => parseRows('{"text":"甲","episodeTitle":3}')).toThrow(
    '请输入正文',
  )
})

it('队列筛选保留重复正文位置，低分优先不改变导入顺序', () => {
  const items = samples({ records, queue }, predictions, false)

  expect(
    filterSamples(items, '布丁', '已标注', false).map(item => item.index),
  ).toStrictEqual([0, 3])
  expect(filterSamples(items, '', '未标注', true)[0]?.text).toBe(fallback)
  expect(items.map(item => item.text)).toStrictEqual(queue)
})

it('单集标题缺失进入复核，确认后仅在字段变化时再次出现', () => {
  const items = samples({ records, queue }, predictions, true)

  expect(items.map(item => item.changes)).toStrictEqual([['episodeTitle']])
  expect(filterSamples(items, '', '缺失字段', false)).toHaveLength(1)
  expect(filterSamples(items, '', '集数差异', false)).toHaveLength(0)
  const reviewed = { [text]: signature(row, prediction) }

  expect(samples({ records, queue, reviewed }, predictions, true)).toHaveLength(
    0,
  )
  const changed = new Map([[text, { ...row, episode: 8 }]])

  expect(
    samples({ records: changed, queue, reviewed }, predictions, true),
  ).toHaveLength(1)
  const adopted = new Map([[text, predictionRow(text, prediction)]])

  expect(samples({ records: adopted, queue }, predictions, true)).toHaveLength(
    0,
  )
})

it.each([
  [text, ['《小虎和布丁》', '第六集', '《飞越灯海》']],
  ['《星河》第二季第1至12集 #AI漫剧', ['《星河》', '第二季', '第1至12集']],
  [fallback, []],
] as const)('高亮原文中的预测字段 %s', (value, expected) => {
  const ranges = highlight(value, extractVideoTitle({ text: value }))

  expect(ranges.map(({ start, end }) => value.slice(start, end))).toStrictEqual(
    expected,
  )
})
