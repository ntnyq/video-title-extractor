# X 英文发布、评分与预告评估

[上轮样本](../../data/holdout/x-cast.jsonl)以本轮开始时的 22 条正确为基线。上轮报告首次评分后，日文发布调整已修复第 24 行。其余 10 条错例参与本轮分析。[新样本](../../data/holdout/x-intro.jsonl)在冻结代码和权重后采集，先标注再评分。两批样本均未加入训练。

| 样本                           | 优化前            | 冻结版本          | 正确率变化      | 误命名  | 漏识别 |
| ------------------------------ | ----------------- | ----------------- | --------------- | ------- | ------ |
| 上轮复测                       | 22/32（68.75%）   | 32/32（100%）     | +31.25 个百分点 | 7 → 0   | 3 → 0  |
| 本轮开始时的独立集，含上轮复测 | 451/467（96.57%） | 465/467（99.57%） | +3.00 个百分点  | 11 → 1  | 5 → 1  |
| 新账号首次盲测                 | 10/32（31.25%）   | 16/32（50.00%）   | +18.75 个百分点 | 16 → 11 | 6 → 5  |

使用 [matchesSample](../../scripts/samples.ts) 比对剧名、季号、起止集号与分段。两批均未标注单集副标题。错误的非空输出计入误命名，应提取却回退计入漏识别。表中的行号对应 JSONL 文件，S 表示季号，E 表示集号。

## 上轮错例复测

[英文解析](../../../src/normalize/languages/en.ts)利用成对引号、句界和已有集号位置切分标题，保留词内撇号，把逗号前的 S2 解析为季号。[上下文特征](../../../src/features/ngrams.ts)利用集号后相邻词区分已发布、评分和未来通知，[训练脚本](../../scripts/program.ts)提供对照样本。日文发布补充话题标签与相邻两集的判断。置信度阈值保持 0.8。

| 行号 | 预期                        | 优化前                                         | 冻结版本                    |
| ---- | --------------------------- | ---------------------------------------------- | --------------------------- |
| 1    | 《BLACK CLOVER》 S2 E1      | 《BLACK CLOVER'》 S2 E1                        | 《BLACK CLOVER》 S2 E1      |
| 2    | 《Kandyland》 E1            | 回退                                           | 《Kandyland》 E1            |
| 5    | 《Knights of Guinevere》 E2 | 《She's awake. Knights of Guinevere》 E2       | 《Knights of Guinevere》 E2 |
| 6    | 《Dark Matter》 S2 E5       | 《Dark Matter S2》 E5                          | 《Dark Matter》 S2 E5       |
| 9    | 回退                        | 《The drop》 S1 E4                             | 回退                        |
| 11   | 回退                        | 《Saga of Tanya the Evil》 S2 E1               | 回退                        |
| 12   | 回退                        | 《Wistoria: Wand and Sword》 S2 E4             | 回退                        |
| 13   | 回退                        | 《New Episode Alert 🚨 Jenifa’s Diary》 S25 E8 | 回退                        |
| 26   | 《ドラマスピナーベイト》 E8 | 回退                                           | 《ドラマスピナーベイト》 E8 |
| 32   | 《Life 線上の僕ら》 E1-2    | 回退                                           | 《Life 線上の僕ら》 E1-2    |

## 新账号首次盲测

从 X 公开镜像 TwStalker（26 条）和 Sotwe（6 条）选取英文文案，每个账号一条。按已有样本的账号、规范化正文及正例剧名去重。每行保留账号链接和镜像来源。输入为连续原文摘录，镜像页可能随时间更新。已发布且邀请观众打分的文案仍算发布，纯评分、观后感和未来播出安排均应回退。

| 行号  | 分类       | 优化前         | 冻结版本       |
| ----- | ---------- | -------------- | -------------- |
| 1–14  | 发布       | 5/14（35.71%） | 6/14（42.86%） |
| 15–23 | 评分与评论 | 1/9（11.11%）  | 4/9（44.44%）  |
| 24–32 | 未来通知   | 4/9（44.44%）  | 6/9（66.67%）  |

首次盲测新增正确 6 条，没有新增错误。第 15–18 行 IMDb 评分全部回退，第 19–23 行剧评和观后感仍误命名。未来通知中第 26、29、31 行涉及本周、月份和仅给出今晚时间的表达。发布中第 1、3、5、9、10 行漏识别，涉及引导语、集号前置和分隔符。第 8 行保留了装饰符，第 12、13 行丢失冒号前的剧名。

| 行号 | 预期                                   | 优化前                                                  | 冻结版本                                 |
| ---- | -------------------------------------- | ------------------------------------------------------- | ---------------------------------------- |
| 1    | 《FAF》 S2 E6                          | 回退                                                    | 回退                                     |
| 2    | 《From》 S4 E6                         | 回退                                                    | 《From》 S4 E6                           |
| 3    | 《Narumi's Week at Work》 E2           | 回退                                                    | 回退                                     |
| 4    | 《Yein》 E1                            | 《Yein》 E1                                             | 《Yein》 E1                              |
| 5    | 《THE TRUE HEIR》 E1                   | 回退                                                    | 回退                                     |
| 6    | 《THE Uprijon》 E1                     | 《THE Uprijon》 E1                                      | 《THE Uprijon》 E1                       |
| 7    | 《TGCF AUDIO DRAMA》 S4 E5             | 《TGCF AUDIO DRAMA》 S4 E5                              | 《TGCF AUDIO DRAMA》 S4 E5               |
| 8    | 《KURATA CHRONICLES》 S1 E5            | 《KURATA CHRONICLES 🪐》 S1 E5                          | 《KURATA CHRONICLES 🪐》 S1 E5           |
| 9    | 《Outside》 E1                         | 回退                                                    | 回退                                     |
| 10   | 《The Elusive Samurai》 S2 E1          | 回退                                                    | 回退                                     |
| 11   | 《My Girlfriend's Friend》 E1          | 《My Girlfriend's Friend》 E1                           | 《My Girlfriend's Friend》 E1            |
| 12   | 《Hanna: Futile Resistance》 E3        | 《Futile Resistance》 E3                                | 《Futile Resistance》 E3                 |
| 13   | 《Countdown to Avengers: Doomsday》 E3 | 《Doomsday》 E3                                         | 《Doomsday》 E3                          |
| 14   | 《Edge of the Forgotten》 E6           | 《Edge of the Forgotten》 E6                            | 《Edge of the Forgotten》 E6             |
| 15   | 回退                                   | 《Jujutsu Kaisen》 S3 E12                               | 回退                                     |
| 16   | 回退                                   | 《Clevatess》 S2 E11                                    | 回退                                     |
| 17   | 回退                                   | 《Black Clover》 S2 E2                                  | 回退                                     |
| 18   | 回退                                   | 回退                                                    | 回退                                     |
| 19   | 回退                                   | 《LineOfFire》 S1 E2                                    | 《LineOfFire》 S1 E2                     |
| 20   | 回退                                   | 《Lanterns》 S1 E3                                      | 《Lanterns》 S1 E3                       |
| 21   | 回退                                   | 《AvatarTheLastAirbender》 S1 E3                        | 《AvatarTheLastAirbender》 S1 E3         |
| 22   | 回退                                   | 《Severance》 S2 E3                                     | 《Severance》 S2 E3                      |
| 23   | 回退                                   | 《Yesterday I cried after seeing》 S1 E5                | 《Yesterday I cried after seeing》 S1 E5 |
| 24   | 回退                                   | 回退                                                    | 回退                                     |
| 25   | 回退                                   | 《Craig Morgan All Access Outdoors” is back and》 S1 E2 | 回退                                     |
| 26   | 回退                                   | 《TheBoys》 E7                                          | 《TheBoys》 E7                           |
| 27   | 回退                                   | 回退                                                    | 回退                                     |
| 28   | 回退                                   | 回退                                                    | 回退                                     |
| 29   | 回退                                   | 《DEMVAMPS》 E1                                         | 《DEMVAMPS》 E1                          |
| 30   | 回退                                   | 回退                                                    | 回退                                     |
| 31   | 回退                                   | 《Two Guys Garage》 S2 E3                               | 《Two Guys Garage》 S2 E3                |
| 32   | 回退                                   | 《Genuinely forgot that KoG》 E2                        | 回退                                     |

## 版本记录

首次评分使用以下 SHA-256 标识的文件。采集期间工作区另有训练集和解析器更新，表格保留冻结版本结果。运行 `pnpm run evaluate` 可评估当前工作区。

- 优化前权重 `fb985db83b1db7a7a801d63db946428fe0f2eb21ce498daf51250932c7ce23a4`
- 冻结权重 `bb7da65db2ea0bf9566571962c84c73e4c4b12a88a6a4b8bfc4d42783d364448`
- 新样本 `07b7c15570086a376de4ab526290756a0f151475312e66826a0e068efb1b01ec`
