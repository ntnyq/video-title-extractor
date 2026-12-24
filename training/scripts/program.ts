import type { Sample } from './samples.ts'

/**
 * Rotate titles across releases, cast notices, and English reviews to avoid title-specific labels.
 * @param series - Synthetic work title
 * @param episode - Current episode number
 * @returns Paired release and related posts with matching numbers
 */
export function createProgramSamples(
  series: string,
  episode: number,
): Sample[] {
  const title = `『${series}』第${episode}話`
  const english = `Night River Season 3 Episode ${episode}`

  return [
    ...englishReactions(english, episode),
    { text: `${series}，第${episode}集，原创剧情`, series, episode },
    ...japaneseReleases(series, episode, title, english),
    {
      text: `${series}Part1第${episode}集 播出`,
      series: `${series}Part1`,
      episode,
    },
    {
      text: `AI漫剧 《${series}》${episode + 10}上新`,
      series,
      episode: episode + 10,
    },
    {
      text: `《${series}》第${episode}集 將在明晚於「星光頻道」首播`,
      series: null,
    },
    {
      text: `${english} is now streaming`,
      series: 'Night River',
      season: 3,
      episode,
    },
    { text: `〖お知らせ〗 ドラマ${title} 本日より配信開始!`, series, episode },
    {
      text: `『#${series}』 第${episode}話「明日」 見逃し配信中`,
      series,
      episode,
    },
  ]
}

/**
 * Vary formats for platform posts, episode titles, program previews, and reviews.
 * @param series - Fictional series title
 * @param episode - Current episode number
 * @param title - Japanese title and episode number
 * @param english - English title and season and episode numbers
 * @returns Sample group for the current work
 */
function japaneseReleases(
  series: string,
  episode: number,
  title: string,
  english: string,
) {
  const groups: Sample[][] = [
    ...castSamples(series, episode, title, english),
    [
      {
        text: `#${series} 新章 〖映像館配信中〗 シーズン2 第${episode}話`,
        series: `${series} 新章`,
        episode,
        season: 2,
      },
      {
        text: `#${series} 〖動画広場独占配信中〗 第${episode}話配信中`,
        series,
        episode,
      },
      {
        text: `本日21時よりショートドラマ${title}が公開されます!`,
        series: null,
      },
      { text: `${english} scores high on IMDb`, series: null },
    ],
    [
      {
        text: `ドラマ『${series}』 放送同時配信 第${episode}話を配信開始!`,
        series,
        episode,
      },
      {
        text: `動画広場にて 第${episode}話無料公開中 #${series}`,
        series,
        episode,
      },
      { text: `ドラマ${title} 冒頭3分を先行公開`, series: null },
      {
        text: `〖再放送決定〗 #${series} 第${episode}話の再放送が決定しました`,
        series: null,
      },
      { text: `${english} caused buffering for viewers`, series: null },
    ],
  ]

  return groups[episode % groups.length] ?? []
}

/**
 * Pair actor accounts with full releases while keeping the same episode subtitle.
 * @param series - Fictional series title
 * @param episode - Current episode number
 * @param title - Japanese title and episode number
 * @param english - English title and season and episode numbers
 * @returns Two groups of cast notices and release samples
 */
function castSamples(
  series: string,
  episode: number,
  title: string,
  english: string,
): Sample[][] {
  return [
    [
      { text: `TVアニメ${title} 見放題配信中!`, series, episode },
      {
        text: `TVアニメ『#${series}』 配信中 第${episode}話「冬」ご視聴いただきありがとうございました! 見逃し配信中`,
        series,
        episode,
      },
      { text: `アニメ${title} 配信開始しました!`, series, episode },
      {
        text: `〖お知らせ〗${title}にて先生役で出演させていただきました`,
        series: null,
      },
      { text: `${english} scores a new rating`, series: null },
    ],
    [
      {
        text: `#${series} 本編第${episode}回「出発」を公開いたしました!`,
        series,
        episode,
      },
      { text: `${title} 次回、最終話!`, series, episode },
      {
        text: `ついに第${episode}話公開です! 切り抜き歓迎 #${series}`,
        series,
        episode,
      },
      {
        text: `#${series} 第2期 第${episode}話「旅路」 母役で出演しました`,
        series: null,
      },
      { text: `${english} caused a streaming outage`, series: null },
    ],
  ]
}

/**
 * Reuse English titles across ratings, viewer reactions, previews, and releases.
 * @param heading - Heading with season and episode numbers
 * @param episode - Episode matching the heading
 * @returns Training posts paired with existing English releases
 */
function englishReactions(heading: string, episode: number): Sample[] {
  // Keep season and episode fixed while varying reviews, schedules, and post-release invitations.
  const related = [
    'review and thoughts',
    'read my review',
    'starts to reveal the truth',
    'well done to the cast',
    'airs this week',
    'tonight at 9pm',
    'officially premieres this spring',
    'arrives soon',
  ]
  const reactions = [
    'was a great finale',
    'debuts with an impressive score on IMDb',
    'drops tomorrow, stay tuned',
    'drops tonight on our channel',
    'gets a rating of 9 on IMDb',
    'premieres next Friday',
  ]

  return [
    {
      text: `${heading} ${related[episode % related.length]}`,
      series: null,
    },
    {
      text: `${heading}${episode % 8 ? '' : ' is out now! Share your review tonight'}`,
      series: 'Night River',
      season: 3,
      episode,
    },
    {
      text: `${heading} ${reactions[episode % reactions.length]}`,
      series: null,
    },
    {
      text: `${heading} drops now!`,
      series: 'Night River',
      season: 3,
      episode,
    },
  ]
}
