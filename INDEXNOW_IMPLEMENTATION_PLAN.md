# План реализации IndexNow для kaelis-website-new

## Назначение этого документа

Этот файл — самодостаточная инструкция для агента, который будет реализовывать
IndexNow в данном репозитории. Выполняй работу в полном объёме, но не создавай
и не меняй внешние ресурсы, не публикуй контент и не настраивай секреты без
явного разрешения пользователя. Если один из обязательных внешних ресурсов
отсутствует, сначала сообщи об этом и запроси необходимые доступы/значения.

До написания кода прочитай применимые инструкции из `AGENTS.md` и актуальную
документацию установленного Next.js в `node_modules/next/dist/docs/`. Для
проверки интерфейса и production-результата используй Playwright MCP. Для
изменений или проверки конфигурации Sanity используй Sanity MCP, но не меняй
Sanity без подтверждения пользователя.

## Цель

После публикации, изменения, снятия с публикации или удаления SEO-контента:

1. production-версия сайта должна быть пересобрана на Vercel;
2. только после успешного production-деплоя IndexNow должен получить новые,
   изменённые или удалённые canonical URL;
3. повторные, опоздавшие и параллельные вебхуки не должны вызывать
   преждевременную или многократную отправку.

IndexNow уведомляет участвующие поисковые системы о смене URL. HTTP 200/202
подтверждает приём уведомления, а не гарантирует обход или индексацию. Google
не использует IndexNow, поэтому существующие sitemap, robots и SEO-разметку
нельзя убирать или заменять.

## Результаты исследования текущего проекта

### Технологии и маршруты

- Это Next.js 16.4.6 App Router, исходники приложения находятся в `src/app`.
- Канонический origin задаётся `NEXT_PUBLIC_SITE_URL`, с fallback
  `https://kaelisai.com`: `src/lib/seo/index.ts`.
- Локали в URL: `en`, `ru`, `ua`; внутренняя `uk` конвертируется в
  URL-префикс `ua`: `src/lib/routing.ts`.
- Sitemap строится в `src/app/sitemap.ts`. В ней есть статические страницы,
  хабы статей, статьи из Sanity и SEO-страницы Tarot из Sanity.
- Статья имеет маршрут `/{locale}/articles/{slug}`, где `slug` в данных
  Sanity может начинаться с `/`; перед построением URL этот первый слеш
  убирается.
- SEO-страница Tarot имеет маршрут
  `/{locale}/tarot/{categorySlug}` или
  `/{locale}/tarot/{categorySlug}/{spreadSlug}`.
- `src/app/[locale]/tarot/[...slug]/page.tsx` использует
  `generateStaticParams` и `dynamicParams = false`. Новая Tarot-страница
  не появится без новой сборки.
- `scripts/build.mjs` перед `next build` получает и сохраняет временный
  снимок каталога из основного backend API. Следовательно, простое
  `revalidatePath` не является достаточной заменой полноценной сборки.
- Публичный клиент Sanity в `src/lib/articles/client.ts` сейчас настроен с
  `useCdn: true`. Для сборки сразу после публикации следует получать
  published-данные через live API, иначе CDN может вернуть предыдущую версию.

### Источники контента

- `articlesItem` — статьи Sanity; запросы и sitemap-данные находятся в
  `src/lib/articles/content.ts`.
- `tarotPage` — SEO-страницы Tarot из Sanity; маршруты находятся в
  `src/lib/categories/tarotPageContent.ts`.
- `blogCategory` не создаёт отдельную публичную страницу, но меняет
  `/{locale}/articles`, поэтому тоже должен вызывать rebuild и уведомление
  хаба статей.
- Категории и расклады основного backend API влияют на sitemap/страницы в
  сборке. Их изменения не генерируют событие Sanity и не должны молча
  игнорироваться: см. раздел «Изменения backend-каталога».

### Важное архитектурное решение

Не отправляй URL в IndexNow непосредственно из Sanity webhook:

```text
Sanity publish → IndexNow   # запрещённый порядок: HTML может быть старым
```

Нужен следующий порядок:

```text
Sanity publish/delete
  → POST /api/indexnow/sanity
  → проверка Sanity-подписи, построение кандидатов URL, постоянная очередь
  → POST Vercel Deploy Hook
  → Vercel production build/deployment
  → deployment.succeeded webhook
  → POST /api/indexnow/vercel
  → проверка подписи Vercel и production sitemap
  → POST https://api.indexnow.org/indexnow
```

Прямой webhook Sanity на Vercel Deploy Hook запускает rebuild, но не сохраняет
информацию о том, какой документ и URL изменился; кроме того, он не сообщает,
когда deployment стал production-ready. Поэтому его недостаточно для точной
автоматизации IndexNow.

## Обязательные внешние предпосылки

Не начинай production-настройку без подтверждения этих пунктов:

1. **Vercel project и тариф.** В Vercel должен быть проект, привязанный к этому
   репозиторию и production-ветке. Нужна возможность создать:
   - Deploy Hook (входящий URL для запуска сборки);
   - outgoing webhook на событие `deployment.succeeded` только для данного
     проекта.

   Dashboard-configurable Vercel webhooks доступны на планах Pro/Enterprise.
   Если текущий тариф этого не позволяет, остановись и согласуй альтернативу:
   GitHub Actions/CI или внешний worker, который получает завершение production
   deploy и вызывает тот же endpoint.

2. **Постоянное хранилище очереди.** В репозитории нет базы/KV. Нельзя хранить
   pending URL в памяти Route Handler: Vercel serverless-инстансы не разделяют
   память и могут завершиться в любой момент.

   Рекомендуемый вариант — подключить Vercel-совместимый Redis/KV, например
   Upstash Redis через Vercel Marketplace. Если в инфраструктуре уже есть
   подходящий Redis/БД, используй его вместо добавления нового сервиса.
   До выбора провайдера не подменяй постоянную очередь файлом, module variable
   или in-memory Map.

3. **Доступы.** Потребуются права:
   - в Sanity Manage: создать документный webhook;
   - в Vercel: создать Deploy Hook, outgoing webhook и environment variables;
   - к выбранному постоянному хранилищу.

4. **Production host.** До включения проверь, что
   `NEXT_PUBLIC_SITE_URL` в Vercel — точный canonical production origin
   (`https://kaelisai.com` или иной подтверждённый host). Для IndexNow
   `kaelisai.com` и `www.kaelisai.com` — разные host.

## Переменные окружения

Добавь перечисленные переменные в `.env.example` с пустыми/примерными
значениями и настрой их в Vercel для Production. Не добавляй реальные значения
в Git, логи, ответы API или клиентский bundle.

```dotenv
# Publicly verifiable IndexNow key. Do not use NEXT_PUBLIC_ prefix.
INDEXNOW_KEY=""
INDEXNOW_KEY_LOCATION=""
INDEXNOW_ENDPOINT="https://api.indexnow.org/indexnow"

# Validates incoming Sanity document webhook.
SANITY_INDEXNOW_WEBHOOK_SECRET=""

# Server-only bearer URL that starts a Vercel production deployment.
VERCEL_DEPLOY_HOOK_URL=""

# Validates the outgoing Vercel deployment.succeeded webhook.
VERCEL_INDEXNOW_WEBHOOK_SECRET=""
VERCEL_INDEXNOW_PROJECT_ID=""

# Names depend on the selected durable KV implementation.
INDEXNOW_KV_REST_URL=""
INDEXNOW_KV_REST_TOKEN=""
```

Правила:

- `INDEXNOW_KEY_LOCATION` должен быть полным URL вида
  `https://canonical-host/<key>.txt`.
- Не используй `NEXT_PUBLIC_` ни для одного из перечисленных секретов.
- Сам IndexNow key будет публичен в verification-файле по спецификации. Это не
  причина публиковать Vercel hook URL или webhook secrets.
- В логах допускается писать только короткий fingerprint ключа, но не ключ.

## План реализации

### Этап 0. Зафиксировать внешние решения

1. Подтверди canonical host, Vercel project ID, production branch и наличие
   исходящих Vercel webhooks.
2. Выбери и подключи постоянный KV/Redis. Зафиксируй пакет и формат переменных
   окружения до внесения кода.
3. Создай один IndexNow key из 8–128 символов `a-z A-Z 0-9 -`. Это
   бесплатно: ключ не требует регистрации в Bing или оплаты.
4. Подтверди, что scope первого релиза — published Sanity documents
   `articlesItem`, `tarotPage`, `blogCategory`. Изменения backend-каталога
   рассматриваются отдельным триггером ниже.

Если пользователь не дал права/значения для внешнего сервиса, можно
реализовать изолированные типы, unit-тесты и adapters, но нельзя заявлять, что
автоматизация production готова.

### Этап 1. Verification-файл IndexNow

1. Создай `public/<INDEXNOW_KEY>.txt`.
2. Файл должен быть UTF-8 без BOM и содержать только ключ, без Markdown,
   HTML, перенаправления и лишних символов.
3. Не создавай Route Handler для этого файла: статический asset из `public`
   проще и надёжнее.
4. После deploy проверь Playwright-ом:
   - URL `INDEXNOW_KEY_LOCATION` отвечает 200;
   - `Content-Type` — текстовый;
   - тело после точной нормализации конца строки равно ключу;
   - запрос не перенаправлен на HTML/locale route.

### Этап 2. Fresh Sanity data во время build

Цель — не менять поведение публичных запросов в runtime, а только заставить
статическую сборку брать fresh published data.

1. В `src/lib/articles/client.ts` введи явную конфигурацию
   `SANITY_USE_CDN`:
   - по умолчанию runtime продолжает использовать CDN;
   - если `SANITY_USE_CDN=false`, клиент использует `useCdn: false`.
2. В `scripts/build.mjs` перед запуском дочернего `next build` передавай
   `SANITY_USE_CDN=false` в env child process.
3. Не включай draft perspective и не добавляй write token: сборка должна читать
   только published content.
4. Добавь тест/проверку, что build-режим применяет live API. Не печатай
   project tokens или полный env в output.

### Этап 3. Модуль маршрутов и кандидатов

Создай server-only модуль, например `src/lib/indexnow/routes.ts`. Его задача
— единственное место, где payload CMS превращается в canonical URL.

Введи строгие типы для:

- входного Sanity document event;
- состояния `before` и `after`;
- `IndexNowCandidate`: `url`, `kind` (`upsert` / `delete`),
  `documentId`, `updatedAt`, `dependencyUrl`, `sourceEventId`.

Поддерживаемые сопоставления:

| Тип Sanity | Поле | Публичные кандидаты |
|---|---|---|
| `articlesItem` | `language`, `slug.current` | `/{locale}/articles/{slug}`, плюс `/{locale}/articles` |
| `tarotPage` | `language`, `categorySlug`, `spreadSlug` | `/{locale}/tarot/{categorySlug}[/spreadSlug]`, плюс `/{locale}/tarot` |
| `blogCategory` | `language` | `/{locale}/articles` |

Требования:

1. Конвертируй только разрешённые locale `en`, `ru`, `ua`; `uk` в
   Sanity должен стать URL locale `ua`.
2. Удали только начальный `/` у article slug; отвергай slug/path с
   `?`, `#`, обратным слешем, пустыми сегментами и невалидными символами.
3. Создавай URL через `new URL(path, siteOrigin)`, не конкатенацией строк.
4. Проверяй `https:`, отсутствие userinfo и точное совпадение hostname с
   canonical origin.
5. Для update, который меняет slug, locale, categorySlug или spreadSlug:
   поставь в очередь старый URL как `delete` и новый как `upsert`.
6. Для delete/unpublish используй состояние `before`. Для create/update —
   `after`.
7. Не отправляй обычные обновления persistently `noIndex` страниц. Однако
   при переходе indexable → `noIndex` отправь URL один раз как `upsert`,
   чтобы поисковик увидел новый noindex directive; при удалении прежней
   indexable страницы отправь `delete`.
8. Hub URL зависит от изменения detail URL: не пытайся подтвердить hub через
   `lastmod`; отправляй его только после подтверждения его detail dependency
   либо при `blogCategory` event после успешного deploy.

Не допускай arbitrary URL из webhook payload к исходящему `fetch`.

### Этап 4. Постоянная очередь и идемпотентность

Создай интерфейс, например `src/lib/indexnow/store.ts`, и production adapter
для согласованного KV/Redis. Не смешивай работу с конкретным провайдером с
логикой webhook.

Минимальная модель pending task:

```text
id: deterministic hash(source, documentId, url, updatedAt, kind)
url: canonical URL
kind: upsert | delete
documentId: string
updatedAt: ISO timestamp
dependencyUrl: canonical detail URL | null
status: pending | retryable | delivered | failed
attempts: number
nextAttemptAt: ISO timestamp | null
lastStatus: HTTP status | null
createdAt / deliveredAt
```

Обязательные операции store:

- атомарно upsert/dedupe task;
- вернуть pending/retryable tasks;
- пометить delivered;
- назначить retry с `nextAttemptAt`;
- пометить terminal failure;
- получить/поставить short-lived deployment trigger lock;
- очистить delivered/terminal данные по TTL, не удаляя pending.

Идемпотентность:

- Sanity присылает `idempotency-key`; сохраняй его как event key и не
  обрабатывай повторно;
- не позволяй более старому `updatedAt` перезаписать более новый task на тот
  же URL/document;
- Vercel webhook тоже может быть повторён: dedupe по event ID/deployment ID;
- сравнения и запись должны быть атомарными в рамках выбранного KV.

### Этап 5. Route Handler Sanity

Создай `src/app/api/indexnow/sanity/route.ts`.

1. Экспортируй только `POST`, используй Node runtime при необходимости для
   `node:crypto`.
2. Прочитай raw request body как текст/bytes **до** JSON.parse.
3. Проверь заголовок `sanity-webhook-signature`:
   - формат Sanity: `t=<timestamp>,v1=<base64url signature>`;
   - подпись — HMAC-SHA256 от `<timestamp>.<raw-body>`;
   - сравнение только `timingSafeEqual`;
   - отклоняй истёкшие timestamp (например, старше 5 минут);
   - на ошибку подписи возвращай 401, не раскрывая деталей.
4. Проверь `sanity-project-id` и `sanity-dataset` против ожидаемых
   значений из конфигурации, если они доступны.
5. Валидируй JSON точно по требуемой минимальной схеме.
6. Преобразуй `before` и `after` в кандидаты URL, запиши их в KV.
7. После успешного commit очереди вызови `VERCEL_DEPLOY_HOOK_URL` методом
   POST с коротким timeout. Если Vercel временно недоступен, task не теряй:
   верни retryable error/поставь retry на следующий входящий event или
   предусмотренную задачу повторной доставки.
8. Не жди, пока IndexNow или build завершатся. Sanity ожидает быстрый ответ.
9. Верни JSON с безопасным `accepted: true`, количеством queued URL и
   correlation ID; не возвращай URL секретов/ключей.

Sanity configuration после деплоя endpoint:

- Sanity Manage → проект Kaelis → API → Webhooks → Create document webhook;
- URL: `https://<canonical-host>/api/indexnow/sanity`;
- method: POST;
- triggers: create, update, delete;
- `includeDrafts=false`, `includeAllVersions=false`;
- filter ограничивает `_type` значениями
  `articlesItem`, `tarotPage`, `blogCategory`;
- secret совпадает с `SANITY_INDEXNOW_WEBHOOK_SECRET`;
- projection должна передать только нужные поля `before` и `after`:
  `_id`, `_type`, `_updatedAt`, `language`, `slug.current`,
  `categorySlug`, `spreadSlug`, `seo.noIndex`.

Не включай в payload полный Portable Text, изображения или секреты.

### Этап 6. Запуск production rebuild

Vercel Deploy Hook является bearer URL. Его сохраняет только
`VERCEL_DEPLOY_HOOK_URL` в Vercel environment; не сохраняй его в Sanity
documents, исходниках, browser bundle или ответах endpoint.

Первый релиз может запускать одну сборку на каждый document event. Vercel
обычно отменяет предыдущие build того же Deploy Hook при серии быстрых
вызовов, но очередь сохранит все накопившиеся URL. Если редакторы массово
публикуют контент, вторым этапом добавь debounce/очередь worker — не
реализовывай ненадёжный `setTimeout` внутри serverless handler.

### Этап 7. Route Handler Vercel и проверка готовности страницы

Создай `src/app/api/indexnow/vercel/route.ts`.

1. Принимай только `POST`, прочитай raw body.
2. Проверь `x-vercel-signature` постоянным сравнением HMAC с
   `VERCEL_INDEXNOW_WEBHOOK_SECRET`.
3. Проверь:
   - event type = `deployment.succeeded`;
   - `payload.target === "production"`;
   - `payload.projectId` совпадает с `VERCEL_INDEXNOW_PROJECT_ID`.
   Игнорируй preview/staging, error/cancelled events.
4. Дедуплицируй deployment event ID в KV.
5. Получи production `/sitemap.xml` по canonical origin с `cache: "no-store"`.
   Распарси только `loc` и `lastmod`; не доверяй XML внешнего host.
6. Для pending candidates:
   - `upsert`: detail URL должен присутствовать в sitemap. Если есть
     `lastmod`, он не должен быть старее task `updatedAt`. Если sitemap
     ещё старая, оставь task pending/retryable.
   - `delete`: старый URL должен отсутствовать в sitemap. Если он всё ещё
     присутствует, не отправляй удаление и оставь task pending.
   - hub candidate готов, когда его dependency detail candidate подтверждён,
     или когда это `blogCategory` event после production deployment.
7. Не отправляй URL, которые не соответствуют production canonical host.
8. Если sitemap ещё не отражает deployment, назначь ограниченный retry с
   backoff. Не «угадывай» готовность по таймеру.

Настрой в Vercel outgoing webhook:

- event: `deployment.succeeded`;
- project scope: только данный Vercel project;
- endpoint: `https://<canonical-host>/api/indexnow/vercel`;
- сохрани показанный Vercel secret в `VERCEL_INDEXNOW_WEBHOOK_SECRET`.

### Этап 8. Отправщик IndexNow

Создай `src/lib/indexnow/client.ts`. Он должен быть server-only.

1. Используй `INDEXNOW_ENDPOINT` с default
   `https://api.indexnow.org/indexnow`.
2. Дедуплицируй URL, группируй максимум по 10 000 URL.
3. Для каждого batch отправляй JSON:

```json
{
  "host": "kaelisai.com",
  "key": "<INDEXNOW_KEY>",
  "keyLocation": "https://kaelisai.com/<key>.txt",
  "urlList": ["https://kaelisai.com/en/articles/example-en"]
}
```

4. Используй `Content-Type: application/json; charset=utf-8`, timeout и
   `cache: "no-store"`.
5. Обработка ответа:
   - 200 или 202: mark delivered;
   - 429: прочитай `Retry-After`, mark retryable, не отправляй тот же batch
     немедленно;
   - network/timeout/5xx: retryable exponential backoff с ограничением;
   - 400, 403, 422: terminal failure, сохрани безопасную диагностику и сделай
     её видимой в логах/monitoring.
6. Логируй timestamp, batch size, host, status, duration и task ID.
   Никогда не логируй полный IndexNow key, Vercel hook URL, webhook signature
   или raw payload.
7. Не делай клиентский вызов IndexNow из браузера.

### Этап 9. Изменения backend-каталога

Первый Sanity webhook не узнает о смене данных в
`NEXT_PUBLIC_BACKEND_ORIGIN`. Это отдельный источник.

После основного запуска уточни у владельца продукта:

- меняются ли публичные категории/расклады вне Sanity;
- какие canonical URL меняются при этом;
- может ли backend послать подписанное событие в новый endpoint.

Если ответ «да», добавь отдельный server-to-server endpoint или используй
существующую систему событий backend. Он должен:

1. проверять отдельную подпись/secret;
2. класть только известные canonical URLs в ту же KV очередь;
3. запускать ту же Vercel production-сборку;
4. не изменять публичные backend API, пользовательскую логику или вёрстку.

Не добавляй polling backend API по расписанию без явного согласования.

## Что не нужно менять

- Вёрстку, React-компоненты и пользовательские сценарии сайта.
- Существующие публичные API backend.
- Sitemap/robots как механизм SEO; IndexNow лишь дополняет их.
- Sanity schema и Studio UI для первого релиза.
- Client-side код: ключи и webhook endpoints не должны быть доступны браузеру.

## Тестирование и проверка

### Unit/integration tests

Добавь тесты в стиле существующих `node --test` тестов репозитория.

Покрыть обязательно:

1. Конвертацию article/tarot/blogCategory payload в URL всех трёх локалей.
2. Удаление ведущего слеша article slug и отклонение unsafe slug/path.
3. Create/update/delete/unpublish и изменение slug/locale/category/spread.
4. noindex transition.
5. Exact-host validation и лимит 10 000 URL.
6. Дедупликацию, старый `updatedAt`, повторный Sanity idempotency key и
   повторный Vercel deployment ID.
7. Sanity HMAC valid/invalid/expired с raw body.
8. Vercel signature valid/invalid, preview event и чужой project ID.
9. Sitemap подтверждает upsert; отсутствие URL подтверждает delete; старая
   sitemap откладывает задачу.
10. IndexNow response 200/202/400/403/422/429/5xx/network error.

Мокируй IndexNow, Vercel Deploy Hook, KV и sitemap в unit-тестах. Unit-тесты
не должны посылать реальный запрос в IndexNow или запускать реальный deploy.

### Local verification

1. Запусти typecheck/lint и релевантные `node --test` тесты.
2. Запусти production build через существующий `npm run build`.
3. Убедись, что в build mode Sanity применяется live API и текущая логика
   public catalog snapshot не нарушена.
4. Запусти Next локально и проверь Route Handlers:
   - 401 на неверные подписи;
   - безопасный success на корректные тестовые подписи;
   - нет утечки secrets в теле ответа/логах.
5. Проверь `/<key>.txt` через Playwright MCP по локальному серверу.

### Staging/production verification

Выполняй только после согласия пользователя на внешние настройки и тестовое
изменение опубликованного контента.

1. Playwright MCP:
   - открыть `INDEXNOW_KEY_LOCATION`;
   - проверить точный текст key-файла;
   - открыть обновлённую страницу;
   - открыть `/sitemap.xml` и удостовериться, что URL/lastmod отражают
     production content;
   - собрать browser console errors.
2. В Sanity проверить delivery log: webhook доставлен один раз или безопасно
   дедуплицирован после retry.
3. В Vercel проверить, что webhook вызвал именно production deploy и build
   завершился успешно.
4. В логах endpoint проверить порядок: Sanity event → task queued →
   deployment succeeded → sitemap confirmed → IndexNow status 200/202.
5. В Bing Webmaster Tools проверить IndexNow activity. Не объявляй URL
   проиндексированным только по 200/202.

## Критерии готовности

Реализация готова, только если одновременно выполнены все пункты:

- ключевой файл доступен на production canonical host и содержит точный ключ;
- опубликованное изменение статьи/Tarot создаёт persistent pending task;
- Sanity webhook с неверной подписью ничего не создаёт и не запускает deploy;
- production build получает свежие published данные Sanity;
- IndexNow не вызывается, пока URL не подтверждён новой production sitemap;
- update slug уведомляет новый и прежний URL корректно;
- deleted/unpublished URL отправляется только после исчезновения из sitemap;
- batch не превышает 10 000 URL, ошибки и 429 не теряют задачи;
- duplicate/out-of-order webhooks не создают повторные отправки;
- ключи, подписи и Deploy Hook URL не появляются в Git, ответах endpoint,
  console browser или application logs;
- существующая вёрстка, пользовательский функционал, sitemap, robots и backend
  API не регрессировали.

## Ссылки на первичную документацию

- IndexNow protocol: https://www.indexnow.org/documentation?hl=en
- Bing IndexNow setup: https://www.bing.com/indexnow/getstarted
- Sanity document webhooks: https://www.sanity.io/docs/content-lake/webhooks
- Sanity webhook security and retries:
  https://www.sanity.io/docs/content-lake/webhook-best-practices
- Sanity live API vs CDN:
  https://www.sanity.io/docs/help/js-client-cdn-configuration
- Vercel Deploy Hooks: https://vercel.com/docs/deploy-hooks
- Vercel outgoing webhooks: https://vercel.com/docs/webhooks
