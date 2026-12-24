# X 英文剧名装饰、评分与停播排期评估

[上轮样本](../../data/holdout/x-front.jsonl)首次盲测后已修复 1 条大小写退化，本轮从 18/32 开始，分析其余 14 条错例。代码和权重冻结后，另从 X 公开镜像收集 [32 个新账号的文案](../../data/holdout/x-decor.jsonl)。先确定摘录和预期结果，再用两个版本分别评分。两批均未加入训练，首次评分后未根据新样本调整代码。

| 样本                 | 优化前            | 优化后            | 正确率变化      | 误命名 | 漏识别 |
| -------------------- | ----------------- | ----------------- | --------------- | ------ | ------ |
| 上轮复测             | 18/32（56.25%）   | 32/32（100%）     | +43.75 个百分点 | 6 → 0  | 8 → 0  |
| 原独立集，含上轮复测 | 544/564（96.45%） | 558/564（98.94%） | +2.48 个百分点  | 9 → 3  | 11 → 3 |
| 新账号首次盲测       | 22/32（68.75%）   | 24/32（75.00%）   | +6.25 个百分点  | 7 → 7  | 3 → 1  |

按未取整分数计算百分点。使用 [matchesSample](../../scripts/samples.ts) 比对剧名、季号、起止集号与分段。两批均未标注单集副标题。错误的非空输出计入误命名，应提取却回退计入漏识别。行号对应 JSONL 文件，S 表示季号，E 表示集号。

## 上轮 14 条错例

[英文解析](../../../src/normalize/languages/en.ts)复用已有集号和季号解析，按上线谓语、剧种字段和句界确定标题范围。标题内保留感叹号和金额的小数点，去掉外层话题标记、配对图标及出演说明。后文编号保留供冲突检查。

[上下文特征](../../../src/features/ngrams.ts)区分排名变化和上线通知，检查集号前的评论栏目、集号后的讨论词与播出安排。[发布判断](../../../src/features/release.ts)区分停播日程与当集发布，也区分节目本身的预告和节目中讨论的电影预告片。使用 4774 条训练样本重新训练后权重文件未变，置信度阈值保持 0.8。

| 行号 | 预期                                               | 优化前                                                | 优化后                                             |
| ---- | -------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------- |
| 1    | 《Star Detective Precure!》 E37                    | 回退                                                  | 《Star Detective Precure!》 E37                    |
| 2    | 《Awoken》 S2 E2                                   | 《Awoken S2》 E2                                      | 《Awoken》 S2 E2                                   |
| 3    | 《Jumpcut!》 E2                                    | 回退                                                  | 《Jumpcut!》 E2                                    |
| 4    | 《VIRAL》 E3                                       | 回退                                                  | 《VIRAL》 E3                                       |
| 7    | 《The Goat Monster VS Fat Werewolf》 E4            | 回退                                                  | 《The Goat Monster VS Fat Werewolf》 E4            |
| 8    | 《TheUltimateCoder》 E1                            | 回退                                                  | 《TheUltimateCoder》 E1                            |
| 9    | 《Indigo》 E1                                      | 回退                                                  | 《Indigo》 E1                                      |
| 13   | 《PSYREN》 E3                                      | 回退                                                  | 《PSYREN》 E3                                      |
| 14   | 《Circa Survivor: The Quest for $18.7 Million》 E6 | 回退                                                  | 《Circa Survivor: The Quest for $18.7 Million》 E6 |
| 15   | 《Her Story》 E6                                   | 《Her Story featuring》 E6                            | 《Her Story》 E6                                   |
| 17   | 回退                                               | 《LANTERNS》 E5                                       | 回退                                               |
| 18   | 回退                                               | 《Lanterns》 E3                                       | 回退                                               |
| 19   | 回退                                               | 《Medalist》 E11                                      | 回退                                               |
| 32   | 回退                                               | 《no broadcast (sports coverage) • September 27》 E12 | 回退                                               |

## 新账号首次盲测

从 TwStalker（31 条）和 Sotwe（1 条）公开镜像按主题选取英文文案，每个账号一条。对照已有样本检查账号、规范化正文与正例剧名，保留连续原文摘录、X 账号链接和镜像来源。镜像内容可能随时间变化。第 6 行将小写 the 标为句中冠词，第 10 行保留大写 The 作为剧名的一部分。

| 行号  | 分类       | 优化前          | 优化后          |
| ----- | ---------- | --------------- | --------------- |
| 1–16  | 已发布     | 11/16（68.75%） | 13/16（81.25%） |
| 17–24 | 评分与评论 | 5/8（62.50%）   | 5/8（62.50%）   |
| 25–32 | 预告与排期 | 6/8（75.00%）   | 6/8（75.00%）   |

第 7、8 行从回退变为正确提取话题中的剧名，没有新增错误。剩余 8 条中有 7 条误命名、1 条漏识别。

- 第 5 行含重音字符的剧名被引导句替代。第 6 行多保留冠词。第 15 行的剧名位于上线通知之后，未提取到。
- 第 17、19、22 行分别为前置反应视频说明、剧情评价和带类别的反应视频，仍被当作正片。
- 第 25 行混合了未来发布与预告片已上线两种信息。第 27 行发布的是预告图。

| 行号 | 预期                                      | 优化前                                                            | 优化后                                                            |
| ---- | ----------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1    | 《The Captain Crash》 E1                  | 《The Captain Crash》 E1                                          | 《The Captain Crash》 E1                                          |
| 2    | 《Lumiterra Adventures: Finding Home》 E1 | 《Lumiterra Adventures: Finding Home》 E1                         | 《Lumiterra Adventures: Finding Home》 E1                         |
| 3    | 《War on Tape》 E2                        | 《War on Tape》 E2                                                | 《War on Tape》 E2                                                |
| 4    | 《FAMOUS LAST WORDS》 E3                  | 《FAMOUS LAST WORDS》 E3                                          | 《FAMOUS LAST WORDS》 E3                                          |
| 5    | 《LA MESÍAS》 E3                          | 《Enlightenment is here.》 E3                                     | 《Enlightenment is here.》 E3                                     |
| 6    | 《Talder Virtual Season》 E4              | 《the Talder Virtual Season》 E4                                  | 《the Talder Virtual Season》 E4                                  |
| 7    | 《thedrop》 E4                            | 回退                                                              | 《thedrop》 E4                                                    |
| 8    | 《TADC》 E8                               | 回退                                                              | 《TADC》 E8                                                       |
| 9    | 《PARADISE》 E3                           | 《PARADISE》 E3                                                   | 《PARADISE》 E3                                                   |
| 10   | 《The Beer Garden Chronicles》 E1         | 《The Beer Garden Chronicles》 E1                                 | 《The Beer Garden Chronicles》 E1                                 |
| 11   | 《Still, Minab》 E2                       | 《Still, Minab》 E2                                               | 《Still, Minab》 E2                                               |
| 12   | 《Scran & Pints》 E2                      | 《Scran & Pints》 E2                                              | 《Scran & Pints》 E2                                              |
| 13   | 《HongKongUnlocked》 E1                   | 《HongKongUnlocked》 E1                                           | 《HongKongUnlocked》 E1                                           |
| 14   | 《ZOMBLE》 E6                             | 《ZOMBLE》 E6                                                     | 《ZOMBLE》 E6                                                     |
| 15   | 《SARI & PLOY》 E3                        | 回退                                                              | 回退                                                              |
| 16   | 《Fueling The Flame》 E5                  | 《Fueling The Flame》 E5                                          | 《Fueling The Flame》 E5                                          |
| 17   | 回退                                      | 《Monarch: Legacy of Monsters》 E5                                | 《Monarch: Legacy of Monsters》 E5                                |
| 18   | 回退                                      | 回退                                                              | 回退                                                              |
| 19   | 回退                                      | 《The Walking Dead: Dead City》 S3 E6                             | 《The Walking Dead: Dead City》 S3 E6                             |
| 20   | 回退                                      | 回退                                                              | 回退                                                              |
| 21   | 回退                                      | 回退                                                              | 回退                                                              |
| 22   | 回退                                      | 《Jujutsu Kaisen》 S1 E18                                         | 《Jujutsu Kaisen》 S1 E18                                         |
| 23   | 回退                                      | 回退                                                              | 回退                                                              |
| 24   | 回退                                      | 回退                                                              | 回退                                                              |
| 25   | 回退                                      | 《equilibrium is coming out this week that means the trailer》 E5 | 《equilibrium is coming out this week that means the trailer》 E5 |
| 26   | 回退                                      | 回退                                                              | 回退                                                              |
| 27   | 回退                                      | 《TYBW FINAL PART》 E7                                            | 《TYBW FINAL PART》 E7                                            |
| 28   | 回退                                      | 回退                                                              | 回退                                                              |
| 29   | 回退                                      | 回退                                                              | 回退                                                              |
| 30   | 回退                                      | 回退                                                              | 回退                                                              |
| 31   | 回退                                      | 回退                                                              | 回退                                                              |
| 32   | 回退                                      | 回退                                                              | 回退                                                              |

## 复核

运行 `pnpm run evaluate`，本轮合并独立集为 582/596（97.65%），训练集 899/899、回归集 448/448、测试集 106/106、诊断集 28/28。上轮样本及额外对照见[英文发布测试](../../../tests/languages/english-release.test.ts)。文件 SHA-256 如下。

- 优化前后模型权重 `061fd271adb46b2cb14a4bc4505af0aedfa0c31e1cdbd49b603f75437abc2725`
- 新样本 `f92e90e3917af863b43316d0c4db7ead399429c289eedf0da26f77e5e171ac32`
