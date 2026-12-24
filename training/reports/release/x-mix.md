# X 英文播放引导语、剧情评论与预告识别

[上轮 32 条](../../data/holdout/x-play.jsonl)中有 14 条用于分析和调整解析器。本轮冻结解析器和权重后，从 TwStalker 收录的 X 公开帖中另选 [32 个新账号](../../data/holdout/x-mix.jsonl)，先标注再运行两个版本。两批均未参与训练，首次盲测后未根据结果调整解析器。

| 样本                 | 优化前            | 优化后            | 正确率变化      | 误命名 | 漏识别 |
| -------------------- | ----------------- | ----------------- | --------------- | ------ | ------ |
| 上轮复测             | 18/32（56.25%）   | 32/32（100%）     | +43.75 个百分点 | 12 → 0 | 2 → 0  |
| 原独立集，含上轮复测 | 662/682（97.07%） | 676/682（99.12%） | +2.05 个百分点  | 15 → 3 | 5 → 3  |
| 新账号首次盲测       | 19/32（59.38%）   | 20/32（62.50%）   | +3.13 个百分点  | 8 → 7  | 5 → 5  |

按 [matchesSample](../../scripts/samples.ts) 比对剧名、季号、起止集号和分段，两批均未标注单集副标题。错误的非空结果计入误命名，应提取却回退计入漏识别。百分点按未舍入的分数计算。下表行号对应各自的 JSONL 文件，S 表示季号，E 表示集号。

两个版本使用同一份权重，SHA-256 为 `5e5e8f76474522bab4649d5c75fd8262e53b623e91352d0368cd434a3e1b7edb`。除上轮 14 条外，原独立集其余 650 条均为 644/650。任务开始时的训练标注 909 条、回归 496 条、测试 106 条和诊断 33 条两版均全部通过，逐条比较无新增错误。

## 上轮错例复测

正片从 7/16 提升至 16/16，评论从 5/8 提升至 8/8，预告从 6/8 提升至 8/8。

- [英文标题处理](../../../src/normalize/languages/en.ts)移除了单独匹配 Watch Episode 的正则，扩展原有方括号匹配，复用缩写判断，并按图标和独立发布句定位剧名。
- [前置集号处理](../../../src/normalize/languages/english-episode.ts)根据播放动词、平台、赞助说明和发布谓语确定标题边界。跨句读取简介时跳过带引号的单集标题。
- [评论特征](../../../src/features/negative.ts)检查重看、角色表现和剧情解读。[预告特征](../../../src/features/release.ts)优先检查当前编号附近的预告标签，避免后句往期上线信息覆盖预告语境。沿用原特征顺序，未增加正则表达式。[回归测试](../../../tests/languages/english-release.test.ts)覆盖原始样本和相近表达。

| 行号 | 预期                                                   | 优化前                                                              | 优化后                                                 |
| ---- | ------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------ |
| 1    | 《Even the Student Council Has Its Holes!》 E1         | 《Watch》 E1                                                        | 《Even the Student Council Has Its Holes!》 E1         |
| 2    | 《Light It Red: All-Access with NC State Football》 E2 | 《Blood in the Bricks 🧱 Stream》 E2                                | 《Light It Red: All-Access with NC State Football》 E2 |
| 3    | 《ACT TING》 E3                                        | 回退                                                                | 《ACT TING》 E3                                        |
| 8    | 《A Morel Dilemma》 E3                                 | 回退                                                                | 《A Morel Dilemma》 E3                                 |
| 9    | 《Mission Motherland》 E1                              | 《Mission Motherland starts here. 🇬🇭✨》 E1                         | 《Mission Motherland》 E1                              |
| 12   | 《Kamen Rider MY-TH》 E3                               | 《The journey continues🐭 Kamen Rider MY-TH》 E3                    | 《Kamen Rider MY-TH》 E3                               |
| 13   | 《RETAKE》 E3                                          | 《Don’t miss the gripping》 E3                                      | 《RETAKE》 E3                                          |
| 14   | 《Photosynthesis》 E1                                  | 《Photosynthesis]》 E1                                              | 《Photosynthesis》 E1                                  |
| 16   | 《Peridot vs. Puppy》 E2                               | 《Peridot vs》 E2                                                   | 《Peridot vs. Puppy》 E2                               |
| 17   | 回退                                                   | 《already rewatching》 E3                                           | 回退                                                   |
| 22   | 回退                                                   | 《Lumon doesn't simply demand productivity. It demands belief.》 E4 | 回退                                                   |
| 23   | 回退                                                   | 《day 73 ○◦ ̊. Dunia STUNS in》 E5                                   | 回退                                                   |
| 27   | 回退                                                   | 《Preview》 E4                                                      | 回退                                                   |
| 29   | 回退                                                   | 《Irreplaceable》 E5                                                | 回退                                                   |

## 新账号首次盲测

按播放、评论、预告等关键词定向采样，每个账号一条，含短剧、动画、体育节目和播客。账号忽略大小写，正文与正例剧名按 NFKC 规范化、转小写并去除标点和空白后，对照历史数据及批内样本查重。source 为 X 作者主页，mirror 为采集页，部分为转帖页。评估使用镜像可见的连续摘录，换行可能合并。按文案标注，未核对视频。样本 SHA-256 为 `a27069605e1685c602035d04d4ae9f5268a1fbd20eb9e833e6a084377881ab49`。

| 行号  | 类别       | 优化前         | 优化后         |
| ----- | ---------- | -------------- | -------------- |
| 1–16  | 正片       | 7/16（43.75%） | 8/16（50.00%） |
| 17–24 | 评论与回顾 | 4/8（50.00%）  | 4/8（50.00%）  |
| 25–32 | 预告与排期 | 8/8（100%）    | 8/8（100%）    |

第 6 行新增答对，平台说明与剧名正确分离。第 1、5、15 行仍混入前句引导语、免费范围或嘉宾信息。第 3、7、8、9、13 行漏识别，涉及前置上线提示、播放后的说明、简介、播客标签和装饰字体。第 18、21、22、24 行仍把重看计划、剧情分析、观众分歧或结局评价识别为正片。两版已答对的样本均保持正确。

| 行号 | 预期                                      | 优化前                              | 优化后                                               |
| ---- | ----------------------------------------- | ----------------------------------- | ---------------------------------------------------- |
| 1    | 《Silo》 E3                               | 《Time to go back to the Silo.》 E3 | 《Time to go back to the Silo.》 E3                  |
| 2    | 《One Wrong Step》 E3                     | 《One Wrong Step》 E3               | 《One Wrong Step》 E3                                |
| 3    | 《Patty's Adventure》 E2                  | 回退                                | 回退                                                 |
| 4    | 《Beast Games》 E3                        | 《Beast Games》 E3                  | 《Beast Games》 E3                                   |
| 5    | 《BattleBots Pro League》 E2              | 《Watch》 E2                        | 《BattleBots Pro League FREE worldwide》 E2          |
| 6    | 《The Bad Game Show》 E4                  | 回退                                | 《The Bad Game Show》 E4                             |
| 7    | 《The Coaches Eye》 E4                    | 《Watch》 E4                        | 回退                                                 |
| 8    | 《Beyond the Circuit》 E3                 | 回退                                | 回退                                                 |
| 9    | 《Soul Connection》 E2                    | 回退                                | 回退                                                 |
| 10   | 《SpellCast》 E4                          | 《SpellCast》 E4                    | 《SpellCast》 E4                                     |
| 11   | 《ALLINDOGE Short Drama》 E7              | 《ALLINDOGE Short Drama》 E7        | 《ALLINDOGE Short Drama》 E7                         |
| 12   | 《LBank Pulse Focus》 E4                  | 《LBank Pulse Focus》 E4            | 《LBank Pulse Focus》 E4                             |
| 13   | 《TOUGEN ANKI: Nikko Kegon Falls Arc》 E2 | 回退                                | 回退                                                 |
| 14   | 《The Bliss Section Podcast》 E5          | 《The Bliss Section Podcast》 E5    | 《The Bliss Section Podcast》 E5                     |
| 15   | 《The T3 Alpha Show》 E5                  | 《Watch》 E5                        | 《The T3 Alpha Show with guest star Rob Koyfman》 E5 |
| 16   | 《Connecting to You》 E10                 | 《Connecting to You》 E10           | 《Connecting to You》 E10                            |
| 17   | 回退                                      | 回退                                | 回退                                                 |
| 18   | 回退                                      | 《Time for an》 E4                  | 《Time for an》 E4                                   |
| 19   | 回退                                      | 回退                                | 回退                                                 |
| 20   | 回退                                      | 回退                                | 回退                                                 |
| 21   | 回退                                      | 《The Beauty of》 E3                | 《The Beauty of》 E3                                 |
| 22   | 回退                                      | 《Lanterns》 E7                     | 《Lanterns》 E7                                      |
| 23   | 回退                                      | 回退                                | 回退                                                 |
| 24   | 回退                                      | 《Reacher》 S4 E7                   | 《Reacher》 S4 E7                                    |
| 25   | 回退                                      | 回退                                | 回退                                                 |
| 26   | 回退                                      | 回退                                | 回退                                                 |
| 27   | 回退                                      | 回退                                | 回退                                                 |
| 28   | 回退                                      | 回退                                | 回退                                                 |
| 29   | 回退                                      | 回退                                | 回退                                                 |
| 30   | 回退                                      | 回退                                | 回退                                                 |
| 31   | 回退                                      | 回退                                | 回退                                                 |
| 32   | 回退                                      | 回退                                | 回退                                                 |

## 工作区复核

首次盲测后，工作区同期调整了训练标注、权重和归一化逻辑。中间版本在 [x-front 第 28 行](../../data/holdout/x-front.jsonl)将未来首播误判为已上线。补充检查当前集号后的 will premiere，历史用例恢复通过。两批各 32 条的最终预测与冻结版逐条一致。

运行 `pnpm run evaluate` 时，合并本轮 32 条和同期另增的 [9 条独立样本](../../data/holdout/x-recap-ai.jsonl)后，独立集为 702/723（97.10%），误命名 12 条，漏识别 9 条。训练标注 912/912、回归 533/533、测试 106/106、诊断 33/33。
