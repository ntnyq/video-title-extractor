import { ListFilter, Search } from 'lucide-react'
import type { Board } from '../../hooks/useBoard'
import { InputGroup, InputGroupInput, InputGroupAddon } from '../ui/input-group'
import { Toggle } from '../ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group'
import { Tooltip, TooltipTrigger, TooltipContent } from '../ui/tooltip'

export function Filters({ options, setOptions, review }: Board) {
  const filters = review
    ? ['全部', '剧名差异', '集数差异', '缺失字段']
    : ['全部', '未标注', '已标注', '已回退']

  return (
    <>
      <div className='mt-5 flex gap-2'>
        <InputGroup className='flex-1 bg-background'>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type='search'
            aria-label='搜索剧名或正文'
            placeholder='搜索剧名或正文'
            value={options.query}
            onChange={event =>
              setOptions({ ...options, query: event.target.value })
            }
          />
        </InputGroup>
        <SortToggle
          options={options}
          setOptions={setOptions}
        />
      </div>
      <ToggleGroup
        type='single'
        aria-label='队列筛选'
        value={options.filter}
        onValueChange={filter => {
          if (filter) {
            setOptions({ ...options, filter })
          }
        }}
        spacing={1}
        className='my-3 w-full max-[360px]:gap-0!'
      >
        {filters.map(filter => (
          <ToggleGroupItem
            key={filter}
            value={filter}
            className='flex-auto cursor-pointer px-2 text-xs text-muted-foreground hover:text-foreground max-[360px]:px-1 pointer-coarse:h-10'
          >
            {filter}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </>
  )
}

function SortToggle({
  options,
  setOptions,
}: Pick<Board, 'options' | 'setOptions'>) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          variant='outline'
          aria-label='低分优先'
          pressed={options.lowFirst}
          className='cursor-pointer bg-background data-[state=on]:border-foreground pointer-coarse:size-10'
          onPressedChange={lowFirst => setOptions({ ...options, lowFirst })}
        >
          <ListFilter />
        </Toggle>
      </TooltipTrigger>
      <TooltipContent sideOffset={5}>低分优先</TooltipContent>
    </Tooltip>
  )
}
