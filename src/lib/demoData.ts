import type { Profile, Rating, Title, TopList, TopListItem } from './types'

export const PLAYER_ONE_ID = '11111111-1111-4111-8111-111111111111'
export const DEMO_EMAIL = 'demo@gametops.app'

interface DemoTitleSeed {
  slug: string
  rawgId: number
  title: string
  year: number
  platform: string
  description: string
  baseScore: number
  votes: number
}

interface DemoUser {
  id: string
  username: string
  avatar_url: string | null
}

export interface DemoDb {
  sessionUserId: string | null
  accounts: Array<{ email: string; userId: string }>
  profiles: Profile[]
  titles: Title[]
  ratings: Rating[]
  topLists: TopList[]
  topListItems: TopListItem[]
}

const demoUsers: DemoUser[] = [
  { id: PLAYER_ONE_ID, username: 'PlayerOne', avatar_url: null },
  { id: '22222222-2222-4222-8222-222222222222', username: 'Nova', avatar_url: null },
  { id: '33333333-3333-4333-8333-333333333333', username: 'PixelPilgrim', avatar_url: null },
  { id: '44444444-4444-4444-8444-444444444444', username: 'Kira', avatar_url: null },
  { id: '55555555-5555-4555-8555-555555555555', username: 'Rook', avatar_url: null },
  { id: '66666666-6666-4666-8666-666666666666', username: 'Miro', avatar_url: null },
]

const communityUsers = demoUsers.filter((user) => user.id !== PLAYER_ONE_ID)

const seeds: DemoTitleSeed[] = [
  {
    slug: 'witcher-3',
    rawgId: 3498,
    title: 'The Witcher 3: Wild Hunt',
    year: 2015,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Геральт отправляется на поиски Цири, а заодно — в самое сердце войны, политики и древних проклятий. Эталонная RPG с живым миром и решениями, которые возвращаются к тебе спустя десятки часов.',
    baseScore: 9.6,
    votes: 5,
  },
  {
    slug: 'cyberpunk-2077',
    rawgId: 41494,
    title: 'Cyberpunk 2077',
    year: 2020,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Найт-Сити сверкает неоном и гниёт изнутри. Наёмник V пытается выжить в городе, где корпорации сильнее закона, а в голове звучит голос рок-легенды.',
    baseScore: 8.8,
    votes: 5,
  },
  {
    slug: 'red-dead-2',
    rawgId: 3070,
    title: 'Red Dead Redemption 2',
    year: 2018,
    platform: 'PC, PlayStation 4, Xbox One',
    description:
      'Закат эпохи Дикого Запада глазами банды Ван дер Линде. Медленная, внимательная к деталям история о верности, свободе и цене, которую за неё платят.',
    baseScore: 9.7,
    votes: 5,
  },
  {
    slug: 'gta-5',
    rawgId: 3499,
    title: 'Grand Theft Auto V',
    year: 2013,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Три преступника, один город и бесконечные способы устроить хаос. Сатира на современную Америку, которая до сих пор задаёт планку открытых миров.',
    baseScore: 9.1,
    votes: 5,
  },
  {
    slug: 'elden-ring',
    rawgId: 326243,
    title: 'Elden Ring',
    year: 2022,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Открытый мир Междуземья не объясняет правила — он их проверяет. Исследование, боссы и свобода собрать собственный путь в мире, придуманном Хидэтакой Миядзаки и Джорджем Мартином.',
    baseScore: 9.5,
    votes: 5,
  },
  {
    slug: 'god-of-war',
    rawgId: 58175,
    title: 'God of War',
    year: 2018,
    platform: 'PC, PlayStation 4, PlayStation 5',
    description:
      'Кратос меняет мечи на топор и пытается быть отцом. Односложная камера, тяжёлые удары и история о том, что прошлое не отпускает даже богов.',
    baseScore: 9.4,
    votes: 5,
  },
  {
    slug: 'god-of-war-ragnarok',
    rawgId: 567382,
    title: 'God of War Ragnarök',
    year: 2022,
    platform: 'PC, PlayStation 5, PlayStation 4',
    description:
      'Рагнарёк ближе, чем кажется, а Кратос и Атрей учатся доверять друг другу накануне конца мира. Масштабнее, эмоциональнее и всё так же крепко сбито.',
    baseScore: 9.2,
    votes: 4,
  },
  {
    slug: 'last-of-us-2',
    rawgId: 590862,
    title: 'The Last of Us Part II',
    year: 2020,
    platform: 'PlayStation 5, PlayStation 4',
    description:
      'История мести, которая не даёт удобных ответов. Жёсткая, виртуозно поставленная игра о цикле насилия и цене человечности.',
    baseScore: 9.0,
    votes: 5,
  },
  {
    slug: 'portal-2',
    rawgId: 4200,
    title: 'Portal 2',
    year: 2011,
    platform: 'PC, PlayStation 3, Xbox 360',
    description:
      'Лучшая головоломка о порталах и худший работодатель во вселенной. Кооператив, юмор и финальная песня, которую невозможно забыть.',
    baseScore: 9.5,
    votes: 5,
  },
  {
    slug: 'hades',
    rawgId: 362261,
    title: 'Hades',
    year: 2020,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Загрей сбегает из подземного царства снова и снова, а каждая смерть делает историю только лучше. Рогалик, в котором сюжет и механики работают как одно целое.',
    baseScore: 9.3,
    votes: 5,
  },
  {
    slug: 'hollow-knight',
    rawgId: 9767,
    title: 'Hollow Knight',
    year: 2017,
    platform: 'PC, PlayStation 4, Xbox One, Nintendo Switch',
    description:
      'Тихий, огромный и невероятно красивый мир Hallownest. Метроидвания, которая уважает любопытство игрока и не боится быть сложной.',
    baseScore: 9.2,
    votes: 5,
  },
  {
    slug: 'dark-souls-3',
    rawgId: 12538,
    title: 'Dark Souls III',
    year: 2016,
    platform: 'PC, PlayStation 4, Xbox One',
    description:
      'Пепел, костры и последний танец угасающего мира. Отточенный бой и лучшие боссы трилогии в мрачном, но завораживающем финале.',
    baseScore: 9.0,
    votes: 4,
  },
  {
    slug: 'sekiro',
    rawgId: 49986,
    title: 'Sekiro: Shadows Die Twice',
    year: 2019,
    platform: 'PC, PlayStation 4, Xbox One',
    description:
      'Не блокируй — парируй. Ритмичный и безжалостный экшен о верности, мести и прощении в Японии эпохи Сэнгоку.',
    baseScore: 9.1,
    votes: 5,
  },
  {
    slug: 'bloodborne',
    rawgId: 9768,
    title: 'Bloodborne',
    year: 2015,
    platform: 'PlayStation 4, PlayStation 5',
    description:
      'Викторианский кошмар, где охота становится религией. Быстрый бой, любовь к крови и один из самых цельных миров FromSoftware.',
    baseScore: 9.4,
    votes: 5,
  },
  {
    slug: 'death-stranding',
    rawgId: 364147,
    title: 'Death Stranding',
    year: 2019,
    platform: 'PC, PlayStation 5, PlayStation 4',
    description:
      'Курьер идёт через опустевшую Америку с хрупким грузом и хрупкой надеждой. Игра про соединение людей, которую нужно прочувствовать, а не объяснить.',
    baseScore: 8.4,
    votes: 4,
  },
  {
    slug: 'control',
    rawgId: 298142,
    title: 'Control',
    year: 2019,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Бруталистское здание, говорящие предметы и телекинез. Сюрреалистичный боевик о бюрократии, которая скрывает нечто гораздо хуже бумажной волокиты.',
    baseScore: 8.5,
    votes: 4,
  },
  {
    slug: 'disco-elysium',
    rawgId: 251398,
    title: 'Disco Elysium',
    year: 2019,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Детектив с амнезией, провалившийся в собственные мысли. Разговорная RPG, где самый важный бой — это спор с самим собой.',
    baseScore: 9.4,
    votes: 5,
  },
  {
    slug: 'baldurs-gate-3',
    rawgId: 615404,
    title: "Baldur's Gate 3",
    year: 2023,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Партия, иллитидский паразит и свобода, которая ломает сценарий в самых неожиданных местах. Современная планка для RPG с выборами.',
    baseScore: 9.6,
    votes: 5,
  },
  {
    slug: 'divinity-os2',
    rawgId: 19824,
    title: 'Divinity: Original Sin 2',
    year: 2017,
    platform: 'PC, PlayStation 4, Xbox One, Nintendo Switch',
    description:
      'Тактическая RPG, в которой можно поджечь всё, включая собственный план. Глубокая боевая система и кооператив, который не знает компромиссов.',
    baseScore: 9.1,
    votes: 4,
  },
  {
    slug: 'mass-effect-2',
    rawgId: 12537,
    title: 'Mass Effect 2',
    year: 2010,
    platform: 'PC, PlayStation 3, Xbox 360',
    description:
      'Самоубийственная миссия, лучшая команда в галактике и финал, к которому ты готовился всю игру. Космоопера, где каждый член экипажа важен.',
    baseScore: 9.3,
    votes: 4,
  },
  {
    slug: 'bioshock-infinite',
    rawgId: 4062,
    title: 'BioShock Infinite',
    year: 2013,
    platform: 'PC, PlayStation 4, Xbox One',
    description:
      'Летающий город, параллельные миры и вопрос о том, что остаётся от идеи, когда она становится властью. Амбициозная история с культовым финалом.',
    baseScore: 8.6,
    votes: 4,
  },
  {
    slug: 'doom-eternal',
    rawgId: 489831,
    title: 'DOOM Eternal',
    year: 2020,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Металлический балет на скорости света. Палач Рока рвёт демонов, а игра превращает каждый бой в головоломку о ресурсах и движении.',
    baseScore: 8.9,
    votes: 5,
  },
  {
    slug: 'half-life-2',
    rawgId: 13537,
    title: 'Half-Life 2',
    year: 2004,
    platform: 'PC, Xbox 360, PlayStation 3',
    description:
      'Гордон Фримен возвращается в город, который давно живёт по чужим правилам. Физика, атмосфера и storytelling без кат-сцен, которые до сих пор учат дизайну.',
    baseScore: 9.2,
    votes: 4,
  },
  {
    slug: 'minecraft',
    rawgId: 3497,
    title: 'Minecraft',
    year: 2011,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Мир из блоков, который начинается с дерева и заканчивается городом, фермой и парком аттракционов. Игра, где цель придумываешь ты сам.',
    baseScore: 9.0,
    votes: 5,
  },
  {
    slug: 'stardew-valley',
    rawgId: 65437,
    title: 'Stardew Valley',
    year: 2016,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Ты унаследовал ферму, а получил целую жизнь: соседей, праздники, руду и то самое чувство, когда день закончился слишком быстро. Уют в чистом виде.',
    baseScore: 9.1,
    votes: 5,
  },
  {
    slug: 'celeste',
    rawgId: 67230,
    title: 'Celeste',
    year: 2018,
    platform: 'PC, PlayStation 4, Xbox One, Nintendo Switch',
    description:
      'Гора, которую нужно покорить, и тревога, от которой нельзя убежать. Точный платформер о падениях, попытках и доброте к себе.',
    baseScore: 9.2,
    votes: 4,
  },
  {
    slug: 'ori-wotw',
    rawgId: 485341,
    title: 'Ori and the Will of the Wisps',
    year: 2020,
    platform: 'PC, Xbox Series X/S, Nintendo Switch',
    description:
      'Сказочный лес, музыка, от которой перехватывает дыхание, и платформинг, отточенный до предела. Красивая история о потере и заботе.',
    baseScore: 9.0,
    votes: 4,
  },
  {
    slug: 'cuphead',
    rawgId: 363206,
    title: 'Cuphead',
    year: 2017,
    platform: 'PC, PlayStation 4, Xbox One, Nintendo Switch',
    description:
      'Руки-пистолеты против оживших мультяшных боссов. Нарисованная вручную дань уважения анимации 1930-х, которая не прощает ошибок.',
    baseScore: 8.8,
    votes: 4,
  },
  {
    slug: 're4-remake',
    rawgId: 769762,
    title: 'Resident Evil 4 Remake',
    year: 2023,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Леон едет спасать дочь президента и попадает в деревню, где рады не всем гостям. Ремейк, который бережно пересобирает классику.',
    baseScore: 9.2,
    votes: 5,
  },
  {
    slug: 'silent-hill-2',
    rawgId: 859249,
    title: 'Silent Hill 2 Remake',
    year: 2024,
    platform: 'PC, PlayStation 5',
    description:
      'Туман, письмо от умершей жены и город, который знает о тебе больше, чем ты сам. Ремейк легендарного психологического хоррора.',
    baseScore: 8.9,
    votes: 5,
  },
  {
    slug: 'alan-wake-2',
    rawgId: 669684,
    title: 'Alan Wake 2',
    year: 2023,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Писатель заперт в собственной истории, а агент ФБР ищет пропавшего человека в лесу, который не хочет отпускать. Смелый и странный хоррор Remedy.',
    baseScore: 8.8,
    votes: 4,
  },
  {
    slug: 'ghost-of-tsushima',
    rawgId: 277858,
    title: 'Ghost of Tsushima',
    year: 2020,
    platform: 'PC, PlayStation 5, PlayStation 4',
    description:
      'Остров Цусима, монгольское вторжение и самурай, которому придётся стать кем-то другим. Один из самых красивых открытых миров поколения.',
    baseScore: 9.0,
    votes: 5,
  },
  {
    slug: 'horizon-fw',
    rawgId: 561462,
    title: 'Horizon Forbidden West',
    year: 2022,
    platform: 'PC, PlayStation 5, PlayStation 4',
    description:
      'Элой идёт на запад в поисках ответов, а механические звери становятся только опаснее. Яркий, масштабный мир и бои с настоящим чувством веса.',
    baseScore: 8.7,
    votes: 4,
  },
  {
    slug: 'spider-man',
    rawgId: 3030,
    title: "Marvel's Spider-Man",
    year: 2018,
    platform: 'PC, PlayStation 5, PlayStation 4',
    description:
      'Питер Паркер совмещает работу супергероя, личную жизнь и долги. Лучшее ощущение полёта на паутине и очень честная история о выборе.',
    baseScore: 8.9,
    votes: 5,
  },
  {
    slug: 'returnal',
    rawgId: 511668,
    title: 'Returnal',
    year: 2021,
    platform: 'PC, PlayStation 5',
    description:
      'Селин падает на чужую планету и умирает снова и снова. Жёсткий рогалик с завораживающим сай-фай-кошмаром и битвами, которые держат в напряжении.',
    baseScore: 8.6,
    votes: 4,
  },
  {
    slug: 'ratchet-rift-apart',
    rawgId: 509271,
    title: 'Ratchet & Clank: Rift Apart',
    year: 2021,
    platform: 'PC, PlayStation 5',
    description:
      'Прыжки между измерениями, добротный юмор и оружие, которое невозможно не попробовать. Технологичная открытка новой консоли.',
    baseScore: 8.5,
    votes: 4,
  },
  {
    slug: 'it-takes-two',
    rawgId: 641736,
    title: 'It Takes Two',
    year: 2021,
    platform: 'PC, PlayStation 5, Xbox Series X/S',
    description:
      'Супруги превращаются в кукол и проходят головоломки, чтобы вернуть человеческий облик. Лучший кооператив, в который нужно играть вдвоём.',
    baseScore: 8.9,
    votes: 4,
  },
  {
    slug: 'vampire-survivors',
    rawgId: 662109,
    title: 'Vampire Survivors',
    year: 2022,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Пятнадцать минут, которые превращаются в три часа. Минималистичный рогалик с волшебной кривой прогресса и ордами врагов.',
    baseScore: 8.7,
    votes: 4,
  },
  {
    slug: 'balatro',
    rawgId: 817012,
    title: 'Balatro',
    year: 2024,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Покер, джокеры и математика, которая затягивает сильнее любого казино. Одна из самых опасных игр для твоего свободного времени.',
    baseScore: 9.0,
    votes: 5,
  },
  {
    slug: 'outer-wilds',
    rawgId: 254934,
    title: 'Outer Wilds',
    year: 2019,
    platform: 'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    description:
      'Солнечная система застряла во временной петле, и только знание — твой реальный прогресс. Исследование, которое невозможно пройти дважды.',
    baseScore: 9.3,
    votes: 4,
  },
]

const comments = [
  'Одна из тех игр, которые остаются с тобой после финальных титров.',
  'Отличный темп, сильная атмосфера и почти нет провисаний.',
  'Классика, к которой хочется возвращаться каждый год.',
  'Сюжет цепляет, но местами темп заметно проседает.',
  'Визуально и музыкально — десять из десяти.',
  'Не идеально, но пропускать точно нельзя.',
  'Прошёл на одном дыхании. Редкий случай, когда всё на месте.',
  'Есть спорные решения, но в целом очень крепко.',
  'Именно такие игры напоминают, зачем вообще включать консоль.',
]

const playerRatings: Array<[string, number, string]> = [
  ['witcher-3', 10, 'Всё ещё лучшая RPG в моей библиотеке. Квест «Кровавый барон» — отдельное произведение.'],
  ['elden-ring', 9, 'Идеальное чувство исследования. Иногда слишком сурова, но это часть очарования.'],
  ['disco-elysium', 10, 'Игра, которая разговаривает с тобой. И иногда говорит неприятные вещи.'],
  ['hollow-knight', 9, 'Тихий мир, в который проваливаешься на десятки часов.'],
]

const topListSeeds = [
  {
    id: 1,
    userId: '22222222-2222-4222-8222-222222222222',
    title: 'Лучшие RPG десятилетия',
    description: 'Пять игр, которые изменили моё представление о роли и свободе выбора.',
    isPublic: true,
    createdAt: '2026-10-22T18:20:00.000Z',
    slugs: ['witcher-3', 'elden-ring', 'baldurs-gate-3', 'disco-elysium', 'mass-effect-2'],
  },
  {
    id: 2,
    userId: '44444444-4444-4444-8444-444444444444',
    title: 'Идеальный вечер на двоих',
    description: 'Когда хочется не соревноваться, а пройти что-то вместе.',
    isPublic: true,
    createdAt: '2026-10-18T20:10:00.000Z',
    slugs: ['it-takes-two', 'portal-2', 'stardew-valley', 'cuphead', 'outer-wilds'],
  },
  {
    id: 3,
    userId: '33333333-3333-4333-8333-333333333333',
    title: 'Игры, в которые стоит вернуться',
    description: 'Не «лучшие», а те, к которым тянет спустя годы.',
    isPublic: true,
    createdAt: '2026-10-11T12:00:00.000Z',
    slugs: ['hollow-knight', 'hades', 're4-remake', 'ghost-of-tsushima', 'control'],
  },
  {
    id: 4,
    userId: PLAYER_ONE_ID,
    title: 'Мой личный пантеон',
    description: 'Три игры, которые сформировали мой вкус. Черновик, который всегда со мной.',
    isPublic: false,
    createdAt: '2026-10-28T09:30:00.000Z',
    slugs: ['witcher-3', 'disco-elysium', 'outer-wilds'],
  },
]

function isoDate(daysAgo: number, hour = 18): string {
  const date = new Date('2026-11-08T12:00:00.000Z')
  date.setUTCDate(date.getUTCDate() - daysAgo)
  date.setUTCHours(hour, 0, 0, 0)
  return date.toISOString()
}

export function buildDemoDb(): DemoDb {
  const titles: Title[] = seeds.map((seed, index) => ({
    id: index + 1,
    rawg_id: seed.rawgId,
    category: 'game',
    external_source: null,
    external_id: null,
    title: seed.title,
    year: seed.year,
    platform: seed.platform,
    poster_url: `/posters/${seed.slug}.svg`,
    description: seed.description,
    genres: null,
    average_score: 0,
    ratings_count: 0,
    created_at: isoDate(60 - index, 12),
  }))

  const titleBySlug = new Map(seeds.map((seed, index) => [seed.slug, titles[index]]))
  const ratings: Rating[] = []
  let ratingId = 1

  titles.forEach((title, titleIndex) => {
    const seed = seeds[titleIndex]
    communityUsers.forEach((user, userIndex) => {
      if (userIndex >= seed.votes) return
      const drift = ((titleIndex * 7 + userIndex * 3) % 5) - 2
      const score = Math.max(1, Math.min(10, Math.round(seed.baseScore + drift * 0.45)))
      const hasComment = (titleIndex + userIndex) % 3 !== 0
      ratings.push({
        id: ratingId++,
        user_id: user.id,
        title_id: title.id,
        score,
        comment: hasComment ? comments[(titleIndex + userIndex) % comments.length] : null,
        created_at: isoDate(40 - titleIndex + userIndex, 14 + userIndex),
        updated_at: isoDate(40 - titleIndex + userIndex, 14 + userIndex),
      })
    })
  })

  playerRatings.forEach(([slug, score, comment], index) => {
    const title = titleBySlug.get(slug)
    if (!title) return
    ratings.push({
      id: ratingId++,
      user_id: PLAYER_ONE_ID,
      title_id: title.id,
      score,
      comment,
      created_at: isoDate(14 - index, 20),
      updated_at: isoDate(14 - index, 20),
    })
  })

  const profiles: Profile[] = demoUsers.map((user, index) => {
    const userRatings = ratings.filter((rating) => rating.user_id === user.id)
    const commentsCount = userRatings.filter((rating) => rating.comment?.trim()).length
    return {
      id: user.id,
      username: user.username,
      avatar_url: user.avatar_url,
      banner_url: null,
      rank_points: userRatings.length * 2 + commentsCount,
      role: user.id === PLAYER_ONE_ID ? 'admin' : 'user',
      is_blocked: false,
      is_pro: user.id === '22222222-2222-4222-8222-222222222222',
      pro_since: user.id === '22222222-2222-4222-8222-222222222222' ? isoDate(40, 12) : null,
      badge_ids: [],
      created_at: isoDate(120 - index * 6, 10),
    }
  })

  const topLists: TopList[] = topListSeeds.map((seed) => ({
    id: seed.id,
    user_id: seed.userId,
    title: seed.title,
    description: seed.description,
    is_public: seed.isPublic,
    created_at: seed.createdAt,
  }))

  const topListItems: TopListItem[] = []
  let itemId = 1
  topListSeeds.forEach((seed) => {
    seed.slugs.forEach((slug, index) => {
      const title = titleBySlug.get(slug)
      if (!title) return
      topListItems.push({
        id: itemId++,
        list_id: seed.id,
        title_id: title.id,
        position: index + 1,
      })
    })
  })

  const db: DemoDb = {
    sessionUserId: null,
    accounts: [{ email: DEMO_EMAIL, userId: PLAYER_ONE_ID }],
    profiles,
    titles,
    ratings,
    topLists,
    topListItems,
  }

  db.titles = recalculateAllTitles(db)
  return db
}

export function recalculateTitle(db: DemoDb, titleId: number): void {
  const titleRatings = db.ratings.filter((rating) => rating.title_id === titleId)
  const count = titleRatings.length
  const average = count
    ? Math.round((titleRatings.reduce((sum, rating) => sum + rating.score, 0) / count) * 10) / 10
    : 0
  db.titles = db.titles.map((title) =>
    title.id === titleId ? { ...title, average_score: average, ratings_count: count } : title,
  )
}

export function recalculateProfile(db: DemoDb, userId: string): void {
  const userRatings = db.ratings.filter((rating) => rating.user_id === userId)
  const comments = userRatings.filter((rating) => rating.comment?.trim()).length
  db.profiles = db.profiles.map((profile) =>
    profile.id === userId ? { ...profile, rank_points: userRatings.length * 2 + comments } : profile,
  )
}

function recalculateAllTitles(db: DemoDb): Title[] {
  return db.titles.map((title) => {
    const titleRatings = db.ratings.filter((rating) => rating.title_id === title.id)
    const count = titleRatings.length
    const average = count
      ? Math.round((titleRatings.reduce((sum, rating) => sum + rating.score, 0) / count) * 10) / 10
      : 0
    return { ...title, average_score: average, ratings_count: count }
  })
}
