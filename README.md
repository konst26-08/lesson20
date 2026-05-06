# StepUp Web MVP

Базовая структура фронтенд-приложения согласно `technical_specification.md`:

- SPA на чистом JavaScript (без backend, без localStorage, in-memory state).
- Маршруты: `/`, `/catalog`, `/product/:slug`, `/cart`, `/checkout`, `/order-success`, `/account/orders`, `/account/orders/:id`.
- AI-экран `/ai-debug`: анализ скриншота бага, интерпретация консоли, генерация фиксов.
- Выделены страницы, переиспользуемые компоненты и утилиты.

## Быстрый старт

1. Установите зависимости:

   ```bash
   npm install
   ```

2. Запустите dev-режим:

   ```bash
   npm run dev
   ```

3. Сборка:

   ```bash
   npm run build
   npm run preview
   ```

4. Тесты:

   ```bash
   npm run test
   ```

## Проверка адаптивности

Проверьте отображение вручную в DevTools (`Toggle device toolbar`) на ширинах:

- `360px` (mobile): хедер не ломается, кнопки и чипы доступны, карточки в 1-2 колонки.
- `768px` (tablet): каталог в 3 колонки, PDP в 2 колонки (галерея + детали).
- `1024px` (desktop): каталог в 4 колонки, корзина с компактным summary.
- `1440px+` (wide): контент центрирован и не растягивается чрезмерно.

Ключевые страницы для проверки:

- `/`, `/catalog`, `/product/1` (id из API), `/cart`, `/checkout`, `/login`, `/ai-debug`

## Структура

```text
src/
  components/
    catalog/
    home/
    layout/
    ui/
  pages/
  ai/
  router/
  state/
  styles/
  utils/
```
