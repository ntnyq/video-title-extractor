import type { Sample } from './samples.ts'

/**
 * Pair Japanese recaps, episode titles, and streaming releases to avoid relying on complete episode numbers alone.
 * @param series - Fictional series title
 * @param episode - Released episode number
 * @returns Training samples for full episodes and related material
 */
export function createRecapSamples(series: string, episode: number): Sample[] {
  const title = `『${series}』第${episode}話`
  const subtitle = '「出会い」'

  return [
    ...createSupportingSamples(series, episode, subtitle),
    {
      text: `《${series}》第${episode}集有彩蛋，记得看到最后`,
      series,
      episode,
    },
    { text: `${title} 振り返り映像公開中`, series: null },
    { text: `振り返り！${title}${subtitle} みんなの感想は？`, series: null },
    { text: `${title}の振り返り上映会`, series: null },
    { text: `${title}ダイジェスト動画公開`, series: null },
    { text: `${title} 劇中歌「春の風」`, series: null },
    { text: `${title}は今夜21時から放送です`, series: null },
    {
      text: `「${series}」第${episode}話が今夜22:30より放送されます`,
      series: null,
    },
    { text: `《${series}》第${episode}集 將在下週首播。`, series: null },
    {
      text: `電視劇《${series}》在第二季的第${episode}集中，出現了新角色`,
      series: null,
    },
    { text: `${title}${subtitle} 本編配信中`, series, episode },
    {
      text: `#${series} 第2期 旅立ち篇 第${episode}話${subtitle} 配信中`,
      series,
      episode,
      season: 2,
    },
    {
      text: `《${series}》第二季：归途 第${episode}集《初雪》`,
      series,
      episode,
      season: 2,
    },
    {
      text: `${series}Part2第${episode}集 - Episode ${episode}`,
      series: `${series}Part2`,
      episode,
    },
  ]
}

/**
 * Compare recaps and releases using multiple titles and dialogue, retaining distractor works and platforms.
 * @param series - Fictional series title
 * @param episode - Annotated episode number
 * @param subtitle - Episode title
 * @returns Paired samples in different release formats
 */
function createSupportingSamples(
  series: string,
  episode: number,
  subtitle: string,
): Sample[] {
  const title = `『${series}』第${episode}話`

  return [
    { text: `本周加更《${series}》〖高清〗完整版`, series },
    {
      text: `第${episode}話「雪の日」 「誰？」「私です」「久しぶり」 『${series}』`,
      series,
      episode,
    },
    { text: `みんなで振り返り ${title}${subtitle}「名場面」`, series: null },
    { text: `${title} 劇中歌 「夜空」公開`, series: null },
    {
      text: `《${series}》第${episode}集，將在${((episode - 1) % 12) + 1}月於「官方平台」首播`,
      series: null,
    },
    {
      text: `《${series}》${episode + 20}上新 #AI漫剧`,
      series,
      episode: episode + 20,
    },
    {
      text: `《${series}》第${episode}集上线 参演《南风》《落雪》《远航》`,
      series,
      episode,
    },
    {
      text: `第${episode}話${subtitle} 「おはよう」「またね」 『${series}』`,
      series,
      episode,
    },
  ]
}
