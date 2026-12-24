import { expect, it } from 'vitest'
import { extractVideoTitle } from '../../src/index.ts'
import { matchesSample, readSamples } from '../../training/scripts/samples.ts'

it.each(readSamples('training/data/holdout/x-cast.jsonl'))(
  '复测发布标题与出演通知 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ["'Riley's Choice' S2, Episode 5 is out now", "Riley's Choice", 2, 5],
  [
    '‘Riley’s Choice’ Season 3, Episode 2 is now streaming',
    'Riley’s Choice',
    3,
    2,
  ],
  ["We're back. Dr. Lake Episode 6 is out now", 'Dr. Lake', null, 6],
  ['A new day. The Last Watch Episode 7 is here', 'The Last Watch', null, 7],
  ['Blue Night S2, Episode 5 drops now!', 'Blue Night', 2, 5],
  [
    'After weeks of work, Blue Night Episode 3 is finally out',
    'Blue Night',
    null,
    3,
  ],
] as const)('保留英文剧名边界 %s', (...args) => {
  const [text, series, season, episode] = args

  expect(extractVideoTitle({ text })).toMatchObject({ series, season, episode })
})

it.each([
  'Blue Night S2, Episode 5 S3E6',
  'Blue Night Season 2 Episode 5 gets a rating of 9 on IMDb',
  'Blue Night Season 2 Episode 5 debuts with a 9/10 IMDb rating',
  'Blue Night S2, Episode 5 drops tomorrow, stay tuned',
  'Blue Night EP5 drops tonight!',
  'Blue Night Episode 5 was a masterpiece',
  '「星の街」第1話&第3話 本日より配信',
])('排除评论、预告和冲突编号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('连续集数保留起止编号', () => {
  expect(
    extractVideoTitle({ text: 'Blue Night S2, Episode 3-5' }),
  ).toMatchObject({
    series: 'Blue Night',
    season: 2,
    episode: 3,
    episodeEnd: 5,
  })
})

it.each(readSamples('training/data/holdout/x-intro.jsonl'))(
  '区分英文发布、观后感与排期 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  [
    'Episode 3 of "Winter: A New Day" is now streaming!',
    'Winter: A New Day',
    null,
  ],
  ['Episode 3 of The Lake Season 2 is now available', 'The Lake', 2],
  [
    'Winter: A New Day Episode 3 is out now! Share your review tonight',
    'Winter: A New Day',
    null,
  ],
  ['After the storm... New Dawn S2, Episode 3 is out now', 'New Dawn', 2],
] as const)('保留前置集号或冒号标题 %s', (...args) => {
  const [text, series, season] = args

  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    season,
    episode: 3,
  })
})

it.each([
  'Episode 3 of The Lake is out now! Episode 7',
  'Episode 3 of my new series is out now!',
  'The Lake Episode 3 will air on Friday',
  'The Lake Episode 3 comes out this Friday',
  'The Lake Episode 3 is out tomorrow',
  'The Lake Episode 3 Review & Recap',
])('排除缺少剧名、编号冲突与非发布语境 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it('前置集号与介词可以使用不同大小写', () => {
  expect(
    extractVideoTitle({
      text: 'EPISODE 4 of SPACE TRASH! CP finds a new craft on the moon. Is he being watched?',
    }),
  ).toMatchObject({ series: 'SPACE TRASH', episode: 4 })
})

it.each(readSamples('training/data/holdout/x-front.jsonl'))(
  '复测英文标题装饰、出演和排期 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['Episode 3 of 🔥#BlueLake🔥 S2 is out now!', 'BlueLake', 2],
  ['Episode 3 of “New Dawn S2” is now streaming!', 'New Dawn', 2],
  ['Episode 3 of River featuring @guest is live!', 'River', null],
  ['Episode 3 of Moonlight! featuring @guest is out now!', 'Moonlight!', null],
  ['Episode 3 of North S2 featuring Ada is now available', 'North', 2],
  ['Blue Lake Episode 3 is now streaming! Leave a rating!', 'Blue Lake', null],
  [
    'Episode 3 of my animated series: North Wind is out now!',
    'North Wind',
    null,
  ],
] as const)('区分季号、装饰和上线后的互动 %s', (...args) => {
  const [text, series, season] = args

  expect(extractVideoTitle({ text })).toMatchObject({
    series,
    season,
    episode: 3,
  })
})

it.each([
  'Episode 3 of my animated series: West Wind. Episode 9 is out now!',
  'Episode 3 of #River S2 is out now, S3E4',
  'Blue Lake Episode 3 is now on hiatus',
  'Blue Lake Episode 3 is postponed until March',
  'Review: Blue Lake Episode 3 was a disaster',
  'Blue Lake Episode 3 is now the highest rated episode',
  'Episode 3 of My Series is out now',
])('排除冲突编号、评论和停播通知 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-decor.jsonl'))(
  '复测重音字符、后置剧名和二次创作 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['Episode 3 of the Étoile Bleue is out now!', 'Étoile Bleue'],
  ['Episode 3 of The River is here!', 'The River'],
  ['Episode 3 of the River is up!', 'River'],
  ['Episode 3 of "the River" is now available', 'the River'],
  ['Episode 3 of the sun is here!', 'the sun'],
  ['Episode 3 is up! WEST & EAST follows two sisters.', 'WEST & EAST'],
  ['Episode 3 is out now. Café Noir is set in Paris.', 'Café Noir'],
  ['Midnight Episode 3 is up! Another Story is set in Berlin.', 'Midnight'],
  ['Blue Lake Episode 3 is out now! Share your reactions.', 'Blue Lake'],
  [
    'Blue Lake Episode 3 is streaming now! Preview images for next week.',
    'Blue Lake',
  ],
] as const)('保留英文剧名的拼写和归属 %s', (...args) => {
  const [text, series] = args

  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 3 })
})

it.each([
  'Reaction to episode 3 of Moonlight is up!',
  'Star Fall Episode 3 - Anime Reaction',
  'Blue Lake Episode 3 feels like a movie',
  'Blue Lake Episode 3 Preview Stills',
  'Blue Lake Episode 3 Preview Image',
  'Episode 3 is up! He follows his dream.',
  'Episode 3 of North will air next week. The trailer is out now!',
  'Episode 3 is up! Season 2 Episode 4 follows two sisters.',
])('排除反应视频、剧情评价、预告与冲突编号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-accent.jsonl'))(
  '复测播放指令、跨句剧名与预告 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ["Watch Episode 3 of 'River's End' on Netflix", "River's End"],
  ['Stream episode 3 of “Beyond” now', 'Beyond'],
  ['You can finally watch NIGHT FALL Episode 3 out now', 'NIGHT FALL'],
  ['#NightFall. Episode 3 is live!', 'NightFall'],
  ['Episode 3 is live! Watch it below. New Dawn.', 'New Dawn'],
  ['Episode 3 is here, delighted to reveal that Sky Line is back.', 'Sky Line'],
  ['New Dawn Episode 3 is out now! Watch a preview below.', 'New Dawn'],
  ['The Last Watch Episode 3 is out now!', 'The Last Watch'],
] as const)('识别播放引导和独立剧名 %s', (...args) => {
  const [text, series] = args

  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 3 })
})

it.each([
  'New Dawn Episode 3 preview!',
  'New Dawn Episode 3 preview cuts',
  'I watch and react to episode 3 of "Deep River" on YouTube',
  'New Dawn falls short in Episode 3 despite its strong opening.',
  'Episode 3 is live! Check it out below. Thank You.',
  'Episode 3 is live! Watch it below. Episode 4.',
  'Stream episode 3 of “Beyond” now. Episode 4 is live too.',
])('排除评论、预告及缺少明确标题的播放指令 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-play.jsonl'))(
  '区分播放引导语、评论与预告 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['Stream Episode 3 of Dr. Gray vs. Dawn on YouTube', 'Dr. Gray vs. Dawn'],
  ['Watch Episode 3 of Lake Road brought to you by North Studio', 'Lake Road'],
  ['[Winter Bay] Episode 3 Watch Now', 'Winter Bay'],
  ['Winter Bay starts here. 🌊 Episode 3 is live!', 'Winter Bay'],
  [
    'Episode 3 is here. In “Home”, Winter Bay follows a new lead.',
    'Winter Bay',
  ],
  ['Winter Bay Episode 3 is here! Preview of next week below.', 'Winter Bay'],
])('识别播放说明与剧名分界 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 3 })
})

it.each([
  'Still rewatching episode 3 of Winter Bay',
  'Winter Bay Episode 3 reveals how they escaped.',
  'Preview Episode 3 #WinterBay',
  'Winter Bay Episode 3 will premiere at the festival.',
  '[Preview] #WinterBay Episode 3. First 2 episodes are now streaming.',
])('排除重看、剧情分析和往期上线信息 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-mix.jsonl'))(
  '区分播放说明、嘉宾信息与剧情评论 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['Welcome back to Winter Bay. Episode 3 is live!', 'Winter Bay'],
  ['Watch Episode 3 of Winter Bay with special guest Jane Doe', 'Winter Bay'],
  ['Episode 3 of “Winter Bay” podcast is out now', 'Winter Bay'],
  ['Episode 3 of Winter Bay Podcast is out now', 'Winter Bay Podcast'],
  ['Now streaming! 𝗪𝗶𝗻𝘁𝗲𝗿 Bay: The Return Episode 3', 'Winter Bay: The Return'],
  ['Watch Episode 3 of “Free Worldwide” on YouTube', 'Free Worldwide'],
])('保留剧名中的节目类型、标点和引号内文字 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 3 })
})

it.each([
  'Planning an episode 3 rewatch tonight',
  "Winter Bay Episode 3's ending surprised me",
  'Winter Bay Episode 3 has viewers divided.',
  'The problem with Episode 3 of Winter Bay is the pacing.',
  'Watch Episode 3 of Winter Bay for free. Episode 4 is live too.',
])('排除重看计划、剧情评论和冲突的集号 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-program.jsonl'))(
  '区分节目标签、嘉宾、平台说明和结局评论 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['Episode 3 of this season’s Walk With Me is live!', 'Walk With Me'],
  ['Watch Episode 3 of Walk With Me with @guest.', 'Walk With Me'],
  ['Watch Episode 3 of our #Food series #CityKitchen with #Sam', 'CityKitchen'],
  [
    'Watch Episode 3 of North, South, a Studio+ Original Series, now on YouTube',
    'North, South',
  ],
  ['Watch Episode 3 of “This Season’s Best” on YouTube', 'This Season’s Best'],
  ['Watch Episode 3 of “Wild River” from our series #Trails', 'Wild River'],
])('识别节目说明并保留剧名内部文字 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 3 })
})

it.each([
  'The ending of episode 3 was incredible.',
  'Watch Episode 3 of our #Food series #CityKitchen with #Sam. Episode 4 is live.',
])('排除结局评价和节目标签后的集号冲突 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-labels.jsonl'))(
  '区分数字剧名、单集副标题、重看评论与开播排期 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  ['Watch Episode 3 of the 24/7 Show 🎙️', '24/7 Show'],
  ['Episode 3 of “Night Shift”, featuring Sam, is out now.', 'Night Shift'],
  ['Episode 3 of 8 Miles is live now. Watch tonight at 8.', '8 Miles'],
])('保留数字标题、引号内的节目名与已上线剧集 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 3 })
})

it.each([
  'Episode 3 of 12 is live.',
  'Watch Episode 3 of North/South',
  'Episode 3 of Night Shift is live tomorrow at noon.',
  'Just rewatched episode 3 of Night Shift.',
])('排除纯数字、并列标题、未来直播和重看评论 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})

it.each(readSamples('training/data/holdout/x-airtime.jsonl'))(
  '复测英文节目介绍、嘉宾署名与播出时间 $text',
  sample => {
    expect(matchesSample(sample, extractVideoTitle(sample))).toBe(true)
  },
)

it.each([
  [
    'Episode 7 of North, South, my #Travel podcast, is out now.',
    'North, South',
  ],
  [
    'Episode 7 of our documentary series is live! Hidden Cities — a new journey.',
    'Hidden Cities',
  ],
  ['Episode 7 of Walk With Me with @guest is out now.', 'Walk With Me'],
  ['Episode 7 of “People I Travel With” is live.', 'People I Travel With'],
  ['Episode 7 of Seek and Discover is live.', 'Seek and Discover'],
])('区分节目名与附加说明 %s', (text, series) => {
  expect(extractVideoTitle({ text })).toMatchObject({ series, episode: 7 })
})

it('分离观看引导语前的季号', () => {
  const text =
    'Stream Episode 7 of Hidden Cities Season 3 and discover new places.'

  expect(extractVideoTitle({ text })).toMatchObject({
    series: 'Hidden Cities',
    season: 3,
    episode: 7,
  })
})

it.each([
  'Episode 7 of our documentary series is live! Enjoy the show.',
  'Episode 7 of our documentary series is live! Hidden Cities — Episode 8 is live.',
  'Episode 7 of Night Shift, our #Travel podcast, will air tomorrow.',
])('排除缺少节目名、集号冲突或尚未播出的文案 %s', text => {
  expect(extractVideoTitle({ text }).fallback).toBe(true)
})
