# X 前置集号、英文剧名与发布语境评估

[上轮样本](../../data/holdout/x-intro.jsonl)中的 16 条错例参与本轮分析。[新样本](../../data/holdout/x-front.jsonl)在冻结代码与权重后采集，先确定摘录和标签，再对同一输入运行优化前与冻结版本。首次盲测后只修复第 6 行的退化。两批真实文案均未加入模型训练。

| 样本                 | 优化前            | 冻结版本          | 正确率变化      | 误命名 | 漏识别 |
| -------------------- | ----------------- | ----------------- | --------------- | ------ | ------ |
| 上轮复测             | 16/32（50.00%）   | 32/32（100%）     | +50.00 个百分点 | 11 → 0 | 5 → 0  |
| 原独立集，含上轮复测 | 501/523（95.79%） | 517/523（98.85%） | +3.06 个百分点  | 14 → 3 | 8 → 3  |
| 新账号首次盲测       | 10/32（31.25%）   | 17/32（53.13%）   | +21.88 个百分点 | 10 → 6 | 12 → 9 |

使用 [matchesSample](../../scripts/samples.ts) 比对剧名、季号、起止集号和分段。两批均未标注单集副标题。错误的非空输出计入误命名，应提取却回退计入漏识别。行号对应 JSONL 文件，S 表示季号，E 表示集号。百分点按原始分数计算。

## 上轮错例复测

[英文标题解析](../../../src/normalize/languages/en.ts)复用已有集号位置，在 of 与上线谓语之间提取剧名。前置集号改写后仍检查季号和冲突编号。冒号两侧是否属于同一剧名取决于发布措辞与字段名。连续大写词、句末省略号和独立装饰符用于判断标题边界。

[上下文特征](../../../src/features/ngrams.ts)结合集号后相邻词判断评论、未来排期与上线后的互动邀请。下一集的排期与当前集分开处理。[训练脚本](../../scripts/program.ts)使用相同标题和编号构造对照文案，重新训练 4749 条样本，置信度阈值仍为 0.8。

| 行号 | 预期                                   | 优化前                                   | 冻结版本                               |
| ---- | -------------------------------------- | ---------------------------------------- | -------------------------------------- |
| 1    | 《FAF》 S2 E6                          | 回退                                     | 《FAF》 S2 E6                          |
| 3    | 《Narumi's Week at Work》 E2           | 回退                                     | 《Narumi's Week at Work》 E2           |
| 5    | 《THE TRUE HEIR》 E1                   | 回退                                     | 《THE TRUE HEIR》 E1                   |
| 8    | 《KURATA CHRONICLES》 S1 E5            | 《KURATA CHRONICLES 🪐》 S1 E5           | 《KURATA CHRONICLES》 S1 E5            |
| 9    | 《Outside》 E1                         | 回退                                     | 《Outside》 E1                         |
| 10   | 《The Elusive Samurai》 S2 E1          | 回退                                     | 《The Elusive Samurai》 S2 E1          |
| 12   | 《Hanna: Futile Resistance》 E3        | 《Futile Resistance》 E3                 | 《Hanna: Futile Resistance》 E3        |
| 13   | 《Countdown to Avengers: Doomsday》 E3 | 《Doomsday》 E3                          | 《Countdown to Avengers: Doomsday》 E3 |
| 19   | 回退                                   | 《LineOfFire》 S1 E2                     | 回退                                   |
| 20   | 回退                                   | 《Lanterns》 S1 E3                       | 回退                                   |
| 21   | 回退                                   | 《AvatarTheLastAirbender》 S1 E3         | 回退                                   |
| 22   | 回退                                   | 《Severance》 S2 E3                      | 回退                                   |
| 23   | 回退                                   | 《Yesterday I cried after seeing》 S1 E5 | 回退                                   |
| 26   | 回退                                   | 《TheBoys》 E7                           | 回退                                   |
| 29   | 回退                                   | 《DEMVAMPS》 E1                          | 回退                                   |
| 31   | 回退                                   | 《Two Guys Garage》 S2 E3                | 回退                                   |

## 新账号首次盲测

从 TwStalker（29 条）和 Sotwe（3 条）公开镜像中按主题选取 32 个 X 账号，每个账号一条。对照已有样本检查账号、规范化正文和正例剧名，保留连续原文摘录、账号链接及镜像来源。镜像展示内容可能更新。发布组集中覆盖集号前置和带冒号剧名，另外两组包括评分、剧评、观后讨论、预告和日程表。

| 行号  | 分类       | 优化前          | 首次盲测        | 修复后复测      |
| ----- | ---------- | --------------- | --------------- | --------------- |
| 1–16  | 已发布     | 2/16            | 5/16            | 6/16            |
| 17–24 | 评分与评论 | 2/8             | 5/8             | 5/8             |
| 25–32 | 未来通知   | 6/8             | 7/8             | 7/8             |
| 合计  | 全部       | 10/32（31.25%） | 17/32（53.13%） | 18/32（56.25%） |

首次盲测中，第 5、10、11、12、20、21、23、28 行由错转对。第 6 行由正确转为漏识别，原因是全大写标题前的介词为小写。随后[调整大小写判断](../../../src/normalize/pinned.ts)，仅检查标题，并增加[回归测试](../../../tests/languages/english-release.test.ts)。修复前后对照 2000 条标注，只有第 6 行的剧名与编号结果变化，复测得到《SPACE TRASH》E4。

| 行号 | 预期                                               | 优化前                                                | 冻结版本                                              |
| ---- | -------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------- |
| 1    | 《Star Detective Precure!》 E37                    | 回退                                                  | 回退                                                  |
| 2    | 《Awoken》 S2 E2                                   | 回退                                                  | 《Awoken S2》 E2                                      |
| 3    | 《Jumpcut!》 E2                                    | 回退                                                  | 回退                                                  |
| 4    | 《VIRAL》 E3                                       | 回退                                                  | 回退                                                  |
| 5    | 《He So Glam!》 E5                                 | 回退                                                  | 《He So Glam!》 E5                                    |
| 6    | 《SPACE TRASH》 E4                                 | 《SPACE TRASH》 E4                                    | 回退                                                  |
| 7    | 《The Goat Monster VS Fat Werewolf》 E4            | 回退                                                  | 回退                                                  |
| 8    | 《TheUltimateCoder》 E1                            | 回退                                                  | 回退                                                  |
| 9    | 《Indigo》 E1                                      | 回退                                                  | 回退                                                  |
| 10   | 《The Merge》 E1                                   | 回退                                                  | 《The Merge》 E1                                      |
| 11   | 《PAC-MAN: Snack Breaks》 E5                       | 《Snack Breaks》 E5                                   | 《PAC-MAN: Snack Breaks》 E5                          |
| 12   | 《Fear Nothing: Sac State》 E5                     | 回退                                                  | 《Fear Nothing: Sac State》 E5                        |
| 13   | 《PSYREN》 E3                                      | 回退                                                  | 回退                                                  |
| 14   | 《Circa Survivor: The Quest for $18.7 Million》 E6 | 回退                                                  | 回退                                                  |
| 15   | 《Her Story》 E6                                   | 《Her Story featuring is out now》 E6                 | 《Her Story featuring》 E6                            |
| 16   | 《DeadECHOs》 E8                                   | 《DeadECHOs》 E8                                      | 《DeadECHOs》 E8                                      |
| 17   | 回退                                               | 《LANTERNS》 E5                                       | 《LANTERNS》 E5                                       |
| 18   | 回退                                               | 《Lanterns》 E3                                       | 《Lanterns》 E3                                       |
| 19   | 回退                                               | 《Medalist》 E11                                      | 《Medalist》 E11                                      |
| 20   | 回退                                               | 《A battle at sea - Tanya the Evil》 S2 E8            | 回退                                                  |
| 21   | 回退                                               | 《Hughie has spent years feeling powerless.》 E4      | 回退                                                  |
| 22   | 回退                                               | 回退                                                  | 回退                                                  |
| 23   | 回退                                               | 《celebritytraitors》 S2 E4                           | 回退                                                  |
| 24   | 回退                                               | 回退                                                  | 回退                                                  |
| 25   | 回退                                               | 回退                                                  | 回退                                                  |
| 26   | 回退                                               | 回退                                                  | 回退                                                  |
| 27   | 回退                                               | 回退                                                  | 回退                                                  |
| 28   | 回退                                               | 《( 🚨 High Priority) Black Clover》 S2 E1            | 回退                                                  |
| 29   | 回退                                               | 回退                                                  | 回退                                                  |
| 30   | 回退                                               | 回退                                                  | 回退                                                  |
| 31   | 回退                                               | 回退                                                  | 回退                                                  |
| 32   | 回退                                               | 《no broadcast (sports coverage) • September 27》 E12 | 《no broadcast (sports coverage) • September 27》 E12 |

## 复测剩余 14 条

- 发布组漏识别 8 条。第 1、3、4、7、8、9、13、14 行涉及感叹号、引号后附评论、剧种说明、话题标签、装饰符和金额。
- 发布组误命名 2 条。第 2 行的 S2 保留在剧名中，第 15 行多提取了 featuring。
- 第 17–19 行的最高评分、前置评论标记和观后讨论仍被当作发布。第 32 行把停播说明与日期当作剧名。

以本轮冻结时的样本加上 x-front.jsonl 运行 `pnpm run evaluate`，合并独立集为 535/555（96.40%），训练集 874/874、回归集 437/437、测试集 106/106、诊断集 28/28。后续新增的 x-chapters.jsonl 未计入本轮对比。以下为文件的 SHA-256 摘要。

- 优化前权重 `1bba77384fe8160741ebf2fef171d6edc2fc8bc5064e5ac0a695935961b2df84`
- 冻结与复测权重 `832698e50e7228caeef5b00d4fcacaa1ebdd772a9e6c97a566847e18c932653b`
- 新样本 `221be6fd78c1790826f7ea4887a3b2e3e53250e6fec5cb32d9f286845d62e811`
