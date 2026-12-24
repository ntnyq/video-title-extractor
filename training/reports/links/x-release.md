# 发布文案与往期链接评估

本轮通过 Sotwe 和 TwStalker 的公开镜像分别采集 264 条和 12 条 X 文案。共 133 个账号、276 条不同正文，按账号和正文与已有样本排重。每行的 source 为 X 账号，mirror 为采集页面。保留可见的推广信息、话题、链接和往期说明。镜像有时合并换行、缩短链接或截断原文，缺少单帖编号，未核对视频。部分账号发布成人内容。

202 条带 HTTP 链接，43 条包含主页、下载、订阅、跳转或会员群等推广词。训练集第 15 行保留未上线的第二集和第一集跳转链接。回归集第 94 行保留第二季发布和附赠第一季全集的说明。明确带往期编号的帖子较少，另外用单元测试覆盖相关写法。

按可见文案标注 206 条发布和 70 条回退。中文译名单独列出时优先采用中文，韩文标题后给出英文译名时采用前面的韩文。编号范围须连续，未上线、只有更新进度、混合多个不连续集号、预告和片段均回退。比较 NFKC 规范化的剧名、季、起止集和分段，未标注副标题。

## 测量结果

| 文件                                                   | 账号 |    原版 | 新解析器与原权重 | 新解析器与重训权重 |
| ------------------------------------------------------ | ---: | ------: | ---------------: | -----------------: |
| [训练](../../data/train/x-release.jsonl)               |   40 |   83/97 |            96/97 |              97/97 |
| [回归](../../data/regression/x-release.jsonl)          |   75 | 104/151 |          151/151 |            151/151 |
| [最后一批留出复测](../../data/holdout/x-release.jsonl) |   18 |   25/28 |            28/28 |              28/28 |
| 合计                                                   |  133 | 212/276 |          275/276 |            276/276 |

原版为提交 `fa5ba09` 的解析器与权重，共 17 条误命名、47 条漏识别。分批先标注再测原版。首批 165 条经复核调整了漏标的季号、范围及进度信息，修正后重新测量基线为 146/165。最初留出的 40 条在首次修正前后均为 36/40，查看错误后并入回归集。此后追加的 28、36、19 条分别涉及双语标题、外文 EP 编号和编号在前的宣传帖，均用于调试。存在同账号连发或多账号使用相似模板的情况。

最后 28 条按账号和已标注剧名与训练集隔离，含 17 条发布和 11 条回退。首次盲测原版和当时重训版均为 **25/28（89.29%）**。第 15 行的斜线副标题、第 19 和 20 行的推广标签导致漏识别。检查错误后更新解析器，复测为 28/28。该组没有用于拟合权重。表中最终成绩均为已知样本复测。

默认训练使用 411 条人工标注和 520 条合成样本，新增的 40 条合成样本对比已上线与等待上线。固定新解析器，沿用旧权重只错训练集第 16 行。加入合成对照再拟合，排除本轮 97 条真实训练文案也得到 276/276。本轮数据中，主要收益来自候选解析和发布状态判断。

运行 `pnpm run train` 和 `pnpm run evaluate`。后者对当前解析器比较各组权重，按目录汇总，表中的“排除 x-release”保留合成对照样本。以下命令单独复现本批旧版、新解析器与旧权重、当前模型的正确数。

```sh
snapshot=$(mktemp -d)
git archive fa5ba09 src | tar -x -C "$snapshot"
BASE="$snapshot" node --input-type=module <<'JS'
import { extractVideoTitle } from './src/index.ts'
import { predict } from './src/model/predict.ts'
import { matchesSample, readSamples } from './training/scripts/samples.ts'
const old = await import(process.env.BASE + '/src/index.ts')
const { default: weights } = await import(process.env.BASE + '/src/weights.json', { with: { type: 'json' } })
for (const group of ['train', 'regression', 'holdout']) {
  const rows = readSamples('training/data/' + group + '/x-release.jsonl')
  const count = fn => rows.filter(row => matchesSample(row, fn(row))).length
  console.log(group, rows.length, count(old.extractVideoTitle),
    count(row => predict(row, { weights })), count(extractVideoTitle))
}
JS
```

## 旧版错误记录

行号指向各组原始标注。最终复测均匹配人工标注。

| 位置                                                         | 人工标注                                | 原版输出                              | 修正解析后沿用旧权重                    |
| ------------------------------------------------------------ | --------------------------------------- | ------------------------------------- | --------------------------------------- |
| [train 6](../../data/train/x-release.jsonl#L6)               | 回退                                    | 她开始配合（无集号）                  | 回退                                    |
| [train 16](../../data/train/x-release.jsonl#L16)             | 回退                                    | 绝地求屌 第1集                        | 绝地求屌 第1集                          |
| [train 31](../../data/train/x-release.jsonl#L31)             | 从地狱归来的少年 第1–20集               | 回退                                  | 从地狱归来的少年 第1–20集               |
| [train 34](../../data/train/x-release.jsonl#L34)             | 温暖的牢笼 第12集                       | 温暖的牢笼（无集号）                  | 温暖的牢笼 第12集                       |
| [train 37](../../data/train/x-release.jsonl#L37)             | 回退                                    | 温暖的牢笼（无集号）                  | 回退                                    |
| [train 43](../../data/train/x-release.jsonl#L43)             | 回退                                    | 温暖的牢笼（无集号）                  | 回退                                    |
| [train 44](../../data/train/x-release.jsonl#L44)             | 温暖的牢笼（无集号）                    | 回退                                  | 温暖的牢笼（无集号）                    |
| [train 51](../../data/train/x-release.jsonl#L51)             | 温暖的牢笼 第12集                       | 回退                                  | 温暖的牢笼 第12集                       |
| [train 61](../../data/train/x-release.jsonl#L61)             | 回退                                    | 玻璃房子（无集号）                    | 回退                                    |
| [train 77](../../data/train/x-release.jsonl#L77)             | 镜外（无集号）                          | 回退                                  | 镜外（无集号）                          |
| [train 87](../../data/train/x-release.jsonl#L87)             | 第十七个夏天 第58集                     | 回退                                  | 第十七个夏天 第58集                     |
| [train 90](../../data/train/x-release.jsonl#L90)             | 穿成男王妃,在线求逃跑计划 第24集        | 穿成男王妃,在线求逃跑计划（无集号）   | 穿成男王妃,在线求逃跑计划 第24集        |
| [train 91](../../data/train/x-release.jsonl#L91)             | 我说我爱你 第9集                        | 回退                                  | 我说我爱你 第9集                        |
| [train 96](../../data/train/x-release.jsonl#L96)             | 妈妈陪儿子高考（无集号）                | 回退                                  | 妈妈陪儿子高考（无集号）                |
| [regression 3](../../data/regression/x-release.jsonl#L3)     | 我收养了白月光的女儿 第1集              | 回退                                  | 我收养了白月光的女儿 第1集              |
| [regression 49](../../data/regression/x-release.jsonl#L49)   | 余烬（无集号）                          | 回退                                  | 余烬（无集号）                          |
| [regression 54](../../data/regression/x-release.jsonl#L54)   | 娘化三国志 第8集                        | 回退                                  | 娘化三国志 第8集                        |
| [regression 56](../../data/regression/x-release.jsonl#L56)   | 娘化三国志 第4集                        | 回退                                  | 娘化三国志 第4集                        |
| [regression 62](../../data/regression/x-release.jsonl#L62)   | 回退                                    | 夫君求你别演了（无集号）              | 回退                                    |
| [regression 82](../../data/regression/x-release.jsonl#L82)   | 我爱你直到生命尽头（无集号）            | 回退                                  | 我爱你直到生命尽头（无集号）            |
| [regression 83](../../data/regression/x-release.jsonl#L83)   | 死对头心声不太对劲（无集号）            | 回退                                  | 死对头心声不太对劲（无集号）            |
| [regression 85](../../data/regression/x-release.jsonl#L85)   | An Ordinary Love 第6集                  | 回退                                  | An Ordinary Love 第6集                  |
| [regression 86](../../data/regression/x-release.jsonl#L86)   | Lingering Summer 第1集                  | 回退                                  | Lingering Summer 第1集                  |
| [regression 88](../../data/regression/x-release.jsonl#L88)   | 四人游（无集号）                        | 回退                                  | 四人游（无集号）                        |
| [regression 90](../../data/regression/x-release.jsonl#L90)   | 被迫女装,把富豪家少爷骗到手了（无集号） | 回退                                  | 被迫女装,把富豪家少爷骗到手了（无集号） |
| [regression 94](../../data/regression/x-release.jsonl#L94)   | 陆少的专属男友 第2季 第2集              | 回退                                  | 陆少的专属男友 第2季 第2集              |
| [regression 96](../../data/regression/x-release.jsonl#L96)   | 棣萼 第9集                              | 回退                                  | 棣萼 第9集                              |
| [regression 97](../../data/regression/x-release.jsonl#L97)   | The Edge of Dreams 第2集                | AI BL Drama] The Edge of Dreams 第2集 | The Edge of Dreams 第2集                |
| [regression 98](../../data/regression/x-release.jsonl#L98)   | The Edge of Dreams 第2集                | AI BL Drama] The Edge of Dreams 第2集 | The Edge of Dreams 第2集                |
| [regression 99](../../data/regression/x-release.jsonl#L99)   | OFF TARGET 第2集                        | AI BL DRAMA — [ OFF TARGET ] 第2集    | OFF TARGET 第2集                        |
| [regression 100](../../data/regression/x-release.jsonl#L100) | OFF TARGET 第1集                        | AI BL DRAMA — [ OFF TARGET ] 第1集    | OFF TARGET 第1集                        |
| [regression 101](../../data/regression/x-release.jsonl#L101) | 헤어졌는데 옆집입니다 第6集             | 回退                                  | 헤어졌는데 옆집입니다 第6集             |
| [regression 102](../../data/regression/x-release.jsonl#L102) | 헤어졌는데 옆집입니다 第5集             | 回退                                  | 헤어졌는데 옆집입니다 第5集             |
| [regression 103](../../data/regression/x-release.jsonl#L103) | 헤어졌는데 옆집입니다 第3集             | 回退                                  | 헤어졌는데 옆집입니다 第3集             |
| [regression 104](../../data/regression/x-release.jsonl#L104) | 헤어졌는데 옆집입니다 第2集             | 回退                                  | 헤어졌는데 옆집입니다 第2集             |
| [regression 105](../../data/regression/x-release.jsonl#L105) | 헤어졌는데 옆집입니다 第4集             | 回退                                  | 헤어졌는데 옆집입니다 第4集             |
| [regression 106](../../data/regression/x-release.jsonl#L106) | Log in to Us 第3集                      | Log in to Us〉 ✨ 第3集               | Log in to Us 第3集                      |
| [regression 107](../../data/regression/x-release.jsonl#L107) | 푸른곰의 사생활 第14集                  | 푸른곰의 사생활〉 第14集              | 푸른곰의 사생활 第14集                  |
| [regression 111](../../data/regression/x-release.jsonl#L111) | 失忆后我被竹马病娇XX了 第8集            | 失忆后我被竹马病娇XX了（无集号）      | 失忆后我被竹马病娇XX了 第8集            |
| [regression 112](../../data/regression/x-release.jsonl#L112) | 失忆后我被竹马病娇XX了 第8集            | 失忆后我被竹马病娇XX了（无集号）      | 失忆后我被竹马病娇XX了 第8集            |
| [regression 114](../../data/regression/x-release.jsonl#L114) | 이세계 알바생 마왕님 第6集              | 回退                                  | 이세계 알바생 마왕님 第6集              |
| [regression 115](../../data/regression/x-release.jsonl#L115) | 이세계 알바생 마왕님 第5集              | 回退                                  | 이세계 알바생 마왕님 第5集              |
| [regression 133](../../data/regression/x-release.jsonl#L133) | 극혐하던 상사에게 빠져버렸다 第4集      | 回退                                  | 극혐하던 상사에게 빠져버렸다 第4集      |
| [regression 134](../../data/regression/x-release.jsonl#L134) | 극혐하던 상사에게 빠져버렸다 第3集      | 回退                                  | 극혐하던 상사에게 빠져버렸다 第3集      |
| [regression 135](../../data/regression/x-release.jsonl#L135) | 극혐하던 상사에게 빠져버렸다 第2集      | 回退                                  | 극혐하던 상사에게 빠져버렸다 第2集      |
| [regression 136](../../data/regression/x-release.jsonl#L136) | 극혐하던 상사에게 빠져버렸다 第1集      | 回退                                  | 극혐하던 상사에게 빠져버렸다 第1集      |
| [regression 137](../../data/regression/x-release.jsonl#L137) | MATCH-OR 第7集                          | 回退                                  | MATCH-OR 第7集                          |
| [regression 138](../../data/regression/x-release.jsonl#L138) | 매치올 第7集                            | 回退                                  | 매치올 第7集                            |
| [regression 139](../../data/regression/x-release.jsonl#L139) | MATCH-OR 第6集                          | 回退                                  | MATCH-OR 第6集                          |
| [regression 140](../../data/regression/x-release.jsonl#L140) | 매치올 第6集                            | 回退                                  | 매치올 第6集                            |
| [regression 141](../../data/regression/x-release.jsonl#L141) | MATCH-OR 第5集                          | 回退                                  | MATCH-OR 第5集                          |
| [regression 142](../../data/regression/x-release.jsonl#L142) | 매치올 第5集                            | 回退                                  | 매치올 第5集                            |
| [regression 143](../../data/regression/x-release.jsonl#L143) | MATCH-OR 第4集                          | 回退                                  | MATCH-OR 第4集                          |
| [regression 144](../../data/regression/x-release.jsonl#L144) | 매치올 第4集                            | 回退                                  | 매치올 第4集                            |
| [regression 145](../../data/regression/x-release.jsonl#L145) | MATCH-OR 第3集                          | 回退                                  | MATCH-OR 第3集                          |
| [regression 146](../../data/regression/x-release.jsonl#L146) | 매치올 第3集                            | 回退                                  | 매치올 第3集                            |
| [regression 147](../../data/regression/x-release.jsonl#L147) | MATCH-OR 第2集                          | 回退                                  | MATCH-OR 第2集                          |
| [regression 148](../../data/regression/x-release.jsonl#L148) | 매치올 第2集                            | 回退                                  | 매치올 第2集                            |
| [regression 149](../../data/regression/x-release.jsonl#L149) | 매치올 第1集                            | 回退                                  | 매치올 第1集                            |
| [regression 150](../../data/regression/x-release.jsonl#L150) | 回退                                    | 꽃은 이름 없이 피고 第1集             | 回退                                    |
| [regression 151](../../data/regression/x-release.jsonl#L151) | 血阶不跪（无集号）                      | 回退                                  | 血阶不跪（无集号）                      |
| [holdout 15](../../data/holdout/x-release.jsonl#L15)         | 月拥便枕欲凉梦 第7–8集                  | 回退                                  | 月拥便枕欲凉梦 第7–8集                  |
| [holdout 19](../../data/holdout/x-release.jsonl#L19)         | 铁血宣府卒 第4季（无集号）              | 回退                                  | 铁血宣府卒 第4季（无集号）              |
| [holdout 20](../../data/holdout/x-release.jsonl#L20)         | 铁血宣府卒 第4季（无集号）              | 回退                                  | 铁血宣府卒 第4季（无集号）              |
