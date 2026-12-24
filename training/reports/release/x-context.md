# 发布语境与集数识别

通过 Sotwe 和 TwStalker 的公开 X 镜像分别取得 72 条和 21 条文案。按账号和规范化正文与已有数据排重，保留 59 个新账号、93 条不同正文。其中一个账号同时发布新剧和已有剧，分别计入训练和回归。15 个留出账号及其剧名与训练集隔离。

每行的 source 指向 X 账号，mirror 指向检索页。保留可见的广告、话题、往期说明与链接，删除镜像图片说明中重复的正文。26 条含 HTTP 链接，24 条含主页、下载、订阅等推广词。镜像可能合并换行、截断正文或网址，缺少单帖编号，未核对视频。部分账号发布成人内容。样本包含短剧发布、二创、广告和教程，按可见文字标注 50 条可命名、43 条回退。

## 标注与评估

按剧名、季、起止集和分段逐项比较。剧名使用 NFKC 规范化，本批没有标注单集副标题。先标注再用提交 `f43cee0` 的解析器和权重测量。删除一条已有正文并清理一处镜像重复内容后重新测量。基线共漏识别 12 条，误命名 8 条。

| 样本                                          | 账号 |  旧版 | 首轮重训 | 最终解析器与原权重 | 最终重训 |
| --------------------------------------------- | ---: | ----: | -------: | -----------------: | -------: |
| [训练](../../data/train/x-context.jsonl)      |   35 | 46/61 |    61/61 |              61/61 |    61/61 |
| [回归](../../data/regression/x-context.jsonl) |   10 | 11/12 |    12/12 |              12/12 |    12/12 |
| [留出](../../data/holdout/x-context.jsonl)    |   15 | 16/20 |    16/20 |              18/20 |    20/20 |
| 合计                                          |   59 | 73/93 |    89/93 |              91/93 |    93/93 |

留出组在首轮训练前仅统计总分，首轮重训后查看错例。第 7、8 行的“专业讨论”触发评论特征，第 10、11 行的韩文集号与剧名话题未关联。首次盲测为 80%，最终为已看过错例的复测。留出原文未参与拟合。多条帖子使用同一模板。

- 训练第 2 行按开场标注第 1 集，已更新至 11 集指链接进度。
- 训练第 12 行中英文均给出第 2 回共 6 回，收录第 5 至 6 话。第 1 至 4 话指向账号往期。
- 训练第 20 至 24 行以装饰线之间的作品名为剧名，排除 AI/BL 类别和单集对白。
- 训练第 26 行按剧名紧邻的 1 至 10 集、时长及全片说明标注，将开头第 11 集视为外层发布编号。这项判断仅依据文案。

## 训练对照

为了区分同步进行的候选排序改动，在旧版代码副本中只引入本轮解析改动、61 条训练标注和 40 条合成讨论对照，使用 472 条人工标注与 560 条合成样本重训，复测为 93/93。保留合成对照并移除本轮 61 条训练文案，仍为 93/93。主要收益来自标题边界、集号解析及讨论语境对照。工作区当前模型另含候选排序改动。

运行 `pnpm run train`、`pnpm run evaluate` 后，以下命令可单独比较这批样本。首轮分数为过程记录。

```sh
snapshot=$(mktemp -d)
git archive f43cee0 src | tar -x -C "$snapshot"
BASE="$snapshot" node --input-type=module <<'JS'
import { extractVideoTitle } from './src/index.ts'
import { predict } from './src/model/predict.ts'
import { matchesSample, readSamples } from './training/scripts/samples.ts'
const old = await import(process.env.BASE + '/src/index.ts')
const { default: weights } = await import(process.env.BASE + '/src/weights.json', { with: { type: 'json' } })
for (const group of ['train', 'regression', 'holdout']) {
  const rows = readSamples('training/data/' + group + '/x-context.jsonl')
  const models = [old.extractVideoTitle, row => predict(row, { weights }), extractVideoTitle]
  console.log(group, rows.length, models.map(fn => rows.filter(row => matchesSample(row, fn(row))).length))
}
JS
```
