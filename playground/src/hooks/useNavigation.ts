import { defaults } from '../constants/board'
import { notify } from '../lib/feedback'
import type { Annotation, Sample } from '../types/annotations'
import type { Tab } from '../types/board'
import { signature } from '../utils/samples'
import type { Workspace } from './useAnnotations'
import type { useItems } from './useItems'

function reviewTarget(item: Sample | undefined, workspace: Workspace) {
  return {
    text: item?.text ?? workspace.queue[workspace.index] ?? workspace.text,
  }
}

function reviewAction(
  workspace: Workspace,
  list: ReturnType<typeof useItems>,
  position: number,
) {
  const { text } = workspace
  const { visible, setOptions } = list

  return function resolve(row: Annotation) {
    const current = list.items.find(item => item.text === text)

    if (!current) {
      return
    }

    const next =
      visible[position + 1]
      ?? visible.find(item => item.text !== text)
      ?? list.items.find(item => item.text !== text)
    const reviewed = {
      ...workspace.reviewed,
      [text]: signature(row, current.prediction),
    }
    const failure = workspace.applyPost(
      { ...reviewTarget(next, workspace), reviewed },
      row,
    )

    if (!failure && !visible.some(item => item.text === next?.text)) {
      setOptions(defaults)
    }

    notify(failure || '已完成复核', failure ? 'error' : 'success')
  }
}

export function useNavigation(
  workspace: Workspace,
  tab: Tab,
  setTab: (tab: Tab) => void,
  list: ReturnType<typeof useItems>,
) {
  const { request, text, index } = workspace
  const { visible, setOptions } = list
  const review = tab === '差异复核'
  const position = visible.findIndex(item =>
    review ? item.text === text : item.index === index,
  )

  function select(item: Sample) {
    if (review) {
      request('切换复核样本', { text: item.text })
    } else {
      workspace.navigate(item.index)
    }
  }

  function switchTab(next: Tab) {
    if (next === tab) {
      return
    }

    request('切换页面', {
      text: workspace.reviewOrigin ?? text,
      reviewOrigin: next === '差异复核' ? text : null,
      after() {
        setOptions(defaults)
        setTab(next)
      },
    })
  }

  return {
    select,
    switchTab,
    resolve: reviewAction(workspace, list, position),
    position,
  }
}
