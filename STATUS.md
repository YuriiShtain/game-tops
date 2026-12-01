# GameTops — текущий статус

Последнее обновление: **15 ноября 2026**.

Этот файл — точка восстановления контекста. Если история чата потеряется,
начни с него и [README.md](README.md).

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
| Supabase Database | ✅ 5 таблиц, RLS включён |
| Email confirmation | ✅ выключен |
| Каталог RAWG | ✅ **500 игр импортированы из RAWG** |
| Постеры RAWG | ✅ загружаются с CDN |
| Vercel | ⏳ деплой ещё не выполнен |

**Проект Supabase:** `pgljadxchvycubxliivh`  
**URL:** `https://pgljadxchvycubxliivh.supabase.co`

Ключи лежат локально:

- `.env.local` — URL и anon key для фронтенда;
- `.env.import` — URL, `service_role` и RAWG key для импорта.

Оба файла исключены из Git. **Не коммить и не присылать в чат `service_role`.**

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
- сборка `npm run build`;
- 0 ошибок в консоли.

Тестовые аккаунты и их оценки/топы **удалены**. Сейчас в базе:

- **500 игр;**
- 0 профилей;
- 0 оценок;
- 0 топов.

Два дубликата seed-игр (Hades и Disco Elysium) тоже удалены. SQL-seed
исправлен: теперь там настоящие `rawg_id`, поэтому повторный импорт не создаст
дубликаты.

---

## Следующий шаг: деплой на Vercel

1. Создай репозиторий на GitHub и запушь проект:

   ```bash
   cd C:\Users\SystemX\Documents\deepseek-harness\default-workspace\game-tops
   git init
   git add .
   git commit -m "GameTops MVP"
   git branch -M main
   git remote add origin https://github.com/ТВОЙ_АККАУНТ/game-tops.git
   git push -u origin main
   ```

2. В Vercel: **Add New → Project** → выбери репозиторий.
3. Framework Preset: **Vite**, Build Command: `npm run build`, Output: `dist`.
4. Добавь переменные для Production, Preview и Development:

   ```env
   VITE_SUPABASE_URL=https://pgljadxchvycubxliivh.supabase.co
   VITE_SUPABASE_ANON_KEY=...
   ```

5. В Supabase → **Authentication → URL Configuration** добавь production-домен:
   - Site URL: `https://твой-проект.vercel.app`
   - Redirect URLs: `https://твой-проект.vercel.app/**`

6. Проверь на телефоне: регистрация → вход → оценка → ранг → топ.

`vercel.json` уже содержит SPA-rewrite, чтобы прямые ссылки не давали 404.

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
