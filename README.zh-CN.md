# video-title-extractor

[English](./README.md) | 简体中文

[![CI](https://github.com/ntnyq/video-title-extractor/workflows/CI/badge.svg)](https://github.com/ntnyq/video-title-extractor/actions)
[![NPM VERSION](https://img.shields.io/npm/v/video-title-extractor.svg)](https://www.npmjs.com/package/video-title-extractor)
[![NPM DOWNLOADS](https://img.shields.io/npm/dy/video-title-extractor.svg)](https://www.npmjs.com/package/video-title-extractor)
[![LICENSE](https://img.shields.io/github/license/ntnyq/video-title-extractor.svg)](https://github.com/ntnyq/video-title-extractor/blob/main/LICENSE)

从中文帖子提取短剧剧名、季数、集数、合集范围和分段。默认入口在浏览器端同步运行，构建产物内置权重，无运行时依赖、网络请求或 GPU 要求。输入为文本，视频画面和音轨不参与识别。

## 安装

```shell
npm install video-title-extractor
```

```shell
yarn add video-title-extractor
```

```shell
pnpm add video-title-extractor
```

## 插件接入

```ts
import { extractVideoTitle } from 'video-title-extractor'

const result = extractVideoTitle({
  text: '🔥 AI短剧《末日求生》第十二集，精彩继续！',
  mediaCount: 1,
})
// result.series 为“末日求生”，result.episode 为 12

function downloadTitle(original: string) {
  if (result.fallback) return original
  const { series, season, episode, episodeEnd, part } = result
  const pad = (n: number) => String(n).padStart(3, '0')
  const range = episodeEnd ? `-${pad(episodeEnd)}` : ''
  return [
    series,
    season && `第${season}季`,
    episode && `第${pad(episode)}${range}集`,
    part,
  ]
    .filter(Boolean)
    .join('-')
}
// downloadTitle('original') 返回“末日求生-第012集”
```

插件负责处理文件名保留字符、重名和扩展名。输入使用 NFKC 规范化，部分全角标点会转为半角。单个帖子有多个视频时传入实际的 mediaCount，默认值为 1。

| 字段                        | 含义                                                       |
| --------------------------- | ---------------------------------------------------------- |
| category、method            | 采用标题时为 drama、model，回退时为 unknown、fallback      |
| title、series               | 同为剧名。回退时所有标题和编号字段均为 null                |
| season、episode、episodeEnd | 季数、首集、末集。缺省为 null，完整作品可无集数            |
| part、episodeTitle          | 上、中、下分段及紧跟集数的冒号副标题，缺省为 null          |
| confidence                  | 最高分候选的 softmax 概率，未校准，无候选时为 0            |
| fallback                    | 默认在缺少候选、编号冲突、多视频或最高分低于 0.8 时为 true |

支持“第十二集”“第1至12集”“S02E03”“EP.04”等写法。对带短剧标签的独立两至三位编号也会尝试识别。只有剧情梗概、缺少剧名或多个剧名冲突时应沿用旧命名。普通视频及未标明剧名的口语文案仍可能误判。

## 按语言加载权重

原有的 `extractVideoTitle` 和 `createVideoTitleExtractor` 同步使用完整模型。需要延迟加载日语权重时，从 `video-title-extractor/lazy` 导入异步工厂。工厂同步返回提取函数，调用该函数得到 `Promise<VideoTitleResult>`。所有提取配置和回退原因沿用同步入口。

```ts
import { createAsyncVideoTitleExtractor } from 'video-title-extractor/lazy'

const extract = createAsyncVideoTitleExtractor({
  languages: {
    preload: ['zh', 'en'],
    dynamic: ['ja'],
  },
  requireEpisode: true,
})

await extract.preload()
console.log(extract.loadedLanguages()) // ['zh', 'en']
const result = await extract({ text: '第4話「存在進化」 振り返り' })
console.log(result.fallback) // true
console.log(extract.loadedLanguages()) // ['zh', 'en', 'ja']
```

共享模型 `zh` 包含结构化特征和纯汉字片段，始终启用。上例的 `languages` 为默认值。创建时开始加载 `preload` 中的权重，每次评分都使用这些权重。`dynamic` 中的语言仅在当前正文命中时参与评分，允许同时命中多种语言。两份列表重叠时优先使用 `preload`。

检测在媒体检查、用户预处理和长度检查之后执行。正文经 NFKC 规范化，去掉网址、账号和零宽字符，保留话题文字。先检查合并后的正则表达式，再检查数量和比例，任一条件命中即可。比例分母仅统计 Unicode 字母。

| 语言 | 默认检测条件                                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ja` | 匹配「第12話」这类数字话数、配信中或放送開始，或至少 2 个假名，或至少 1 个假名且占比达到 20%。假名计入平假名、片假名和长音符。 |
| `en` | 至少 3 个连续英文字母组成的词，或至少 4 个英文字母且占比达到 50%。仅在将英文改为动态加载时使用。                               |

`detection` 按语言逐字段覆盖默认值。下例只把日语的 `minChars` 调到 3，仍会通过默认比例识别「君の名」，通过默认表达式识别「第12話」。英文沿用默认比例和最少字母数。

只想新增一条日语规则时，使用 `ja: { extraPatterns: [/新番/u] }`。这样「新番」和「第12話」都会命中。若同时指定 `patterns` 和 `extraPatterns`，先用 `patterns` 替换默认列表，再追加 `extraPatterns`。任一正则匹配即可触发加载。

使用 `patterns: []` 并省略 `extraPatterns` 可关闭正则判断。显式将 `minChars`、`minWords` 或 `minRatio` 设为 `undefined` 可关闭对应判断。例如 `ja: { minChars: 3, minRatio: undefined, patterns: [] }` 仅按假名数量判断。提供 `languages.detect(text)` 可完全覆盖内置检测，返回的语言数组仍受 `dynamic` 限制。

```ts
const extractMixed = createAsyncVideoTitleExtractor({
  languages: {
    preload: ['zh'],
    dynamic: ['en', 'ja'],
    detection: {
      ja: { minChars: 3 },
      en: { minWords: 2 },
    },
  },
})
```

`await extract.preload(['ja'])` 仅提前加载模块，省略参数时等待配置中的常驻语言。`loadedLanguages()` 返回该实例已加载的语言副本。实例复用并发加载任务和组合后的权重，每次重新检测正文。加载失败时，等待该模块的调用会收到 Promise 拒绝。

训练仍生成一份完整模型，构建时拆分权重。仅使用异步入口时，请保留动态导入并部署所有构建文件。离线应用需提前缓存相应模块。漏检可能改变置信度和回退结果，要求始终与同步入口一致时可配置 `preload: ['zh', 'en', 'ja']`。

## 提取配置

单次调用使用 `extractVideoTitle(input, options?)`。批量处理时，`createVideoTitleExtractor(options?)` 会复制配置和剧名名单，返回可直接传给 `Array.map` 的单参数函数。省略配置或传入 `{}` 均使用默认策略。

```ts
import {
  createVideoTitleExtractor,
  extractVideoTitle,
} from 'video-title-extractor'
import type { VideoTitleOptions } from 'video-title-extractor'

const options: VideoTitleOptions = {
  requireEpisode: true,
  allowEpisodeRange: false,
  allowPart: false,
  preprocess: text => text.replace(/^【独播】/, ''),
  accept: result => result.series !== '每日推荐',
}

const post = { text: '《末日求生》第1至12集' }
const result = extractVideoTitle(post, options)
if (result.fallback) console.log(result.reason) // 'episode-range'

const extract = createVideoTitleExtractor(options)
const results = [post, { text: '【独播】《末日求生》第12集' }].map(extract)
// results.map(item => item.episode) => [null, 12]
```

长度按 UTF-16 码元计数，所有上下限均包含边界。两份名单均为 `readonly string[]`，与提取后的剧名逐字匹配。回调抛出的异常直接传给调用方。

| 参数                 | 默认值  | 说明                                                        |
| -------------------- | ------- | ----------------------------------------------------------- |
| `allowMultipleMedia` | `false` | 允许多视频帖子，每帖仍返回一个结果。视频数量须为正整数。    |
| `preprocess`         | `—`     | 同步处理原文，返回供长度检查和内置规范化使用的字符串。      |
| `maxPostLength`      | `30000` | 预处理后的正文长度上限。                                    |
| `minConfidence`      | `0.8`   | 最高分候选的最低概率，取值为 0 到 1。                       |
| `minConfidenceGap`   | `0`     | 前两名候选的最小概率差，取值为 0 到 1。只有一个候选时忽略。 |
| `minSeriesLength`    | `—`     | 剧名长度下限，默认沿用内置规则。                            |
| `maxSeriesLength`    | `60`    | 剧名长度上限。超过 60 时也放宽候选生成的长度限制。          |
| `excludeSeries`      | `[]`    | 排除完全匹配的剧名，优先于允许名单。                        |
| `includeSeries`      | `—`     | 仅允许完全匹配的剧名。空数组拒绝所有剧名。                  |
| `requireEpisode`     | `false` | 要求集号，全集可能没有集号。                                |
| `requireSeason`      | `false` | 要求季号。                                                  |
| `allowEpisodeRange`  | `true`  | 允许连续多集。                                              |
| `allowPart`          | `true`  | 允许上、中、下分段。                                        |
| `minEpisode`         | `—`     | 已识别集数的下限，范围检查首集。                            |
| `maxEpisode`         | `—`     | 已识别集数的上限，范围检查末集。                            |
| `accept`             | `—`     | 同步检查通过上述条件的只读模型结果，返回 false 时回退。     |

## 回退原因

降低阈值后，最高分候选仍须唯一且得分高于模型的回退项。剧名、集数或回调检查失败时直接回退，保留最高分，不重新排序。评分前回退时分数为 0。

`VideoTitleResult` 通过 `fallback` 区分 `ModelVideoTitleResult` 和 `FallbackVideoTitleResult`。回退时，`result.reason` 返回首个未通过的检查，类型为 `VideoTitleFallbackReason`。为兼容原有输出，`reason` 不可枚举，对象展开和 JSON 序列化会省略该字段。如需保存，可在回退分支中使用 `{ ...result, reason: result.reason }`。

- 输入检查包括 `invalid-media-count`、`multiple-media`、`post-too-long`。
- 候选生成与评分包括 `no-candidate`（含解析阶段的编号冲突）、`low-confidence`（未达到阈值或未胜过回退项）、`ambiguous`（最高分并列或分差过小）。
- 剧名检查包括 `series-too-short`、`series-too-long`、`series-excluded`、`series-not-included`。
- 剧集检查包括 `missing-episode`、`missing-season`、`episode-range`、`part`、`episode-out-of-bounds`。
- 自定义回调拒绝时返回 `rejected`。

## 开发文档

- [Playground 与数据标注](./playground/README.zh-CN.md)
- [训练与评估](./training/README.zh-CN.md)
- [提取性能基准与优化对比](./bench/README.zh-CN.md) · [归档处理](./bench/README.zh-CN.md#归档处理) · [连载规范化](./bench/README.zh-CN.md#连载规范化) · [标题规范化与全文扫描对比](./bench/README.zh-CN.md#标题规范化中的全文扫描)

## 许可证

[MIT](./LICENSE) License © 2026-PRESENT [ntnyq](https://github.com/ntnyq)
