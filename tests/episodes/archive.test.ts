import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'

it.each([
  ['【落雪】时长 1小时17分钟 全集12集 完整版', '落雪'],
  ['《月下的约定》三集全集 主页观看 #短剧 #约定', '月下的约定'],
])('全集总数不作为单集编号 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: null })
})

it.each([
  '风铃 风铃1-12有全集一次看完，从第1集到第12集。主页观看 #第1到12集',
  '《风铃》12集一次看完 从第1集追到第12集。#第1到12集',
])('合并正文和话题中的相同全集范围 %s', text => {
  expect(extractVideoTitle({ text })).toMatchObject({
    series: '风铃',
    episode: 1,
    episodeEnd: 12,
  })
})

it.each([
  '《风铃》12集一次看完 从第1集追到第12集。#第1到14集',
  '《风铃》12集一次看完 从第1集追到第9集。',
  '风铃 EP.03 PART II Coming soon',
  'Wind Chime Episode #3 is currently in production! Watch the premiere episode here.',
  '韩漫【风铃】真人AI短剧 想看完整版的评论区扣1',
])('区分编号冲突和待发布内容 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each([
  ['『星の王子 第６話』 #AIアニメ', '星の王子', 6],
  ['Episode 8 (FINALE) | Northern Sky🌙 #Episode8', 'Northern Sky', 8],
  ['BLUE STAR Episode IV: Night', 'BLUE STAR', 4],
  ['Watch Episode #4 of BLUE STAR, our new AI series', 'BLUE STAR', 4],
  ['(EP.09/12) แสงดาว เรื่องใหม่ #AIDrama', 'แสงดาว', 9],
])('识别外文标题与本次编号 %s', (text, series, episode) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode })
})

it('区分泰语剧名、季和集', () => {
  expect(extractVideoTitle({ text: 'แสงดาว SS3 EP2 #แสงดาว' })).toMatchObject({
    series: 'แสงดาว',
    season: 3,
    episode: 2,
  })
})

it.each([
  ['风铃 〖完结〗〖S2〗 #AI漫剧', '风铃', null, 2],
  ['Moon and Sea e4 #AISeries', 'Moon and Sea', 4, null],
  [
    'She left. Moon and Sea. Episode 1 is free. #AIDrama',
    'Moon and Sea',
    1,
    null,
  ],
  ['〖Blue Moon〗 EP3: Return. 〖蓝月〗第三集 #蓝月', '蓝月', 3, null],
  ['#星の町 本編第3回「旅」公開! 第3話もぜひご覧ください', '星の町', 3, null],
  [
    '「星の町」 第4話① 前回(引用)までのあらすじ 「月」と出会う。第4話開始!',
    '星の町',
    4,
    null,
  ],
])('区分多语言剧名、季号和单集标题 %s', (text, series, episode, season) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode, season })
})

it.each([
  '〖Blue Moon〗 EP3: Return. 〖蓝月〗第五集 #蓝月',
  '近未来風アニメ第2話、再アップです',
  '「星の町」 第4話 前回までのあらすじ 第5話開始!',
])('无明确作品或两处编号冲突时回退 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
