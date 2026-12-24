import type { Controls } from '../../types/extraction'
import { FieldSet, FieldLegend } from '../ui/field'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { ParameterLabel } from './ParameterLabel'

export function Rules({ values, change }: Controls) {
  return (
    <>
      <FieldSet className='gap-0'>
        <FieldLegend>剧名名单</FieldLegend>
        <small className='text-xs text-muted-foreground'>
          每行一个完整剧名，留空不限。排除名单优先。
        </small>
        <div className='mt-2.5 grid grid-cols-2 gap-x-4 gap-y-3 max-sm:[&_small]:block'>
          {(['includeSeries', 'excludeSeries'] as const).map(key => (
            <ParameterLabel
              className='block leading-5'
              key={key}
              parameter={key}
            >
              {key === 'includeSeries' ? '允许名单' : '排除名单'}
              <Textarea
                className='mt-2 resize-y scroll-my-4 font-normal'
                name={key}
                placeholder={key === 'includeSeries' ? '末日求生' : '每日推荐'}
                value={values[key]}
                onChange={event =>
                  change({ ...values, [key]: event.target.value })
                }
              />
            </ParameterLabel>
          ))}
        </div>
      </FieldSet>
      <CallbackRules
        values={values}
        change={change}
      />
    </>
  )
}

function CallbackRules({ values, change }: Controls) {
  return (
    <FieldSet className='gap-0'>
      <FieldLegend>回调规则</FieldLegend>
      <div className='mt-2.5 grid grid-cols-2 gap-x-4 gap-y-3 max-sm:[&_small]:block'>
        <Label className='block leading-5'>
          移除正文前缀{' '}
          <small className='text-xs text-muted-foreground'>preprocess</small>
          <Input
            className='mt-2 scroll-my-4 font-normal'
            name='preprocess'
            placeholder='如【独播】'
            value={values.prefix}
            onChange={event =>
              change({ ...values, prefix: event.target.value })
            }
          />
        </Label>
        <Label className='block leading-5'>
          拒绝含关键词的剧名{' '}
          <small className='text-xs text-muted-foreground'>accept</small>
          <Input
            className='mt-2 scroll-my-4 font-normal'
            name='accept'
            placeholder='如 预告'
            value={values.keyword}
            onChange={event =>
              change({ ...values, keyword: event.target.value })
            }
          />
        </Label>
      </div>
    </FieldSet>
  )
}
