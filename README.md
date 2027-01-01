# tebbor — дзеркало невидимого досвіду

> 🧊 **Законсервовано 1 січня 2027.** Сайт працює, оплата жива, нічого не вимкнено. Реклама зупинена.
> Розконсервувати — за потреби й бажання (див. «Як розконсервувати»).

Тест тапами для data/BI-аналітиків (10 питань, без відкритих полів) → платний ШІ-розбір:
10 ролей, у які людина вже проходить, вилки з даних DOU, чого бракує для кожної, і один крок.
Ціна ≈ 99 грн ($2.19) разово, без підписки.

## Підсумок

**Тест реклами 19–26 груд 2026** (Instagram, 3 креативи, ~2400 грн):

| Крок | К-сть |
|---|---|
| Відкрили лендинг | 888 |
| Натиснули «Почати» | 9 (1%) |
| Дійшли до кінця анкети | 7 |
| Натиснули «Отримати розбір» | 1 |
| Оплатили (чужі люди) | 0 |

За домовленими до запуску межами — «стоп». Головна втрата — на першому кроці: люди з реклами не
починали анкету (перші 2 дні кнопка «Почати» була нижче першого екрана; після виправлення — 1%).

**Що дав проєкт:** перший свій домен, робочий пейвол і оплата наживо через Merchant of Record,
перша реклама й реальна воронка на живих людях.

**Витрати:** ~3.4 тис. грн (домен, кредити OpenRouter, реклама Meta з ПДВ, одна своя тестова покупка).

## Як це працює

```
сторінка (public/index.html)
  → /api/analyze        edge: перевіряє відповіді, створює запис у Netlify Blobs → id
  → /api/checkout       edge: створює оплату в creem → checkout_url
  → creem.io            оплата; повертає на /r/<id>
  → /api/report         edge: сам перевіряє оплату в creem, «займає» розбір і запускає генерацію
  → generate-background фонова функція (до 15 хв): OpenRouter стрімом → текст у Blobs кожні 2.5 с
  → /r/<id>             сторінка тягне розбір з Blobs; переживає блокування екрана й закриття вкладки
```

- **Промпт** — `netlify/shared/prompt.js`. Зарплати DOU (літо 2026) зашиті в ньому, оновлювати раз на квартал.
- **Модель** — основна `OPENROUTER_MODEL`, запасні `OPENROUTER_FALLBACK`; режим «подумати» `OPENROUTER_REASONING`.
- **Аналітика** — `/api/event` пише крок воронки в Blobs `events` ключем `<день>/<подія>/<sid>`
  (+ індекс джерела `<день>/src/<utm_source>/<sid>`); `/api/stats` + `/stats.html` показують воронку.
- **Юридичне** — `public/terms.html`, `privacy.html`, `refund.html` (UA + EN).

## Змінні в Netlify

| Змінна | Що це |
|---|---|
| `CREEM_API_KEY` | ключ creem (Production — бойовий, прев'ю — `creem_test_…`) |
| `CREEM_PRODUCT_ID` | продукт creem (Production — `prod_1i0HSoYYTiudWrzsVtspnx`) |
| `PAYWALL` | `off` — розбір безкоштовно (для тестів на знайомих); нема — пейвол увімкнено |
| `OPENROUTER_API_KEY` | ключ OpenRouter |
| `OPENROUTER_MODEL` | зараз `google/gemma-4-31b-it` |
| `OPENROUTER_FALLBACK` | запасні моделі через кому (за замовч. Nemotron `:free`) |
| `OPENROUTER_REASONING` | `low` / `medium` / `high` / `off` (за замовч. `medium`) |
| `STATS_TOKEN` | пароль до `/stats.html` |

Ключі — лише в Netlify, у репо секретів немає.

## Як розконсервувати

1. **Перевірити, що живе:** пройти анкету на `tebbor.com/?me=1`, отримати розбір (на прев'ю — тестова картка `4111 1111 1111 1111`).
2. **Домен** `tebbor.com` (Cloudflare) — продовжується в листопаді; не забути продовжити.
3. **OpenRouter** — перевірити кредити й чи модель ще доступна (моделі й ціни змінюються).
4. **Зарплати DOU** у промпті — оновити на свіже опитування.
5. **Meta** — рекламний акаунт має бути без боргу; креативи й кампанія «tebbor тест 1» лишились у Ads Manager.
6. **Перш ніж знову лити рекламу** — розібратися з першим кроком (1% стартів): оффер/лендинг, а не таргет.
7. **ФОП** — якщо з'являться регулярні продажі від чужих людей, перед тим відкрити ФОП 3 гр.

## Посилання

**Сайт**
- Лендинг: https://tebbor.com
- Статистика: https://tebbor.com/stats.html
- Позначити свій браузер (не рахувати в аналітиці): https://tebbor.com/?me=1 (`?me=0` — зняти)
- Посилання для біо: https://tebbor.com/ig
- Умови · Конфіденційність · Повернення: https://tebbor.com/terms · https://tebbor.com/privacy · https://tebbor.com/refund
- Пошта підтримки: support@tebbor.com (пересилається на tebbor.help@gmail.com через Cloudflare Email Routing)

**План**
- План (док): https://claude.ai/artifact/BeEMWLHcuL4UzTUhEaYUzF

**Сервіси**
- Netlify (хостинг, змінні): https://app.netlify.com -- tttrotzdem@
- Cloudflare (домен, DNS, пошта): https://dash.cloudflare.com -- tttrotzdem@
- creem (оплати, Merchant of Record): https://creem.io/dashboard -- tttrotzdem@
- OpenRouter (модель, кредити): https://openrouter.ai/settings/credits -- tttrotzdem@
- Meta Ads Manager: https://adsmanager.facebook.com -- tebbor_ua inst
- Instagram: https://instagram.com/tebbor_ua
