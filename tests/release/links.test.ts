import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each(readSamples('training/data/diagnostic/links.jsonl'))(
  '区分当集和往期链接 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  '《春山》第3集 https://t.co/c 第2集 https://t.co/b 第1集 https://t.co/a',
  '《春山》第3集 第2集 https://t.co/b 第4集 https://t.co/d',
  '《春山》第3集 第2集 https://t.co/b 《秋水》第1集 https://t.co/a',
  '《春山》第3集 从第4集开始会有新人物出现',
  '《春山》第3集正式上线 从第4集开始连播',
  '《春山》第3集正式上线 从第5集开始会有新人物出现',
])('保留未明确说明的集号冲突 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('保留带分隔线的当集编号，排除镜像缩写的往期网址', () => {
  const text =
    '〖夜渡〗 ----第4集更新：归港 第一集：x.com/test/st… 第二集： x.com/test/st…'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '夜渡',
    episode: 4,
  })
})

it('识别书名号内竖线后的季号、集号和单集标题', () => {
  const text = '《雾中城｜第二季EP03 重逢》 #AI短剧'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '雾中城',
    season: 2,
    episode: 3,
    episodeTitle: '重逢',
  })
})

it.each([
  '《夜渡》第3集 x.com/test/st… 第2集 x.com/test/st… 第1集 x.com/test/st…',
  '《夜渡》第3集 第1集 x.com/test/status/11 第4集 x.com/test/status/44',
  '《夜渡》第3集 第1集 x.com/test 第2集 x.com/test',
  '《夜渡｜第二季EP03 重逢》 #EP04',
])('保留目录、账号主页和矛盾的集号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  '#AI短剧 完整续集版主页置顶',
  '#寻江记 续集预告主页置顶 #AI短剧',
  '#寻江记 完整续集版什么时候出 #AI短剧',
])('排除类别标签、预告和询问 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('识别路径完全省略的逐集链接前的当集', () => {
  const text =
    '《南渡》第四集上线！第一集：x.com/story/… 第二集：x.com/story/… 第三集：x.com/story/…'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: '南渡',
    episode: 4,
  })
})

it.each([
  '《南渡》第四集：x.com/story/… 第二集：x.com/story/… 第一集：x.com/story/…',
  '《南渡》第四集上线！第一集：x.com/story/… 第五集：x.com/story/…',
  '《南渡》制作日记 第23期｜第六集已经上线。完整正片入口见主页简介。',
])('排除镜像目录、冲突集号和制作日记 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
