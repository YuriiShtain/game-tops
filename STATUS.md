# GameTops — текущий статус

Последнее обновление: **5 декабря 2026**.

Этот файл — точка восстановления контекста. Если история чата потеряется,
начни с него, [README.md](README.md), [журнала диалога](docs/DIALOG.md) и
[аудита безопасности](SECURITY.md).

## Текущее состояние

Все три миграции применены:

```text
20261204000300_pro_animation_random_users.sql
20261205000100_banners_replies_achievements.sql
20261205000200_nickname_badges_moderation.sql
```

В каталоге **2546 творчеств**:

- 1000 игр;
- 499 фильмов;
- 500 сериалов;
- 500 аниме;
- 47 полнометражных мультфильмов.

Работают:

- страница `/pro` и редактирование через админку;
- ручная выдача PRO;
- 25 обычных + 3 PRO места в блоке случайных пользователей, смена каждые 2 часа;
- шапки профиля: стандартная и PRO-шапка;
- ответы на отзывы;
- 15 достижений и выбор до 3 значков после никнейма;
- никнеймы до 15 символов, запрет матов/наркотических слов;
- маскировка матов и наркотических слов в отзывах, ответах и топах.

Публичный сайт обновлён и проверен:

- билд `index-CWn7YQvC.js`;
- 2546 творчеств;
- 47 мультфильмов;
- `/pro` и `/animation` работают.

Осталось только отправить Git-коммиты (`git push`).

---

## Где находится проект

```text
C:\Users\SystemX\Documents\deepseek-harness\default-workspace\game-tops
```

Запуск:

```bash
cd C:\Users\SystemX\Documents\deepseek-harness\default-workspace\game-tops
npm run dev
```

Сайт: `http://localhost:5173`

После перезагрузки компьютера сервер нужно запустить заново. Все файлы,
ключи и данные Supabase сохранятся.

---

## Что подключено

| Компонент | Состояние |
| --- | --- |
| React + TypeScript + Vite | ✅ |
| Tailwind CSS v4 | ✅ |
| React Router | ✅ |
| Zustand | ✅ |
| Supabase Auth | ✅ вход по email/паролю работает |
| Supabase Database | ✅ схема + медиа/админ-миграция применены, RLS включён |
| Email confirmation | ✅ выключен |
| Каталог RAWG | ✅ **1000 игр** |
| Фильмы | ✅ **499 фильмов из Cinemeta** |
| Сериалы | ✅ **500 сериалов из Cinemeta** |
| Аниме | ✅ **500 аниме из AniList** |
| Мультфильмы | ✅ **47 полнометражных из Cinemeta** |
| Всего творчеств | ✅ **2546** |
| Админ-панель | ✅ работает, `AdminGT` — администратор |
| PRO | ✅ страница, ручная выдача, 3 места в рандоме |
| Шапки профиля | ✅ стандартная + PRO |
| Достижения | ✅ 15 штук, значки у никнейма |
| Ответы на отзывы | ✅ |
| Модерация текста | ✅ ник до 15, мат и наркотики |
| 9 рангов со звёздами | ✅ проверено на живой базе |
| GitHub | ⚠️ локальные коммиты ещё не отправлены |
| Netlify | ✅ финальный билд: `https://deploy-189dc5.netlify.app` |
| Vercel | ⏸ не используется |

**Проект Supabase:** `pgljadxchvycubxliivh`  
**URL:** `https://pgljadxchvycubxliivh.supabase.co`

Ключи лежат локально:

- `.env.local` — URL и anon key для фронтенда;
- `.env.import` — URL, `service_role` и RAWG key для импорта.

Оба файла исключены из Git. **Не коммить и не присылать в чат `service_role`.**

---

## Расширение 1.0 — применено

SQL-миграция выполнена:

[20261201000100_media_admin_ranks.sql](supabase/migrations/20261201000100_media_admin_ranks.sql)

Импорт 1499 медиа завершён:

```text
1000 игр + 499 фильмов + 500 сериалов + 500 аниме = 2499 тайтлов
```

`AdminGT` получил роль `admin`. Админка доступна по `/admin`.

Публичный сайт обновлён новым билдом:

```text
https://deploy-189dc5.netlify.app
```

Проверено: загружается новый JS `index-KWrjbCcL.js`, в шапке есть
«Фильмы / Сериалы / Аниме», каталог фильмов отдаёт 24 карточки на страницу.
Ошибок в консоли нет.

---

## Что уже проверено

- регистрация → автоматическое создание профиля;
- вход и выход;
- защита `/profile`: после выхода редирект на `/login`;
- сохранение оценки и комментария;
- пересчёт ранга триггером: 1 оценка + 1 комментарий = 3 очка;
- создание публичного топа;
- чтение и запись через RLS;
- импорт 500 игр из RAWG;
- 24 карточки на страницу, поиск, фильтры, пагинация;
- загрузка постеров RAWG;
- новые разделы, звёзды рангов и админ-маршрут проверены в изолированном
  демо-режиме, 0 ошибок в консоли;
- на живой базе: 2499 тайтлов, 24 карточки на страницу, постеры Cinemeta/AniList;
- админ-панель: блокировка и разблокировка пользователя, создание и удаление
  тайтла — проверено через UI;
- заблокированный пользователь видит баннер и не может поставить оценку;
- 0 ошибок в консоли;
- сборка `npm run build`.

Тестовые QA-аккаунты и тестовый тайтл **удалены**. Сейчас в базе:

- **2499 тайтлов:**
  - 1000 игр;
  - 499 фильмов;
  - 500 сериалов;
  - 500 аниме;
- 1 профиль (`AdminGT`, роль `admin`);
- 4 оценки;
- 0 топов.

Два дубликата seed-игр (Hades и Disco Elysium) тоже удалены. SQL-seed
исправлен: теперь там настоящие `rawg_id`, поэтому повторный импорт не создаст
дубликаты.

---

## Публичный сайт

Сайт опубликован на Netlify:

```text
https://deploy-189dc5.netlify.app
```

В Supabase → **Authentication → URL Configuration** нужно указать:

- Site URL: `https://deploy-189dc5.netlify.app`
- Redirect URLs: `https://deploy-189dc5.netlify.app/**`

После этого проверить с телефона: регистрация → вход → оценка → ранг → топ.

---

## Если вернуться на Vercel

Репозиторий уже создан и запушен:

```text
https://github.com/YuriiShtain/game-tops
```

1. В Vercel: **Add New → Project** → выбери `game-tops`.
2. Framework Preset: **Vite**, Build Command: `npm run build`, Output: `dist`.
3. Добавь переменные для Production, Preview и Development:

   ```env
   VITE_SUPABASE_URL=https://pgljadxchvycubxliivh.supabase.co
   VITE_SUPABASE_ANON_KEY=...
   ```

   Значение anon key возьми из `.env.local`.
4. Нажми **Deploy**.
5. В Supabase → **Authentication → URL Configuration** добавь production-домен:
   - Site URL: `https://твой-проект.vercel.app`
   - Redirect URLs: `https://твой-проект.vercel.app/**`
6. Проверь на телефоне: регистрация → вход → оценка → ранг → топ.

`vercel.json` уже содержит SPA-rewrite, чтобы прямые ссылки не давали 404.

### Если Vercel блокирует номер телефона

Vercel иногда временно блокирует проверку номера на 12 часов для новых
аккаунтов. Это антифрод-защита, а не ошибка проекта. Можно подождать 12 часов,
отключить VPN и попробовать снова с обычного мобильного номера.

Быстрая альтернатива — **Netlify Drop**, регистрация через GitHub обычно без
телефона:

1. Открой [app.netlify.com/drop](https://app.netlify.com/drop).
2. Войди через GitHub.
3. Перетащи архив:

   ```text
   C:\Users\SystemX\Documents\deepseek-harness\default-workspace\game-tops-netlify-drop.zip
   ```

4. Netlify выдаст ссылку вида `https://....netlify.app`.
5. Эту ссылку добавь в Supabase → Authentication → URL Configuration.

Архив уже собран из `dist` и содержит SPA-редирект `_redirects`. Конфигурация
для деплоя из Git лежит в [netlify.toml](netlify.toml).

---

## Если нужно повторить импорт RAWG

```bash
npm run import:games
```

Скрипт:

- читает `.env.import`;
- запрашивает RAWG с пагинацией;
- делает upsert по `rawg_id`;
- не создаёт дубликаты при повторном запуске;
- пишет батчами по 100.

Можно изменить `GAMES_LIMIT` в `.env.import`, например `GAMES_LIMIT=100`.

---

## Полезные команды

```bash
npm run dev          # сервер разработки
npm run build        # typecheck + production-сборка
npm run preview      # просмотр production-сборки
npm run typecheck    # только TypeScript
npm run lint         # Oxlint
npm run test:demo    # проверка демо-API без браузера
npm run import:games # импорт RAWG → Supabase
```

---

## Важные файлы

- [README.md](README.md) — полная инструкция;
- [supabase/migrations/20261111000100_initial_schema.sql](supabase/migrations/20261111000100_initial_schema.sql) — схема, RLS, триггеры;
- [supabase/seed.sql](supabase/seed.sql) — 8 стартовых игр;
- [scripts/import-games.js](scripts/import-games.js) — импорт RAWG;
- `src/lib/supabaseApi.ts` — все запросы к Supabase;
- `src/lib/demoApi.ts` — демо-режим без ключей.

---

## Резервная копия

Полный архив проекта лежит вне репозитория:

```text
C:\Users\SystemX\Documents\deepseek-harness\default-workspace\backups\game-tops-backup-2026-11-15_1612.zip
```

Внутри: исходники, SQL, документация, превью, `database-export.json`
(снимок 500 игр), `.env.local` и `.env.import`.

**Архив содержит секретные ключи.** Не публикуй его, не загружай в GitHub и не
передавай третьим лицам. Рядом лежит `backup-info.txt` с SHA-256 и инструкцией
по восстановлению.

---

## Если что-то сломалось

**`DEMO` в шапке снова появился.**  
Проверь `.env.local`: там должны быть `VITE_SUPABASE_URL` и
`VITE_SUPABASE_ANON_KEY`. Перезапусти `npm run dev`.

**Каталог пуст.**  
Проверь `select count(*) from public.titles;` в SQL Editor. Должно быть 500.
Если 0 — запусти `npm run import:games`.

**Регистрация просит подтвердить email.**  
Authentication → Providers → Email → выключить **Confirm email** → Save.

**Ошибка RLS при записи.**  
Проверь, что пользователь вошёл, а SQL-миграция применена целиком.

**Импорт пишет про отсутствующие переменные.**  
Заполни `.env.import`, он читается командой `npm run import:games`.
