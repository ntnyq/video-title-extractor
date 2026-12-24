# X 连载帖中的补看提示、制作日记与广告

本轮从 38 个新账号选取 54 条文案，含 AI 短剧、动画连载、宣传、制作记录和回复。X 直接搜索未取到可用正文，41 条来自 TwStalker，13 条来自 Sotwe。保留可见的广告、话题、置顶提示、链接和往期集数，解码 HTML 实体。镜像会合并换行、折叠链接或截短正文，未补写缺失内容。部分文案含成人内容。根据发布文字标注，未核验视频。

按账号和规范化正文对照历史数据排重。训练与留出按账号和剧名隔离。32 条标注剧名，22 条标注回退。明确提供全集时可省略集号，仅宣传新剧、缺少集号和全集依据时回退。按剧名、季号、起止集和分段严格匹配，未评分单集副标题。

| 分组                                          | 任务开始时 | 并行改动对照 | 本轮解析和特征配对照权重 | 重新训练 |
| --------------------------------------------- | ---------: | -----------: | -----------------------: | -------: |
| [训练](../../data/train/x-pinned.jsonl)       |      20/35 |        19/35 |                    34/35 |    35/35 |
| [回归](../../data/regression/x-pinned.jsonl)  |        6/6 |          6/6 |                      6/6 |      6/6 |
| [独立留出](../../data/holdout/x-pinned.jsonl) |      11/13 |        11/13 |                    11/13 |    11/13 |
| 合计                                          |      37/54 |        36/54 |                    51/54 |    52/54 |

首列使用任务开始时保存的源码和权重。标注后先评估再开发。对照保留工作区并行改动，去除本轮解析、特征和训练样本，使用 4614 条样本重训。最终训练加入 35 条真实文案和 60 条合成文案，共 4709 条。任务开始时的 467 条历史留出样本从 451 条正确变为 465 条正确，对照也为 465 条，本轮没有额外提升。

## 错例

- 训练第 15 行在第 4 话发布后引导从第 3 话补看。训练第 3 行附带下集制作进度。两条都保留当前集号。未注明用途的多个独立编号仍触发回退。
- 训练第 6 行的单集标题原先被当作唯一候选。修正剧名边界后置信度仍偏低，重训后识别为第 5 话。
- 独立留出正确率维持 84.62%。第 5 行漏掉了带完整观看入口的 MonStar，第 13 行将回复中的 I just posted 误作剧名。两条均未参与训练或调参。

## 逐条预测

行号对应各组 JSONL。账号链接指向镜像检索页，原账号见样本的 source 字段。

| 分组 | 行号 | 账号                                                                                                   | 标注                                 | 任务开始时                           | 最终模型                             |
| ---- | ---: | ------------------------------------------------------------------------------------------------------ | ------------------------------------ | ------------------------------------ | ------------------------------------ |
| 训练 |    1 | [kevin_cali_code](https://platform.twstalker.com/kevin_cali_code)                                      | 凜ちゃん日和 第2集                   | 凜ちゃん日和 第2集                   | 凜ちゃん日和 第2集                   |
| 训练 |    2 | [kevin_cali_code](https://platform.twstalker.com/kevin_cali_code)                                      | 凜ちゃん日和 第3集                   | 凜ちゃん日和 第3集                   | 凜ちゃん日和 第3集                   |
| 训练 |    3 | [pixta_next](https://mobile.twstalker.com/pixta_next)                                                  | 探偵部は事件を選べない 第2集         | 回退                                 | 探偵部は事件を選べない 第2集         |
| 训练 |    4 | [ryo05m](https://mobile.twstalker.com/pixta_next)                                                      | 無銘 -MUMEI- 第1集                   | 回退                                 | 無銘 -MUMEI- 第1集                   |
| 训练 |    5 | [o_syukniti](https://zen5d8e08.twstalker.com/o_syukniti)                                               | 黄金合体!コンバイン魂 第1集          | 回退                                 | 黄金合体!コンバイン魂 第1集          |
| 训练 |    6 | [genel_ai](https://mobile.twstalker.com/TapNow_AI)                                                     | デヴ上等 Prime 第5集                 | 回退                                 | デヴ上等 Prime 第5集                 |
| 训练 |    7 | [genel_ai](https://03-presentation.twstalker.com/user_monom)                                           | デヴ上等 Prime 第10集                | 次郎系より、濃い5日間だった。 第10集 | デヴ上等 Prime 第10集                |
| 训练 |    8 | [Yonohitomi](https://mobile.twstalker.com/Yonohitomi)                                                  | ターゲットはブルーバニー 第3集       | ターゲットはブルーバニー🐰 第3集     | ターゲットはブルーバニー 第3集       |
| 训练 |    9 | [jaynwabueze](https://workingww.twstalker.com/graphicsbysom)                                           | BOARDING 第4集                       | 回退                                 | BOARDING 第4集                       |
| 训练 |   10 | [dexter_koh](https://wew.twstalker.com/dexter_koh)                                                     | THE QUIET TRADE 第4集                | THE QUIET TRADE 第4集                | THE QUIET TRADE 第4集                |
| 训练 |   11 | [Abolfazl_chgu](https://twstalker.com/hashtag/%23BLDrama)                                              | The Mafia Boss Can’t Resist Me 第4集 | 回退                                 | The Mafia Boss Can’t Resist Me 第4集 |
| 训练 |   12 | [aco_makes](https://mobile.twstalker.com/armBIfKmQqH3g6s)                                              | あおぞら 第1集                       | あおぞら 第1集                       | あおぞら 第1集                       |
| 训练 |   13 | [yudajapandao](https://www6.twstalker.com/YUTA2046)                                                    | AMATO 第3集                          | AMATO 第3集                          | AMATO 第3集                          |
| 训练 |   14 | [amatoanime](https://www6.twstalker.com/YUTA2046)                                                      | AMATO 第3集                          | AMATO 第3集                          | AMATO 第3集                          |
| 训练 |   15 | [oshilabs](https://www6.twstalker.com/YUTA2046)                                                        | AMATO 第4集                          | 回退                                 | AMATO 第4集                          |
| 训练 |   16 | [amatoanime](https://www6.twstalker.com/YUTA2046)                                                      | AMATO 第4集                          | AMATO 第4集                          | AMATO 第4集                          |
| 训练 |   17 | [BrainZappersTV](https://www6.twstalker.com/basedlinkie)                                               | Mecha Mice 第1集                     | 回退                                 | Mecha Mice 第1集                     |
| 训练 |   18 | [BrainZappersTV](https://www6.twstalker.com/basedlinkie)                                               | MECHA MICE 第2集                     | MECHA MICE 第2集                     | MECHA MICE 第2集                     |
| 训练 |   19 | [DivyonAI](https://ww.twstalker.com/iamheadie)                                                         | invisible hours 第1集                | 回退                                 | invisible hours 第1集                |
| 训练 |   20 | [DivyonAI](https://remaja.twstalker.com/RAW1894)                                                       | invisible hours 第2集                | 回退                                 | invisible hours 第2集                |
| 训练 |   21 | [Martlaw](https://www.twstalker.com/Martlaw)                                                           | AEGIS 第2集                          | AEGIS 第2集                          | AEGIS 第2集                          |
| 训练 |   22 | [os_shim](https://www.sotwe.com/os_shim?lang=en)                                                       | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   23 | [kevin_cali_code](https://platform.twstalker.com/kevin_cali_code)                                      | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   24 | [yudalabs](https://ww.twstalker.com/yudacaptain)                                                       | 回退                                 | AIアニメ制作日記の第1弾は、 第5集    | 回退                                 |
| 训练 |   25 | [yudalabs](https://ww.twstalker.com/yudacaptain)                                                       | 回退                                 | AMATO制作日記 第5集                  | 回退                                 |
| 训练 |   26 | [heyibinance](https://mobile.twstalker.com/JacketTrey/status/2021483548772008023)                      | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   27 | [NTDChinese](https://mobile.twstalker.com/NTDChinese)                                                  | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   28 | [BTmabomOfficial](https://www.sotwe.com/hashtag/Bldrama?lang=en)                                       | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   29 | [StoryArcNetwork](https://www.sotwe.com/ohheyvoid)                                                     | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   30 | [streamisok99999](https://mobile.twstalker.com/streamisok99999)                                        | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   31 | [aco_makes](https://d46rckpsl2ks7laj5lfg.twstalker.com/aco_makes)                                      | 回退                                 | あおぞら 第4集                       | 回退                                 |
| 训练 |   32 | [Martlaw](https://www.twstalker.com/Martlaw)                                                           | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   33 | [Martlaw](https://www.twstalker.com/Martlaw)                                                           | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   34 | [Martlaw](https://www.twstalker.com/Martlaw)                                                           | 回退                                 | 回退                                 | 回退                                 |
| 训练 |   35 | [Gopakum74269448](https://www.sotwe.com/hashtag/%E6%BC%82%E4%BA%AE%E7%9A%84%E6%81%B6%E6%84%8F?lang=en) | 漂亮的恶意 第2集                     | 漂亮的恶意 第2集                     | 漂亮的恶意 第2集                     |
| 回归 |    1 | [manxiangji](https://ngntipkolamrenang.twstalker.com/sy520nl)                                          | 回退                                 | 回退                                 | 回退                                 |
| 回归 |    2 | [Mpianocos](https://ngntipkolamrenang.twstalker.com/sy520nl)                                           | 回退                                 | 回退                                 | 回退                                 |
| 回归 |    3 | [JDChaudhari6](https://www.sotwe.com/bottomMuslimtr)                                                   | 我能听见暴君的心声 第1–40集          | 我能听见暴君的心声 第1–40集          | 我能听见暴君的心声 第1–40集          |
| 回归 |    4 | [shuguodj](https://www.sotwe.com/memoalaa2asd)                                                         | 进击的巨屌 第2集                     | 进击的巨屌 第2集                     | 进击的巨屌 第2集                     |
| 回归 |    5 | [TroubleKid15](https://www.sotwe.com/hashtag/%E9%A3%9F%E8%89%B2%E5%81%87%E9%9D%A2)                     | 回退                                 | 回退                                 | 回退                                 |
| 回归 |    6 | [hongshudjgf](https://www.sotwe.com/hashtag/%E9%A3%9F%E8%89%B2%E5%81%87%E9%9D%A2)                      | 回退                                 | 回退                                 | 回退                                 |
| 验证 |    1 | [aivideo2026](https://ww.twstalker.com/hashtag/%23%E6%B9%AF%E3%81%AE%E8%8A%B1)                         | 温泉地学部、出発! 第5集              | 温泉地学部、出発! 第5集              | 温泉地学部、出発! 第5集              |
| 验证 |    2 | [ai_animer](https://03-presentation.twstalker.com/ai_animer)                                           | 東京妖怪大学物語 第1集               | 東京妖怪大学物語 第1集               | 東京妖怪大学物語 第1集               |
| 验证 |    3 | [saverodr](https://ww.twstalker.com/saverodr)                                                          | LYNX 第2集                           | LYNX 第2集                           | LYNX 第2集                           |
| 验证 |    4 | [saverodr](https://ww.twstalker.com/saverodr)                                                          | ALL STARS RACE 第1集                 | ALL STARS RACE 第1集                 | ALL STARS RACE 第1集                 |
| 验证 |    5 | [ohheyvoid](https://www.sotwe.com/ohheyvoid)                                                           | MonStar                              | 回退                                 | 回退                                 |
| 验证 |    6 | [TinychubsX](https://ngntipkolamrenang.twstalker.com/TinychubsX)                                       | THE PEE-PLE INDEPENDENCE 第2集       | THE PEE-PLE INDEPENDENCE 第2集       | THE PEE-PLE INDEPENDENCE 第2集       |
| 验证 |    7 | [TinychubsX](https://ngntipkolamrenang.twstalker.com/TinychubsX)                                       | THE PEE-PLE INDEPENDENCE 第3集       | THE PEE-PLE INDEPENDENCE 第3集       | THE PEE-PLE INDEPENDENCE 第3集       |
| 验证 |    8 | [TinychubsX](https://ngntipkolamrenang.twstalker.com/TinychubsX)                                       | THE PEE-PLE INDEPENDENCE 第1集       | THE PEE-PLE INDEPENDENCE 第1集       | THE PEE-PLE INDEPENDENCE 第1集       |
| 验证 |    9 | [StarverseAI](https://www.sotwe.com/StarverseAI?lang=en)                                               | 回退                                 | 回退                                 | 回退                                 |
| 验证 |   10 | [xiaohu](https://www.sotwe.com/qwfxshsjeuftubh?lang=en)                                                | 回退                                 | 回退                                 | 回退                                 |
| 验证 |   11 | [Damiddleground](https://www.sotwe.com/Damiddleground)                                                 | 回退                                 | 回退                                 | 回退                                 |
| 验证 |   12 | [Damiddleground](https://www.sotwe.com/Damiddleground)                                                 | 回退                                 | 回退                                 | 回退                                 |
| 验证 |   13 | [TinychubsX](https://ngntipkolamrenang.twstalker.com/TinychubsX)                                       | 回退                                 | I just posted 第3集                  | I just posted 第3集                  |
