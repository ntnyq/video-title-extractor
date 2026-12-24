import { initialSettings } from '../../constants/extraction'
import type { Controls } from '../../types/extraction'
import { FieldSet, FieldLegend } from '../ui/field'
import { Input } from '../ui/input'
import { Switch } from '../ui/switch'
import { ParameterLabel } from './ParameterLabel'

const limits = [
  ['minConfidence', '最低置信度'],
  ['minConfidenceGap', '最小候选分差'],
  ['mediaCount', '每帖视频数量'],
  ['maxPostLength', '正文最大长度'],
  ['minSeriesLength', '剧名最小长度'],
  ['maxSeriesLength', '剧名最大长度'],
  ['minEpisode', '最小集数'],
  ['maxEpisode', '最大集数'],
] as const

const switches = [
  ['allowMultipleMedia', '允许多视频'],
  ['allowEpisodeRange', '允许连续多集'],
  ['allowPart', '允许分段'],
  ['requireEpisode', '要求集数'],
  ['requireSeason', '要求季数'],
] as const

export function Limits({ values, change }: Controls) {
  return (
    <FieldSet className='gap-0'>
      <FieldLegend>评分与范围</FieldLegend>
      <div className='mt-2.5 grid grid-cols-2 gap-x-4 gap-y-3 max-sm:[&_small]:block'>
        {limits.map(([key, label]) => {
          const probability =
            key === 'minConfidence' || key === 'minConfidenceGap'

          return (
            <ParameterLabel
              className='block leading-5'
              key={key}
              parameter={key}
            >
              {label}
              <Input
                className='mt-2 scroll-my-4 font-normal'
                type='number'
                name={key}
                min={probability ? 0 : 1}
                max={probability ? 1 : undefined}
                step={probability ? 0.01 : 1}
                placeholder={initialSettings[key] || '不限'}
                value={values[key]}
                onChange={event =>
                  change({ ...values, [key]: event.target.value })
                }
              />
            </ParameterLabel>
          )
        })}
      </div>
      <div className='mt-4 grid gap-x-3 gap-y-1 min-[400px]:grid-cols-2'>
        {switches.map(([key, label]) => (
          <ParameterLabel
            className='flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-md px-2 focus-within:bg-muted hover:bg-muted'
            key={key}
            parameter={key}
          >
            {label}
            <Switch
              className='scroll-my-4'
              name={key}
              checked={values[key]}
              onCheckedChange={checked => change({ ...values, [key]: checked })}
            />
          </ParameterLabel>
        ))}
      </div>
    </FieldSet>
  )
}
