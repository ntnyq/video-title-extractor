import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  '🎬《春风渡》5完整版主页置顶',
  '《春风渡》 5 完整版主页置顶',
  '《春风渡 第五集》 #AI短剧',
  '短剧《春风渡》其五👇',
  '改编自《旧梦》，短剧《春风渡》其五！ #AI短剧',
  '#古装 #AI短剧 春风渡 EP5 她说「等我回来」',
  '星河短剧｜春风渡（导演剪辑版）第五集',
  '春风渡，第五集 剧情已更新！完整版 #AI短剧',
  '课程还没结束。看《春风渡》第5集，精彩剧情点击观看 #短剧 #春风渡',
])('区分当集与正文中逐集列出的链接 %s', heading => {
  const post = `${heading}\n往期：\n第4集：https://t.co/demo4\n`

  for (const link of ['第3集 https://t.co/demo3', 'EP3 x.com/demo/sta…']) {
    expect(extractVideoTitle({ text: post + link })).toMatchObject({
      series: '春风渡',
      episode: 5,
    })
  }

  expect(
    extractVideoTitle({ text: `${post}第6集 https://t.co/demo6` }).fallback,
  ).toBe(true)
})

it('无往期标记时区分链接目录和附带往期链接的当集发布', () => {
  const heading = '#古装 #AI短剧 春风渡 EP5'
  const links = '第4集 https://t.co/demo4 第3集 https://t.co/demo3'

  expect(
    extractVideoTitle({ text: `${heading} 正片上线 ${links}` }),
  ).toMatchObject({
    series: '春风渡',
    episode: 5,
  })
  expect(
    extractVideoTitle({ text: `${heading} https://t.co/demo5 ${links}` })
      .fallback,
  ).toBe(true)
})

it.each([
  ['0', null],
  ['1', 1],
  ['999', 999],
  ['1000', null],
  ['5分钟', null],
] as const)('检查主页提示前的集号边界 %s', (number, episode) => {
  const text = `🎬《春风渡》 ${number} 完整版主页置顶`

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '春风渡',
    episode,
  })
})

it('仅将合集起始集号之前的逐集链接视为往期', () => {
  const heading = '#春风渡 3-4合集 全集9集欢迎进站观看：https://t.co/demo'
  const post = `${heading}\n往期：第1集 https://t.co/demo1\n`
  const withLink = (number: number) =>
    extractVideoTitle({
      text: `${post}第${number}集 https://t.co/demo${number}`,
    })

  expect(withLink(2)).toMatchObject({
    series: '春风渡',
    episode: 3,
    episodeEnd: 4,
  })

  for (const number of [3, 4, 5]) {
    expect(withLink(number).fallback).toBe(true)
  }
})
