import { useMemo, useState } from 'react'
import { defaults } from '../constants/board'
import { initialSettings } from '../constants/extraction'
import { notify } from '../lib/feedback'
import type { Settings } from '../types/extraction'
import { createPreview } from '../utils/extraction'
import { filterSamples, samples } from '../utils/samples'
import type { Workspace } from './useAnnotations'

export function useItems(workspace: Workspace, review: boolean) {
  const [settings, setSettings] = useState(initialSettings)
  const predict = useMemo(() => createPreview(settings), [settings])

  function applySettings(next: Settings) {
    if (review && workspace.draft) {
      workspace.request('应用提取配置', {
        text: workspace.text,
        after: () => setSettings(next),
        feedback: '提取配置已应用',
      })
    } else {
      setSettings(next)
      notify('提取配置已应用')
    }
  }

  const { queue, records, reviewed } = workspace
  const extras = review ? records : undefined
  const predictions = useMemo(() => {
    const texts = new Set(queue)

    if (extras) {
      for (const key of extras.keys()) {
        texts.add(key)
      }
    }

    return new Map(Array.from(texts, text => [text, predict(text)]))
  }, [queue, extras, predict])
  const items = useMemo(
    () =>
      samples(
        { queue, records, ...(reviewed && { reviewed }) },
        predictions,
        review,
      ),
    [queue, predictions, reviewed, records, review],
  )
  const [options, setOptions] = useState(defaults)
  const visible = useMemo(
    () => filterSamples(items, options.query, options.filter, options.lowFirst),
    [items, options],
  )

  return {
    items,
    visible,
    options,
    setOptions,
    predictions,
    settings,
    applySettings,
    predict,
  }
}
