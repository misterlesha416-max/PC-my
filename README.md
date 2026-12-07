# Трекер цен Onliner (PWA, автообновление)

Как работает: GitHub Actions каждые 3 часа запускает `update.mjs`, он берёт минимальные цены
с catalog.onliner.by и коммитит `prices.json`. Приложение (GitHub Pages) читает этот файл.

## Запуск
1. Создайте репозиторий на GitHub и загрузите все файлы (включая папку .github).
2. Settings → Pages → Deploy from branch → main / root.
3. Actions → update-prices → Run workflow (первый запуск вручную).
4. Откройте https://<логин>.github.io/<репозиторий>/ и «Установить» / «На экран Домой».

## Свои товары
Правьте `items.json`: `query` — поисковая фраза Onliner, `key` (необязательно) — ключ товара
из URL catalog.onliner.by/.../<key>, чтобы брался именно он, `target` — целевая цена (0 — без цели).

## Проверка локально
node update.mjs   (нужен Node 20 и доступ к onliner.by)
