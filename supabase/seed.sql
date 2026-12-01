-- Optional starter rows for a quick smoke test before the RAWG import.
-- They reuse the local demo posters from public/posters.
-- Safe to run more than once: existing rawg_id values are left untouched.

insert into public.titles (rawg_id, title, year, platform, poster_url, description)
values
  (
    3328,
    'The Witcher 3: Wild Hunt',
    2015,
    'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    '/posters/witcher-3.svg',
    'Геральт отправляется на поиски Цири, а заодно — в самое сердце войны, политики и древних проклятий. Эталонная RPG с живым миром и решениями, которые возвращаются к тебе спустя десятки часов.'
  ),
  (
    41494,
    'Cyberpunk 2077',
    2020,
    'PC, PlayStation 5, Xbox Series X/S',
    '/posters/cyberpunk-2077.svg',
    'Найт-Сити сверкает неоном и гниёт изнутри. Наёмник V пытается выжить в городе, где корпорации сильнее закона, а в голове звучит голос рок-легенды.'
  ),
  (
    28,
    'Red Dead Redemption 2',
    2018,
    'PC, PlayStation 4, Xbox One',
    '/posters/red-dead-2.svg',
    'Закат эпохи Дикого Запада глазами банды Ван дер Линде. Медленная, внимательная к деталям история о верности, свободе и цене, которую за неё платят.'
  ),
  (
    326243,
    'Elden Ring',
    2022,
    'PC, PlayStation 5, Xbox Series X/S',
    '/posters/elden-ring.svg',
    'Открытый мир Междуземья не объясняет правила — он их проверяет. Исследование, боссы и свобода собрать собственный путь в мире, придуманном Хидэтакой Миядзаки и Джорджем Мартином.'
  ),
  (
    4200,
    'Portal 2',
    2011,
    'PC, PlayStation 3, Xbox 360',
    '/posters/portal-2.svg',
    'Лучшая головоломка о порталах и худший работодатель во вселенной. Кооператив, юмор и финальная песня, которую невозможно забыть.'
  ),
  (
    274755,
    'Hades',
    2020,
    'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    '/posters/hades.svg',
    'Загрей сбегает из подземного царства снова и снова, а каждая смерть делает историю только лучше. Рогалик, в котором сюжет и механики работают как одно целое.'
  ),
  (
    9767,
    'Hollow Knight',
    2017,
    'PC, PlayStation 4, Xbox One, Nintendo Switch',
    '/posters/hollow-knight.svg',
    'Тихий, огромный и невероятно красивый мир Hallownest. Метроидвания, которая уважает любопытство игрока и не боится быть сложной.'
  ),
  (
    262382,
    'Disco Elysium',
    2019,
    'PC, PlayStation 5, Xbox Series X/S, Nintendo Switch',
    '/posters/disco-elysium.svg',
    'Детектив с амнезией, провалившийся в собственные мысли. Разговорная RPG, где самый важный бой — это спор с самим собой.'
  )
on conflict (rawg_id) do nothing;
