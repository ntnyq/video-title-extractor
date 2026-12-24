import brand from '../../assets/brand.svg'

export function Brand() {
  return (
    <h1 className='flex items-center gap-2 text-base font-semibold tracking-tight max-[360px]:text-sm'>
      <img
        src={brand}
        width='28'
        height='28'
        alt=''
      />
      短剧标题标注
    </h1>
  )
}
