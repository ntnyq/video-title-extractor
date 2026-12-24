import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each(['全三集', '全 兩 集', '全十二集', '全3集'])(
  '全集发布只提取剧名 %s',
  count => {
    const text = `重磅更新✨《遠山》 ${count} #AI短劇`

    expect(extractVideoTitle({ text })).toMatchObject({
      series: '遠山',
      episode: null,
      episodeEnd: null,
    })
  },
)

it('保留当集编号', () => {
  const text = '重磅更新✨《遠山》 第三集 #AI短劇'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '遠山',
    episode: 3,
  })
})

it.each(['共三集', '全三集预告'])('排除集数说明和预告 %s', count => {
  const text = `重磅更新✨《遠山》 ${count} #AI短劇`

  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(['合集', '大合集'])('识别季号之后省略集字的区间 %s', suffix => {
  const text = `精彩AI短剧「远山」第二季1-6${suffix}！`

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '远山',
    season: 2,
    episode: 1,
    episodeEnd: 6,
  })
})
