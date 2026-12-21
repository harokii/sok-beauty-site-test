# Sok Beauty Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Одностраничный сайт салона Sok Beauty на английском и русском с записью через WhatsApp.

**Architecture:** Один Astro-проект собирается дважды (`SITE_LANG=en` и `ru`) в `dist/en` и `dist/ru`: главный домен и поддомен `ru.`. Услуги, контакты и тексты лежат в `src/data` и `src/i18n`; логика записи — чистые функции в `src/lib`; поведение страницы — небольшие скрипты без фреймворков.

**Tech Stack:** Astro 7, TypeScript, чистый CSS, `@fontsource/noto-serif-display`, `@fontsource/manrope`, Vitest, Playwright (установленный Chrome, `channel: 'chrome'`, браузер не скачивается). Node 22.

**Spec:** `DESIGN.md`. Читать вместе с планом: сетка, типографика, структура и состояния берутся оттуда.

## Global Constraints

- Цвета: `--milk #F4EEE4`, `--graphite #2B2A27`, `--stone #E5E2DC`, `--olive #5F6445`, `--wood #9A7250` (не для мелкого текста), `--muted #625E57`, `--error #9B3B2E`.
- Без градиентов и теней, `border-radius` не больше 2px, тёмной темы нет.
- Заголовки Noto Serif Display 300 (+курсив), текст Manrope 300/400/600, латиница и кириллица, шрифты с нашего сайта, `font-display: swap`.
- Брейкпоинты: телефон <768 (4 колонки, поля 20, промежуток 12), планшет 768–1199 (8, 40, 20), компьютер ≥1200 (12, 80, 24). Контент ≤1280px.
- Отступы только 8/16/24/40/64/96/144; между разделами 144/96/72.
- Английская версия основная; русская на поддомене `ru.`.
- Никаких выдуманных фактов, стоковых фото, аналитики, cookie, встроенной карты, запросов на сторонние серверы.
- Нажимаемые элементы на телефоне ≥44×44px; фокус: `outline: 2px solid var(--olive); outline-offset: 3px` (в подвале `--milk`).
- Анимации только при наличии JS и без `prefers-reduced-motion: reduce`.
- Вёрстка проверяется в первую очередь на английских текстах.

## Review Focus

1. Имя с `&`, `#`, `+`, эмодзи или переносом строки: сообщение в WhatsApp приходит целиком (задача 2).
2. Дата: выбранный день не сдвигается из-за часового пояса; прошедшая дата, вписанная вручную, не попадает в сообщение (задача 2).
3. Имя из одних пробелов пропускается, длинное обрезается до 60 знаков (задача 2).
4. Возврат «назад» с восстановленными браузером полями: превью и ссылка соответствуют полям (задача 6).
5. Открытое мобильное меню при переходе по ссылке или расширении окна закрывается и не оставляет страницу без прокрутки (задача 3).

## Файлы

```
package.json  astro.config.mjs  tsconfig.json  vitest.config.ts  playwright.config.ts  .gitignore
scripts/build.mjs          две сборки
scripts/serve.mjs          статический сервер для тестов
src/config/site.ts         язык и адреса
src/data/salon.ts          контакты, направления, услуги
src/i18n/{en,ru,index}.ts  тексты
src/lib/booking.ts         сообщение, ссылка, проверка даты
src/styles/{tokens,base}.css
src/layouts/Base.astro
src/components/{Header,Hero,Panorama,Photo,Services,About,Booking,Footer,StickyBook}.astro
src/scripts/{header,services,booking,sticky,reveal}.ts
src/pages/index.astro
src/assets/photos/         сюда кладутся фото
tests/unit/  tests/e2e/
```

---

### Task 1: Каркас, данные и тексты

**Files:** Create: конфиги из списка, `scripts/build.mjs`, `scripts/serve.mjs`, `src/config/site.ts`, `src/data/salon.ts`, `src/i18n/*`, `src/pages/index.astro` (заглушка); Test: `tests/unit/data.test.ts`

**Interfaces (Produces):**
```ts
// src/config/site.ts
export type Lang = 'en' | 'ru';
export const LANG: Lang;                    // из process.env.SITE_LANG, по умолчанию 'en'
export const URLS: Record<Lang, string>;    // SITE_EN_URL ?? 'https://example.com', SITE_RU_URL ?? 'https://ru.example.com'
// src/data/salon.ts
export type DirectionId = 'hair'|'nails'|'brows'|'makeup'|'skin';
export type ServiceId = 'haircut'|'coloring'|'manicure'|'pedicure'|'brows'|'evening-makeup'|'skin-care';
export interface Service { id: ServiceId; direction: DirectionId; priceFrom: number | null }
export const DIRECTIONS: DirectionId[];     // порядок как в типе
export const SERVICES: Service[];
export const SALON: { name:'Sok Beauty'; phone:'+357 974 455 95'; phoneHref:'tel:+35797445595';
  whatsapp:'35797445595'; address:'Leoforos Agiou Athanasiou, 62, Agios Athanasios, Limassol';
  closes:'20:00'; mapUrl:'https://yandex.kz/maps/ru/org/sok_beauty/128407580164/' };
// src/i18n/index.ts
export function t(lang: Lang): Dict;        // type Dict = typeof en; ru обязан ему соответствовать
```
`Dict` содержит: `meta{title,description}`, `nav{services,about,contacts,book,menu,close}`, `hero{eyebrow,titleLead,titleAccent,text,cta,link}`, `services{title,price(n:number):string,onRequest}`, `directions: Record<DirectionId,string>`, `service: Record<ServiceId,string>`, `about{eyebrow,title,text,address,hours}`, `booking{title,text,service,choose,date,time,anyTime,times:{morning,day,evening},name,preview,submit,error,note,greeting,fallback}`, `footer{map}`, `photo: Record<PhotoId,string>` (`PhotoId = 'hero'|'panorama'|'hair'|'nails'|'brows'|'salon'`, объявить в `src/i18n/index.ts`).

Тексты, заданные спецификацией, берутся дословно из разделов 2, 7, 9. Остальные:

| Ключ | EN | RU |
|---|---|---|
| nav | Services, The salon, Contacts, Book a visit, Menu, Close | Услуги, О салоне, Контакты, Записаться, Меню, Закрыть |
| directions | Hair, Nails, Brows & lashes, Make-up, Skin care | Волосы, Ногти, Брови и ресницы, Макияж, Уход за кожей |
| service | Haircut, Complex colouring, Luxio manicure, Luxio pedicure, Brow lamination and shaping, Evening make-up, Facial care | Стрижка, Сложное окрашивание, Маникюр с покрытием Luxio, Педикюр с покрытием Luxio, Ламинирование и архитектура бровей, Вечерний макияж, Уход за лицом |
| price / onRequest | from €65 / Price on request | от 65 € / Узнать стоимость |
| about.text | A salon in Agios Athanasios for hair, nails, brows, make-up and skin care. | Салон в Агиос-Атанасиос: волосы, ногти, брови, макияж и уход за кожей. |
| about.hours | Open until 20:00 | До 20:00 |
| booking.title, text | Book a visit; Your request goes to the salon on WhatsApp. | Запись; Заявка уйдёт в салон в WhatsApp. |
| поля | Service, Choose a service, Date, Time, Any time, Name, Your message, Open WhatsApp | Услуга, Выберите услугу, Дата, Время, Любое время, Имя, Ваше сообщение, Открыть WhatsApp |
| times | before 12:00, 12:00–16:00, after 16:00 | до 12:00, 12:00–16:00, после 16:00 |
| error | Choose a service so we can have the right specialist ready | Выберите услугу, чтобы мы подготовили мастера |
| note | This is a request. The salon will confirm the time. | Это заявка. Время подтвердит салон |
| greeting | Hello! I'd like to book: | Здравствуйте! Хочу записаться: |
| fallback | Write to us on WhatsApp or call | Напишите в WhatsApp или позвоните |
| footer.map | Open on the map | Открыть на карте |
| meta.title | Sok Beauty · Beauty salon in Limassol | Sok Beauty · Салон красоты в Лимассоле |
| meta.description | Hair, nails, brows, make-up and skin care in Agios Athanasios, Limassol. Book on WhatsApp. | Волосы, ногти, брови, макияж и уход в Агиос-Атанасиос, Лимассол. Запись в WhatsApp. |
| about.eyebrow, title | About; The salon | О нас; О салоне |
| photo (hero, panorama, hair, nails, brows, salon) | Salon interior in daylight; Salon interior, wide view; Hair work; Manicure; Brow and skin care; Inside the salon | Интерьер салона при дневном свете; Общий вид салона; Работа с волосами; Маникюр; Уход за бровями и кожей; В салоне |

`hero.eyebrow`, `titleLead`/`titleAccent`, `text`, `cta`, `link` и `services.title` берутся из таблицы раздела 7 спецификации («Beauty, » + «unhurried»; «Красота » + «без спешки»).

- [ ] **Step 1:** `git init`; `.gitignore`: `node_modules dist .astro .superpowers test-results playwright-report`. `npm install astro @fontsource/noto-serif-display @fontsource/manrope` и `npm install -D vitest @playwright/test typescript @astrojs/check`. Scripts: `dev`, `build` (`node scripts/build.mjs`), `check` (`astro check`), `test` (`vitest run`), `e2e` (`playwright test`).
- [ ] **Step 2:** Тест `data.test.ts`:
```ts
expect(SERVICES.map(s => [s.id, s.priceFrom])).toEqual([['haircut',65],['coloring',219],['manicure',30],['pedicure',80],['brows',125],['evening-makeup',140],['skin-care',null]]);
expect(DIRECTIONS.every(d => SERVICES.some(s => s.direction === d))).toBe(true);
for (const l of ['en','ru'] as const) for (const s of SERVICES) expect(t(l).service[s.id]).toBeTruthy();
expect(t('en').services.price(65)).toBe('from €65');
expect(t('ru').services.price(65)).toBe('от 65 €');
```
- [ ] **Step 3:** `npm test` → FAIL (модулей нет).
- [ ] **Step 4:** Написать конфиги, данные, словари. `astro.config.mjs`: `output:'static'`, `site: URLS[LANG]`, `outDir: ./dist/${LANG}`. `build.mjs` запускает `astro build` дважды с разным `SITE_LANG`. `serve.mjs <dir> <port>`: `node:http`, `index.html` для каталогов, верные MIME, 404 вне каталога.
- [ ] **Step 5:** `npm test` → PASS; `npm run build` → есть `dist/en/index.html` и `dist/ru/index.html`.
- [ ] **Step 6:** Commit `chore: scaffold bilingual Astro site with salon data`.

### Task 2: Логика записи

**Files:** Create: `src/lib/booking.ts`; Test: `tests/unit/booking.test.ts`

**Interfaces (Produces):**
```ts
export type TimeSlot = 'morning'|'day'|'evening';
export interface BookingInput { service: string; date: string; time: ''|TimeSlot; name: string } // service: уже переведённое название; date: 'YYYY-MM-DD'|''
export interface BookingCopy { greeting: string; times: Record<TimeSlot,string>; locale: 'en-GB'|'ru-RU' }
export function todayInCyprus(now: Date): string;                       // Europe: 'Asia/Nicosia'
export function buildMessage(i: BookingInput, c: BookingCopy, today: string): string;
export function whatsappUrl(phone: string, message: string): string;    // https://wa.me/<phone>?text=<encodeURIComponent>
```
- [ ] **Step 1:** Тесты (`c` — английская копия, `today='2026-12-21'`, `base = {service:'Haircut',date:'',time:'',name:''}`):
```ts
expect(buildMessage({...base,date:'2026-12-24',time:'evening',name:'Anna'},c,today))
  .toBe("Hello! I'd like to book: Haircut, 24 December, after 16:00. Anna");
expect(buildMessage(base,c,today)).toBe("Hello! I'd like to book: Haircut.");
expect(buildMessage({...base,date:'2026-12-20'},c,today)).toBe("Hello! I'd like to book: Haircut.");   // прошлое
expect(buildMessage({...base,date:'2026-12-21'},c,today)).toContain('21 December');                   // сегодня
expect(buildMessage({...base,date:'bad'},c,today)).toBe("Hello! I'd like to book: Haircut.");
expect(buildMessage({...base,name:'   '},c,today)).toBe("Hello! I'd like to book: Haircut.");
expect(buildMessage({...base,name:'A'.repeat(80)},c,today).endsWith(' ' + 'A'.repeat(60))).toBe(true);
expect(buildMessage({...base,name:'Ann\n&  Bo'},c,today).endsWith('Ann & Bo')).toBe(true);
const msg = 'A&B #1 +2 💅';
expect(new URL(whatsappUrl('35797445595',msg)).searchParams.get('text')).toBe(msg);
expect(todayInCyprus(new Date('2026-12-21T23:30:00Z'))).toBe('2026-12-22');
```
Плюс русский случай: `…: Стрижка, 24 декабря, до 12:00. Анна`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Реализовать. Дата форматируется `Intl.DateTimeFormat` с `day:'numeric', month:'long', timeZone:'UTC'`; пробельные символы в имени схлопываются.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: build WhatsApp booking message`.

### Task 3: Основа страницы, шапка и меню

**Files:** Create: `src/styles/{tokens,base}.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/scripts/header.ts`, `playwright.config.ts`; Modify: `src/pages/index.astro`; Test: `tests/unit/contrast.test.ts`, `tests/e2e/header.spec.ts`

**Interfaces (Produces):** CSS: токены из Global Constraints, `--space-section`, классы `.grid` (сетка 4/8/12), `.btn`, `.link`, `.eyebrow`; `<html lang class="no-js">`, инлайн-скрипт меняет на `js`. Якоря разделов: `#services`, `#about`, `#contacts`, `#booking`. `playwright.config.ts`: сборка с `SITE_EN_URL=http://localhost:4321`, `SITE_RU_URL=http://localhost:4322`, серверы `serve.mjs` на эти порты, `baseURL` 4321, `channel:'chrome'`.

- [ ] **Step 1:** `contrast.test.ts`: читает hex из `tokens.css`; контраст `graphite`, `olive`, `muted`, `error` на `milk` и `graphite`, `muted` на `stone`, `milk` на `graphite` и `olive` ≥ 4.5.
- [ ] **Step 2:** `header.spec.ts`:
  - `shows nav and language switcher`: 1440px, видны «Services», «The salon», «Contacts», «Book a visit»; высота шапки 84; шапка остаётся сверху после прокрутки и получает нижнюю линию.
  - `switches to russian subdomain keeping anchor`: на `/#about` клик «RU» → URL `http://localhost:4322/#about`, `html[lang="ru"]`.
  - `mobile menu opens and traps focus`: 390px, «Menu» открывает на весь экран, `aria-expanded="true"`, 10 нажатий Tab не уводят фокус из меню, Esc закрывает и возвращает фокус на кнопку.
  - `mobile menu releases scroll`: клик по «Services» в меню закрывает его; открыть снова и расширить до 1440px → меню скрыто; в обоих случаях `overflow` у `body` не `hidden`.
- [ ] **Step 3:** `npm test && npm run e2e` → FAIL.
- [ ] **Step 4:** Реализовать. Меню — `<dialog>` с `showModal()` (ловушка фокуса и Esc из коробки), закрывать по клику на ссылку и по `matchMedia('(min-width:768px)')`. Ссылка языка: `URLS[другой] + '/' + location.hash`. Без JS на телефоне ссылки навигации видны строкой.
- [ ] **Step 5:** `npm test && npm run e2e && npm run check` → PASS.
- [ ] **Step 6:** Commit `feat: add layout, design tokens and header`.

### Task 4: Первый экран, панорама и фото

**Files:** Create: `src/components/{Photo,Hero,Panorama}.astro`, `src/assets/photos/README.md`; Modify: `index.astro`; Test: `tests/e2e/hero.spec.ts`

**Interfaces (Produces):** `<Photo id: PhotoId, alt: string, ratio?: string, priority?: boolean, sizes: string />`. Если есть `src/assets/photos/<id>.{jpg,jpeg,png,webp}` (через `import.meta.glob`), выводит `<Picture>` из `astro:assets` с AVIF/WebP; иначе блок `--stone` с подписью `alt` и `role="img"`.

- [ ] **Step 1:** `hero.spec.ts`: h1 по тексту «Beauty, unhurried», «unhurried» в `<em>`; на 1440px размер h1 88px, фото начинается правее текста не меньше чем на одну колонку; на 390px h1 44px и фото ниже текста; панорама высотой 540 / 260 и во всю ширину окна; ни один ответ страницы не идёт на другой хост.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Реализовать по разделам 4, 6, 7 спецификации; `priority` только у `hero`; под картинкой всегда фон `--stone`, чтобы при сбое загрузки остался блок с описанием. README перечисляет шесть имён файлов и напоминает о разрешении салона.
- [ ] **Step 4:** `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: add hero and panorama`.

### Task 5: Услуги и цены

**Files:** Create: `src/components/Services.astro`, `src/scripts/services.ts`; Modify: `index.astro`; Test: `tests/e2e/services.spec.ts`

**Interfaces (Produces):** строка прайса — `<a href="#booking" data-service="<ServiceId>">`; список — `#price-list`, группы `[data-direction]`; фильтр — `role="tablist"`; фото — `<a href="#price-list" data-direction-link="hair|nails|brows">`.

- [ ] **Step 1:** `services.spec.ts`:
  - по умолчанию выбран «Hair», видны «Haircut» «from €65» и «Complex colouring» «from €219», «Luxio manicure» скрыт;
  - вкладка «Skin care» показывает «Price on request»;
  - стрелки ←/→ переключают вкладки;
  - клик по фото «Nails» выбирает вкладку «Nails»;
  - с `javaScriptEnabled:false` видны все семь услуг;
  - 1440px: три фото разной ширины и с разным `top`; 390px: лента вкладок прокручивается, страница по горизонтали — нет.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Реализовать по разделам 7.4, 10, 12. Роли вкладок и скрытие групп добавляет скрипт, чтобы без JS всё было видно.
- [ ] **Step 4:** `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: add services and price list`.

### Task 6: Форма записи

**Files:** Create: `src/components/Booking.astro`, `src/scripts/booking.ts`; Modify: `index.astro`; Test: `tests/e2e/booking.spec.ts`

**Interfaces:** Consumes: `buildMessage`, `todayInCyprus`, `whatsappUrl` (Task 2); `a[data-service]` (Task 5). Produces: `#booking`; поля `name="service|date|time|name"`; кнопка — `<a id="wa-submit" target="_blank" rel="noopener">`; превью `#wa-preview`.

- [ ] **Step 1:** `booking.spec.ts`:
  - клик по строке «Haircut» → в списке выбрана `haircut`, превью `Hello! I'd like to book: Haircut.`;
  - заполненные дата, время и имя появляются в превью, `text` в `href` равен превью;
  - без услуги клик по кнопке не открывает вкладку, видна ошибка, у списка `aria-invalid="true"` и фокус; выбор услуги убирает ошибку;
  - у даты `min` равен сегодняшнему дню на Кипре; имя `maxlength="60"`;
  - `restores preview after back navigation`: заполнить, уйти на другую страницу, `goBack()` → превью и `href` соответствуют значениям полей;
  - на `localhost:4322` превью начинается с «Здравствуйте! Хочу записаться:»;
  - без JS форма скрыта, видны ссылки `wa.me` и `tel:`.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Реализовать по разделу 9. Услуги в `<optgroup>` по направлениям; пересчёт на `input`, `change` и `pageshow`; под кнопкой `note` и телефон.
- [ ] **Step 4:** `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: add WhatsApp booking form`.

### Task 7: О салоне, подвал, закреплённая кнопка

**Files:** Create: `src/components/{About,Footer,StickyBook}.astro`, `src/scripts/sticky.ts`; Modify: `index.astro`; Test: `tests/e2e/about-footer.spec.ts`

- [ ] **Step 1:** Тесты: в `#about` адрес и «Open until 20:00», в разделе нет текста с «years» и «awards»; `#contacts` содержит `tel:+35797445595`, `wa.me/35797445595`, ссылку на карту; нет `iframe`; на 390px кнопка «Book a visit» закреплена внизу, ≥44px, скрыта, когда `#booking` на экране, и не перекрывает последнюю строку подвала.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Реализовать по разделам 7.5, 7.7, 12; скрытие кнопки через `IntersectionObserver`.
- [ ] **Step 4:** `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: add salon section, footer and sticky booking button`.

### Task 8: Анимации и состояния

**Files:** Create: `src/scripts/reveal.ts`; Modify: компоненты, `base.css`; Test: `tests/e2e/motion.spec.ts`

**Interfaces:** `[data-reveal="text"|"photo"]`, скрипт один раз ставит `.is-visible`.

- [ ] **Step 1:** Тесты: после прокрутки до конца все `[data-reveal]` имеют `.is-visible` и `opacity:1`; с `reducedMotion:'reduce'` и с `javaScriptEnabled:false` сразу после загрузки `opacity:1`, `clip-path:none`, а увеличение фото при наведении выключено; наведение на строку прайса даёт `padding-left:12px`.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Реализовать по разделам 10, 11: значения длительностей и кривая оттуда; скрытое начальное состояние только под `.js` и `@media (prefers-reduced-motion:no-preference)`. Для фото наблюдать за обёрткой, а не за обрезанным элементом: полностью обрезанный элемент не пересекает экран.
- [ ] **Step 4:** `npm run e2e` → PASS.
- [ ] **Step 5:** Commit `feat: add reveal animations and hover states`.

### Task 9: SEO и приёмка

**Files:** Create: `README.md`, `public/favicon.svg`, `tests/e2e/acceptance.spec.ts`; Modify: `Base.astro`

- [ ] **Step 1:** Тесты: на обеих версиях свой `title` и описание, `canonical` на себя, `hreflang` `en`, `ru`, `x-default` (→ английская) с полными адресами; ширины 390, 768, 1440 на обеих версиях без горизонтальной прокрутки; от клика по услуге до ссылки WhatsApp два действия; обход Tab проходит шапку, услуги, форму и подвал с видимым контуром; в консоли нет ошибок.
- [ ] **Step 2:** `npm run e2e` → FAIL.
- [ ] **Step 3:** Добавить мета-теги. README: запуск, сборка, где менять цены и тексты, `SITE_EN_URL`/`SITE_RU_URL`, выкладка `dist/en` на домен и `dist/ru` на `ru.`, список открытых вопросов из раздела 16.
- [ ] **Step 4:** `npm test && npm run check && npm run e2e && npm run build` → PASS.
- [ ] **Step 5:** Посмотреть обе версии в браузере на 1440 и 390px, сверить с `DESIGN.md`, исправить расхождения.
- [ ] **Step 6:** Commit `feat: add SEO metadata and acceptance checks`.
