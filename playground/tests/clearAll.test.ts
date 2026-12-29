import { createElement, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { defaults } from '../src/constants/board'
import { useBoard, type Board } from '../src/hooks/useBoard'
import { notify } from '../src/lib/feedback'
import { initialProgress } from '../src/utils/storage'

vi.mock('../src/lib/feedback', () => ({
  notify: vi.fn<typeof notify>(),
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

function renderSteps(...steps: ((board: Board) => void)[]) {
  function Workspace() {
    const board = useBoard()
    const [index, setIndex] = useState(0)
    const step = steps[index]

    if (step) {
      step(board)
      setIndex(index + 1)
    }

    return null
  }

  renderToStaticMarkup(createElement(Workspace))
}

it('清空失败保留工作区，重试成功后才重置标注和界面', () => {
  const removeItem = vi
    .fn<Storage['removeItem']>()
    .mockImplementationOnce(() => {
      throw new Error('SecurityError')
    })
  const queue = ['甲', '乙']
  const row = { text: '乙', series: null }
  const draft = {
    series: '新剧名',
    season: '',
    episode: '2',
    episodeEnd: '',
    part: '',
  }

  vi.stubGlobal('window', {
    localStorage: {
      getItem: () => JSON.stringify({ records: [], queue, index: 1 }),
      removeItem,
    },
  })

  renderSteps(
    board => {
      board.switchTab('标注记录')
      board.save(row)
      board.edit(draft)
      board.setOptions({ ...defaults, query: '乙' })
    },
    board => {
      board.clearAll()
    },
    board => {
      expect(notify).toHaveBeenCalledWith(
        expect.stringContaining('重试'),
        'error',
      )
      expect(board.records.get('乙')).toStrictEqual(row)
      expect(board).toMatchObject({
        queue,
        index: 1,
        text: '乙',
        draft,
        revision: 2,
        tab: '标注记录',
        options: { query: '乙' },
      })
      board.clearAll()
    },
    board => {
      expect(board).toMatchObject({
        ...initialProgress(),
        warning: '',
        tab: '标注工作台',
        options: defaults,
      })
    },
  )
  expect(removeItem).toHaveBeenCalledTimes(2)
})
