# Sok Beauty

Сайт салона красоты в Лимассоле: английская версия (основная) и русская на поддомене `ru.`.
Дизайн описан в `DESIGN.md`.

## Команды

```
npm install
npm run dev                     # английская версия для разработки
SITE_LANG=ru npm run dev        # русская (PowerShell: $env:SITE_LANG='ru'; npm run dev)
npm run build                   # обе версии: dist/en и dist/ru
npm test                        # модульные тесты
npm run e2e                     # тесты в установленном Chrome
npm run check                   # проверка типов
```

## Где что менять

| Что | Файл |
|---|---|
| Услуги, цены, телефон, адрес, часы | `src/data/salon.ts` (часы также в `src/i18n/*`, поле `about.hours`) |
| Тексты | `src/i18n/en.ts`, `src/i18n/ru.ts` |
| Фото | `src/assets/photos/` (имена в README там же) |
| Цвета и размеры | `src/styles/tokens.css` |

## Публикация

1. Задать адреса и собрать (PowerShell):
   `$env:SITE_EN_URL='https://<домен>'; $env:SITE_RU_URL='https://ru.<домен>'; npm run build`
2. Выложить `dist/en` на основной домен, `dist/ru` на поддомен `ru.` (нужна DNS-запись).

Без этих переменных в canonical и переключателе языка останется `example.com`.

## До публикации получить у салона

- подтверждение адреса (в Altegio дом 59, на Яндекс Картах 62) и что на номере есть WhatsApp;
- цены взяты из Altegio 21.12.2026 и меняются вручную в `src/data/salon.ts`;
- разрешение на фотографии и оригиналы;
- логотип, соцсети, сервис онлайн-записи, если есть;
- домен и хостинг.
