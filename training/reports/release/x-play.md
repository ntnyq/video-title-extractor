# X 播放引导语、跨句剧名与预告识别

[上轮文案](../../data/holdout/x-accent.jsonl)的 12 条错例用于调整解析器。冻结代码后，从 TwStalker 的 X 公开帖搜索结果中摘录[新一批文案](../../data/holdout/x-play.jsonl)，先标注再运行两个版本。首次盲测后未按结果修改解析器。两批均未用于训练。

| 样本                 | 优化前            | 优化后            | 正确率变化      | 误命名  | 漏识别 |
| -------------------- | ----------------- | ----------------- | --------------- | ------- | ------ |
| 上轮复测             | 20/32（62.50%）   | 32/32（100%）     | +37.50 个百分点 | 8 → 0   | 4 → 0  |
| 原独立集，含上轮复测 | 632/651（97.08%） | 644/651（98.92%） | +1.84 个百分点  | 11 → 3  | 8 → 4  |
| 新账号首次盲测       | 17/32（53.13%）   | 18/32（56.25%）   | +3.13 个百分点  | 13 → 12 | 2 → 2  |

百分点按原始分数计算，保留两位小数。[matchesSample](../../scripts/samples.ts) 比对剧名、季号、起止集号和分段。两批均未标注单集副标题。错误的非空输出计入误命名，应提取却回退计入漏识别。行号对应各自的 JSONL 文件，S 表示季号，E 表示集号。

对照实验使用任务开始时的样本和同一份权重（SHA-256 为 `6292e4adb1fd9f37f1d2c074ea32c9da0e5c1fcafa39e9981d14c33075a8bd74`）。其余 619 条独立样本两版均答对 612 条。训练集 908 条、回归集 495 条、测试集 106 条、诊断集 33 条均全部通过。

同期工作区另有样本调整和权重更新。加入新批次后，运行 `pnpm run evaluate` 得到独立集 662/682（97.07%），误命名 15 条，漏识别 5 条。训练集 909 条、回归集 496 条、测试集 106 条、诊断集 33 条全部通过。工作区版本与冻结版本在本轮两批上的预测一致。

## 上轮错例复测

正片从 9/16 提升至 16/16，评论从 6/8 提升至 8/8，预告从 5/8 提升至 8/8。

[集号前置解析](../../../src/normalize/languages/english-episode.ts)结合播放动词、引号和发布谓语定位标题，跨句查找时检查下一句主语。[话题处理](../../../src/extract/broadcast.ts)剔除末尾标点。[评论判断](../../../src/features/negative.ts)检查反应视频和集号前的评价，[预告判断](../../../src/features/release.ts)区分预告画面与正片发布后附带的预告。沿用现有特征和集号匹配，主要用字符串位置与上下文判断边界。[回归测试](../../../tests/languages/english-release.test.ts)覆盖原始错例及相近表达。

| 行号 | 预期                            | 优化前                                       | 冻结版本                        |
| ---- | ------------------------------- | -------------------------------------------- | ------------------------------- |
| 1    | 《Crossroad Springs》 E3        | 《Stream》 E3                                | 《Crossroad Springs》 E3        |
| 2    | 《ReyMysterioVsTheDarkness》 E1 | 《ReyMysterioVsTheDarkness.》 E1             | 《ReyMysterioVsTheDarkness》 E1 |
| 6    | 《Hard Money Hustlers》 E2      | 回退                                         | 《Hard Money Hustlers》 E2      |
| 9    | 《A Ferry Flight to Africa》 E1 | 回退                                         | 《A Ferry Flight to Africa》 E1 |
| 10   | 《Her Game, Her Rules》 E1      | 《My YouTube channel is officially live》 E1 | 《Her Game, Her Rules》 E1      |
| 15   | 《SCRATCH》 E5                  | 回退                                         | 《SCRATCH》 E5                  |
| 16   | 《The Chronicles of Bone》 E4   | 回退                                         | 《The Chronicles of Bone》 E4   |
| 17   | 回退                            | 《I watch and react to》 E3                  | 回退                            |
| 19   | 回退                            | 《Lanterns stumbles a bit in》 E4            | 回退                            |
| 27   | 回退                            | 《BEERUS》 E3                                | 回退                            |
| 28   | 回退                            | 《"Black Clover " reveals》 S2 E3            | 回退                            |
| 29   | 回退                            | 《KamenRiderMYTH》 E3                        | 回退                            |

## 新账号首次盲测

按播放、评论和预告相关关键词定向采样，每个账号一条。账号忽略大小写，正文与正例剧名按 NFKC 规范化、转小写并去除标点及空白后，与已有数据和批内样本查重。source 指向 X 作者，mirror 指向采集页，部分为转帖页。评估输入为镜像可见的连续摘录，换行可能合并。样本 SHA-256 为 `4a411c68fdfef4362925cd1e7cd7a6780c56da31bb2ae386f72f96f5d8ee420f`。

- 正片两版均为 7/16。第 1、2、12、13 行混入引导语，第 3、8 行漏识别，第 9 行保留了前句谓语和表情，第 14、16 行在方括号与缩写处分界错误。
- 评论两版均为 5/8。第 17、22、23 行将重看感受、剧情分析和角色评价当作剧名。
- 预告从 5/8 提升至 6/8。第 28 行识别出集号后的 preview。第 27 行预告词前置，第 29 行预告与往期上线信息并列，两条仍误识别。

| 行号 | 预期                                                   | 优化前                                                              | 冻结版本                                                            |
| ---- | ------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1    | 《Even the Student Council Has Its Holes!》 E1         | 《Watch》 E1                                                        | 《Watch》 E1                                                        |
| 2    | 《Light It Red: All-Access with NC State Football》 E2 | 《Blood in the Bricks 🧱 Stream》 E2                                | 《Blood in the Bricks 🧱 Stream》 E2                                |
| 3    | 《ACT TING》 E3                                        | 回退                                                                | 回退                                                                |
| 4    | 《Moki Mates》 E1                                      | 《Moki Mates》 E1                                                   | 《Moki Mates》 E1                                                   |
| 5    | 《Check Your Potential》 E9                            | 《Check Your Potential》 E9                                         | 《Check Your Potential》 E9                                         |
| 6    | 《Weirdo-101》 E5                                      | 《Weirdo-101》 E5                                                   | 《Weirdo-101》 E5                                                   |
| 7    | 《The Story She Couldn’t Steal》 E5                    | 《The Story She Couldn’t Steal》 E5                                 | 《The Story She Couldn’t Steal》 E5                                 |
| 8    | 《A Morel Dilemma》 E3                                 | 回退                                                                | 回退                                                                |
| 9    | 《Mission Motherland》 E1                              | 《Mission Motherland starts here. 🇬🇭✨》 E1                         | 《Mission Motherland starts here. 🇬🇭✨》 E1                         |
| 10   | 《Michigan Made》 E2                                   | 《Michigan Made》 E2                                                | 《Michigan Made》 E2                                                |
| 11   | 《Stackbots》 E1                                       | 《Stackbots》 E1                                                    | 《Stackbots》 E1                                                    |
| 12   | 《Kamen Rider MY-TH》 E3                               | 《The journey continues🐭 Kamen Rider MY-TH》 E3                    | 《The journey continues🐭 Kamen Rider MY-TH》 E3                    |
| 13   | 《RETAKE》 E3                                          | 《Don’t miss the gripping》 E3                                      | 《Don’t miss the gripping》 E3                                      |
| 14   | 《Photosynthesis》 E1                                  | 《Photosynthesis]》 E1                                              | 《Photosynthesis]》 E1                                              |
| 15   | 《Graveyards of Arkham》 E1                            | 《Graveyards of Arkham》 E1                                         | 《Graveyards of Arkham》 E1                                         |
| 16   | 《Peridot vs. Puppy》 E2                               | 《Peridot vs》 E2                                                   | 《Peridot vs》 E2                                                   |
| 17   | 回退                                                   | 《already rewatching》 E3                                           | 《already rewatching》 E3                                           |
| 18   | 回退                                                   | 回退                                                                | 回退                                                                |
| 19   | 回退                                                   | 回退                                                                | 回退                                                                |
| 20   | 回退                                                   | 回退                                                                | 回退                                                                |
| 21   | 回退                                                   | 回退                                                                | 回退                                                                |
| 22   | 回退                                                   | 《Lumon doesn't simply demand productivity. It demands belief.》 E4 | 《Lumon doesn't simply demand productivity. It demands belief.》 E4 |
| 23   | 回退                                                   | 《day 73 ○◦ ̊. Dunia STUNS in》 E5                                   | 《day 73 ○◦ ̊. Dunia STUNS in》 E5                                   |
| 24   | 回退                                                   | 回退                                                                | 回退                                                                |
| 25   | 回退                                                   | 回退                                                                | 回退                                                                |
| 26   | 回退                                                   | 回退                                                                | 回退                                                                |
| 27   | 回退                                                   | 《Preview》 E4                                                      | 《Preview》 E4                                                      |
| 28   | 回退                                                   | 《projectXY》 E4                                                    | 回退                                                                |
| 29   | 回退                                                   | 《Irreplaceable》 E5                                                | 《Irreplaceable》 E5                                                |
| 30   | 回退                                                   | 回退                                                                | 回退                                                                |
| 31   | 回退                                                   | 回退                                                                | 回退                                                                |
| 32   | 回退                                                   | 回退                                                                | 回退                                                                |
