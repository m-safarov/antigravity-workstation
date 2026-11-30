# Если установка завершилась с ошибкой

Читай первую ошибку этапа над итоговым сообщением. После исправления причины повтори [команду из README](../README.md#quick-start).

| Сообщение или проблема | Действие |
|---|---|
| Download / timeout / HTTP | Проверь доступ к GitHub и Marketplace. Команда делает до 3 попыток; при ошибке ZIP использует Git для того же commit. |
| Node / npm / Git / winget unavailable | Установи Node.js 24+, npm 10+ и Git, затем открой новый терминал. |
| Antigravity IDE is not installed / was not found | Установи Antigravity IDE 2.9.0 (ссылки в README) и открой её один раз. Для своей папки укажи её в `ANTIGRAVITY_INSTALL_DIR`. |
| Unaudited Antigravity build (`BUNDLE_HASH_MISMATCH`) | Файл `out/main.js` известной версии IDE отличается от официальной сборки — переустанови официальную Antigravity IDE 2.9.0 по ссылке из README. Не отключай проверку hash и не подменяй номер версии. |
| Open Antigravity once | Открой IDE один раз для создания профиля, затем повтори установку. |
| «Похоже, ваша установка Antigravity IDE повреждена» | Это делал старый патч Jelly Cursor в `workbench.html`. Запусти КОМАНДУ 2: она удаляет Jelly Cursor и его блок и пересчитывает контрольную сумму. Затем полностью закрой и открой IDE. |
| Prisma: «Theme 'Visual Studio Dark' does not fully support syntax highlighting» | Aster 1.x рисовал палитры поверх темы Visual Studio Dark/Light. В Aster 2.0 каждая палитра — своя тема `Aster <имя>`; КОМАНДА 2 переводит настройки автоматически, предупреждение Prisma больше не появляется. |
| PAUSED: Antigravity IDE is still running and could not be closed | Установщик сам закрывает IDE (сначала обычным способом, через 20 секунд — принудительно) и ничего не спрашивает. Эта надпись значит, что процесс не закрылся: закрой все окна Antigravity (проверь трей) и вставь ту же команду ещё раз. |
| PAUSED: this is the terminal of an editor | Запусти команду из Windows PowerShell (меню Пуск), не из терминала IDE. |
| window did not close by itself and was stopped (жёлтая строка команды 1) | Это не ошибка, установка продолжается. Открой Antigravity, войди и закрой её обычным способом: при этом закрытии применятся разрешения агента. |
| Setup conflict / needs-attention | Сравни указанный файл с backup; проверь настройки проекта. |
| Extension registration failed | Проверь доступ к Marketplace и сообщение установки конкретного расширения. |
| Нет автоимпорта | Установи библиотеку в проект (`npm i <пакет>`), проверь её exports/типы и начни имя экспорта — подсказка придёт сама (или Ctrl+Space). Если только что поставил пакет — палитра команд → `TypeScript: Restart TS Server`. Личные маски `autoImportFileExcludePatterns` с `**/dist/**` скрывают типы большинства библиотек — убери их. |
| Форматирование отличается | Проверь `.prettierrc`, `prettier.config.*` и `.editorconfig` своего проекта. |
| GitHub push не работает | Проверь `origin`, авторизацию Git и права на репозиторий. Вход в аккаунт IDE не всегда авторизует Git. |
| MCP не подключается | Проверь настройки, доступность и авторизацию конкретного сервиса; выбери Reconnect MCP. |
| `command 'antigravity.inlineDiff.undo' not found` | Возникает в Antigravity 2.8.0–2.9.0+ после переключения на Side-by-Side (`antigravity.enableInlineDiff: false`), когда IDE удаляет команду, но не сбрасывает контекст `antigravity.inlineDiffCanUndo`. Обнови профиль командой 2 (`Workstation Stability` 1.3.30+ и резервные `ctrl+z`/`ctrl+y` в `keybindings.json` автоматически возвращают обычный Undo/Redo). |
| PostgreSQL `28P01` и текст ошибки `` | Это две отдельные причины: (1) `28P01` — неверный пароль/параметры подключения (например `DATABASE_URL` в `.env` проекта, спецсимволы без URL-кодирования); не ослабляй `scram-sha-256` в `pg_hba.conf` и не печатай пароли. (2) Символы `` — сервер PostgreSQL в Windows отправляет ошибки в CP1251 (`lc_messages = 'Russian_Russia.1251'` в `postgresql.conf`), а `node-postgres` (`pg`) читает их как UTF-8; задай `lc_messages = 'C'` в `postgresql.conf` и перезапусти службу `postgresql-x64-18`. |
| PowerShell `ParserError` на пути `"/c/..."` | Путь `/c/...` работает только в Git Bash. В Windows PowerShell (`PS ...>`) используй оператор `&` и Windows-путь: `& 'C:\Program Files\PostgreSQL\18\bin\createdb.exe' --version`; в Git Bash — `"/c/Program Files/PostgreSQL/18/bin/createdb.exe" --version`. |

Backup: `%USERPROFILE%\.gemini\backups`. Личные токены, базы и аккаунты не переносить между компьютерами.
