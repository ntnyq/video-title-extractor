# 多账号连载文案评估

通过 Sotwe 的公开账号页和话题页采集 X 文案，按任务开始时已有的账号清单排重。保留 56 个账号的 151 条不同正文，其中 85 条带网址，32 条含主页、下载、解锁、关注、置顶、订阅或 App，2 条含“前几集”免费观看提示。保留镜像可见的文案、推广和短链接。镜像可能合并换行或截断原文。source 为 X 账号主页，mirror 为采集页面，部分样本含成人内容。未核对视频。

先按文案标注，再用任务开始时保存的解析器和权重测量。79 条标记为发布，72 条标记为回退。逐条核对规范化剧名、季、起止集和分段，未标注副标题。明确发布的连续范围保留起止编号。只报告资源进度、正片和番外混发、多个剧名无法区分和不含集号的讨论帖均回退。

| 文件                                         | 原版    | 新解析器与旧权重 | 新解析器与重训权重 |
| -------------------------------------------- | ------- | ---------------- | ------------------ |
| [训练](../../data/train/x-series.jsonl)      | 40/73   | 67/73            | 73/73              |
| [回归](../../data/regression/x-series.jsonl) | 41/44   | 44/44            | 44/44              |
| [留出](../../data/test/x-series.jsonl)       | 31/34   | 34/34            | 34/34              |
| 合计                                         | 112/151 | 145/151          | 151/151            |

原版有 12 条误命名和 27 条漏识别。最初留出 58 条，原版答对 55 条。工作区同时引入另一批标注，为隔离重合账号和剧名，将相关 24 条归入回归集。最终留出集来自 18 个账号，3 条原版漏识别来自同一账号。三条均在修改解析器后恢复。总体正确率包括训练和调试样本。

训练采用默认目录中的全部标注。固定新解析器和其他数据，去掉本轮 73 条标注重新拟合，本轮 151 条中答对 149 条，漏掉训练文件第 50 和 72 行。加入这 73 条后两条均正确。运行 `pnpm run train` 和 `pnpm run evaluate` 可复测当前模型。评估脚本中的原权重共用当前解析器，以下原版列来自修改前的完整快照。

## 原版错例

行号指向分组文件。修正时分别处理标题后省略单位的编号、括号内的季号、正文与话题重复的季号、番外推广和往期说明。重训后本表各行均与人工标注一致。

| 文件行号                                                  | 人工标注                        | 原版                          | 新解析器与旧权重                |
| --------------------------------------------------------- | ------------------------------- | ----------------------------- | ------------------------------- |
| [train 8](../../data/train/x-series.jsonl#L8)             | 回退                            | A先生的秘密农场 第3集         | 回退                            |
| [train 20](../../data/train/x-series.jsonl#L20)           | 回退                            | 与敌谋春 第1–33集             | 回退                            |
| [train 26](../../data/train/x-series.jsonl#L26)           | 回退                            | 我的同桌是顶流 第1季 第1–12集 | 回退                            |
| [train 34](../../data/train/x-series.jsonl#L34)           | 回退                            | 顶级训犬大师 第17集           | 回退                            |
| [train 35](../../data/train/x-series.jsonl#L35)           | 回退                            | 道长他是九尾狐 第25集         | 回退                            |
| [train 36](../../data/train/x-series.jsonl#L36)           | 回退                            | 掌中风月 第120集              | 回退                            |
| [train 37](../../data/train/x-series.jsonl#L37)           | 回退                            | 朝朝入梦 第126集              | 回退                            |
| [train 38](../../data/train/x-series.jsonl#L38)           | 回退                            | 落雨私缠 第70集               | 回退                            |
| [train 39](../../data/train/x-series.jsonl#L39)           | 回退                            | 知知私语 第1–180集            | 回退                            |
| [train 46](../../data/train/x-series.jsonl#L46)           | 此生栖岸 第88集                 | 回退                          | 此生栖岸 第88集                 |
| [train 47](../../data/train/x-series.jsonl#L47)           | 此生栖岸 第87集                 | 回退                          | 此生栖岸 第87集                 |
| [train 48](../../data/train/x-series.jsonl#L48)           | 此生栖岸 第83集                 | 回退                          | 此生栖岸 第83集                 |
| [train 49](../../data/train/x-series.jsonl#L49)           | 此生栖岸 第76集                 | 回退                          | 此生栖岸 第76集                 |
| [train 50](../../data/train/x-series.jsonl#L50)           | 此生栖岸 第96集                 | 回退                          | 回退                            |
| [train 51](../../data/train/x-series.jsonl#L51)           | 步步蓄意 第2季 第6集            | 回退                          | 步步蓄意 第2季 第6集            |
| [train 52](../../data/train/x-series.jsonl#L52)           | 主神追猎 第2季 第3集            | 回退                          | 回退                            |
| [train 53](../../data/train/x-series.jsonl#L53)           | 溺色 第31集                     | 回退                          | 回退                            |
| [train 54](../../data/train/x-series.jsonl#L54)           | 顶级沦陷 第65集                 | 回退                          | 顶级沦陷 第65集                 |
| [train 56](../../data/train/x-series.jsonl#L56)           | 白侍卫总想以下犯上 第30集       | 回退                          | 白侍卫总想以下犯上 第30集       |
| [train 58](../../data/train/x-series.jsonl#L58)           | 执爱为囚 第68集                 | 回退                          | 执爱为囚 第68集                 |
| [train 59](../../data/train/x-series.jsonl#L59)           | 执爱为囚 第53集                 | 回退                          | 执爱为囚 第53集                 |
| [train 60](../../data/train/x-series.jsonl#L60)           | 执爱为囚 第45集                 | 回退                          | 执爱为囚 第45集                 |
| [train 62](../../data/train/x-series.jsonl#L62)           | 超级公务员 第1–15集             | 回退                          | 超级公务员 第1–15集             |
| [train 63](../../data/train/x-series.jsonl#L63)           | 导演的车厢 第2季 第2集          | 导演的车厢第二季 第2季 第2集  | 导演的车厢 第2季 第2集          |
| [train 64](../../data/train/x-series.jsonl#L64)           | 导演的车厢 第2季 第1集          | 导演的车厢第二季 第2季 第1集  | 导演的车厢 第2季 第1集          |
| [train 65](../../data/train/x-series.jsonl#L65)           | 半夏当归 第6集                  | 回退                          | 半夏当归 第6集                  |
| [train 66](../../data/train/x-series.jsonl#L66)           | 紫千骄养 第1–6集                | 回退                          | 紫千骄养 第1–6集                |
| [train 67](../../data/train/x-series.jsonl#L67)           | 拾获破碎大佬 第34集             | 回退                          | 拾获破碎大佬 第34集             |
| [train 68](../../data/train/x-series.jsonl#L68)           | 温野同惜 第2季 第21集           | 回退                          | 回退                            |
| [train 70](../../data/train/x-series.jsonl#L70)           | 男主的眼神不对劲 第100集        | 回退                          | 男主的眼神不对劲 第100集        |
| [train 71](../../data/train/x-series.jsonl#L71)           | 春风渡 第2季 第1–26集           | 回退                          | 回退                            |
| [train 72](../../data/train/x-series.jsonl#L72)           | 春风渡 第2季 第23集             | 回退                          | 回退                            |
| [train 73](../../data/train/x-series.jsonl#L73)           | 春风渡 第2季 第15集             | 回退                          | 春风渡 第2季 第15集             |
| [regression 17](../../data/regression/x-series.jsonl#L17) | 狂热665皇家夫妻和谐热线 第1–3集 | 回退                          | 狂热665皇家夫妻和谐热线 第1–3集 |
| [regression 18](../../data/regression/x-series.jsonl#L18) | 炭鉱夫の淫らな物語 第4集        | 回退                          | 炭鉱夫の淫らな物語 第4集        |
| [regression 19](../../data/regression/x-series.jsonl#L19) | 顶级差距 第359集                | 顶级差距 第1集                | 顶级差距 第359集                |
| [test 32](../../data/test/x-series.jsonl#L32)             | 雁回(杀破狼) 第31集             | 回退                          | 雁回(杀破狼) 第31集             |
| [test 33](../../data/test/x-series.jsonl#L33)             | 猫猫绝育前,他变成了人 第52集    | 回退                          | 猫猫绝育前,他变成了人 第52集    |
| [test 34](../../data/test/x-series.jsonl#L34)             | 彼岸花红 第1–4集                | 回退                          | 彼岸花红 第1–4集                |

## 复测

在项目根目录运行以下命令。原版取自本轮开始时的提交，临时目录只存放基线代码。表格各列为正确条数。

```sh
baseline=$(mktemp -d)
git archive 38d5c86 src | tar -x -C "$baseline"
BASELINE="$baseline" node --input-type=module <<'JS'
import { extractVideoTitle } from './src/index.ts'
import { predict } from './src/model/predict.ts'
import { createSyntheticSamples, fitModel } from './training/scripts/fit.ts'
import { listSampleFiles, matchesSample, readSamples } from './training/scripts/samples.ts'
const base = process.env.BASELINE
const old = await import(base + '/src/index.ts')
const { default: weights } = await import(base + '/src/weights.json', { with: { type: 'json' } })
const other = listSampleFiles('train').filter(file => !file.endsWith('/x-series.jsonl'))
const control = fitModel([...createSyntheticSamples(), ...other.flatMap(readSamples)])
for (const group of ['train', 'regression', 'test']) {
  const rows = readSamples('training/data/' + group + '/x-series.jsonl')
  const count = fn => rows.filter(row => matchesSample(row, fn(row))).length
  console.log(group, rows.length, count(old.extractVideoTitle), count(row => predict(row, { weights })),
    count(row => predict(row, { weights: control })), count(extractVideoTitle))
}
JS
```
