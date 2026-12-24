import { createProgramSamples } from './program.ts'
import type { Sample } from './samples.ts'

/**
 * Learn title associations by varying platforms, series names, episode titles, and broadcast status.
 * @param series - Fictional series title
 * @param episode - Current episode number
 * @returns Annotations for full episodes, related content, and schedules
 */
export function createRoleSamples(series: string, episode: number): Sample[] {
  const title = `『${series}』第${episode}話`

  return [
    ...createProgramSamples(series, episode),
    ...scheduleSamples(series, episode),
    {
      text: `#${series} 第${episode}話 放送がスタートしました`,
      series,
      episode,
    },
    {
      text: `〖新着〗 『短編劇場』 ドラマ「${series}」（全24話） 第${episode}話公開中`,
      series,
      episode,
    },
    {
      text: `『動画広場』 連続ドラマ「${series}」第${episode}話 配信中`,
      series,
      episode,
    },
    { text: `${title}「夜明け」 本編公開中`, series, episode },
    { text: `${series} 第${episode}話「出発」 公開しました`, series, episode },
    {
      text: `アニメ #${series} 本日 第${episode}話「出発」 配信中`,
      series,
      episode,
    },
    { text: `第${episode}話 見逃し配信中 #${series}`, series, episode },
    { text: `第${episode}話を公開しました 『${series}』`, series, episode },
    { text: `第2期放送決定 『${series}』第1期全話配信中`, series, season: 1 },
    { text: `${title}「春」スタッフ・キャストを公開`, series: null },
    { text: `${title} 次回は最終話！`, series, episode },
    {
      text: `《${series} 第三季》更新至第${episode}集`,
      series,
      season: 3,
      episode,
    },
    { text: `《${series}》EP${episode}加长版 #AI短剧 正片`, series, episode },
    { text: `《${series}》加更〖收藏版〗完整版`, series },
    {
      text: `〖新作〗『映像館』配信ドラマ「${series}」全30話 第${episode}話`,
      series,
      episode,
    },
    { text: `《${series}》EP${episode} 导演带来的新作 #短剧`, series, episode },
    { text: `${title} 総集編`, series: null },
    { text: `${title}〖夜明け〗 あらすじ`, series: null },
    {
      text: `「${series}」第${episode}話『再会』 このあと23時から配信開始いたします`,
      series: null,
    },
    {
      text: `「${series}」第${episode}話「旅」スタッフ・キャスト公開`,
      series: null,
    },
  ]
}

/**
 * Rotate training examples for seasons, platforms, and advance notices.
 * @param series - Fictional series title
 * @param episode - Current episode number, also used as the sample group index
 * @returns Sample group for this work
 */
function scheduleSamples(series: string, episode: number) {
  // Rotate one group per work to limit repeated schedule wording in the training set.
  const schedules: Sample[][] = [
    [
      {
        text: `ドラマ『${series}』 第${episode}話を配信開始!`,
        series,
        episode,
      },
      {
        text: `『${series}』第3シリーズ 第${episode}話 配信スタート`,
        series,
        episode,
        season: 3,
      },
    ],
    [
      { text: `「${series}」シーズン2 全12話 無料配信中`, series, season: 2 },
      {
        text: `ドラマ #${series} 本日放送 第${episode}話 配信中`,
        series,
        episode,
      },
    ],
    [
      { text: `『${series}』第${episode}話「帰り道」予告映像`, series: null },
      {
        text: `ドラマ「${series}」明日 第${episode}話を配信開始します`,
        series: null,
      },
    ],
  ]

  return schedules[episode % schedules.length] ?? []
}
