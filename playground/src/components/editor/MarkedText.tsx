import type { Board } from '../../hooks/useBoard'
import { highlight } from '../../utils/highlight'

export function MarkedText({ text, prediction }: Board) {
  const ranges = highlight(text, prediction)
  const segments = ranges.map(({ start, end, kind }, index) => {
    const before = text.slice(ranges[index - 1]?.end ?? 0, start)

    return (
      <span key={start}>
        {before}
        <mark
          data-kind={kind}
          className='rounded-sm bg-blue-500/10 px-1 py-0.5 font-medium text-foreground data-[kind=episode]:bg-emerald-500/15 data-[kind=episodeTitle]:bg-orange-500/15'
        >
          {text.slice(start, end)}
        </mark>
      </span>
    )
  })

  return (
    <p className='mt-3 mb-6 text-lg leading-loose wrap-anywhere whitespace-pre-wrap sm:mb-8'>
      {segments}
      {text.slice(ranges.at(-1)?.end ?? 0)}
    </p>
  )
}
