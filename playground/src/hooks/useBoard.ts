import { useMemo, useState } from 'react'
import { defaults } from '../constants/board'
import { notify } from '../lib/feedback'
import type { Annotation } from '../types/annotations'
import type { Tab } from '../types/board'
import { useAnnotations } from './useAnnotations'
import type { Workspace } from './useAnnotations'
import { useCurrent } from './useCurrent'
import { useItems } from './useItems'
import { useNavigation } from './useNavigation'

export type Board = ReturnType<typeof useBoard>

function fileActions(
  workspace: Workspace,
  setTab: (tab: Tab) => void,
  list: ReturnType<typeof useItems>,
) {
  const { queue, index } = workspace

  function reopen(value: string) {
    const at = queue.indexOf(value)

    workspace.request('切换正文', {
      text: value,
      index: at < 0 ? index : at,
      after: () => setTab('标注工作台'),
    })
  }

  function load(file: File) {
    workspace.load(file, () => {
      setTab('标注工作台')
      list.setOptions(defaults)
    })
  }

  function clearAll() {
    if (!workspace.clearAll()) {
      return false
    }

    list.setOptions(defaults)
    setTab('标注工作台')

    return true
  }

  return {
    reopen,
    load,
    clearAll,
  }
}

export function useBoard() {
  const workspace = useAnnotations()
  const [tab, setTab] = useState<Tab>(
    workspace.reviewOrigin == null ? '标注工作台' : '差异复核',
  )
  const review = tab === '差异复核'
  const list = useItems(workspace, review)
  const navigation = useNavigation(workspace, tab, setTab, list)
  const { position } = navigation
  const { visible, items, predictions, predict } = list
  const { text } = workspace
  const prediction = useMemo(
    () => predictions.get(text) ?? predict(text),
    [predictions, text, predict],
  )
  const next = visible[position + 1]

  function save(row: Annotation | undefined, advance = false) {
    if (review) {
      if (row) {
        navigation.resolve(row)
      } else {
        notify('请填写剧名，末集需大于首集', 'error')
      }

      return
    }

    workspace.save(
      row,
      advance,
      next ? { text: next.text, index: next.index } : { text },
    )
  }

  const current = useCurrent(workspace, items, review)

  return {
    ...workspace,
    ...list,
    ...navigation,
    tab,
    review,
    save,
    ...fileActions(workspace, setTab, list),
    prediction,
    current,
    next,
  }
}
