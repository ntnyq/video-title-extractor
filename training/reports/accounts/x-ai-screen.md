# X 中文 AI 短剧与漫剧第二批新账号盲测

[12 条节选](../../data/holdout/x-ai-screen.jsonl)来自 12 个新账号，按项目现有 NFKC 规则匹配 **9/12（75%）**。用同一份标注复核对应的镜像正文，正确数和错例行号均相同。两次评估使用相同帖子，分母为 12。

| 行号 | 预期                               | 正确数 |
| ---- | ---------------------------------- | -----: |
| 1–5  | 单集                               |    4/5 |
| 6    | 连续两集                           |    0/1 |
| 7–12 | 推广、简介、工具介绍或讨论，应回退 |    5/6 |

## 错例

- 第 5 行应提取《她也没那么高冷》第 1 集。全角括号经 NFKC 转为半角，唯一候选为 `她也没那么高冷)`，集号正确。右括号属于外层定界符，规范化后仍多出一个字符。改用虚构剧名测试，`（微光）：第一集来了！` 同样残留右括号，换成书名号后正确。
- 第 6 行应提取第 6 至 7 集。镜像正文末尾另有 `EP06、EP07`，确认两集连续发布。模型对节选和正文均返回 `no-candidate`。对照中，`《微光》第 6 & 7 集` 无候选，将连接符换为“至”后得到起止集号 6 和 7。后续处理并列编号时需区分连续与跳集。
- 第 7 行应回退，模型返回《职场对赌规矩》，集号为空。“看完整版点这里”指向外部链接，未声明当前视频包含全集。解析结果中 `hasCompleteMarker` 为真。对照中，`🎬《微光》 🍊点这里：` 回退。后续可区分外部观看提示与当前帖的全集发布声明。

对照在盲测结束后运行，未计入正确率。

## 来源和方法

通过 [Sotwe 短剧话题](https://www.sotwe.com/hashtag/%E7%9F%AD%E5%89%A7?lang=en)、[竖屏短剧话题](https://www.sotwe.com/hashtag/%E7%AB%96%E5%B1%8F%E7%9F%AD%E5%89%A7)及 [TwStalker 账号页](https://mobile.twstalker.com/SpiritViewer)等公开镜像读取 X 文案。逐条记录 X 账号和镜像页，话题页会随时间变化。依据正文或标签确认 AI 短剧、漫剧相关性，保留连续节选，解码 HTML 实体。包含成人题材和讨论帖，按发布形式选样，结果仅针对本批文案。

预测前对照 train、regression、test、holdout、diagnostic 五个目录共 2,727 条历史记录。账号忽略大小写，检查来源和正文提及。剧名与文本排重时做 NFKC、繁转简、大小写折叠，去除链接、空白和标点，检查旧标题和正文。每个账号只取一条，具名作品互不重复。先锁定输入和预期，再调用默认模型。评分仅对预期剧名做 NFKC，季、起止集号和分段按 [matchesSample](../../scripts/samples.ts) 比较。未训练或修改模型。

| 预测前快照                           | SHA-256                                                            |
| ------------------------------------ | ------------------------------------------------------------------ |
| 权重文件                             | `f8d3dd4fd7976247ddb3ecd8339ec1b708e1e585c1f4bebda27ea235d7e7f8b3` |
| src 文件校验清单（按路径字节序排列） | `752ad77f70fc8fe431aee61dda08f3f74396ce09acac7c4ee61a1b99f0d0705c` |
| 留出文件                             | `27197a745d377dd13c6cb72b7c142fb3a34318dc4401e8962ba427af21b9e90e` |

## 修复后回归

在相同权重和标注下，节选和对应镜像正文均从 **9/12（75%）** 提升到 **12/12（100%）**。单集 5/5，连续两集 1/1，应回退 6/6。首次盲测结果保留在上表。本次复测已使用已知错例调整规则，按回归结果统计。

- 第 5 行按成对括号、冒号和集号确定剧名边界，保留剧名中的数字。
- 第 6 行只把相邻递增的两个编号解释为连续两集。正文末尾的两个 EP 编号与区间逐项一致时视为重复标注，跳集、倒序和冲突仍回退。
- 第 7 行排除指向其他位置的完整版观看提示。独立的全集声明和明确的当前集号继续参与识别。

[回归测试](../../../tests/release/chinese-headings.test.ts)覆盖原始节选、其他剧名、全角字符、繁体提示和冲突编号。本批未加入训练集。

## 复测节选

在包根目录运行以下命令，使用运行时工作区的源码和权重。

```sh
node --input-type=module <<'JS'
import { extractVideoTitle } from './src/index.ts'
import { matchesSample, readSamples } from './training/scripts/samples.ts'
const rows = readSamples('training/data/holdout/x-ai-screen.jsonl')
let correct = 0
for (const [index, row] of rows.entries()) {
  const result = extractVideoTitle({ text: row.text })
  if (matchesSample(row, result)) correct++
  else console.log(index + 1, result.series, result.episode, result.episodeEnd, result.reason)
}
console.log(correct, rows.length)
JS
```
