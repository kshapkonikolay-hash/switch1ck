# Витрина: Визуалы за $1

Простой статический сайт для продажи цифровых визуалов по цене $1 за набор.

Файлы:
- `index.html` — главная страница с формой PayPal
- `thank-you.html` — страница благодарности с ссылкой на скачивание
- `styles.css` — стили
- `assets/visual-sample.txt` — пример файла, замените на ваши визуалы

Как настроить и опубликовать:
1. Файл `index.html` уже настроен на ваш PayPal: `kshapkonikolay@gmail.com`.
	- Если хотите использовать другую почту — откройте `index.html` и замените значение поля `business`.
2. Поместите логотип с именем `logo.png` в папку `assets` (путь: `assets/logo.png`).
	- Если у вас есть изображение, переименуйте его в `logo.png` и замените существующий файл.
3. Замените файл `assets/visual-sample.txt` на реальный архив или набор изображений (например, `visuals.zip`).
3. Разместите сайт на любом статическом хостинге (GitHub Pages, Netlify, Vercel, или ваш собственный хост).

Публикация сайта (варианты)

1) GitHub Pages (рекомендую)
- Инициализируйте git, создайте репозиторий на GitHub и запушьте код:
```bash
cd "c:\Users\switc\Новая папка"
git init
git add .
git commit -m "Initial site"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
- GitHub Actions workflow `.github/workflows/deploy.yml` автоматически опубликует содержимое репозитория на ветку `gh-pages`. Включите GitHub Pages в настройках репозитория (Source: `gh-pages` branch).

2) Netlify
- Зарегистрируйтесь на Netlify, создайте новый сайт из Git репозитория и укажите корневую папку для публикации. Или используйте Netlify CLI:
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=.
```

3) Docker + ngrok (быстрая временная публикация)
- Соберите контейнер и запустите:
```bash
docker build -t burmaldavizuals:latest .
docker run -d -p 8080:80 --name burmalda burmaldavizuals:latest
```
- Установите `ngrok` и пробросьте порт 8080:
```bash
ngrok http 8080
```
- Ngrok выдаст публичный URL, который можно использовать как `PUBLIC_BASE_URL`.

Примечание: я не могу самостоятельно запушить на ваш GitHub или настроить DNS/хостинг без доступа — выполните один из способов выше на своём компьютере или сервере, и сайт станет публичным.
4. В настройках PayPal укажите URL возврата (`thank-you.html`) если хотите перенаправлять покупателей на страницу скачивания.

Ограничения и улучшения:
- Данный пример не проверяет оплату на сервере — перенаправление по `return` не гарантирует, что оплата прошла.
- Для безопасной автоматической доставки используйте сервер и интеграцию Stripe/PayPal IPN/Webhooks.

Добавлен backend на Node.js для проверки PayPal IPN и безопасной доставки.
Также обновлён фронтенд: добавлен SVG-логотип, тёмная/светлая тема и улучшённый дизайн с анимациями.

Как это работает:
- PayPal отправляет IPN уведомление на `/ipn` сервера.
- Сервер проверяет уведомление у PayPal и, если оплата подтверждена, генерирует одноразовый `token` и сохраняет его в `downloads.json`.
- Покупатель получает ссылку `/download/<token>` для скачивания (токен можно отправить по email вручную или настроить уведомление).

Файлы сервера:
- `server.js` — Express сервер с IPN верификацией и маршрутом загрузки.
- `package.json` — зависимости и скрипт запуска.

Как запустить локально:
1. Установите зависимости:
```bash
cd "c:\Users\switc\Новая папка"
npm install
```
2. Запустите сервер:
```bash
npm start
```
3. Убедитесь, что ваш хост (ngrok или публичный сервер) доступен для PayPal IPN и настройте URL IPN в вашей учетной записи PayPal.
 
Email delivery (optional):
- To have the server email buyers a download link automatically, set the following environment variables before starting the server:
	- `SMTP_HOST` — your SMTP host
	- `SMTP_PORT` — SMTP port (e.g. 587 or 465)
	- `SMTP_USER` — SMTP username
	- `SMTP_PASS` — SMTP password
	- `FROM_EMAIL` — sender email (optional)
	- `PUBLIC_BASE_URL` — public URL of your site (e.g. `https://yourdomain.com`) — used to generate full download links in email
	- `ADMIN_SECRET` — secret token to view tokens at `/admin/tokens?secret=...`

Example (PowerShell):
```powershell
setx SMTP_HOST "smtp.example.com"
setx SMTP_PORT "587"
setx SMTP_USER "smtp-user"
setx SMTP_PASS "smtp-pass"
setx PUBLIC_BASE_URL "https://yourdomain.com"
setx ADMIN_SECRET "some-secret-value"
```

If SMTP is not configured the server will still generate one-time tokens and save them to `downloads.json`; you can view tokens using the admin endpoint (if `ADMIN_SECRET` is set) or inspect the file directly.

Пожалуйста, подтвердите, что хотите, чтобы я заменил `assets/logo.png` реальным файлом, который вы прислали (подтвердите "да"), или пришлите другой файл.

Новые фичи фронтенда:
- `assets/logo.svg` — встроенный SVG-логотип (можно заменить на PNG при желании).
- Тёмная/светлая тема — кнопка в шапке сохраняет выбор в браузере.
- Улучшенные стили и анимации для кнопок и превью.

Minecraft resource pack
- В папке `minecraft-pack` находится шаблон ресурспака с `pack.mcmeta`, `pack.png` и директорией текстур `minecraft-pack/assets/minecraft/textures`.

Как автоматически сгенерировать изображения и собрать пакет:
1. Установите Node.js (если ещё не установлен) и зависимости:
```bash
cd "c:\Users\switc\Новая папка"
npm install
```
2. (Опционально) Сгенерируйте PNG-версии и вариации из SVG:
```bash
npm run gen-images
```
3. Соберите ресурс-пак (PowerShell):
```powershell
cd "c:\Users\switc\Новая папка"
.\build_pack.ps1
```
4. Скопируйте `assets/visuals-minecraft-1.21.11.zip` в `%appdata%\.minecraft\resourcepacks` и включите в настройках игры.

Пожалуйста, замените файлы в `minecraft-pack/assets/minecraft/textures/...` на ваши реальные PNG визуалы перед сборкой, если хотите контролировать содержимое напрямую.

Совместимость: `pack.mcmeta` в этом шаблоне настроен на `pack_format: 18` и подготовлен для Minecraft Java версии 1.21.x (например, 1.21.11). Скрипт `build_pack.ps1` создаёт также файл `assets/visuals-minecraft-1.21.11.zip`.
