# X 英文剧名、反应视频与预告图评估

[上轮 32 条](../../data/holdout/x-decor.jsonl)中的 8 条错例用于本轮分析。冻结解析器和模型后，另从 X 公开镜像采集[新账号文案](../../data/holdout/x-accent.jsonl)，先确定摘录与标签，再分别运行两个版本。两批均未加入训练，首次盲测后未根据新样本调整代码。

| 样本                 | 优化前            | 优化后            | 正确率变化      | 误命名 | 漏识别 |
| -------------------- | ----------------- | ----------------- | --------------- | ------ | ------ |
| 上轮复测             | 24/32（75.00%）   | 32/32（100%）     | +25.00 个百分点 | 7 → 0  | 1 → 0  |
| 原独立集，含上轮复测 | 599/613（97.72%） | 607/613（99.02%） | +1.31 个百分点  | 10 → 3 | 4 → 3  |
| 新账号首次盲测       | 18/32（56.25%）   | 20/32（62.50%）   | +6.25 个百分点  | 10 → 8 | 4 → 4  |

按未取整分数计算百分点。使用 [matchesSample](../../scripts/samples.ts) 比对剧名、季号、起止集号和分段。两批均未标注单集副标题。错误的非空输出计入误命名，应提取却回退计入漏识别。表中行号对应 JSONL 文件，S 表示季号，E 表示集号。

## 上轮错例复测

[英文解析](../../../src/normalize/languages/en.ts)沿用原有标题字符检查，支持带重音的拉丁字母和连接符 &。集号前置时，若未加引号的标题以小写 the 和大写词开头，将 the 视为引导语。保留大写 The 和引号内的冠词。独立上线通知之后，通过下一句的主语和剧情介绍动词定位后置剧名。遇到未来发布谓语时停止向后查找，避免把预告片已上线理解为正片已上线。

[视频类别](../../../src/features/negative.ts)检查反应视频的对象和栏目名称，[上下文特征](../../../src/features/ngrams.ts)识别剧情评价，[发布判断](../../../src/features/release.ts)区分单独的预告图和正片上线后附带的预告图。阈值仍为 0.8。用 4780 条样本重新训练后，权重与优化前一致。

| 行号 | 预期                         | 优化前                                                            | 优化后                       |
| ---- | ---------------------------- | ----------------------------------------------------------------- | ---------------------------- |
| 5    | 《LA MESÍAS》 E3             | 《Enlightenment is here.》 E3                                     | 《LA MESÍAS》 E3             |
| 6    | 《Talder Virtual Season》 E4 | 《the Talder Virtual Season》 E4                                  | 《Talder Virtual Season》 E4 |
| 15   | 《SARI & PLOY》 E3           | 回退                                                              | 《SARI & PLOY》 E3           |
| 17   | 回退                         | 《Monarch: Legacy of Monsters》 E5                                | 回退                         |
| 19   | 回退                         | 《The Walking Dead: Dead City》 S3 E6                             | 回退                         |
| 22   | 回退                         | 《Jujutsu Kaisen》 S1 E18                                         | 回退                         |
| 25   | 回退                         | 《equilibrium is coming out this week that means the trailer》 E5 | 回退                         |
| 27   | 回退                         | 《TYBW FINAL PART》 E7                                            | 回退                         |

## 新账号首次盲测

从 TwStalker（30 条）和 Sotwe（2 条）选取 32 个账号，每个账号一条英文文案。对照已有标注检查账号、规范化正文和正例剧名。每条保留连续原文摘录、X 账号链接和镜像来源。镜像展示内容可能更新。新发布组未包含带重音字符的剧名，该项通过上轮第 5 行和[额外对照测试](../../../tests/languages/english-release.test.ts)验证。

| 行号  | 分类               | 优化前         | 优化后         |
| ----- | ------------------ | -------------- | -------------- |
| 1–16  | 已发布             | 9/16（56.25%） | 9/16（56.25%） |
| 17–24 | 反应视频与剧情评价 | 5/8（62.50%）  | 6/8（75.00%）  |
| 25–32 | 未来发布与预告     | 4/8（50.00%）  | 5/8（62.50%）  |

第 23 行的反应视频和第 26 行的官方预告图从误命名变为正确回退。没有新增错误，剩余 12 条。

- 第 1、2、10 行将播放指令、话题末尾句点或频道宣传语并入剧名。第 6、9、15、16 行漏识别，涉及跨句后置标题、前置上线说明和小写播放引导词。
- 第 17 行的 react to 表达和第 19 行集号之前的剧情评价仍被当作标题。
- 第 27–29 行的 preview、preview cuts 和预告附带播出日期仍被当作正片发布。

| 行号 | 预期                            | 优化前                                       | 优化后                                       |
| ---- | ------------------------------- | -------------------------------------------- | -------------------------------------------- |
| 1    | 《Crossroad Springs》 E3        | 《Stream》 E3                                | 《Stream》 E3                                |
| 2    | 《ReyMysterioVsTheDarkness》 E1 | 《ReyMysterioVsTheDarkness.》 E1             | 《ReyMysterioVsTheDarkness.》 E1             |
| 3    | 《Inside Pirate Football》 E1   | 《Inside Pirate Football》 E1                | 《Inside Pirate Football》 E1                |
| 4    | 《FOURSOME》 E1                 | 《FOURSOME》 E1                              | 《FOURSOME》 E1                              |
| 5    | 《SONIC CHAOS ADVENTURE》 E1    | 《SONIC CHAOS ADVENTURE》 E1                 | 《SONIC CHAOS ADVENTURE》 E1                 |
| 6    | 《Hard Money Hustlers》 E2      | 回退                                         | 回退                                         |
| 7    | 《ITWelcomeToDerry》 E1         | 《ITWelcomeToDerry》 E1                      | 《ITWelcomeToDerry》 E1                      |
| 8    | 《Komi Can't Communicate》 E9   | 《Komi Can't Communicate》 E9                | 《Komi Can't Communicate》 E9                |
| 9    | 《A Ferry Flight to Africa》 E1 | 回退                                         | 回退                                         |
| 10   | 《Her Game, Her Rules》 E1      | 《My YouTube channel is officially live》 E1 | 《My YouTube channel is officially live》 E1 |
| 11   | 《Hex's Hue》 E1                | 《Hex's Hue》 E1                             | 《Hex's Hue》 E1                             |
| 12   | 《FazbearAndFriends》 E2        | 《FazbearAndFriends》 E2                     | 《FazbearAndFriends》 E2                     |
| 13   | 《STIPE TRIES》 E5              | 《STIPE TRIES》 E5                           | 《STIPE TRIES》 E5                           |
| 14   | 《Lovely Kawaii Stars》 E3      | 《Lovely Kawaii Stars》 E3                   | 《Lovely Kawaii Stars》 E3                   |
| 15   | 《SCRATCH》 E5                  | 回退                                         | 回退                                         |
| 16   | 《The Chronicles of Bone》 E4   | 回退                                         | 回退                                         |
| 17   | 回退                            | 《I watch and react to》 E3                  | 《I watch and react to》 E3                  |
| 18   | 回退                            | 回退                                         | 回退                                         |
| 19   | 回退                            | 《Lanterns stumbles a bit in》 E4            | 《Lanterns stumbles a bit in》 E4            |
| 20   | 回退                            | 回退                                         | 回退                                         |
| 21   | 回退                            | 回退                                         | 回退                                         |
| 22   | 回退                            | 回退                                         | 回退                                         |
| 23   | 回退                            | 《Love on Hire》 E2                          | 回退                                         |
| 24   | 回退                            | 回退                                         | 回退                                         |
| 25   | 回退                            | 回退                                         | 回退                                         |
| 26   | 回退                            | 《Tokyo Revengers》 S4 E2                    | 回退                                         |
| 27   | 回退                            | 《BEERUS》 E3                                | 《BEERUS》 E3                                |
| 28   | 回退                            | 《"Black Clover " reveals》 S2 E3            | 《"Black Clover " reveals》 S2 E3            |
| 29   | 回退                            | 《KamenRiderMYTH》 E3                        | 《KamenRiderMYTH》 E3                        |
| 30   | 回退                            | 回退                                         | 回退                                         |
| 31   | 回退                            | 回退                                         | 回退                                         |
| 32   | 回退                            | 回退                                         | 回退                                         |

## 复核

运行 `pnpm run evaluate`，本轮合并独立集为 627/645（97.21%），训练集 905/905、回归集 479/479、测试集 106/106、诊断集 33/33。文件 SHA-256 如下。

- 优化前后模型权重 `435471af7f5a05ec7f343d8db59f4afe46b26ec76355d63fc2bb34820506b956`
- 新样本 `ad825c767352b67fb5afc9ae4e697c8b65692f25e48b6e25050c6b5261e30a21`
