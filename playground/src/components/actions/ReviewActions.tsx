import type { Board } from '../../hooks/useBoard'
import { predictionRow } from '../../utils/samples'
import { Button } from '../ui/button'

export function ReviewActions({
  text,
  records,
  resolve,
  prediction,
  draft,
}: Board) {
  const saved = records.get(text)

  if (draft && prediction.fallback && !draft.series) {
    return (
      <>
        <Button
          variant='outline'
          onClick={() => saved && resolve(saved)}
        >
          保留原标注
        </Button>
        <Button
          data-primary='true'
          className='max-sm:px-3'
          onClick={() => resolve({ text, series: null })}
        >
          回退并下一条
        </Button>
      </>
    )
  }

  if (!saved) {
    return null
  }

  return (
    <>
      <Button
        variant='outline'
        onClick={() => resolve(saved)}
      >
        保留原标注
      </Button>
      {draft ? (
        <Button
          id='primary'
          data-primary='true'
          className='max-sm:px-3'
          form='annotation'
        >
          保存修正并下一条
        </Button>
      ) : (
        <Button
          id='primary'
          data-primary='true'
          className='max-sm:px-3'
          onClick={() => resolve(predictionRow(text, prediction))}
        >
          采用预测并下一条
        </Button>
      )}
    </>
  )
}
