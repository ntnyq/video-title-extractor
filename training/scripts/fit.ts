import { extractTitleCandidates } from '../../src/extract/candidates.ts'
import { extractNgrams } from '../../src/features/ngrams.ts'
import { computeCandidateProbabilities } from '../../src/model/probability.ts'
import { createRecapSamples } from './recap.ts'
import { createRoleSamples } from './roles.ts'
import { matchesSample } from './samples.ts'
import type { Sample } from './samples.ts'
import { createSerialSamples } from './serial.ts'

/**
 * Fictional titles shared by positive and negative synthetic samples.
 */
const SERIES_NAMES = [
  '云外客',
  '渡夜',
  '花落长安',
  '等风来',
  '逆光而行',
  '旧巷来信',
  '星海孤舟',
  '回到昨天',
  '折月',
  '最后的灯塔',
  '微光',
  '再见冬天',
  '遇见故人',
  '时空列车',
  '失落的王城',
  '明日有雨',
  '春日宴',
  '千山雪',
  '我的未来',
  '风起南城',
]

/**
 * Reuse titles across labels to prevent the model from learning labels from names.
 * @param includeQuestions - Whether to include negative questions about airtimes, links, and reviews
 * @returns Varied release formats and distractors
 */
export function createSyntheticSamples(includeQuestions = true) {
  const samples: Sample[] = []

  for (const [index, series] of SERIES_NAMES.entries()) {
    const episode = index + 1

    for (const text of [
      `《${series}》第${episode}集`,
      `AI短剧《${series}》${episode}集`,
      `${series} EP${episode}`,
      `#${series} 第${episode}集`,
      `短剧 ${series} 第${episode}集`,
      `【${series}】EP${episode}`,
    ]) {
      samples.push({ text, series, episode })
    }

    samples.push(
      { text: `《${series}》全集`, series },
      { text: `短剧《${series}》完整版`, series },
      ...createRankingSamples(series, index),
      ...createScheduleSamples(series, episode),
      ...createSharedPostSamples(series, episode),
    )

    // Pair available and upcoming episodes with identical titles and numbers to distinguish production completion from release.
    const announcement = `《${series}》EP${episode} 已经制作完成`

    // Match titles and numbers across in-story discussions and viewer discussions.
    const release = `《${series}》EP ${episode} #AIBL`

    samples.push(
      { text: `${release} 专业讨论`, series, episode },
      { text: `${release} 剧情讨论，大家看过吗？`, series: null },
      { text: `${announcement}，现已上线`, series, episode },
      {
        text: `${announcement}，${index % 2 === 0 ? '等待上线' : '即将上线'}`,
        series: null,
      },
    )

    const questionTexts = includeQuestions
      ? [
          `《${series}》第${episode}集${index % 3 === 0 ? '几号开播？' : '什么时候播呀'}`,
          `短剧《${series}》第${episode}集有链接吗${index % 2 === 0 ? '求分享' : '？'}`,
          `《${series}》EP${episode} 好看吗${index % 2 === 0 ? '值得追吗' : '？'}`,
        ]
      : []

    for (const text of [
      ...questionTexts,
      `《${series}》第${episode}集哪里看`,
      `纪录片《${series}》第${episode}集`,
      `教程《${series}》全集`,
      `短剧《${series}》第${episode}集观后感`,
      `今天终于看到第${episode}集`,
      `好看极了 第${episode}集 #短剧`,
      `剪辑教学 EP${episode}`,
      `原创动画 第${episode}集 征集动画名称`,
      `#${series} 第${episode}集讨论`,
      `AI短剧制作过程 第${episode}集`,
      `谁有短剧《${series}》全集`,
      `这是我最近最喜欢的一部电视剧的第${episode}集`,
      `更新来了 ${String(episode).padStart(2, '0')} #短剧`,
    ]) {
      samples.push({ text, series: null })
    }
  }

  return samples
}

/**
 * Pair releases, advance notices, and recaps by title and number, varying dates and countdowns by episode.
 * @param series - Fictional series title
 * @param episode - Starting episode number
 * @returns Paired annotations for release context and season numbers
 */
function createScheduleSamples(series: string, episode: number): Sample[] {
  const title = `《${series}》第${episode}集`
  const heading = `『${series}』第${episode}話`
  const date = `${(episode % 12) + 1}月${episode}日`

  return [
    { text: `新シリーズ${heading}`, series, episode },
    { text: `${heading}「旅立ち」 第${episode}日目`, series, episode },
    {
      text: `〖あと${episode}日〗 ${heading} 放送まであと${episode}日`,
      series: null,
    },
    {
      text: `《${series}》${date}更新${episode}-${episode + 1}集`,
      series,
      episode,
      episodeEnd: episode + 1,
    },
    // An explicit range before the promotional link distinguishes releases from cloud storage progress updates.
    {
      text: `《${series}》🔥更新${episode}-${episode + 2}集 主页看全集`,
      series,
      episode,
      episodeEnd: episode + 2,
    },
    { text: `${title}上线 完整版`, series, episode },
    { text: `${title} 持续放送，讨论群见主页`, series, episode },
    {
      text: `《${series}》EP${episode + 1}\n上集回顾：EP${episode} https://t.co/xyz`,
      series,
      episode: episode + 1,
    },
    { text: `${title}，真好看`, series, episode },
    { text: `${title} 已于${date}更新`, series, episode },
    { text: `${title} 将在下周更新`, series: null },
    { text: `${title} 往期回顾`, series: null },
    { text: `〖告知〗${heading} ${date}20時から放送予定`, series: null },
    { text: `加更《${series}》〖高清版〗完整版`, series },
    { text: `${title} 将在${date}播出`, series: null },
    { text: `${title} 将于${date}更新`, series: null },
    { text: `${title} 今晚首播，敬请期待`, series: null },
    { text: `${title} 精彩回顾`, series: null },
    { text: `《${series}》EP1-${episode + 1} 剧情回顾`, series: null },
    { text: `${title} 已上线，往期回顾见主页`, series, episode },
    { text: `${heading} 放送開始`, series, episode },
    { text: `${heading}の放送まであと${episode}日`, series: null },
    {
      text: `放送まであと${episode}時間 「${series}」第${episode}話`,
      series: null,
    },
    { text: `${heading} 配信まであと${episode}日`, series: null },
  ]
}

/**
 * Compare full episodes, advance notices, and chapter-only posts with the same number.
 * @param series - Fictional series title
 * @param episode - Full episode number
 * @param index - Index selecting the notification language template
 * @returns Training samples with different release states
 */
function createEpisodeSamples(
  series: string,
  episode: number,
  index: number,
): Sample[] {
  return [
    {
      text: `『${series}』全シリーズ 第1話-第${episode + 1}話 公開中`,
      series: null,
    },
    {
      text: `『${series}』第2期 第1話-第${episode + 1}話 公開中`,
      series,
      season: 2,
      episode: 1,
      episodeEnd: episode + 1,
    },
    {
      text: `#${series} 第1話-第${episode + 1}話 配信中 『${series} 続編』 第1期の第1話-第${episode + 1}話`,
      series,
      season: 1,
      episode: 1,
      episodeEnd: episode + 1,
    },
    {
      text: `第${episode}集 ${series} 今晚更新 #短剧 #${series}`,
      series,
      episode,
    },
    { text: `AI短片${series}第${episode}集：新的开始`, series, episode },
    { text: `『${series}』第${episode}話 公開中`, series, episode },
    {
      text: `「${series}」第${episode}集 ${['漫画改编', '主角是漫画家', '穿越到漫画里', '来自漫画的朋友'][index % 4]}`,
      series,
      episode,
    },
    {
      text: `ショートドラマ「${series}」 第${episode}話 公開中`,
      series,
      episode,
    },
    {
      text: `『${series}』第${episode}話 ${['次回予告', 'リハーサル風景', '공개에 앞서', 'Official Teaser'][index % 4]}`,
      series: null,
    },
    {
      text: `第${episode}話『旅立ち』 漫画『${series}』第${episode}話、今すぐ読めます`,
      series: null,
    },
    { text: `〖${series}編〗 EP${episode}「旅立ち」`, series: null },
  ]
}

/**
 * Vary title order and boundaries across paired posts.
 * @param series - Fictional title for this release
 * @param index - Index for rotating distractor titles and episode numbers
 * @returns Annotations with distractors, tags, and multiword titles
 */
function createRankingSamples(series: string, index: number) {
  const episode = index + 1
  const samples = createEpisodeSamples(series, episode, index)

  samples.push(
    ...createRecapSamples(series, episode),
    ...createRoleSamples(series, episode),
  )
  samples.push(...createSerialSamples(series, episode))
  // Alternate distractor positions and preserve full multiword title boundaries.
  const other = SERIES_NAMES[(index + 1) % SERIES_NAMES.length]

  for (const text of [
    `【新作推荐】《${series}》第${episode}集`,
    `〖新着〗『${series}』第${episode}話 公開中`,
    `第${episode}話「${other}」 本編『${series}』`,
    `「${series}」第${episode}話 『${other}』`,
    `第${episode}話無料公開 『#${series}』 アプリ「配信中」`,
    `《${series}》第${episode}集，精彩好看`,
    `「${series}」第${episode}話 「${other}」公開中`,
    `「${series}」 今週の第${episode}話 〖YouTube〗`,
    `「${series}」 本日第${episode}話公開 〖配信先〗`,
    `「${series}」第${episode}集 #AI短剧`,
    `第${episode}話「${other}」 「また明日」「はい」 『${series}』`,
    `短編 ==${series} 第${episode}話==`,
    `〖新着〗${series} 第${episode}話`,
    `《${series}》EP${episode}〖中文字幕〗`,
    `看过《${other}》后，来追《${series}》第${episode}集`,
    `《${series}》第${episode}集，导演前作《${other}》`,
    `《${series}》第${episode}集上线 友情推荐《${other}》`,
    `本周上新|${series} 第${episode}集`,
    `抢先看:${series} 第${episode}集`,
    `正在热播 ${series} EP${episode} #${series}`,
    `AI短剧${series} 第${episode}集`,
    `原创短片${series} 第${episode}集`,
    `${series} ${String(episode).padStart(2, '0')} #AI短剧`,
    `《${series}》第${episode}集【${['英文', '日文', '法语', '简体'][index % 4]}字幕】`,
  ]) {
    samples.push({ text, series, episode })
  }

  samples.push(
    {
      text: `短剧${series} 第${episode}集 #短剧${series}`,
      series: `短剧${series}`,
      episode,
    },
    {
      text: `The Silent River EP${episode} #AIDrama`,
      series: 'The Silent River',
      episode,
    },
    { text: `《${series}》〖高清版〗完整版`, series },
    { text: `〖${index % 2 ? 'HD' : 'VIP'}〗《${series}》全集`, series },
    { text: `《${series}》第${episode}集【${other}】`, series: null },
    { text: `《${series}》第${episode}集【中英字幕】`, series, episode },
    { text: `『${series}』第${episode}話「${other}」制作記録`, series: null },
    { text: `「${series}」第${episode}話 切り抜き`, series: null },
    { text: `漫画『${series}』第${episode}話「${other}」`, series: null },
    { text: `【今日推荐】《${series}》第${episode}集哪里看`, series: null },
  )

  return samples
}

/**
 * Fit a multi-candidate ranking model with fallback using full-batch gradient descent. Count vocabulary by post.
 * @param samples - Annotated posts
 * @param useNgrams - Disable to train structured features alone for comparison
 * @returns Structured and character feature coefficients
 */
export function fitModel(samples: Sample[], useNgrams = true) {
  const documentFrequencies = new Map<string, number>()
  const trainingExamples = samples.flatMap(sample => {
    const documentGrams = new Set<string>()
    const group = extractTitleCandidates(sample.text).map(candidate => {
      const grams = extractNgrams(useNgrams ? candidate.context : '')

      grams.forEach(gram => documentGrams.add(gram))

      return {
        features: candidate.features,
        grams,
        label: Number(
          sample.series !== null && matchesSample(sample, candidate),
        ),
      }
    })

    for (const gram of documentGrams) {
      documentFrequencies.set(gram, (documentFrequencies.get(gram) ?? 0) + 1)
    }

    return group.length ? [group] : []
  })
  const structuredFeatureCount = trainingExamples[0]?.[0]?.features.length

  if (structuredFeatureCount === undefined) {
    throw new Error('训练集没有可用候选')
  }

  // Require at least three posts per feature to avoid memorizing incidental wording.
  const ngramIndices = new Map<string, number>()

  for (const [gram, count] of documentFrequencies) {
    if (count >= 3) {
      ngramIndices.set(gram, structuredFeatureCount + ngramIndices.size)
    }
  }

  // All features are binary, so store only active indices.
  const sparseSamples = trainingExamples.map(group =>
    group.map(({ features, grams, label }) => {
      const activeIndices = features.flatMap((feature, index) =>
        feature ? [index] : [],
      )

      for (const gram of grams) {
        const index = ngramIndices.get(gram)

        if (index !== undefined) {
          activeIndices.push(index)
        }
      }

      return {
        activeIndices,
        label,
      }
    }),
  )
  const weights = optimizeWeights(
    sparseSamples,
    structuredFeatureCount,
    ngramIndices.size,
  )

  return {
    structured: weights.slice(0, structuredFeatureCount),
    grams: Object.fromEntries(
      Array.from(ngramIndices, ([gram, index]) => [gram, weights[index] ?? 0]),
    ),
  }
}

/**
 * Run gradient descent on sparse binary features.
 * @param sparseSamples - Active indices and target labels by post. All-zero labels indicate fallback.
 * @param structuredFeatureCount - Structured parameter count including the intercept
 * @param ngramCount - Character vocabulary size
 * @returns Weights in feature order rounded to six decimal places
 */
function optimizeWeights(
  sparseSamples: { activeIndices: number[]; label: number }[][],
  structuredFeatureCount: number,
  ngramCount: number,
) {
  const weights = new Float64Array(structuredFeatureCount + ngramCount)

  for (let epoch = 0; epoch < 1500; epoch++) {
    const gradient = new Float64Array(weights.length)

    for (const group of sparseSamples) {
      const scores = group.map(({ activeIndices }) =>
        activeIndices.reduce((sum, index) => sum + (weights[index] ?? 0), 0),
      )
      const probabilities = computeCandidateProbabilities(scores)

      group.forEach(({ activeIndices, label }, position) => {
        const error = label - (probabilities[position] ?? 0)

        for (const index of activeIndices) {
          gradient[index] = (gradient[index] ?? 0) + error
        }
      })
    }

    weights.forEach((weight, index) => {
      // Apply L2 regularization only to new character features to limit cumulative effects from overlapping sequences.
      const l2Penalty = index >= structuredFeatureCount ? 0.0005 * weight : 0

      weights[index] =
        weight + (gradient[index] ?? 0) / sparseSamples.length - l2Penalty
    })
  }

  return Array.from(weights, weight => Number(weight.toFixed(6)))
}

/**
 * Pair full episodes and highlights sharing a full-series link and distinguish plot summaries from production updates.
 * @param series - Series title for synthetic posts
 * @param episode - Current release number
 * @returns Positive and negative samples with matching episode numbers
 */
function createSharedPostSamples(series: string, episode: number): Sample[] {
  const title = `《${series}》EP${episode}`
  // Use common Japanese release phrases in both full releases and production notices.
  const status = ['こちらから', '始まります', '作品です', '鋭意制作中'][
    (episode - 1) % 4
  ]
  const clip = [
    'Highlights 1/2',
    'Clip',
    '외전',
    'Trailer',
    'Tomorrow',
    'ᴄʟɪᴘ',
  ][episode % 6]

  return [
    {
      text: `『${series}』第${episode}話 ${status}`,
      ...(status === '鋭意制作中' ? { series: null } : { series, episode }),
    },
    { text: `${title} ${clip} Watch all episodes`, series: null },
    { text: `${title} Watch all episodes`, series, episode },
    { text: `${title} 杀青宴上的秘密 #AI短剧`, series, episode },
    { text: `${title} 已杀青，敬请期待`, series: null },
    { text: `${title} 本集上线，前几集在主页`, series, episode },
    {
      text: `『${series}』第${episode}話「出発」 ここから新しい旅が始まります。AIで制作`,
      series,
      episode,
    },
    {
      text: `アニメ『${series}』第${episode}話 皆さんに物語の続きをお届けします。主人公が帰ってきます。`,
      series,
      episode,
    },
    { text: `『${series}』第${episode}話「帰り道」 AIで制作`, series, episode },
    {
      text: `『${series}』第${episode}話「海」今日から皆さんと一緒に。`,
      series,
      episode,
    },
    {
      text: `第${episode}話「夜」 「行こう」 🎬『${series}』`,
      series,
      episode,
    },
    {
      text: `『${series}』第${episode}話 本日より公開します。`,
      series,
      episode,
    },
    { text: `BLUE SKY EP${episode} #AIseries`, series: 'BLUE SKY', episode },
  ]
}
