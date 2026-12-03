# Контекст проекта для следующих сессий

Этот файл — краткая карта проекта и журнал последних изменений. Его цель: новая
сессия (человек или AI) за 5 минут понимает, что это за проект, что уже сделано,
какие настройки зачем стоят и где лежат ограничения. Подробности — в ссылках.

Последнее обновление: 3 декабря 2026, setup **3.21.0**, Aster Atelier **2.0.2**, Git Branch Panel **1.15.2**,
Calm TypeScript **3.5.2**, Workstation Stability **1.5.1**,
протестированные IDE — **Antigravity IDE 2.9.0 и 2.8.0** (2.7.0 и 2.6.0 сняты с поддержки в 3.19.0; любые будущие версии — через `schema-verified` / `portable-fallback`).

Текущие задачи перечислены в [плане](../.agent/plan.md). Выполненные проверки и следующий шаг записаны в [журнале](../.agent/progress.md).

## 1. Что это за проект

`antigravity-workstation` — установщик готового рабочего профиля (**MANCHO SETTING ANTIGRAVITY**) для
**Antigravity IDE** (IDE Google на базе VS Code) под Windows для Next.js, Node.js и React-разработки. Одна команда в
Windows PowerShell (с обходом кэша CDN `?t=...` + `Cache-Control: no-cache`) скачивает фиксированную ревизию `main` из `m-safarov/antigravity-workstation` и ставит:

- настройки редактора (`config/settings.json`, 249 ключей, включая `tailwindCSS.files.exclude`, `typescript/javascript.preferences.autoImportFileExcludePatterns`, `.vercel`/`out`/`*.tsbuildinfo`), сочетания клавиш, `argv.json`;
- расширения (Prettier, Error Lens, Tailwind, сниппеты React и др.) и 4 своих
  расширения из `extensions/`: **Aster Atelier** (темы и шрифты), **Workstation
  Stability Helper** (применяет профиль внутри IDE), **Calm TypeScript**,
  **Git Branch Panel**;
- правила и навыки для чата Antigravity (`rules/`, `skills/`),
  MCP-сервер `chrome-devtools-mcp` (`config/mcp/`), хуки (устаревшие `agents/workstation-verifier.md`, `skills/workstation-workflow`, `skills/project-coding-rules` и setup-owned `sequential-thinking` выведены из эксплуатации в 3.13.0 — Antigravity 2.8.0 делает планирование, Thinking и subagents нативно);
- шрифты с лигатурами (через расширение Aster; системный JetBrains Mono ставится из файлов Aster).

AI-подсказки (серый ghost text) выключаются, обычный IntelliSense остаётся.
Перед изменениями создаётся резервная копия.

Основные папки: `bin/` (CLI), `lib/` (логика установщика), `config/`
(профиль), `extensions/` (свои расширения), `scripts/` (bootstrap и сборка),
`tests/` (тесты), `docs/` (документация). Правила работы — в `AGENTS.md`.

## 2. Как пользователь ставит профиль

Две команды из `README.md` (всегда из обычного **Windows PowerShell** из меню
«Пуск», не из терминала IDE):

| Команда | Что делает |
| --- | --- |
| **1** (`-CleanExtensions`) | Чистая установка: всё старое (настройки, расширения, вход, чаты) уходит в одну резервную копию `full-reset-<время>`; кэш и логи IDE удаляются; IDE один раз стартует на новом профиле; профиль ставится с нуля. |
| **2** (без флага) | Обновление: каждая настройка профиля ставится заново, актуальные расширения пропускаются, устаревшие (`RETIRED_EXTENSIONS`: Jelly Cursor, Oxc, Path/npm Intellisense, Import Cost и др.) удаляются в backup; тема, шрифты, личные настройки и расширения, вход и чаты остаются. |

Обе команды (с 3.19.0) **ничего не спрашивают**: запущенная IDE закрывается сама (обычным способом, через 20 с — принудительно), GitHub остаётся подключённым или один раз открывает вход в браузере (`gh auth login -w`, `GH_PROMPT_DISABLED=1`), после успешной установки папка скачанного setup удаляется (`Remove-DownloadedSetup`; ИИ-агент из `docs/prompts/WINDOWS-AI-SETUP.md` передаёт `-KeepDownload`, проверяет установку по этой копии и удаляет её сам), а в `~/.gemini/backups` из автоматических копий остаются 3 последние каждого вида (`pruneBackups`, `WORKSTATION_KEEP_BACKUPS`); `full-reset-*` (старый профиль после команды 1: чаты, вход) и `setup-backup-manual-*` не удаляются никогда. Архив установки (`.gitattributes` export-ignore: tests, docs, services, .github, исходники шрифтов Aster кроме JetBrains Mono) весит ~10.1 МБ вместо 20.9 МБ.

Ход работы `scripts/bootstrap.ps1`: проверка Windows и IDE → Node.js 24 и Git
(ставятся через winget) → загрузка `main` через git → (команда 1: сброс) →
установка (`bin/workstation-setup.js install`) → Doctor. Конец — зелёная рамка
**DONE** и `Doctor: 0 failures`.

### Частые остановки

- **`PAUSED: Antigravity IDE is still running and could not be closed`** — с 3.19.0 `bootstrap.ps1` сам закрывает IDE (`Get-IdeProcesses` только текущего `SessionId`, `Stop-Ide 20`: просьба закрыться каждые 5 с, на 20-й секунде — принудительно); надпись значит, что процесс так и не закрылся (код 3).
- **`PAUSED: this is the terminal of an editor`** — команда запущена из терминала IDE.
- **`STOPPED: Antigravity IDE is not installed on this computer`** — IDE не найдена ни на одном диске (или укажи `$env:ANTIGRAVITY_INSTALL_DIR`). Установленная любая версия IDE принимается автоматически (см. раздел 7).

### Где установщик ищет IDE (диск C или D)

`Find-Ide` в `bootstrap.ps1` проверяет по порядку: переменную
`ANTIGRAVITY_INSTALL_DIR`, регистрацию в реестре (Uninstall, только `Antigravity IDE`), `PATH`
(`antigravity-ide.cmd`, `antigravity.cmd`, `agy.cmd`), затем
`%LOCALAPPDATA%\Programs`, `Program Files`, `Program Files (x86)` и на **каждом
несъёмном диске** (C:, D:, E: …) корень, `\Programs`, `\Program Files`, `\Apps`
с папкой `Antigravity IDE` (отдельное приложение `Antigravity.exe` и его данные
`%APPDATA%\Antigravity`, `~/.gemini/antigravity-cli`, `~/.gemini/jetski` не
затрагиваются ни в Команде 1, ни в Команде 2). Стандартная папка установщика
Google — `C:\Users\<имя>\AppData\Local\Programs\Antigravity IDE`. Для своей
папки пользователь пишет перед командой
`$env:ANTIGRAVITY_INSTALL_DIR = 'D:\Папка с Antigravity IDE.exe'`.

## 3. Что делают настройки профиля (главное)

Полный список — `config/settings.json`, объяснения — `docs/SETTINGS-GUIDE.md`.

| Группа | Значения | Зачем |
| --- | --- | --- |
| AI-подсказки | `editor.inlineSuggest.enabled: false` и выключатели AI-автодополнения | Ученик пишет код сам; IntelliSense (`cons` → `console`) остаётся |
| Сохранение и формат | `files.autoSave: afterDelay`, `files.autoSaveDelay: 1000`, `editor.formatOnSave: true`, `formatOnType: false`, Prettier по умолчанию | Сохранение через 1 с; код не переформатируется во время набора |
| Отступы | `editor.tabSize: 2`, `detectIndentation: false` (с 3.11.0; старое 3 мигрирует) | Как в индустрии; Prettier: 2 пробела, без `;`, двойные кавычки |
| Чистота файлов | `files.trimTrailingWhitespace`, `insertFinalNewline`, `trimFinalNewlines` (в `[markdown]` пробелы не трогаются) | Prettier с `afterDelay` работает только по Ctrl+S, а это — всегда |
| Клавиши | Ctrl+Shift+F — снова поиск по файлам (`RETIRED_KEYBINDINGS` удаляет старую привязку к формату); формат — Shift+Alt+F / Ctrl+Alt+F | Как во всех туториалах |
| Скобки и кавычки | `autoClosingBrackets/Quotes: always` | `(` → `()`, `"` → `""`, в JSX тоже |
| Подсказки | `editor.quickSuggestions` (в строках да, в комментариях нет), `wordBasedSuggestions: off`, `acceptSuggestionOnEnter: smart` | Подсказки по смыслу; Enter не съедает перевод строки |
| Теги | `editor.linkedEditing: true` вместо расширения Auto Rename Tag (`RETIRED_EXTENSIONS: true`) | Встроенное переименование пары тегов в HTML/JSX/TSX (TS ≥ 5.1) |
| Unicode | `unicodeHighlight.ambiguousCharacters/invisibleCharacters: true`, `allowedLocales: {_os:false,_vscode:false}`, без комментариев и строк | Кириллица внутри имён (`сount`) и невидимые символы подсвечиваются; русские слова — нет |
| Explorer | `explorer.fileNesting` (lock-файлы под `package.json`, `tsconfig.*`, конфиги под `vite.config.*`, `.env.*`) | Короткий список файлов |
| Вид | `minimap: false`, `renderLineHighlight: none`, `fontLigatures: true`, шрифт JetBrains Mono, `editor.lineHeight: 1.65` (× размер шрифта, с 3.20.0) | Спокойный экран, лигатуры `=== !== =>`; крупный шрифт Aster не налезает на строки |
| Тема | `workbench.colorTheme: Aster One Dark Pro` + `asterAppearance.theme: One Dark Pro` | С Aster 2.0 палитры — настоящие темы IDE (см. раздел 4) |
| Терминал | профиль по умолчанию **Git Bash** | Команды как в учебных материалах |
| Агент | `chat.tools.terminal.autoApprove: {"/.*/": true}`; `~/.gemini/antigravity/settings.json` `permissions.allow` = `command(*)`, `read_file(*)`, `write_file(*)`, `read_url(*)`, `unsandboxed(*)`, `mcp(*)` (как нативный грант; `lib/config-merge.js` теперь добавляет их и при обновлении); MCP Allow, Secure Mode выключен | Пользователь 16.11.2026 явно попросил: агент не спрашивает. В `GEMINI.md` — правила Git Bash (пути `/d/react`, `--yes`, читать ошибку) |
| Ошибки | squiggles и Error Lens: ошибка `…b3` (~70%), предупреждение `…8c`, info `…73`, hint `…59`; фоны `#00000000`; Calm TypeScript 3.4.0 пишет те же цвета | Видны, но не режут глаз (раньше 15% — почти невидимы) |
| Языковые блоки | `[javascript]`, `[css]` … — только `editor.defaultFormatter` (+ `[markdown]`: quickSuggestions); `inlineSuggest:false` добавляет код (`mergeQuietSettings`) | Без 150 строк дублей |
| Автоимпорт | `includePackageJsonAutoImports: "on"`, `*.suggest.paths: true`, `autoImportFileExcludePatterns` только `.next/.turbo/.vercel/node_modules/.cache` | Импорт из любого установленного пакета предлагается как обычная подсказка (tsserver IDE 2.9.0: 8/8) |
| Скорость запуска | `workbench.startupEditor: none`, `extensions.ignoreRecommendations`, `telemetry.telemetryLevel: off`, `workbench.enableExperiments: false`, `search.followSymlinks: false`; tsserver 3072–6144 MiB | Меньше работы при старте и в фоне |

**Личные настройки не затираются** (`lib/profile-settings.js`,
`PERSONAL_SETTINGS`): тема, шрифты всех поверхностей, `editor.fontSize`,
`editor.fontWeight`, `editor.fontLigatures`, `asterAppearance.fontStyle` и др.
Команда 2 оставляет их как есть.

## 4. Aster Atelier — темы, шрифты, начертания (`extensions/aster-appearance`)

Открывается: **Ctrl+Shift+P → Aster Atelier: Темы и шрифты**.

- **22 палитры = 22 настоящие темы IDE** (Aster 2.0.0, `contributes.themes`, id `Aster <имя>`): 12 тёмных — One Dark Pro (по умолчанию), One Dark Obsidian, One Dark Carbon, Dracula, Tokyo Night, Catppuccin Mocha, GitHub Dark, Darcula, Xcode Dark, Noctis, Andromeda, Bluloco Dark; 10 светлых — Latte Mist, Catppuccin Latte, Latte Cream, One Light, GitHub Light, Tokyo Night Light, Bluloco Light, Flexoki Light, IntelliJ Light, Xcode Light (источники и лицензии — `THEMES.md`). Темы видны и в обычном списке тем IDE; выбор там тоже запоминается (`followTheme`). В settings.json пишется только id темы; яркость/контраст ≠ 0 — один блок токенов `[Aster <имя>]`. Aster 1.x рисовал палитры поверх `Visual Studio Dark/Light` (Prisma ругалась на эти темы); `themes.migrateLegacy` и запуск расширения переводят такие профили и удаляют старые блоки. Сохранённый выбор удалённой палитры открывает ближайшую (`palettes.legacy`). Галерея — два раздела «Тёмные» / «Светлые» вместе с темами IDE, по OKLab-яркости фона. `themes/*.json` **генерируются** `node scripts/build-aster.cjs`. Различие палитр ≥ 0.10 в OKLab.
- Страница «Подробности» показывает картинки только по `https` (санитайзер IDE вырезает `data:` и относительные пути), поэтому `README.md` ссылается на `media/open-ru.png`, `open-en.png`, `open-tg.png` в `main` на GitHub (`scripts/build-aster-guide.cjs`, Playwright); до слияния в `main` их там нет.
- **Скорость:** одно чтение настроек на применение, пишутся только изменённые
  ключи, быстрые клики объединяются (`wantedTheme` в `studio.cjs`) — тест
  проверяет точный список `config.update`.
- **Свои цвета пользователя в блоке темы (2.0.1):** все token-правила тюнинга
  называются `Aster Atelier · tuning`; блок 2.0.0 без имён узнаётся по первым
  правилам с порядком scopes палитры. `blockChanges` (`themes.cjs`) ставит часть
  Aster первой, затем повтор коротких ключей пользователя (`comments`, `strings` …
  — `TOKEN_GROUPS`, иначе их перекрыл бы тюнинг) и его `textMateRules`; при 0/0 и
  при смене темы остаётся только часть пользователя. Semantic: блок считается
  записанным Aster, только если в нём есть все ключи палитры; ключи палитры там
  пересчитываются (ограничение), остальные ключи пользователя остаются.
- **Живой предпросмотр:** страница грузит `color.cjs` и тот же `codeInk()`,
  что и расширение; ползунки яркости/контраста сразу перекрашивают пример кода.
- **Ошибки в темах:** палитры используют ту же прозрачность, что профиль
  (`b3`/`8c`/`73`/`59`, `DIAGNOSTIC_ALPHA`); глобальные цвета профиля и
  пользователя побеждают.
- **Комментарии всегда цветные (зелёные)**, не серые и не прозрачные:
  `greenComment()` в `color.cjs` даёт зелёный (насыщенность OKLCH 0.12); если
  в теме строки уже зелёные — морская волна/бирюза. В темах IDE серый
  комментарий заменяется зелёным через правила `Aster Atelier · readable`
  (`swatches.cjs`). Контраст ≥ 5:1.
- **10 шрифтов** внутри расширения (OFL, URL и SHA-256 каждого файла в
  `fonts.json`, `scripts/fetch-aster-fonts.cjs` повторяем): JetBrains Mono,
  Fira Code, Cascadia Code, Victor Mono, Monaspace Krypton Var, Iosevka (только
  400 + курсив), IBM Plex Mono (без лигатур), Geist Mono, Rec Mono Linear (без
  кириллицы, 400/700), Maple Mono. Файлы JetBrains Mono (`Aster-jetbrainsmono-…`)
  установщик ставит и как системный шрифт (`config/font.json`) — не
  переименовывать. Шрифт, которого нет в списке, показывается как «… — текущий».
- **7 начертаний** (`FONT_STYLES` в `appearance.cjs`): Обычный, Курсив,
  курсивные комментарии, курсивные ключевые слова, курсив для обоих, жирные
  ключевые слова, жирные объявления — ни одно не меняет толщину. Толщина —
  кнопки − / + по реальным толщинам шрифта. Старые light/medium/semibold/bold/
  bold-italic переводятся при запуске (`LEGACY_STYLES`). Операторы `=> === &&`
  всегда прямые.
- `install-font.ps1` создаёт ключ реестра Fonts только если его нет (никогда
  `New-Item -Force` — это стёрло бы все пользовательские шрифты).
- После любого изменения расширения: `node scripts/build-aster.cjs`,
  `node scripts/package-aster.cjs` (новый VSIX + `manifest.json` с хешами),
  повысить версию в `extensions/aster-appearance/package.json` и
  `config/extensions.json`, удалить старый VSIX.

## 4a. Git Branch Panel (`extensions/git-branch-panel`)

Панель **Explorer → GitHub**: создать репозиторий, подключить к GitHub (новый
репозиторий через аккаунт редактора `POST /user/repos` или ссылка на
существующий), Commit отмеченных файлов, Push (`-u` без upstream), Pull, ветки.
С 1.8.0 изменяющие команды идут **видимо** в терминале `GitHub` (Git Bash,
`src/git-terminal.js`, shell integration `executeCommand`, ждёт exit code,
timeout 2/5 мин); чтение состояния — в фоне. Без shell integration — прежний
фоновый `git` + лог в Output. Кавычки — `src/shell.js` (`'…'`, `$'…'`).

Вторая панель **Explorer → npm-скрипты** (`src/npm-scripts.js`, сразу под
GitHub): скрипты из `package.json` (корень или папки первого уровня), `dev`,
`start`, `build`, `preview`, `lint`, `test` сверху. Клик — `npm run <имя>` в
терминале `npm: <имя>` (профиль по умолчанию — Git Bash), один терминал на
скрипт, Stop/Restart; адрес `http://localhost:…` из вывода (shell integration)
— в описании и кнопкой «Открыть в браузере». Без shell integration через 3 с —
`sendText`.

- **Автор commit** (`src/identity.js`, `RepositoryIdentities.forRepository`) —
  человек, который делает commit, по порядку: 1) аккаунт GitHub, в который
  вошли в редакторе (`source: 'owner'`, если это владелец `origin`, иначе
  `'account'` — collaborator или участник организации); 2) тот, кто входил в
  этом проекте раньше (`workstationGithubPanel.repositoryAuthors`, только при
  том же владельце `origin`); 3) никого нет: `null`, остаётся имя из git
  config, но в проекте GitHub только с адресом `…@users.noreply.github.com`
  (`isGitHubEmail`): с почтой Google или другой Commit/Push отказывают с
  «Нужно войти в GitHub.», а панель один раз показывает предупреждение с
  кнопкой «Войти в GitHub» и пишет «не аккаунт GitHub» в строке автора
  (с 1.9.4). Публичный профиль владельца больше не запрашивается. Имя пишется
  только в `git config --local` проекта с GitHub-`origin` как
  `<login> <id+login@users.noreply.github.com>`. Проект без `origin` или на
  другом сервере не изменяется никогда. Имя видно в строке «Автор commits».
- История: 14.11.2026 пользователь просил «от имени владельца репозитория, не
  смешивать с другим человеком», и с 3.10.0 автором всегда был владелец.
  26.11.2026 у пользователя появился collaborator: правило «всегда владелец»
  записывало бы его работу на владельца. Решение пользователя: каждый — от
  своего аккаунта GitHub. С 1.9.3 владелец — автор только своих commits;
  владелец, угаданный ранними версиями (`workstationGithubPanel.repositoryIdentities`),
  удаляется из `--local` config, когда никто не вошёл (`removeOwnerGuess`,
  только точное совпадение с запомненной догадкой).
- Серое имя без аватара в списке commits GitHub означает: почта commit не
  добавлена в аккаунт GitHub. Это не ошибка панели — человек добавляет почту
  на github.com/settings/emails (старые commits привяжутся сами) или входит в
  GitHub в редакторе.
- **Сообщения (1.15.0):** `ok` скрывается в webview через 5 с (`NOTICE_HIDE_MS`
  в `view.js`), новое сообщение сбрасывает таймер. Если курсор над панелью
  (`mousemove`), сообщение ждёт `mouseleave`: панель не сдвигается под щелчком. Остаются ошибки, `warn`,
  `info` и `ok` с `action` или `{ sticky: true }` — так помечены ссылка на PR,
  «создана ветка — открой PR», заметки об отложенных изменениях и отчёт удаления
  с резервной копией или stash.
- **Скорость:** чтения состояния идут параллельно (`collectState`); скрытая
  панель не обновляется; watcher пропускает `node_modules`, `.git/objects`,
  `.git/logs`, `*.lock`; опрос из webview раз в 20 с (раньше 5 с).
- После правок: поднять версию в `package.json` расширения,
  `node scripts/package-git-panel.cjs` (пересобирает VSIX и `manifest.json`),
  удалить старый `.vsix`, обновить версию в `config/extensions.json`.
- Тесты: `tests/test-github-panel*.mjs`, `tests/test-github-auth.mjs`
  (в тестах владелец `origin` и аккаунт — `octocat`, collaborator — `monalisa`).

## 5. Журнал изменений (ноябрь 2026)

| Версия setup / Aster | Что сделано |
| --- | --- |
| 3.5.0 / 1.4.0 | Исходное состояние: 17 тем, 5 шрифтов, панель GitHub |
| 3.6.0 / 1.5.0 | (коммит Codex) +5 шрифтов (Kode Mono, Monaspace ×4), 5 начертаний по толщине, первые цветные комментарии |
| 3.7.0 / 1.6.0 | +5 спокойных тем; комментарии стали явно зелёными; бледные имена в Nord не уходят в серый |
| 3.8.0 / 1.7.0 | +Fragment Mono; +5 начертаний по частям кода; предпросмотр показывает начертание |
| 3.9.0 / 1.7.0 | Поддержка Antigravity IDE 2.7.0 вместе с 2.6.0 (раздел 7) |
| 3.9.1 / 1.7.0 | Команда 1 повторяет просьбу закрыть IDE после первого запуска; smoke-тест ограничивает каждую README-команду 15 минутами (раздел 6) |
| 3.10.0 / 1.7.0 | Git Branch Panel 1.7.0: автор commit — владелец репозитория из `origin` (раньше — аккаунт редактора); проект без `origin` не изменяется; строка «Автор commits» в панели; меньше запусков git (раздел 4a) |
| 3.11.0 / 1.8.0 | Большое обновление по запросу 16.11.2026 (разделы 2–4a): Aster — 11 тем в двух разделах по яркости, 10 шрифтов, толщина отдельно (−/+), живой предпросмотр; Git Branch Panel 1.8.0 — npm-скрипты, git в терминале, «Создать репозиторий», «Подключить к GitHub»; профиль — Ctrl+Shift+F поиск, отступ 2, видимые ошибки, unicode, fileNesting, linked editing, +4 расширения; агент без вопросов; команда 1 удаляет кэш; PAUSED с Y/N; −4,4 МБ дубль JetBrains Mono; Calm TypeScript 3.4.0; Stability 1.3.29 |
| 3.11.1 / 1.8.0 | Git Branch Panel 1.8.1: команда, прерванная сигналом (exit 130 — Ctrl+C от Git Bash) до ответа git, повторяется в фоне вместо ошибки «git switch: exit code 130» |
| 3.12.0 / 1.8.0 | Ускорение TS/JS IntelliSense и автоимпорта (Workstation Stability 1.3.30: убран 2 с фриз Extension Host и 600+ предупреждений в `profile.cjs`; `files.watcherExclude` без `**/node_modules/**` → `--canUseWatchEvents`; `includePackageJsonAutoImports: "auto"`; `oxc.lint.run: "onSave"`), фикс `antigravity.inlineDiff.undo not found` (`inline-diff-guard.cjs` + fallback `ctrl+z`/`ctrl+y`), правила PowerShell vs Git Bash, preflight всех VSIX/шрифтов, автооткат профиля при сбое, проверка 1 активной версии расширения в Doctor, удалён `scripts/migrate-aster-profile.cjs` |
| 3.13.0 / 1.8.1 | Поддержка **Antigravity IDE 2.8.0** (`2.8.0-6733682917113856`, x64 и ARM64) вместе с 2.7.0 и 2.6.0 при 100% сохранении `config/settings.json` (284 ключа) и стилей; выведены устаревшие дубликаты, которые 2.8.0 делает сам (`workstation-workflow`, `project-coding-rules`, `agents/workstation-verifier.md`, `history-and-verification.md`, `mikestead.dotenv`, setup-owned MCP `sequential-thinking`); оптимизация скорости в Workstation Stability **1.3.31** (`profile.cjs`, `workbench-ui.cjs`, `jelly-patch.cjs`, `repair-chat.cjs`, `react-snippets.cjs`), Calm TypeScript **3.4.1** и Git Branch Panel **1.8.2**; `oxlint` доведён до 0 ошибок и 0 предупреждений (было 48) |
| 3.14.0 / 1.9.0 | Профессиональный профиль **Next.js + Node.js + React**: добавлены `Prisma.prisma` и `redhat.vscode-yaml`, `tailwindCSS.classFunctions`, `next.config.*` nesting, `.next`/`.turbo`/`coverage` excludes; выведен `anteprimorac.html-end-tag-labels` (серые Tailwind-подписи закрывающих тегов) с автоочисткой настроек `htmlEndTagLabels.*`; обновлён `scripts/bootstrap.ps1` (`m-safarov/antigravity-workstation`, единая фиксация 40-символьного commit SHA на весь запуск, защищённый staging + автоочистка временных архивов, потоковая загрузка с реальным прогрессом и retry/backoff, фирменный баннер `MANCHO SETING ANTIGRAVITI`, классификация версий IDE `tested`/`recognized`/`unknown`); единый источник полноты профиля `lib/profile-inventory.js` (Installer + Doctor) и чистый `--json`; необязательный локальный AI-помощник (`Workstation Stability` **1.4.0**: `Configure AI API Key` в `SecretStorage`, `Test AI Connection`, `lib/ai-recovery.js` строго по allowlist); командный **Git Branch Panel** **1.9.0** (upstream/incoming-outgoing, Pull Requests с выбором `head`/`base`, безопасное удаление веток Local/Remote/Both с проверкой прав GitHub/protection/worktree, diff-подсказка коммита по `Tab`, защита от гонок `stateGeneration`); ускорена проверка native-схемы в `lib/native-compatibility.js` в 38×; офлайн-визуалы Details в **Aster Atelier** **1.9.0** и **Calm TypeScript** **3.5.0** |
| 3.15.3 / 1.9.0 | Git Branch Panel **1.9.3**: автор commit — вошедший в редакторе аккаунт GitHub (collaborator — от своего имени, владелец — только свои commits), без запроса публичного профиля владельца; догадка ранних версий о владельце удаляется из `--local` config (раздел 4a) |
| 3.15.4 / 1.9.0 | По просьбе 26.11.2026 «все commits — от своего аккаунта, не от имени аккаунта Google»: Git Branch Panel **1.9.4** без входа принимает из git только адрес GitHub (почта Google → «Нужно войти в GitHub.», предупреждение и «не аккаунт GitHub» в строке автора); в `rules/GEMINI.template.md` раздел **Git**: агент не меняет `git config`, не берёт имя/почту Google и не делает commit без адреса `…@users.noreply.github.com`; README и промпты установки советуют «Войти в GitHub» и адрес noreply |
| 3.16.0 / 1.9.0 | Ускорение установки в 3–5× (1-запросный batch Marketplace metadata, 4-поточная загрузка VSIX, батч-регистрация шрифтов Aster по ≤20 TTF на процесс, SHA-256 переиспользование Git Branch Panel, commit-pinned кэш ZIP в `bootstrap.ps1`), фирменный терминал **MANCHO SETTING ANTIGRAVITY** с прогресс-баром, кэш-баст CDN в README (`?t=...` + `Cache-Control: no-cache`), **1-разовая официальная авторизация GitHub через браузер** (`gh auth login` → Windows Credential Manager + глобальный `id+login@users.noreply.github.com` + `github-account.json`, сохраняемый при рестартах и Command 1), **GitHub MCP без Docker** (`workstation-github-mcp.mjs`), интерактивная привязка `default-repo.json`, строгая изоляция только Antigravity IDE (`product.json` + изоляция `agent-browser`), **Git Branch Panel 1.10.0** (2 вызова `git.exe`, `--porcelain=v2`, 0-spawn `.git/config` + канонизация 8.3 путей `realpathSync.native`, `NOISE` для Next.js/Turbo/Vercel, нативный Diff View, стиль последних 5 коммитов + LRU-кэш + `↻`, защита командного `main`, Auto-Stash Pull, 1-клик `default-repo`, подхват `github-account.json`), **Workstation Stability 1.4.4** (пауза `jelly-patch` на blur + 30fps throttle, `workbench-ui` backoff 6s), Next.js/React ключи в `settings.json` (286), Cloudflare Worker Edge Cache (`X-Cache: MISS/HIT/BYPASS`) |
| 3.20.0 / 2.0.1 | По выбору пользователя 30.11.2026: `editor.lineHeight: 1.65` (множитель, при 15 px = 25 px) вместо 25 px — крупный шрифт Aster не налезает на строки; Aster 2.0.1 — в блоке `[Aster <тема>]` ползунки меняют только свои правила (имя `Aster Atelier · tuning`), правила, короткие ключи (`comments` …) и semantic-ключи пользователя остаются и выигрывают; Git Branch Panel 1.15.0 — успех исчезает через 5 с (кроме `sticky`); весь `npm test` проходит на Linux (`tests/helpers/non-windows.mjs`), облачное окружение «setting claude» ставит Node 24 и pwsh (setup-скрипт). |
| 3.19.0 / 2.0.0 | Большая переработка 30.11.2026: Aster 2.0 — 22 настоящие темы IDE (+5 тёмных, +5 светлых), миграция 1.x, картинки «Подробностей» RU/EN/TJ; удалены Jelly Cursor («установка повреждена»), Oxc, Path/npm Intellisense, Import Cost; исправлен автоимпорт (маски dist/build/out); Stability 1.5.0 без фонового updater и патчей чужих расширений; IDE 2.7.0/2.6.0 сняты; bootstrap без вопросов, удаляет скачанные файлы, бэкапы ограничены 3 копиями; архив установки 20.9 → 10.1 МБ. Проверено в Linux-сборке IDE 2.9.0 под xvfb. |
| 3.17.0 / 1.10.1 | **Git Branch Panel 1.12.1**: единая компактная карточка репозитория и автора (дублирующий footer удалён), чёткие inline SVG-иконки, кнопка **`↻`** в заголовке `GitHub` (`syncFromGitHub` с `git fetch --all --prune`) и явное подтверждение у кнопки обновления в карточке; исправлена работа в Windows ConPTY / MSYS2 `UCRT64` (пауза 300 мс после инициализации свежего терминала чтобы не терялась первая буква `git`/`npm`, учёт `lastCwd` без лишнего `cd`, завершение `waitForEnd` по `event.terminal` и EOF потока, мгновенный автопереход на нативный `git.exe` при `exit 127` / `command not found`, таймаут видимого `fetch` 60 с); быстрый запуск **`npm-скриптов`** (`NPM_SHELL_INTEGRATION_WAIT_MS=700` + кэш отсутствия shell integration → 0 мс для последующих скриптов, 0 мс ручной Refresh, ранняя остановка `collectOutput` сразу после обнаружения URL, автоматический baseline-aware loopback TCP-зонд для dev-серверов даже без shell integration, расширенный `findLocalUrl` и очистка таймеров `restart()`/`dispose()`); пауза 20 с фонового опроса при неактивном окне IDE (`window.state.focused`), закрытие `outputChannel`, лимит `repositoryAuthors` (≤100); умный diff+AI-анализатор с таймаутом 15 с. **Workstation Stability 1.4.6 + Aster Atelier 1.10.1 + Calm TypeScript 3.5.1**: 12 тем (One Dark Obsidian/Carbon, Latte Mist/Cream), разделение `functionCall`/`library`, HTTPS-картинки Details, автоочистка зависших/битых lock-файлов (`maintenance.lock`, `install.lock`, `aster-application-scope-*.lock`) после сбоев и перезагрузок, остановка дочернего процесса `gallery-updates` и очистка `.tmp` при dispose, лимит `reviewNotices` (≤32), дедупликация OutputChannel в `profile.cjs`, `WeakSet` + защищённый `setDecorations` + сериализованный `resetManagedSettings` в Calm TypeScript |

Все версии проверены GitHub Actions (Setup checks, Native Windows IDE smoke,
Aster actual Antigravity appearance, Verify Aster VSIX build).

## 6. Тесты и проверка

- `npm test` — основной набор (`node:test`). С 3.20.0 он **полностью зелёный и
  на Linux**: `node --import ./tests/helpers/non-windows.mjs` перед тестами
  подставляет во временную папку Windows-утилиты установщика — `System32\tar.exe`
  (распаковка VSIX через `tests/helpers/unzip-stdin.cjs`), `npm.cmd`,
  `powershell.exe` → `pwsh` и `GIT_BASH_PATH` → системный bash; на Windows ничего не
  меняется. На Linux 0 падений и 25 пропусков (тесты только для Windows, с
  `skip: process.platform !== 'win32'`). Любое падение — настоящая ошибка, не
  «нужен Windows». Node младше 24 → одно сообщение и выход.
- Облачное окружение «setting claude» (setup-скрипт с 3.20.0) делает Node 24
  (`/opt/node24`) основным через ссылки в `/root/.local/bin` и ставит PowerShell
  7.4.6 (`pwsh`). Если сессия запущена без него: `PATH=/opt/node24/bin:$PATH npm test`.
  Настоящая проверка Windows — по-прежнему GitHub Actions после push.
- Тесты Aster: `node --import ./tests/helpers/non-windows.mjs --test tests/test-aster-appearance.mjs tests/test-aster-studio.mjs tests/test-aster-themes.mjs tests/test-aster-comments.mjs`
  (без `--import` тесты VSIX на Linux не найдут `tar.exe`).
- `node scripts/audit-tracked-files.cjs` — `issues` должен быть пустым.
- Мусора `languagepacks.json` в корне больше нет (пути исправлены); если
  появится — удалить перед commit.
- Для шрифтов нужны `pip install fonttools uharfbuzz`
  (`ASTER_PYTHON=python3 node scripts/fetch-aster-fonts.cjs`).
- README-команды по-настоящему выполняются в Native Windows IDE smoke **только
  на push в `main`** (на pull request этот блок пропускается). Поэтому ошибка
  команды 1 видна только после push в `main`.

### Разбор зависания smoke-теста (14.11.2026, 2.7.0, windows-2022)

Команда 1 «висела» 35 минут, пока GitHub не отменил job. Цепочка:

1. После сброса bootstrap (`Initialize-Ide`) запускает IDE на новом профиле и
   один раз, через 10 с, просил её закрыться (`CloseMainWindow`). Если окно ещё
   не показано (2.7.0 на медленном раннере), просьба терялась, и через 90 с IDE
   завершалась принудительно.
2. После принудительного завершения у `state.vscdb` остаётся `-wal`, поэтому
   агентские настройки откладываются: установщик запускает отдельный
   фоновый процесс (`lib/agent-automation.js`, до 24 ч), который ждёт
   штатного закрытия IDE.
3. Windows-процессы наследуют все наследуемые дескрипторы родителя
   (PowerShell → node → фоновый процесс). Тест читал вывод команды через pipe,
   и фоновый процесс держал этот pipe открытым — тест ждал конца вывода вечно,
   хотя сама команда уже закончилась.

Исправлено в 3.9.1: просьба закрыться повторяется каждые 5 с до 120 с (IDE
закрывается штатно, `-wal` нет, ничего не откладывается); smoke-тест пишет
вывод команды в файлы и ждёт процесс с лимитом 15 мин (при зависании печатает
хвост вывода и список процессов). У пользователя в обычном окне PowerShell
pipe нет, поэтому такого зависания у него не было; в худшем случае разрешения
агента применялись после следующего закрытия IDE.

## 7. Версии IDE: 2.9.0, 2.8.0 и универсальная поддержка будущих версий

С setup **3.19.0** по просьбе пользователя 2.7.0 и 2.6.0 удалены из каталога, `$IdeVersions`, `SUPPORTED_IDE_VERSIONS`, `IDE_VERSIONS` (macOS) и smoke-матрицы; bootstrap распознаёт их как `recognized` и просит обновить IDE. Ниже — история аудита.

С setup **3.15.0** в каталоге проверены **четыре** официальные версии: **2.9.0** (рекомендуемая, `2.9.0-4671306730438656`, commit `021820754b38bd33967f549fa46e3962c493e320`, VS Code `1.107.0`, `main.js` SHA-256 `a1a3ac64…` одинаковый на x64 и ARM64, схема `unified_state_sync.proto` байт-в-байт `b70f135c…`), **2.8.0**, **2.7.0** и **2.6.0**.

Кроме того, с **3.15.0** установщик рассчитан на **любую будущую или другую версию Antigravity IDE** по трёхуровневой модели:
1. **`tested`** (каталог `config/native-compatibility.json` — 2.9.0 и 2.8.0 × x64/ARM64): полная установка и native `state.vscdb`.
2. **`schema-verified`** (любая будущая/другая версия, чей `resources/app/out/main.js` содержит байт-в-байт ту же схему `unified_state_sync.proto` без конфликтующих копий): автоматическая полная установка **включая** native `state.vscdb` и rollback.
3. **`portable-fallback`** (`--allow-portable-fallback`, передаётся из `scripts/bootstrap.ps1` для КОД 1/2): если Google изменит формат `state.vscdb` в будущей версии, установщик **не останавливается**, а безопасно пропускает только прямые записи в `state.vscdb` и ставит весь портативный профиль (настройки, клавиши, расширения, шрифты, правила, skills, MCP, браузер). Подменённый `main.js` известной версии (`BUNDLE_HASH_MISMATCH`) и битый `product.json` по-прежнему жёстко отклоняются до любых записей.

Что проверено для 2.8.0 (build `2.8.0-6733682917113856`, commit
`8dc5315afe097a21a6cb38dda76edc0835dfabfa`, Electron `39.2.3`, Chromium
`142.0.7444.175`, Node `22.21.1`):

- движок VS Code тот же — **1.107.0**, поэтому реестр настроек и цветов не
  менялся; `product.json`: те же `nameShort` «Antigravity IDE» и папка
  данных `.antigravity-ide` (профиль в `%APPDATA%\Antigravity IDE`);
- встроенная схема `unified_state_sync.proto` **байт в байт та же**
  (SHA-256 `b70f135c…`), значения enum (EAGER=3, TURBO=2, tabEnabled=1,
  tabToJump=2) и ключи `state.vscdb` (`agentPreferences`, `tabPreferences`,
  `browserPreferences`, `overrideStore`) не изменились — адаптер
  `uss-int32-agent-tab-v1` подходит без правок и проверен реальным декодером
  `@bufbuild/protobuf@2.9.0` по извлечённому `out/main.js`;
- `out/main.js` у x64 и ARM64 одинаковый (SHA-256 `187c3f56…`).

Что проверено для 2.7.0 (build `2.7.0-4507555968450560`, commit
`71bedb45923debaf49871bdcb7c7d3a47918e247`):

- движок VS Code **1.107.0**, схема `unified_state_sync.proto` та же,
  `out/main.js` одинаковый у x64 и ARM64 (`4a88efbc…`).

Изменения кода для поддержки нескольких версий:

- `scripts/bootstrap.ps1`: `$IdeVersions = @('2.8.0', '2.7.0', '2.6.0')`, первая —
  ссылка для скачивания; `Find-Ide` и `Test-Ide` принимают любую из списка.
- `lib/native-compatibility.js`: `SUPPORTED_IDE_VERSIONS` (первая —
  рекомендуемая, `SUPPORTED_IDE_VERSION`). Проверка схемы больше не зависит
  от имени функции минификатора (`=Uo`, `=Ra`, `=va` …): ищутся все
  встроенные дескрипторы с этим именем файла; хотя бы один должен быть, и все
  должны совпадать с проверенным хешем.
- `config/native-compatibility.json`: 6 сборок (2.8.0, 2.7.0 и 2.6.0 × x64/arm64).
- `scripts/macos-setup.cjs`: `IDE_VERSIONS`.
- Smoke-тест Windows идёт по матрице 2.6.0, 2.7.0 и 2.8.0.

Как добавить следующую версию: скачать официальные установщики
(`dl.google.com/edgedl/release2/j0qc3/antigravity/stable/<версия>-<build>/windows-<arch>/Antigravity%20IDE.exe`),
посчитать SHA-256, сравнить схему protobuf (удобно по Linux-архиву той же
версии, но хеш `main.js` у Linux **другой** — Windows-хеш берётся из
распакованного Windows-установщика или с раннера Windows: smoke-тест при
несовпадении печатает настоящий хеш), добавить версию
в начало `$IdeVersions`, `SUPPORTED_IDE_VERSIONS`, `IDE_VERSIONS`, сборки в
каталог, строку в матрицу smoke, ссылки в README, раздел source-evidence в
`docs/AGENT-AUTOMATION.md` и тесты. Если схема изменилась — нужен новый
адаптер, иначе можно повредить данные агента.

## 8. Известные слабые места (не исправлены)

Исправлены в 3.11.0–3.19.0: IDE закрывается без вопроса; Stability
Helper 1.3.29+ восстанавливает управляемое значение, вернувшееся к default
(один раз на запрос, `editorProfileRestored`); с 3.13.0 `updateMcpConfig`
безопасно удаляет setup-owned `sequential-thinking` (сохраняя личный сервер
пользователя с другим launcher).

Остаются:
- **Не проверено в живой IDE на Windows:** shell integration Git Bash
  (`--login -i`) для терминалов `GitHub` и `npm: …` — при её отсутствии
  работают запасные пути (фоновый git, `sendText`) без поиска адреса.
- **Aster, semantic-блок темы:** ключ палитры (например `comment`), переопределённый
  пользователем в `editor.semanticTokenColorCustomizations["[Aster <тема>]"]`, при
  включённых яркости/контрасте пересчитывается Aster (свои ключи вне палитры и все
  token-правила сохраняются).
- **Не проверено на Windows-ПК пользователя (3.19.0–3.20.0):** bootstrap без вопросов, удаление скачанных файлов, вход GitHub — проверяются только тестами и GitHub Actions; Aster 2.0 и Stability 1.5.0 проверены в Linux-сборке IDE 2.9.0 под xvfb.
- **Подсветка unicode:** слово только из «похожих» кириллических букв (`с`,
  `бо`) в JSX-тексте будет подсвечено.

## 9. Правила работы в репозитории

- `AGENTS.md`: Node 24+, npm 10+, LF, отступ 3 (в `lib/` — 2, CommonJS),
  короткие commit-сообщения в повелительном наклонении, личные настройки не
  трогать, секреты не коммитить.
- Пользователь просит отправлять изменения **прямо в `main`** (команды 1/2
  скачивают `main`). При изменении расширения обязательно поднимать его версию
  и версию setup, иначе установщик не заменит старую.
- Облачная сессия **не может удалять ветки** на GitHub (403) — это делает
  пользователь на странице `/branches`.
- Перед работой проверить, нет ли в `main` новых коммитов (пользователь иногда
  работает параллельно через Codex) — строить поверх них, не затирать.
