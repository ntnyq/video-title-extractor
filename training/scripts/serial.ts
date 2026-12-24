import type { Sample } from './samples.ts'

/**
 * Compare serial releases, previews, and story timelines, including titles without release labels.
 * @param series - Fictional series title
 * @param episode - Episode number for this release
 * @returns Positive and negative samples for the same episode
 */
export function createSerialSamples(series: string, episode: number): Sample[] {
  // Promotional links can appear during production, in previews, and at release for the same episode.
  const status = episode % 2 === 0 ? 'Coming soon' : 'currently in production'

  return [
    ...createAnnouncementSamples(series, episode),
    // Add catch-up links and scheduling notices to the same format to distinguish releases from previews.
    {
      text: `《${series}》 Episode ${episode} is here! Missed Episode ${Math.max(1, episode - 1)}: Winter? Catch up here https://example.com`,
      series,
      episode,
    },
    { text: `《${series}》 Episode ${episode} Save the date`, series: null },
    {
      text: `${series} Episode #${episode} ${status}. Link in bio`,
      series: null,
    },
    {
      text: `${series} Episode #${episode} is live. Link in bio`,
      series,
      episode,
    },
    { text: `《${series}》全集${episode}集 完整版 主页观看`, series },
    {
      text: `《${series}》第${episode}集上线，完整版见主页。演员也曾出演《旧城往事》。`,
      series,
      episode,
    },
    { text: `『${series}』第${episode}話「初雪」 #AI漫画`, series: null },
    { text: `『${series}』新第${episode}話「再出発」`, series, episode },
    {
      text: `ショートドラマ ${series} 第${episode}話「再会」 よろしくお願いします。`,
      series,
      episode,
    },
    {
      text: `《${series}》 EP.${episode} But tomorrow, everything changes. #AISeries`,
      series,
      episode,
    },
    { text: `Teaser 《${series}》 EP.${episode} #AISeries`, series: null },
    { text: `《${series}》第${episode}集，故事从这里开始。`, series, episode },
    { text: `『${series}』第${episode}話「雪の夜」`, series, episode },
    // Repeating the episode announcement after a recap distinguishes releases from recap-only posts.
    {
      text: `「${series}」 第${episode}話 前回までのあらすじ 「旅人」との出会い。第${episode}話開始!`,
      series,
      episode,
    },
    // Keep the outer work as the main title when an episode contains multiple stories.
    {
      text: `《${series}》〖第${episode}話「旅立ち」「夜明け」〗 公開中`,
      series,
      episode,
    },
  ]
}

/**
 * Pair promotions, remakes, and viewer feedback for the same episode using varied release headings.
 * @param series - Fictional series title
 * @param episode - Episode number for this release
 * @returns Positive and negative samples with series and episode numbers
 */
function createAnnouncementSamples(series: string, episode: number): Sample[] {
  const tagged = `短剧里的${series}`

  return [
    { text: `${tagged} 第${episode}集 #${tagged}`, series: tagged, episode },
    {
      text: `第${episode + 3}話まで作って、第${episode}話を作り直しました。『${series}』新第${episode}話「朝」`,
      series,
      episode,
    },
    // Pair downloadable updates with production diaries for the same episode to distinguish releases from behind-the-scenes material.
    {
      text: `《${series}》更新${episode}-${episode + 1}集！ 迅雷：https://example.org/a 百度：https://example.org/b`,
      series,
      episode,
      episodeEnd: episode + 1,
    },
    { text: `「${series}」第${episode}話の背景資料 #制作日記`, series: null },
    {
      text: `『${series}』第${episode}話配信開始！第${episode + 1}話も鋭意制作中`,
      series,
      episode,
    },
    // Download ads may repeat a work. Keep two-digit numbers immediately after title marks.
    {
      text: `《${series}》${String(episode).padStart(2, '0')} 今天《${series}》也更了，主页下载 #${series} #AI剧`,
      series,
      episode,
    },
    // Pair viewer comments with release posts for the same episode to distinguish anticipation from availability.
    {
      text: `AI剧集《${series}》画面精彩，期待第${episode}集。`,
      series: null,
    },
    {
      text: `AI剧集《${series}》第${episode}集已上线，期待后续。`,
      series,
      episode,
    },
    {
      text: `《${series}${episode}》完整版在主页。#${series} #AI短剧`,
      series,
      episode,
    },
  ]
}
