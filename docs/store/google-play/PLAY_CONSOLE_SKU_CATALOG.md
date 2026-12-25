# Google Play Console 23-SKU Pricing Catalog (NEBO)

Ready-to-copy catalog of all **23 Google Play Billing SKUs** for `ru.tvoygoroskop.app`:
- **3 Auto-Renewing Subscriptions** (`premium_month` with introductory offer, `premium_quarter`, `premium_year`)
- **20 One-Time Products** (matching `lib/oneTimeProducts.ts` IDs and consumable flags 1:1)

All SKU IDs match the Android Google Play Billing 9.2.1 client and server verification
layer (`lib/oneTimeProducts.ts` + `lib/premiumPricing.ts`). Zero emojis and zero em-dashes
are used in product copy. Play Console title limits (<=55 chars) and description limits
(<=80 chars) are respected for RU, EN, and ES.

---

## 1. Subscriptions (3 SKUs)

Configure under **Google Play Console -> Monetize -> Products -> Subscriptions**.
Enable Real-time developer notifications (RTDN) pointing to `/api/payments/google-play/notifications`.

| # | Product ID | Base Plan ID | Billing Period | Intro Offer | Rec. USD | Rec. EUR | Ref. RUB |
|---:|---|---|---|---|---:|---:|---:|
| 1 | `premium_month` | `monthly-auto` | 1 month | `intro-first-month`: $2.99 / EUR 2.99 first month, then standard price | $4.99 | EUR 4.99 | 249 RUB |
| 2 | `premium_quarter` | `quarterly-auto` | 3 months | None (33% savings vs monthly) | $9.99 | EUR 9.99 | 599 RUB |
| 3 | `premium_year` | `yearly-auto` | 1 year | None (45% savings vs monthly) | $32.99 | EUR 32.99 | 1,690 RUB |

### Subscription Localized Titles & Descriptions

| Product ID | Lang | Title (<=55 chars) | Description (<=80 chars) |
|---|---|---|---|
| `premium_month` | RU | `NEBO Premium - 1 месяц` | `Полные прогнозы, вся натальная карта, синастрия, Таро, руны и Астролог.` |
| `premium_month` | EN | `NEBO Premium - 1 Month` | `Full forecasts, natal chapters, synastry, Tarot, Runes, and AI Astrologer.` |
| `premium_month` | ES | `NEBO Premium - 1 mes` | `Pronósticos completos, carta natal, sinastría, Tarot, runas y Astrólogo.` |
| `premium_quarter` | RU | `NEBO Premium - 3 месяца` | `Полный доступ к NEBO на 3 месяца с выгодой на прогнозы, карты и Таро.` |
| `premium_quarter` | EN | `NEBO Premium - 3 Months` | `Full NEBO access for 3 months with savings on forecasts, charts, and Tarot.` |
| `premium_quarter` | ES | `NEBO Premium - 3 meses` | `Acceso total a NEBO por 3 meses con ahorro en pronósticos, cartas y Tarot.` |
| `premium_year` | RU | `NEBO Premium - 1 год` | `Максимальная выгода: полный доступ ко всем разделам NEBO на 12 месяцев.` |
| `premium_year` | EN | `NEBO Premium - 1 Year` | `Best value: full access to every NEBO forecast, chart, and reading for 1 year.` |
| `premium_year` | ES | `NEBO Premium - 1 año` | `Mejor ahorro: acceso total a pronósticos, cartas y lecturas durante 1 año.` |

### Introductory Offer Setup (`premium_month`)

- **Offer ID:** `intro-first-month`
- **Base Plan:** `monthly-auto`
- **Eligibility:** New subscribers only (never subscribed to `premium_month`, `premium_quarter`, or `premium_year`)
- **Phase 1 (Introductory):** 1 billing cycle (1 month) at **$2.99 USD** / **EUR 2.99** (approx. 40% off first month)
- **Phase 2 (Standard):** Auto-renews monthly at **$4.99 USD** / **EUR 4.99** until canceled
- **Grace Period:** 3 days recommended; Account Hold: 30 days recommended

---

## 2. One-Time Products (20 SKUs)

Configure under **Google Play Console -> Monetize -> Products -> In-app products**.

Notes on Billing Type:
- **One-time non-consumable** (`consumable: false`): acknowledged via `acknowledgePurchase` and permanently owned (`natal_full`, `year_ahead`, `eso_year`).
- **One-time consumable** (`consumable: true`): verified server-side, granted idempotently, then consumed via `consumeAsync` so the user can purchase again (`season_ahead`, question packs, unlimited chat passes, synastry credits, poster credits, `eso_month`, spreads, tips, and gift codes).

### Pricing & Billing Type Matrix

| # | Product ID | Billing Type | Grant | Rec. USD | Rec. EUR | Ref. RUB |
|---:|---|---|---|---:|---:|---:|
| 4 | `natal_full` | One-time non-consumable | Permanent unlock: all natal chart chapters | $2.99 | EUR 2.99 | 99 RUB |
| 5 | `year_ahead` | One-time non-consumable | Permanent unlock: 12-month personal forecast | $5.99 | EUR 5.99 | 299 RUB |
| 6 | `season_ahead` | One-time consumable | 90-day personal seasonal forecast access | $2.99 | EUR 2.99 | 99 RUB |
| 7 | `questions_10` | One-time consumable | +10 AI Astrologer question credits (never expire) | $3.99 | EUR 3.99 | 149 RUB |
| 8 | `questions_3` | One-time consumable | +3 AI Astrologer question credits (never expire) | $1.99 | EUR 1.99 | 49 RUB |
| 9 | `astro_unlimited_7d` | One-time consumable | 7-day Astrologer chat pass (up to 60 msgs/day) | $4.99 | EUR 4.99 | 199 RUB |
| 10 | `astro_unlimited_30d` | One-time consumable | 30-day Astrologer chat pass (up to 60 msgs/day) | $9.99 | EUR 9.99 | 490 RUB |
| 11 | `person_reading` | One-time consumable | +1 permanent two-chart compatibility reading | $1.99 | EUR 1.99 | 49 RUB |
| 12 | `poster_sky` | One-time consumable | +1 printable natal sky poster & wallpaper export | $1.99 | EUR 1.99 | 49 RUB |
| 13 | `eso_year` | One-time non-consumable | 365-day unlimited Tarot, Runes & Name Numerology | $19.99 | EUR 19.99 | 999 RUB |
| 14 | `eso_month` | One-time consumable | 30-day unlimited Tarot, Runes & Name Numerology | $1.99 | EUR 1.99 | 49 RUB |
| 15 | `spread_one` | One-time consumable | +1 Tarot or Runes spread credit (never expires) | $1.99 | EUR 1.99 | 99 RUB |
| 16 | `spread_3` | One-time consumable | +3 Tarot or Runes spread credits (never expire) | $2.99 | EUR 2.99 | 49 RUB |
| 17 | `tips_149` | One-time consumable | Voluntary team support (coffee tip, small) | $1.99 | EUR 1.99 | 49 RUB |
| 18 | `tips_199` | One-time consumable | Voluntary team support (1 cup of coffee) | $3.99 | EUR 3.99 | 199 RUB |
| 19 | `tips_597` | One-time consumable | Voluntary team support (3 cups of coffee) | $9.99 | EUR 9.99 | 597 RUB |
| 20 | `tips_995` | One-time consumable | Voluntary team support (5 cups of coffee) | $17.99 | EUR 17.99 | 995 RUB |
| 21 | `gift_plus_1m` | One-time consumable | Generates shareable 1-month Premium gift code | $4.99 | EUR 4.99 | 249 RUB |
| 22 | `gift_plus_3m` | One-time consumable | Generates shareable 3-month Premium gift code | $9.99 | EUR 9.99 | 599 RUB |
| 23 | `gift_plus_12m` | One-time consumable | Generates shareable 12-month Premium gift code | $32.99 | EUR 32.99 | 1,690 RUB |

---

## 3. One-Time Product Localized Copy (RU / EN / ES)

### `natal_full` (One-time non-consumable)
- **RU Title:** `Натальная карта целиком`
- **RU Description:** `Все главы о тебе и твоей карте рождения, навсегда.`
- **EN Title:** `Full Natal Chart`
- **EN Description:** `Unlock every chapter of your birth chart permanently.`
- **ES Title:** `Carta natal completa`
- **ES Description:** `Desbloquea para siempre todos los capítulos de tu carta natal.`

### `year_ahead` (One-time non-consumable)
- **RU Title:** `Год вперёд`
- **RU Description:** `Личный прогноз по твоей карте на 12 месяцев, навсегда.`
- **EN Title:** `Year Ahead Forecast`
- **EN Description:** `Your personal 12-month forecast by birth chart, forever.`
- **ES Title:** `Año por delante`
- **ES Description:** `Tu pronóstico personal de 12 meses según tu carta, para siempre.`

### `season_ahead` (One-time consumable)
- **RU Title:** `Сезон вперёд`
- **RU Description:** `Личный прогноз по твоей карте на 3 месяца.`
- **EN Title:** `Season Ahead Forecast`
- **EN Description:** `Personal forecast based on your birth chart for 3 months.`
- **ES Title:** `Temporada por delante`
- **ES Description:** `Pronóstico personal según tu carta natal durante 3 meses.`

### `questions_10` (One-time consumable)
- **RU Title:** `10 вопросов Астрологу NEBO`
- **RU Description:** `Десять вопросов по карте и раскладам в чате, не сгорают.`
- **EN Title:** `10 Questions for Astrologer NEBO`
- **EN Description:** `Ten chart and spread questions in chat that never expire.`
- **ES Title:** `10 preguntas al Astrólogo NEBO`
- **ES Description:** `Diez preguntas sobre tu carta y tiradas en chat, sin vencimiento.`

### `questions_3` (One-time consumable)
- **RU Title:** `3 вопроса Астрологу NEBO`
- **RU Description:** `Три вопроса по твоей натальной карте, не сгорают.`
- **EN Title:** `3 Questions for Astrologer NEBO`
- **EN Description:** `Three questions about your birth chart that never expire.`
- **ES Title:** `3 preguntas al Astrólogo NEBO`
- **ES Description:** `Tres preguntas sobre tu carta natal, sin vencimiento.`

### `astro_unlimited_7d` (One-time consumable)
- **RU Title:** `Безлимитный чат с Астрологом - 7 дней`
- **RU Description:** `Вопросы по карте и расклады в чате без дневного лимита на 7 дней.`
- **EN Title:** `Unlimited Astrologer Chat - 7 Days`
- **EN Description:** `Chat about your chart, calendar, and spreads for 7 days (up to 60/day).`
- **ES Title:** `Chat ilimitado con Astrólogo - 7 días`
- **ES Description:** `Consulta tu carta, calendario y tiradas por 7 días (hasta 60 al día).`

### `astro_unlimited_30d` (One-time consumable)
- **RU Title:** `Безлимитный чат с Астрологом - 30 дней`
- **RU Description:** `Личный ИИ-астролог в чате на 30 дней без дневного лимита 5/день.`
- **EN Title:** `Unlimited Astrologer Chat - 30 Days`
- **EN Description:** `Personal AI Astrologer chat for 30 days (up to 60 messages per day).`
- **ES Title:** `Chat ilimitado con Astrólogo - 30 días`
- **ES Description:** `Astrólogo IA personal durante 30 días (hasta 60 mensajes al día).`

### `person_reading` (One-time consumable)
- **RU Title:** `Полный разбор пары`
- **RU Description:** `Полная совместимость двух натальных карт, остаётся навсегда.`
- **EN Title:** `Full Couple Synastry`
- **EN Description:** `Complete compatibility reading for two birth charts, yours forever.`
- **ES Title:** `Análisis completo de pareja`
- **ES Description:** `Compatibilidad completa de dos cartas natales, tuya para siempre.`

### `poster_sky` (One-time consumable)
- **RU Title:** `Постер твоей карты`
- **RU Description:** `Высококачественный файл для печати и обои твоей карты на телефон.`
- **EN Title:** `Your Birth Sky Poster`
- **EN Description:** `High-resolution printable poster and phone wallpaper of your chart.`
- **ES Title:** `Póster de tu carta natal`
- **ES Description:** `Archivo en alta resolución para imprimir y fondo de pantalla.`

### `eso_year` (One-time non-consumable)
- **RU Title:** `Вся эзотерика на год`
- **RU Description:** `Таро, руны и числа имени без ограничений на 12 месяцев.`
- **EN Title:** `All Tarot & Runes - 1 Year`
- **EN Description:** `Unlimited Tarot, Runes, and name numerology for 12 months.`
- **ES Title:** `Todo Tarot y runas - 1 año`
- **ES Description:** `Tarot, runas y numerología del nombre sin límites durante 12 meses.`

### `eso_month` (One-time consumable)
- **RU Title:** `Вся эзотерика на месяц`
- **RU Description:** `Таро, руны и числа имени без ограничений на 30 дней.`
- **EN Title:** `All Tarot & Runes - 1 Month`
- **EN Description:** `Unlimited Tarot, Runes, and name numerology for 30 days.`
- **ES Title:** `Todo Tarot y runas - 1 mes`
- **ES Description:** `Tarot, runas y numerología del nombre sin límites durante 30 días.`

### `spread_one` (One-time consumable)
- **RU Title:** `Расклад Таро или рун`
- **RU Description:** `Один расклад Таро или рун на твой вопрос, не сгорает.`
- **EN Title:** `1 Tarot or Runes Spread`
- **EN Description:** `One Tarot or Runes reading for your question, never expires.`
- **ES Title:** `1 tirada de Tarot o runas`
- **ES Description:** `Una lectura de Tarot o runas para tu pregunta, sin vencimiento.`

### `spread_3` (One-time consumable)
- **RU Title:** `3 расклада Таро или рун`
- **RU Description:** `Три расклада Таро или рун на твои вопросы, не сгорают.`
- **EN Title:** `3 Tarot or Runes Spreads`
- **EN Description:** `Three Tarot or Runes readings for your questions, never expire.`
- **ES Title:** `3 tiradas de Tarot o runas`
- **ES Description:** `Tres lecturas de Tarot o runas para tus preguntas, sin vencimiento.`

### `tips_149` (One-time consumable)
- **RU Title:** `Поддержать NEBO`
- **RU Description:** `Угостить команду кофе. Ничего не открывает, просто спасибо.`
- **EN Title:** `Support NEBO`
- **EN Description:** `Treat the team to a small coffee. Voluntary thank-you tip.`
- **ES Title:** `Apoyar a NEBO`
- **ES Description:** `Invita un café al equipo. Aporte voluntario de agradecimiento.`

### `tips_199` (One-time consumable)
- **RU Title:** `Поддержать NEBO - 1 чашка кофе`
- **RU Description:** `Угостить команду одной чашкой кофе. Спасибо за поддержку.`
- **EN Title:** `Support NEBO - 1 Cup of Coffee`
- **EN Description:** `Buy the NEBO team one cup of coffee. Thank you for your support.`
- **ES Title:** `Apoyar a NEBO - 1 taza de café`
- **ES Description:** `Invita una taza de café al equipo de NEBO. Gracias por tu apoyo.`

### `tips_597` (One-time consumable)
- **RU Title:** `Поддержать NEBO - 3 чашки кофе`
- **RU Description:** `Угостить команду тремя чашками кофе. Спасибо за поддержку.`
- **EN Title:** `Support NEBO - 3 Cups of Coffee`
- **EN Description:** `Buy the NEBO team three cups of coffee. Thank you for your support.`
- **ES Title:** `Apoyar a NEBO - 3 tazas de café`
- **ES Description:** `Invita tres tazas de café al equipo de NEBO. Gracias por tu apoyo.`

### `tips_995` (One-time consumable)
- **RU Title:** `Поддержать NEBO - 5 чашек кофе`
- **RU Description:** `Большой кофейный запас для команды NEBO. Огромное спасибо.`
- **EN Title:** `Support NEBO - 5 Cups of Coffee`
- **EN Description:** `A generous coffee boost for the NEBO team. Thank you so much.`
- **ES Title:** `Apoyar a NEBO - 5 tazas de café`
- **ES Description:** `Una gran ronda de café para el equipo de NEBO. Muchas gracias.`

### `gift_plus_1m` (One-time consumable)
- **RU Title:** `Подарить Premium на месяц`
- **RU Description:** `Получишь код подарка и отправишь его другу.`
- **EN Title:** `Gift NEBO Premium - 1 Month`
- **EN Description:** `Receive a redeemable 1-month Premium gift code to share.`
- **ES Title:** `Regalar NEBO Premium - 1 mes`
- **ES Description:** `Recibe un código de regalo de 1 mes de Premium para compartir.`

### `gift_plus_3m` (One-time consumable)
- **RU Title:** `Подарить Premium на 3 месяца`
- **RU Description:** `Получишь код подарка на 3 месяца и отправишь его другу.`
- **EN Title:** `Gift NEBO Premium - 3 Months`
- **EN Description:** `Receive a redeemable 3-month Premium gift code to share.`
- **ES Title:** `Regalar NEBO Premium - 3 meses`
- **ES Description:** `Recibe un código de regalo de 3 meses de Premium para compartir.`

### `gift_plus_12m` (One-time consumable)
- **RU Title:** `Подарить Premium на год`
- **RU Description:** `Получишь код подарка на 12 месяцев и отправишь его другу.`
- **EN Title:** `Gift NEBO Premium - 1 Year`
- **EN Description:** `Receive a redeemable 1-year Premium gift code to share.`
- **ES Title:** `Regalar NEBO Premium - 1 año`
- **ES Description:** `Recibe un código de regalo de 1 año de Premium para compartir.`

---

## 4. Play Console Setup Checklist

1. Create all 3 subscriptions first and activate each base plan (`monthly-auto`, `quarterly-auto`, `yearly-auto`) plus the `intro-first-month` offer on `premium_month`.
2. Create all 20 one-time in-app products using the exact Product IDs above and set status to **Active**.
3. Enable automatic regional price conversion in Play Console based on USD/EUR templates, then spot-check LATAM (`MXN`, `COP`, `ARS`, `CLP`) and EU (`EUR`) price tiers.
4. Connect Play Console RTDN topic to `https://api.tvoi-goroskop.ru/api/payments/google-play/notifications` and grant the backend Google Service Account `View financial data` and `Manage orders and subscriptions` permissions in Google Play Console -> Users and permissions.
5. Verify purchase, acknowledgement, consumption (for consumables), restore, and gift code redemption using License Testing accounts before promoting to Production.
