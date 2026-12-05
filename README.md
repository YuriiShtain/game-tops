# GameTops

Медиа-социальная сеть: игры, фильмы, сериалы и аниме, оценки, рецензии,
личные топы и ранги. React + TypeScript + Vite + Tailwind CSS + Supabase.

> **Текущее состояние:** Supabase подключён, в каталоге **2546 творчеств**:
> 1000 игр, 499 фильмов, 500 сериалов, 500 аниме и 47 мультфильмов.
> Работают админ-панель, PRO, шапки профиля, достижения, ответы на отзывы
> и модерация. Публичный сайт: [deploy-189dc5.netlify.app](https://deploy-189dc5.netlify.app).
> Актуальный чек-лист: [STATUS.md](STATUS.md), журнал работ:
> [docs/DIALOG.md](docs/DIALOG.md), безопасность: [SECURITY.md](SECURITY.md).
>
> Без `.env.local` проект автоматически переходит в полностью функциональный
> демо-режим на localStorage. Внешние аккаунты и секретные ключи должен создать
> владелец проекта: их нельзя сгенерировать из кода.

![GameTops — главная](docs/preview.png)

---

## Что готово

| День | Задача | Статус |
| --- | --- | --- |
| 1 | Vite + React + TS, Tailwind, Router, Zustand, структура папок | ✅ |
| 2 | Supabase Auth, `profiles`, RLS, `useAuth`, защита `/profile`, автосоздание профиля | ✅ |
| 3 | Схема `titles`, скрипт импорта RAWG с пагинацией и service role key | ✅ |
| 4 | Каталог: пагинация по 24, поиск, фильтры по платформе и году, сортировка | ✅ |
| 5 | Страница игры, оценки 1–10, комментарии, средний балл, распределение | ✅ |
| 6 | Профиль, свои оценки, создание и удаление топов, публичность | ✅ |
| 7 | Ранги, пересчёт очков, `vercel.json`, инструкция по деплою | ✅ |
| 8 | Фильмы, сериалы, аниме и полнометражные мультфильмы | ✅ 1546 медиа |
| 9 | Админ-панель: роли, блокировки, контент, оценки, топы | ✅ |
| 10 | 9 рангов со звёздами на аватарках | ✅ |
| 11 | PRO-страница, ручная выдача PRO, 3 PRO-места в рандоме | ✅ |
| 12 | Шапки профиля: стандартная и PRO | ✅ |
| 13 | Достижения, значки у никнейма, ответы на отзывы | ✅ |
| 14 | Никнеймы до 15 символов, фильтр мата и наркотиков | ✅ |

Дополнительно: демо-режим без Supabase, 40 локальных игр с постерами,
адаптивная вёрстка, публичные профили, случайные пользователи, toast-уведомления,
smoke-тесты, админ-модерация и мультикатегорийный каталог.

---

## Быстрый старт (демо)

```bash
cd game-tops
npm install
npm run dev
```

Открой `http://localhost:5173`.

Без `.env.local` приложение автоматически включает **демо-режим**:

- 40 игр с локальными SVG-постерами;
- 6 профилей, ~186 оценок и 4 топа в seed-данных;
- регистрация и вход работают локально;
- пароль в демо-режиме не проверяется — это заглушка, а не безопасность;
- все изменения хранятся в `localStorage` под ключом `gametops-demo-v3`.

Быстрый вход: кнопка **«Войти как PlayerOne»** на странице входа. У профиля уже
есть 4 оценки, топ и ранг «Критик».

Сброс демо-данных:

```js
localStorage.removeItem('gametops-demo-v3')
location.reload()
```

---

## Подключение Supabase

### 1. Создай проект

1. Зарегистрируйся на [supabase.com](https://supabase.com) и создай New Project.
2. Дождись инициализации базы.
3. Открой **SQL Editor**.

### 2. Примени схему

Скопируй содержимое файла
[`supabase/migrations/20261111000100_initial_schema.sql`](supabase/migrations/20261111000100_initial_schema.sql)
в SQL Editor и нажми **Run**.

Схема создаёт:

- `profiles` — публичный профиль, никнейм, аватар, `rank_points`;
- `titles` — каталог игр, средний балл и число оценок;
- `ratings` — оценка 1–10 и комментарий, уникальная пара `user_id + title_id`;
- `top_lists` и `top_list_items` — топы и позиции игр;
- триггер `handle_new_user` — создаёт профиль при регистрации;
- триггеры пересчёта среднего балла и ранга;
- RLS-политики и индексы (включая trigram-индекс для поиска);
- RPC `create_top_list` для атомарного создания топа.

Затем обязательно выполни расширение
[`20261201000100_media_admin_ranks.sql`](supabase/migrations/20261201000100_media_admin_ranks.sql):
оно добавляет категории, роли `user/admin`, блокировку аккаунтов, RLS для
админов и 9-уровневую систему рангов. **Первый профиль в базе становится
администратором.**

Опционально выполни [`supabase/seed.sql`](supabase/seed.sql) — 8 стартовых игр
для быстрой проверки. Для полного каталога лучше сразу запустить импорт RAWG.

### 3. Настрой Auth

В Supabase → **Authentication**:

- **Providers → Email** должен быть включён.
- Для локальной разработки удобно выключить **Confirm email**
  (Authentication → Sign In / Up → Email → Confirm email). Если оставить
  подтверждение, после регистрации приложение попросит перейти по ссылке из письма.
- **URL Configuration**:
  - Site URL: `http://localhost:5173`
  - Redirect URLs: `http://localhost:5173/**`
  - Позже добавь production-домен Vercel.

### 4. Добавь переменные окружения

Создай `.env.local` в корне `game-tops`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Значения: **Project Settings → API**:

- `Project URL` → `VITE_SUPABASE_URL`
- `anon public` key → `VITE_SUPABASE_ANON_KEY`

Перезапусти `npm run dev`. Если обе переменные заданы, приложение автоматически
переключается с демо-режима на Supabase — код менять не нужно. Бейдж `DEMO`
в шапке исчезнет.

**Service role key нельзя добавлять в `VITE_*`.** Он нужен только локальному
скрипту импорта.

### 5. Проверь сценарий

1. Зарегистрируйся с ником.
2. Открой профиль — ник должен появиться.
3. Поставь оценку игре, вернись в профиль — ранг вырастет.
4. Создай топ, сделай его публичным и открой ссылку `/tops/:id` в другом браузере.
5. Выйди из аккаунта и открой `/profile` — должен быть редирект на `/login`.

---

## Импорт игр из RAWG

1. Получи бесплатный ключ на [rawg.io/apidocs](https://rawg.io/apidocs).
2. Скопируй шаблон:

   ```bash
   cp .env.import.example .env.import
   ```

3. Заполни `.env.import`:

   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   RAWG_API_KEY=your-rawg-api-key
   GAMES_LIMIT=500
   ```

   Service role key: **Project Settings → API → service_role** (держи в секрете).

4. Запусти:

   ```bash
   npm run import:games
   ```

Скрипт [`scripts/import-games.js`](scripts/import-games.js):

- ходит по `/games` с `page_size=40` и пагинацией;
- сохраняет `name`, `released`, `background_image`, `platforms`;
- делает upsert по `rawg_id`, поэтому повторный запуск не создаёт дубликаты;
- пишет батчами по 100;
- повторяет запросы при 429/5xx;
- печатает прогресс и итоговое количество строк.

Для быстрой проверки поставь `GAMES_LIMIT=24`. Описания у импортированных игр
пустые (RAWG не отдаёт их в списочном запросе) — страница игры покажет
аккуратную заглушку. Постеры будут настоящими, с CDN RAWG.

### Фильмы, сериалы и аниме

После применения медиа-миграции запусти:

```bash
npm run import:media
```

Скрипт [`scripts/import-media.js`](scripts/import-media.js) без дополнительных
ключей загружает:

- фильмы из Cinemeta;
- сериалы из Cinemeta;
- аниме из AniList.

Сейчас импортировано по 500 штук каждой категории (у фильмов 499 из-за
дубликата IMDb). Лимит задаётся переменной `MEDIA_LIMIT` в `.env.import`,
максимум — 500 на категорию. Повторный запуск обновляет существующие записи
и добавляет новые, дубликатов не будет.

Проверить источники без записи в базу:

```bash
$env:DRY_RUN='1'; npm run import:media
```

### Как увеличить каталог

Открой `.env.import` и измени лимиты:

```env
GAMES_LIMIT=1000
MEDIA_LIMIT=500
```

Затем запусти:

```bash
npm run import:games
npm run import:media
```

Только одну категорию:

```bash
npm run import:media -- anime
npm run import:media -- movies
npm run import:media -- series
```

После импорта обнови страницу — данные читаются из Supabase, пересборка сайта
не нужна.

Если нужны конкретные фильмы или сериалы, которых нет в топ-каталоге, добавь
их вручную в админке: `/admin → Контент → Добавить`.

---

## Ранги

Формула из плана:

```text
rank_points = количество оценок × 2 + количество непустых комментариев × 1
```

| Ранг | Очки | Звезда |
| --- | ---: | --- |
| Новичок | 0–10 | белая |
| Критик | 11–50 | бронзовая |
| Эксперт | 51–150 | серебряная |
| Легенда | 151–300 | золотая |
| Мастер | 301–600 | изумрудная |
| Гуру | 601–1000 | аметистовая |
| Оракул | 1001–1600 | рубиновая |
| Титан | 1601–2500 | чёрная |
| Хранитель | 2501+ | чёрная с золотыми краями |

В Supabase очки пересчитывает триггер `ratings_aggregate` → `recalculate_profile_rank`
при вставке, изменении и удалении оценки. В демо-режиме — функция
`recalculateProfile` в `src/lib/demoApi.ts`.

---

## Админ-панель

Маршрут: `/admin`. Первый профиль в базе получает роль `admin`; остальные —
`user`. Если профили уже были, миграция повышает самый ранний.

Возможности:

- поиск пользователей;
- назначение роли `user/admin`;
- блокировка и разблокировка аккаунтов;
- добавление, редактирование и удаление тайтлов;
- модерация оценок и комментариев;
- удаление топов и смена их публичности;
- статистика по категориям.

Заблокированный пользователь может читать сайт, но не может ставить оценки,
комментировать, менять профиль и создавать топы. Это проверяется и в UI,
и RLS-политиками в базе.

Админ-действия защищены функциями `is_admin()` и RPC
`admin_set_user_blocked` / `admin_set_user_role`: назначить себя
администратором через обычный API нельзя.

---

## Деплой на Netlify

Текущий публичный сайт: [deploy-189dc5.netlify.app](https://deploy-189dc5.netlify.app).

Самый простой способ обновить его без Git:

```bash
npm run build
```

Затем перетащить папку `dist` (или свежий архив) в
[app.netlify.com/drop](https://app.netlify.com/drop). В `public/_redirects`
и [netlify.toml](netlify.toml) уже настроен SPA-fallback.

Для деплоя из Git: **Add new project → Import from Git → game-tops**,
build command `npm run build`, publish directory `dist`.

---

## Деплой на Vercel (альтернатива)

1. Запушь проект в GitHub:

   ```bash
   git init
   git add .
   git commit -m "GameTops MVP"
   git branch -M main
   git remote add origin https://github.com/USER/game-tops.git
   git push -u origin main
   ```

2. В [vercel.com](https://vercel.com) → **Add New → Project** → выбери репозиторий.
3. Настройки:
   - Framework Preset: **Vite** (определится сам)
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Environment Variables (для Production, Preview и Development):

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. Нажми **Deploy**.
6. Вернись в Supabase → Authentication → URL Configuration:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/**`
7. Открой production-URL и пройди проверку: регистрация → оценка → рост ранга.
8. [`vercel.json`](vercel.json) уже содержит SPA-rewrite на `index.html`, чтобы
   прямые ссылки `/catalog`, `/titles/1`, `/tops/1` не давали 404.

---

## Скрипты

| Команда | Что делает |
| --- | --- |
| `npm run dev` | dev-сервер Vite |
| `npm run build` | typecheck + production-сборка |
| `npm run preview` | локальный просмотр `dist` |
| `npm run typecheck` | TypeScript без сборки |
| `npm run lint` | Oxlint |
| `npm run import:games` | импорт RAWG → Supabase |
| `npm run import:media` | импорт фильмов, сериалов и аниме (Cinemeta + AniList) |
| `npm run test:demo` | проверка демо-API без браузера |
| `npm run test:smoke` | Playwright smoke-тест (нужен запущенный `npm run dev`) |
| `npm run check:supabase` | проверка таблиц и настроек Auth в живом Supabase |
| `npm run check:expansion` | проверка, что медиа/админ-миграция применена |
| `npm run security:check` | проверка RLS анонимным ключом |

`test:smoke` использует `playwright-core` и системный Chrome. Если Chrome
установлен в другом месте, задай `CHROME_PATH`. Скриншоты складываются в
`artifacts/`.

---

## Структура

```text
game-tops/
├─ public/
│  └─ posters/                  # 40 локальных SVG-постеров для демо
├─ scripts/
│  ├─ import-games.js           # RAWG → Supabase
│  ├─ import-media.js           # фильмы/сериалы/аниме → Supabase
│  ├─ test-demo-api.mjs         # проверка данных/фильтров/рангов
│  ├─ smoke.mjs                 # браузерный smoke-тест
│  └─ generate-posters.py       # генератор демо-постеров
├─ src/
│  ├─ components/               # Layout, GameCard, Modal, TopListForm, UI
│  ├─ hooks/
│  │  ├─ useAuth.tsx            # сессия, профиль, вход/регистрация
│  │  └─ useTitles.ts           # каталог, debounce, пагинация
│  ├─ lib/
│  │  ├─ api.ts                 # переключение demo/Supabase
│  │  ├─ demoApi.ts             # локальная реализация API
│  │  ├─ demoData.ts            # seed-профили, игры, оценки, топы
│  │  ├─ demoStore.ts           # Zustand + persist
│  │  ├─ supabase.ts            # клиент и проверка env
│  │  ├─ supabaseApi.ts         # запросы к Supabase
│  │  ├─ adminApi.ts            # админ-запросы и RPC-модерация
│  │  ├─ categories.ts          # категории: игры/кино/сериалы/аниме
│  │  ├─ ranks.ts               # 9 уровней и цвета звёзд
│  │  └─ types.ts
│  ├─ pages/                    # Home, Catalog, TitlePage, Profile, Login, TopListPage, AdminPage
│  ├─ store/                    # catalogStore, toastStore
│  ├─ App.tsx
│  └─ index.css                 # Tailwind v4 + дизайн-токены
├─ supabase/
│  ├─ migrations/               # схема, RLS, триггеры, медиа и админ-миграция
│  └─ seed.sql                  # 8 стартовых игр
├─ .env.example                 # фронтенд
├─ .env.import.example          # импорт RAWG
└─ vercel.json
```

---

## Как устроен код

- **Режим определяется автоматически.** `src/lib/api.ts` выбирает
  `supabaseApi` или `demoApi` по наличию `VITE_SUPABASE_URL` и
  `VITE_SUPABASE_ANON_KEY`. Оба модуля реализуют один контракт.
- **Демо-режим — не мок в компонентах.** Это полноценный слой данных на
  Zustand + persist: фильтры, пагинация, upsert оценки, средние баллы, RLS-подобная
  проверка приватности топов и пересчёт ранга.
- **Zustand** используется для фильтров каталога, toast-уведомлений и демо-БД.
- **Tailwind CSS v4** подключён через `@tailwindcss/vite`; дизайн-токены и
  компонентные классы — в `src/index.css`.
- **RLS включён на всех таблицах.** `titles` доступны только на чтение;
  запись — через service role в скрипте импорта или через админ-политику.
- **Роли и блокировки** проверяются в базе через `is_admin()` /
  `is_blocked_user()`; повысить себя до админа обычным API нельзя.
- **Средний балл и ранг** обновляются триггерами, поэтому клиент не может
  подделать агрегаты.
- **Категории** хранятся в `titles.category`; один каталог и одна система
  оценок используются для игр, фильмов, сериалов и аниме.

---

## Проверки, которые уже пройдены

- `npm run build` — успешная сборка;
- `npm run test:demo` — 40 игр, фильтры, поиск, пересчёт среднего балла,
  создание/удаление топа, приватность, регистрация;
- `npm run test:smoke` — каталог (24 карточки на страницу), страница игры,
  мобильное меню и каталог на живых данных; в демо-режиме дополнительно
  проверяются публичный топ, вход демо-игроком, создание топа, редирект
  `/profile → /login`, регистрация, сохранение оценки и ранг «Новичок»;
- `npm run check:supabase` — таблицы, настройки Auth и скриншот живого сайта;
- живой Supabase — регистрация, вход, выход, защита профиля, оценка,
  пересчёт ранга (`rank_points = 3` за одну оценку с комментарием), создание
  публичного топа; 0 ошибок в консоли;
- прямые маршруты на `vite preview` отдают приложение (SPA fallback).

---

## Ограничения MVP

- Только игры — фильмов нет, как и договаривались.
- Нет drag-and-drop: порядок в топе меняется стрелками вверх/вниз.
- Нет загрузки аватара в Storage — только URL на внешнее изображение.
- Нет редактирования топа после создания; можно удалить и собрать заново.
- Нет сброса пароля и смены email в UI.
- Комментарий хранится в `ratings`, отдельной таблицы комментариев нет.
- Демо-авторизация локальная и не является защитой.
- Импорт RAWG не запрашивает описания для каждой игры, чтобы не делать 500
  дополнительных запросов.
- Профили видны всем авторизованным и анонимным читателям — так требует план.

---

## Troubleshooting

**В Supabase после регистрации нет строки в `profiles`.**
Проверь, что SQL-миграция выполнена целиком и триггер `on_auth_user_created`
существует. В Auth → Users пользователь должен быть. Если включал Confirm email —
сначала подтверди почту.

**Каталог пуст.**
Выполни `npm run import:games` или `supabase/seed.sql`. Проверь, что в
`.env.local` правильный URL проекта.

**Ошибка RLS / `new row violates row-level security policy`.**
Проверь, что пользователь залогинен, `user_id` совпадает с `auth.uid()`, а
политики из миграции созданы. Для записи в `titles` нужен service role key —
из браузера это запрещено намеренно.

**`Неверный email или пароль`, хотя пароль правильный.**
Возможно, email не подтверждён. Проверь письмо или отключи Confirm email для
локальной разработки.

**Изменения `.env.local` не применяются.**
Перезапусти dev-сервер. Vite читает env при старте, а переменные должны
начинаться с `VITE_`.

**На Vercel прямой URL даёт 404.**
Убедись, что `vercel.json` попал в репозиторий и задеплоен. Он перенаправляет
все маршруты на `index.html`.

**Импорт пишет «Не хватает переменных окружения».**
Создай `.env.import` из `.env.import.example`; `npm run import:games` читает
именно этот файл.

**Хочу начать демо с чистого листа.**
Удали `gametops-demo-v3` из localStorage и обнови страницу.

---

## Лицензия и данные

Учебный MVP. Постеры демо-игр сгенерированы локально и не являются официальными
обложками. При подключении RAWG используются изображения с их CDN — соблюдай
условия RAWG API. Названия игр принадлежат правообладателям.
