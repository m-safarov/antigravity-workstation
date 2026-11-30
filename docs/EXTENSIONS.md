# Расширения и настройки

[Установка и обновление](../README.md#quick-start). Полный каталог содержит 21 расширение (17 из галереи и 4 своих VSIX: Aster Atelier, Calm TypeScript, Git Branch Panel, Workstation Stability). Существующие посторонние расширения сохраняются; команды main не устанавливают неопубликованную ветку.

| Расширение | Назначение |
|---|---|
| Highlight Matching Tag | Подчёркивает парные HTML/JSX-теги. |
| htmltagwrap | Оборачивает выделенный код в HTML-тег. |
| EditorConfig | Применяет отступы и пробелы из `.editorconfig` проекта. |
| Prettier | Форматирует код: Shift+Alt+F или Ctrl+Alt+F (Ctrl+Shift+F — поиск в файлах). Отступ по умолчанию — 2 пробела. |
| ESLint | Показывает ошибки ESLint проекта при наборе; нужен ESLint и его config в проекте. Код не форматирует — это делает Prettier. |
| Pretty TypeScript Errors | Показывает ошибки TypeScript в понятном отформатированном окне. |
| Live Preview | Открывает HTML-страницу через локальный сервер внутри редактора или в браузере. |
| Vitest | Запускает тесты Vitest из панели Testing; работает только в проекте с Vitest. |
| Tailwind CSS IntelliSense | Предлагает классы Tailwind в настроенном Tailwind-проекте. |
| ES7+ React snippets | Предлагает шаблоны React в начале меню подсказок; rfc/rafce + Tab или Enter. |
| Better Comments Next | Выделяет TODO и другие пометки в комментариях. |
| Image preview | Показывает изображения при наведении и в поле редактора. |
| Russian Language Pack | Переводит стандартный интерфейс редактора на русский. |
| Material Icon Theme | Показывает иконки файлов и папок. |
| Prisma | Подсветка, форматирование, валидация и переход к определениям для `schema.prisma` в проектах Next.js и Node.js. |
| YAML | Поддержка YAML и валидация по JSON Schema для Docker Compose, GitHub Actions, OpenAPI и конфигов Node.js/Next.js. |
| Aster Atelier | Одно расширение, всё внутри (без загрузок): 22 настоящие темы IDE с id `Aster <имя>` — 12 тёмных (One Dark Pro — по умолчанию, One Dark Obsidian, One Dark Carbon, Dracula, Tokyo Night, Catppuccin Mocha, GitHub Dark, Darcula, Xcode Dark, Noctis, Andromeda, Bluloco Dark) и 10 светлых (Latte Mist, Catppuccin Latte, Latte Cream, One Light, GitHub Light, Tokyo Night Light, Bluloco Light, Flexoki Light, IntelliJ Light, Xcode Light). Темы видны и в обычном списке тем IDE (Ctrl+K Ctrl+T), поэтому Prisma и другие расширения видят полноценную тему. В студии рядом Antigravity Light/Dark и Dark+, Light+, Solarized Dark — карточками в двух разделах «Тёмные» и «Светлые», от самого тёмного фона к самому светлому; тема ставится одним кликом. Все темы окрашивают одни и те же роли кода, контраст ≥ 4.5:1, комментарии ≥ 5:1. Шрифт, начертание (7 вариантов), размер и толщина применяются ко всем темам одинаково; яркость и контраст кода пишутся одним блоком только для выбранной темы Aster. 10 шрифтов внутри расширения: JetBrains Mono, Fira Code, Cascadia Code, Victor Mono, Monaspace Krypton Var, Iosevka, IBM Plex Mono (без лигатур), Geist Mono, Rec Mono Linear (без кириллицы), Maple Mono; галочка «шрифт для всего интерфейса». |
| Error Lens | Показывает диагностику рядом с кодом. |
| Calm TypeScript | Спокойная диагностика без фонов, сохраняет проверку типов, добавляет подсветку строки после Ctrl+S. |
| Workstation Stability | Применяет настройки в активном профиле, показывает конфликты проекта, после обновления IDE возвращает аддон интерфейса (скрытые строки «Ctrl+L for Agent», мягкое свечение курсора, шрифт интерфейса Aster) и содержит необязательные команды локальной AI-настройки (`Configure AI API Key`, `Test AI Connection` через `SecretStorage`). |
| Git Branch Panel | Explorer → GitHub: полная командная работа — статус репозитория, upstream и incoming/outgoing-коммиты, Commit (только отмеченные файлы, с проверкой записи в `HEAD` и подсказкой сообщения по `Tab`), Push без `--force`, Pull с явным направлением `remote/branch → local`, создание и просмотр Pull Requests с выбором `head`/`base`, безопасное удаление веток (`Local`, `Remote`, `Both` с проверкой прав GitHub, branch protection и `git worktree`). Каждая изменяющая команда видна в терминале **GitHub** (Git Bash). Под панелью — **npm-скрипты**: щелчок запускает `npm run dev` и другие скрипты `package.json` в терминале и показывает ссылку на dev-сервер. |

Автоимпорт экспортов библиотек выполняет **встроенная служба JavaScript/TypeScript** (`includePackageJsonAutoImports: "on"`). Установи библиотеку в проект, открой файл JS/TS/JSX/TSX и начни имя экспорта (`useRou…`, `twMer…`) — подсказка появится сама (или **Ctrl+Space**). Выбери вариант с нужным пакетом и нажми Enter — редактор добавит import. Пакету нужны корректные exports/типы; настройки не могут создать отсутствующие экспорты.

Настройки набора находятся в [settings.json](../config/settings.json), клавиши — в [keybindings.json](../config/keybindings.json), список расширений — в [extensions.json](../config/extensions.json). Auto Save работает после паузы 1000 мс; форматирование использует Prettier и уважает `.editorconfig` проекта. Конфигурация Prettier самого проекта имеет приоритет.

Live Server (`ritwickdey.liveserver`) не устанавливается; вместо него есть Live Preview от Microsoft. Парные HTML/JSX-теги переименовывает сама IDE (`editor.linkedEditing`), поэтому Auto Rename Tag убран: при обновлении он переносится в backup, его настройки удаляются. Подсветка `.env` тоже встроена в Antigravity IDE (`dotenv`), поэтому с 3.13.0 избыточный `mikestead.dotenv` убран и переносится в backup при обновлении. С 3.14.0 выведен `anteprimorac.html-end-tag-labels`, который рисовал длинные серые Tailwind-подписи у закрывающих тегов (`</div>/.flex...`); при обновлении расширение переносится в backup, а настройки `htmlEndTagLabels.*` удаляются, при этом Tailwind IntelliSense, Highlight Matching Tag и `editor.linkedEditing` полностью сохраняются. Настройки AI-автодополнения отключены; обычный IntelliSense остаётся.

С 3.19.0 владельцы функций такие: Prettier форматирует, ESLint проверяет код проекта, встроенная JS/TS-служба предлагает символы, автоимпорты из установленных пакетов, относительные пути, алиасы `@/` и имена пакетов внутри `import` (`typescript.suggest.paths: true`). Поэтому Oxc, Path Intellisense, npm Intellisense и Import Cost удалены: они дублировали встроенные подсказки, а Path Intellisense и Import Cost требовали патча своего кода. Маски `autoImportFileExcludePatterns` больше не содержат `**/dist/**`, `**/build/**`, `**/out/**` — они скрывали типы библиотек в `node_modules/<пакет>/dist` (проверено tsserver из IDE 2.9.0: было 4 из 8 подсказок, стало 8 из 8). Подсказки внутри строк включены. Проверка CSS/SCSS и ошибки Tailwind включены; стандартные Tailwind-директивы не считаются неизвестными CSS-правилами.

Обновление сохраняет личные цвета, ассоциации файлов и редакторов, исключения поиска/наблюдения, языковые mapping и дополнительные terminal-профили. Настройки проекта по-прежнему имеют приоритет; Workstation Stability сообщает путь конфликтующего файла.

Workstation Stability 1.5.0 больше не патчит чужие расширения и не обновляет их в фоне: КОМАНДА 2 сама ставит свежие версии каталога, пропускает уже актуальные и удаляет устаревшие (`RETIRED_EXTENSIONS` в `lib/extensions.js`).

Jelly Cursor удалён в 3.19.0: его кнопка «Restart Now» перезагружала только окно, и IDE после патча `workbench.html` показывала «Похоже, ваша установка Antigravity IDE повреждена». Мягкое свечение курсора теперь даёт аддон интерфейса Workstation; КОМАНДА 2 удаляет Jelly Cursor, его настройки и его блок из `workbench.html` и пересчитывает контрольную сумму.

В 3.0.7 обычное обновление переиспользует исправные совместимые Gallery-пакеты без повторного скачивания. Регистрация, manifest, engine, архитектура, зависимости и основные файлы проверяются локально; повреждённые/несовместимые установки исправляются через официальный download. Это проверка существующей установки, а не новая проверка подписи её издателя. Workstation Stability 1.3.4 также объявляет shortcut-ы как defaults самого расширения, поэтому они действуют и в именованных/новых профилях, где расширение включено; defaults самого helper уступают пользовательским назначениям. При повторной установке installer обновляет управляемые слоты клавиш в Default; этот прежний режим установки не изменён.
