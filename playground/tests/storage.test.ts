import { afterEach, expect, it, vi } from 'vitest'
import type { Progress } from '../src/types/annotations'
import {
  clearProgress,
  loadProgress,
  parseProgress,
  saveProgress,
} from '../src/utils/storage'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('刷新后保留标注顺序、回退、队列位置和独立的表单草稿', () => {
  let stored: string | null = null

  vi.stubGlobal('window', {
    localStorage: {
      getItem: () => stored,
      setItem(_key: string, value: string) {
        stored = value
      },
    },
  })

  const progress: Progress = {
    records: new Map([
      ['甲', { text: '甲', series: null }],
      ['乙', { text: '乙', series: '原剧名', episode: 3 }],
    ]),
    queue: ['甲', '乙', '丙'],
    index: 1,
    text: '乙',
    draft: {
      series: '新剧名',
      season: '',
      episode: '4',
      episodeEnd: '',
      part: '下',
    },
  }

  expect(loadProgress().progress.records.size).toBe(0)
  expect(saveProgress(progress)).toBe('')
  expect(loadProgress()).toStrictEqual({ progress, warning: '' })
})

it('保留清空后的正文，并修正越界的队列位置', () => {
  const progress = parseProgress(
    JSON.stringify({
      records: [],
      queue: ['甲'],
      index: 9,
      text: '',
      draft: { part: 1 },
    }),
  )

  expect(progress.index).toBe(0)
  expect(progress.text).toBe('')
  expect(progress.draft).toBeNull()
})

it.each(['{', '{"records":[{"text":1}]}'])('损坏的缓存不会中断启动 %s', raw => {
  vi.stubGlobal('window', { localStorage: { getItem: () => raw } })
  const { warning, progress } = loadProgress()

  expect(warning).toContain('无法读取')
  expect(progress.records.size).toBe(0)
})

it('存储空间不足时提示导出备份', () => {
  vi.stubGlobal('window', {
    localStorage: {
      getItem: () => null,
      setItem() {
        throw new Error('QuotaExceededError')
      },
    },
  })

  expect(saveProgress(loadProgress().progress)).toContain('导出 JSONL')
})

it('清空进度只移除当前工具的存储项', () => {
  const removeItem = vi.fn<Storage['removeItem']>()

  vi.stubGlobal('window', { localStorage: { removeItem } })

  expect(clearProgress()).toBe('')
  expect(removeItem).toHaveBeenCalledExactlyOnceWith(
    'video-title-extractor:playground:v1',
  )
})

it('浏览器拒绝删除本地进度时提示重试', () => {
  vi.stubGlobal('window', {
    localStorage: {
      removeItem() {
        throw new Error('SecurityError')
      },
    },
  })

  expect(clearProgress()).toContain('重试')
})
