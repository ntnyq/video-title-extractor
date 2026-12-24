/**
 * Number of space-separated fields to check for divided reactions after an episode number.
 */
export const REVIEW_CONTEXT_WORD_LIMIT = 4

/**
 * Explicit episode release announcements.
 */
export const RE_EPISODE_RELEASE = /第.{1,5}集(?:已经|现在也已经|昨天)?上线/

/**
 * Community or plot discussion phrases in release posts.
 */
export const RE_DISCUSSION_CONTEXT = /(?:社群|剧情|反复)讨论/g

/**
 * Keywords for other video categories such as tutorials and news.
 */
export const RE_OTHER_VIDEO_CATEGORY =
  /教程|课程|教学|讲座|新闻|播客|纪录片|测评|复盘|攻略|访谈|综艺|解读|制作过程/

/**
 * Review or recommendation phrases common in unquoted titles.
 */
export const RE_COMMENT_IN_SERIES_NAME =
  /^谁懂$|请看|今天|终于|更新|(?:看到|看了)$|^看到|看完|期待|来了|这是|求片名|有没有|求资源|大家|分享|好看|推荐/

/**
 * Keywords for requests, discussions, and other non-release posts.
 */
export const RE_AUDIENCE_COMMENT =
  /◆才\d+集就|还没看◆|居然还没看|求资源|哪里看|求片名|谁有|讨论|观后感|看过吗|看到完整版|杀青|赞助|求更新/

/**
 * Progress updates reporting the latest episode available.
 */
export const RE_UPDATE_PROGRESS =
  /(?:更新|更)(?:至|到)?\s*\d+\s*集|更(?:至|到)\s*\d+\s*\+|◆\s*\d+\+(?=[,。\s]|$)/

/**
 * Requests for a title or the next release.
 */
export const RE_TITLE_OR_UPDATE_REQUEST =
  /征集.{0,6}(?:剧名|名称)|在等第|快抬上来|求定名|帮忙起名|起个名字/

/**
 * Pointers to earlier episodes in comments or profiles.
 */
export const RE_PREVIOUS_EPISODES_LOCATION =
  /(?:主页|置顶|评论区)(?:可看|观看|补看)前\s*[\d一二三四五六七八九十百零两]+\s*集|前\s*[\d一二三四五六七八九十百零两]+\s*集\s*(?:完整版|合集)?\s*(?:在|见|请看)\s*(?:下方|上方|评论区|主页|置顶)/g

/**
 * Episode references inviting viewers to choose the plot.
 */
export const RE_EPISODE_POLL = /第[\d一二三四五六七八九十百零两]+集由你决定/g

/**
 * The phrase `这一集` refers to the current episode.
 */
export const RE_THIS_EPISODE = /这一集/g

/**
 * Daily or weekly episode counts.
 */
export const RE_UPDATE_SCHEDULE =
  /每[天日周]更新\s*[\d一二三四五六七八九十两]+集/g

/**
 * Total counts of prior episodes in schedules and episode summaries.
 */
export const RE_PREVIOUS_EPISODE_COUNT =
  /(?:放送前[\d一二三四五六七八九十百零两]+集|前[\d一二三四五六七八九十百零两]+集(?=每集|分别|各自))/g

/**
 * Relative references to adjacent episodes or per-episode quantities.
 */
export const RE_RELATIVE_EPISODE =
  /(?:上|下|每|再|又|只能出|能力出)一集|(?<![第十百])一集(?=下来|需要|成本)/g

/**
 * Episode mentions in comments on plot, views, or production progress.
 */
export const RE_EPISODE_COMMENT =
  /第[\d一二三四五六七八九十百零两]+集(?=还写吗|破了.{0,8}播放|的反转|看完以为)/g

/**
 * Chinese episode numbers and ranges marked as earlier episodes or recaps.
 */
export const RE_PREVIOUS_EPISODES =
  /(?:往期|回顾|补看|回看|上集|前情)(?:链接|合集|回顾)?\s*:?\s*第?[\d一二三四五六七八九十百零两]+(?:集?\s*[-~至到]\s*第?[\d一二三四五六七八九十百零两]+)?集(?=\s*(?:在|见|请|链接|[:：]|$))/g

/**
 * EP numbers and ranges marked as earlier episodes or recaps.
 */
export const RE_PREVIOUS_EP_CODES =
  /(?:往期|回顾|上集)(?:链接|合集)?\s*:?\s*EP\s*\d+(?:[-~–]\d+)?(?=\s|$|[:：])/gi

/**
 * Separators for season lists and ranges.
 */
export const SEASON_JOINERS = new Set([
  '',
  '・',
  '&',
  'と',
  '、',
  ',',
  '-',
  '~',
  '〜',
  'から',
  'and',
  'to',
])

/**
 * Source links in Korean comments where the episode belongs to another video.
 */
export const RE_KOREAN_REVIEW_LINK =
  /(?:정보[·\s]*감상|시청\s*후기|감상평)[^◆]{0,120}\bep(?:isode|\.)?\s*\d+[^◆]{0,80}출처\s*:/iu

/**
 * Match idioms, update counts, and plot descriptions that resemble numbered episodes.
 */
export const RE_NON_RELEASE_EPISODE_PHRASE =
  /(?:上|下|这|头)一回|一集一集|更啦\d+集|两回事|活不过[\d一二三四五六七八九十百零两]+集/g

/**
 * Match references to the latest release or a full episode without an ordinal.
 */
export const RE_CURRENT_EPISODE_DESCRIPTION =
  /最新一集(?=已上线|已上線)|(?<=满满|滿滿)的一集|的一集(?=[。!?])/gu

/**
 * Match the total episode count after a complete-series label.
 */
export const RE_COMPLETE_SERIES_COUNT = /全集\s*\d+集/gu

/**
 * Match references to two episodes or requests for a comment to unlock the full version.
 */
export const RE_GENERIC_EPISODE_REFERENCE =
  /这两集|這兩集|想看完整版的?评论区扣\d+/gu

/**
 * Match an English episode listing with a platform and weekday.
 */
export const RE_PLATFORM_SCHEDULE =
  /\bEpisode \d+ on [A-Z][A-Za-z ]{1,32},? (?:from )?(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gu

/**
 * Match advance notices for another episode in the release text.
 */
export const RE_UPCOMING_EPISODE =
  /Watch out for episode \d+\b|Episode \d+ is coming\b/giu

/**
 * Phrases that identify reaction videos after masking series titles.
 */
export const REACTION_VIDEO_PHRASES: readonly string[] = [
  'reaction to episode ',
  'reacting to episode ',
  'react to episode ',
  'react to ep ',
  'reaction to ep ',
  'anime reaction',
  'episode reaction',
  'reaction video',
]

/**
 * Commentary immediately following an episode number.
 */
export const PLOT_REVIEW_PREFIXES: readonly string[] = [
  'reveals why ',
  'reveals how ',
  'reveals what ',
  'rewatch ',
  '’s ending ',
  "'s ending ",
]

/**
 * Evaluations that precede “in episode” in a review.
 */
export const EPISODE_ASSESSMENT_PHRASES: readonly string[] = [
  ' stuns',
  ' stumbles',
  ' falls short',
  ' disappoints',
  ' loses momentum',
  ' hits its stride',
]

/**
 * Phrases that introduce the episode as the subject of a review.
 */
const REVIEW_PHRASES: readonly string[] = [
  'rewatched',
  'rewatching',
  'appreciation for',
  'the beauty of',
  'the problem with',
  'my thoughts on',
]

/**
 * Parts of an episode discussed in a review.
 */
const REVIEW_TOPICS: readonly string[] = [
  'ending',
  'opening',
  'final scene',
  'plot twist',
]

/**
 * Determiners that introduce a review topic before “of”.
 */
const REVIEW_DETERMINERS: readonly string[] = ['the', 'that', 'this']

/**
 * Include a leading space to match whole words, including at the start of a padded subject.
 */
export const REVIEW_SUBJECT_SUFFIXES: readonly string[] = [
  ...REVIEW_PHRASES.map(phrase => ` ${phrase}`),
  ...REVIEW_TOPICS.flatMap(topic =>
    REVIEW_DETERMINERS.map(article => ` ${article} ${topic} of`),
  ),
]

/**
 * Require a link immediately after the full video label and link icon.
 */
export const RE_FULL_VIDEO_LINK = /全片\s*🔗\s*https?:\/\//iu

/**
 * Match a masked short drama title followed only by tags.
 */
export const RE_TAGGED_SHORT_DRAMA =
  /^[\p{Script=Han}]{0,8}小短剧◆(?: +#[^ ]+)+$/u

/**
 * Match a completion notice or a finale directly after a masked title.
 */
export const RE_COMPLETION_NOTICE = /(?<!未|尚未)完结|◆\s*大[结結]局(?=\s|$)/u

/**
 * Detect a link in the original post before URL removal.
 */
export const RE_HTTP_LINK = /https?:\/\//iu

/**
 * Match title requests, recommendations and reviews in Chinese.
 */
export const RE_TITLE_DISCUSSION = /求剧名|求片名|安利|推荐|影评|观后感/u

/**
 * Match an availability announcement after an episode marker.
 */
export const RE_ONLINE_RELEASE_SUFFIX =
  /^\s*,?\s*(?:正式|已经|已)?(?:全面)?上线/

/**
 * Match wording that promises future availability.
 */
export const RE_FUTURE_AVAILABILITY = /^开始(?:会|将)有/

/**
 * Match free viewing or trial access after a number.
 */
export const RE_FREE_VIEWING_SUFFIX = /^\s*免费(?:观看|试看|开放)/

/**
 * Match a consecutive broadcast notice.
 */
export const RE_CONTINUOUS_BROADCAST = /^\s*连播/

/**
 * Remove group invitations before checking for audience discussion.
 */
export const RE_DISCUSSION_GROUP_LABEL = /讨论群\s*:/g

/**
 * Detect episode units, archive references and full video requests.
 */
export const RE_EPISODE_REFERENCE_HINT = /[集回节節]|往期|回顾|完整版/u

/**
 * Keep possible episode or season numbers, Roman Episode headings, completion notices
 * and hashtags used to confirm unnumbered releases before heading normalization.
 */
export const RE_RELEASE_HINT = /[\d第集话話回全完#]|》\s*其|Episode/

/**
 * Match the viewing invitation for a numbered work after a synopsis.
 */
export const RE_NUMBERED_WATCH_PROMPT =
  /看◆第[0-9一二三四五六七八九十百零〇两]{1,6}集/u

/**
 * Match playback instructions in plot promotions, including direct links and profile prompts.
 */
export const RE_PLOT_PLAYBACK_PROMPT =
  /[剧劇]情(?:点[击开]|點[擊開]|戳|请|請|在)(?:这里|這裡|主页|主頁|下方|链接|連結)?[观觀]?看/u

/**
 * Match a plan unfolding in the synopsis after a numbered release, where 攻略 describes the plot.
 */
export const RE_STORY_PLAN =
  /攻略计划(?=(?:悄然|正式|即将)?(?:展开|启动|开始))/u

/**
 * Match navigation prompts before or after the full-version label, preserving explicit episode numbers.
 */
export const RE_EXTERNAL_FULL_VERSION =
  /[点點][击擊]\s*免[费費]完整版(?!\p{Script=Han})|完整版(?:\s*[,:])?(?:\s*[请請])?\s*(?:[点點][击擊]?|戳)\s*(?:[这這][里裡]|此[处處]?|下方)(?!\p{Script=Han})/gu
