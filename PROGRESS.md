# PROGRESS — большая переработка setup 3.19.0 (передача между сессиями)

Ветка: `claude/vigilant-galileo-w16v80` (НЕ `main`). Команды КОД 1/2 из README качают `main` →
после окончания работы **спросить у шефа разрешение влить ветку в `main`** (или сделать PR, если попросит).
Отчёт в конце — **на русском**, обращение «шеф». Этот файл удалить перед слиянием в `main`.

## 1. Задача шефа (полностью)

1. Полный анализ и улучшения; скорость; всё должно реально работать; без багов и ошибок даже через неделю/месяц; не «тестовая версия».
2. Aster Atelier: **+5 тёмных и +5 светлых тем** (спокойные, качественные, единый стандарт); все темы должны работать с его настройками (начертание, шрифт и т.д.).
3. Удалить поддержку IDE **2.7.0 и 2.6.0**.
4. Удалить **Oxc**; правильная настройка для React / TypeScript / Node.js / Next.js; импорты, экспорты, вызовы функций, автоимпорт из установленных библиотек должен предлагать импорт (как автодополнение).
5. Картинка на странице «Подробности» Aster была на таджикском → сделать понятные картинки **RU / EN / TJ**; убрать лишний текст (дубли заголовка «Aster Atelier», длинное описание, «How to open… / How to open it»).
6. Скриншоты шефа: (а) Jelly Cursor «DOM patch installed… Restart VS Code» → (б) «Похоже, ваша установка Antigravity IDE повреждена»; (в) Prisma: «Theme 'Visual Studio Dark' does not fully support syntax highlighting».
7. **Команда 1**: полностью очистить кэш IDE, применить настройки заново, после установки удалить скачанные из GitHub файлы.
8. **Команда 2** (обновление): заменить всё (как «заменить все файлы»), пропускать уже установленные актуальные расширения, удалять старые/нерабочие, которых нет в репозитории; после установки удалить скачанные файлы, настройки оставить.
9. Команды 1 и 2 должны реально делать разное. Всегда качать новую версию. Скачивание быстрее, стиль терминала лучше.
10. **Никаких вопросов в терминале** при установке. Подключать аккаунт GitHub, чтобы commit/PR/всё через панель Git шло от имени владельца аккаунта.
11. Убрать мусор в правилах/skills/настройках; если 5–10 строк заменяют длинный текст — заменить; иконки/функции должны реально работать.
12. Ускорить всю Antigravity, не только расширение. Не врать.
13. Итоговый отчёт: **функция / было / стало / скорость / +строк / −строк / итог** (на русском).

## 2. Что было (найдено с доказательствами)

- **«Установка повреждена»**: Jelly Cursor патчит `workbench.html`; кнопка «Restart Now» = `workbench.action.reloadWindow`; контрольные суммы `product.json` в памяти IDE старые до полного перезапуска → предупреждение.
- **Prisma**: Aster 1.x накладывал палитры поверх базовой темы `Visual Studio Dark/Light` (огромные блоки в settings.json) → Prisma ругается на эту тему.
- **Автоимпорт** (доказано tsserver из Antigravity 2.9.0, TS 5.9.3, проект Next.js с 12 зависимостями, скрипт `tests/tools/autoimport-check.cjs`):
  `includePackageJsonAutoImports: "auto"` + `autoImportFileExcludePatterns` с `**/dist/**`, `**/build/**`, `**/out/**` (эти маски скрывают `node_modules/<lib>/dist/*.d.ts`) → **1 из 8** подсказок. После исправления (`"on"` + маски только `.next/.turbo/.vercel/node_modules/.cache`) → **8 из 8** (`useRouter`, `twMerge`, `formatDistance`, `useQuery`, `clsx`, `Camera`, `motion`, `useState`), 22–288 мс.
- `javascript/typescript.suggest.paths: false` выключали встроенные подсказки путей, `@/`-алиасов и имён пакетов → вместо них стояли Path/npm Intellisense (дубли; Path Intellisense требовал патч кода).
- `extensions/workstation-stability/maintenance.cjs` патчил код Path Intellisense 2.10.0 и Import Cost 3.3.0 → при обновлении этих расширений предупреждение пользователю.
- Фоновый «gallery updater» Stability запускался из скачанной папки setup → сломался бы после удаления скачанных файлов; ставил расширения во время работы.
- В `~/.gemini/backups` не было ограничения: каждая установка добавляла копии (full-reset с целым профилем, старые пакеты расширений) → рост на сотни МБ в месяц.
- Подсказки IDE «Ctrl+L for Agent»/«Explain and Fix Problem» скрываются только CSS-аддоном (в коде IDE нет настройки; проверено в `workbench.desktop.main.js` 2.9.0).
- Страница «Подробности» расширения в IDE показывает только `https` картинки (санитайзер: media protocols http/https; data: и относительные пути вырезаются) → картинки README должны лежать в `main` на GitHub.
- Архив установки (codeload ZIP) весил 20.9 МБ, из них ~25 МБ исходников шрифтов (дубли того, что уже в VSIX Aster), тесты, docs.
- Компьютер шефа (Desktop Commander `DESKTOP-0TF36I5`) был **офлайн 152 ч** → проверить на его ПК нельзя; проверка — Linux-сборкой Antigravity IDE 2.9.0
  (`https://dl.google.com/edgedl/release2/j0qc3/antigravity/stable/2.9.0-4671306730438656/linux-x64/Antigravity%20IDE.tar.gz`, 195 МБ; xvfb-run есть в контейнере).
- Страница загрузки antigravity.google ссылается на IDE 2.8.0; новее 2.9.0 версий IDE не найдено.

## 3. Что сделано (в рабочем дереве этой ветки, коммит «WIP»)

- **Aster Atelier 2.0.0** (`extensions/aster-appearance`): 22 палитры = настоящие темы IDE `contributes.themes` с id `Aster <имя>` (генерирует `scripts/build-aster.cjs`);
  +5 тёмных **Darcula, Xcode Dark, Noctis, Andromeda, Bluloco Dark**; +5 светлых **Tokyo Night Light, Bluloco Light, Flexoki Light, IntelliJ Light, Xcode Light**
  (цвета взяты из оригинальных тем; все прошли правила качества: контраст ≥4.5:1, комментарии ≥5:1, расстояние OKLab ≥0.10 между палитрами).
  `themes.cjs` переписан: тема = `workbench.colorTheme: "Aster X"`, яркость/контраст ≠0 → один блок токенов только для этой темы; миграция 1.x (`migrateLegacy`, удаление старых блоков `[Visual Studio Dark/Light]`).
  `extension.cjs`: `syncTheme` / `syncPalette` / `followTheme` (выбор темы в обычном списке тем IDE тоже работает). Локализация `package.nls.json` (EN) и `package.nls.ru.json` (RU).
  Новые картинки `media/open-ru.png`, `open-en.png`, `open-tg.png` (`scripts/build-aster-guide.cjs`, Playwright), README без дублей, THEMES.md с лицензиями. VSIX `aster-appearance-2.0.0.vsix` + `manifest.json` пересобраны (media в VSIX не входит).
- **Профиль** `config/settings.json`: удалены 42 ключа (`jellyCursor.*`, `oxc.*`, `npm-intellisense.*`, `path-intellisense.*`); `workbench.colorTheme: "Aster One Dark Pro"`; `suggest.paths: true`; `includePackageJsonAutoImports: "on"`; исправлены exclude-маски;
  ускорение: `workbench.startupEditor: none`, `extensions.ignoreRecommendations: true`, `telemetry.telemetryLevel: off`, `search.followSymlinks: false`, `workbench.enableExperiments: false`. `.oxlintrc.json` убран из file nesting.
  `lib/profile-settings.js`: новые retired-префиксы и retired-значения (`auto`, `paths:false`, `Visual Studio Dark/Light`). `lib/system-resources.js`: память tsserver минимум 3072 МиБ (максимум 6144).
- **Каталог расширений** `config/extensions.json`: 21 (было 26); удалены `oxc.oxc-vscode`, `iranon.jelly-cursor`, `christian-kohler.npm-intellisense`, `christian-kohler.path-intellisense`, `wix.vscode-import-cost` (добавлены в `RETIRED_EXTENSIONS` → Команда 2 их удаляет); короткие описания; профиль `lite` обновлён. Папка `extensions/jelly-cursor` и `scripts/package-jelly-cursor.cjs` удалены.
- **Workstation Stability 1.5.0**: удалены `maintenance.cjs`, `gallery-updates.cjs`, `jelly-patch.cjs`, `scripts/install-gallery-updates.cjs`, команды status/repair, настройки autoUpdate*; `workbench-ui.cjs`: свечение курсора CSS (замена Jelly), удаление старого патча Jelly из `workbench.html` + пересчёт checksum, `scheduleInIde`. VSIX `workstation-stability-1.5.0.vsix` пересобран.
- **Установщик**: `lib/installer.js` без Jelly и gallery plan; шрифты Aster ставятся из установленного VSIX (`appearance.installedFolder`), `verifyBundledFonts` принимает отсутствующие в архиве шрифты, если они закреплены в `manifest.json` VSIX; `lib/appearance-extension.js` пропускает `fonts/` при проверке исходников; `lib/appearance-migration.js` мигрирует тему Aster 1.x; `lib/backup.js` `pruneBackups` (по 3 последних копии каждого вида, `WORKSTATION_KEEP_BACKUPS`), вызывается после успешной установки; `lib/doctor.js` — проверка аддона вместо Jelly.
- **`scripts/bootstrap.ps1`** (ASCII-only!): версии `2.9.0, 2.8.0` (2.7.0/2.6.0 → «recognized»); без Y/N — IDE закрывается автоматически; GitHub: уже вошли → тихо остаётся, иначе браузер + `gh auth login -w --clipboard` с `GH_PROMPT_DISABLED=1`; вопрос про ссылку репозитория удалён (`-RepoUrl` остался); новый шаг «Connect GitHub and remove the downloaded setup files» + `Remove-DownloadedSetup` (удаляет папку загрузки после успеха); время каждого шага; режимы «1 - Clean install» / «2 - Update».
- **Версии IDE**: `config/native-compatibility.json` (4 сборки 2.9.0/2.8.0), `lib/native-compatibility.js` (fallback hash 2.9.0 `a1a3ac64…`), `scripts/macos-setup.cjs`, CI матрица, `tests/test-windows-native-smoke.ps1`.
- **`.gitattributes` export-ignore**: tests, docs, services, .github, media Aster, шрифты Aster кроме JetBrains Mono → архив установки ~10.8 МБ вместо 20.9 МБ (≈2× быстрее загрузка).

## 4. Что осталось (по порядку)

1. **Тесты**: до изменений на Linux было 680 тестов / 636 pass / 19 fail (только Windows), список `tests/tools/baseline-failing-linux.txt`. Сейчас 80 fail (`tests/tools/current-failing-linux.txt`).
   Обновить тесты под новое поведение (не ослабляя смысл): Jelly Cursor (удалить тесты Jelly / заменить на «Jelly ретайрнут и патч удаляется»), gallery updater (`tests/test-managed-gallery-updates.mjs` убрать из `npm test` или заменить), maintenance (`tests/test-stability.mjs`), Aster (22 палитры, `contributes.themes` вместо «themes undefined», `workbench.colorTheme` = `Aster One Dark Pro`, миграция), версии IDE 2.9.0/2.8.0, Y/N-вопрос (`tests/test-install-paths.mjs` ~строка 360, `tests/test-bootstrap.ps1`), TS-память (3072…6144), число расширений (21/17 gallery), settings (suggest.paths, includePackageJsonAutoImports).
   Добавить регрессионные тесты: `pruneBackups`, `migrateLegacy`, `withoutJelly`/ensure удаляет Jelly, отсутствие `Read-Host` в bootstrap, `Remove-DownloadedSetup` существует, export-ignore, exclude-маски без dist/build/out. Цель — снова только Windows-only падения.
   Запуск: `PATH=/opt/node24/bin:$PATH npm test`.
2. `npm run lint` (oxlint только для репозитория — это dev-инструмент репо, не профиль IDE; можно оставить).
3. **Реальная проверка в IDE** (Linux-сборка 2.9.0 под xvfb): установить VSIX Aster 2.0.0 + Stability 1.5.0 в временный профиль (`--user-data-dir`, `--extensions-dir`), выставить `workbench.colorTheme: "Aster Darcula"` и т.п., проверить логи exthost (нет ошибок), что темы применяются; при возможности — Prisma из Open VSX (нет предупреждения).
4. Документация: README (версия 3.19.0, команды 1/2 — новое поведение, «что нового», ссылки только 2.9.0/2.8.0, каталог 21), `docs/PROJECT-CONTEXT.md`, `docs/SETTINGS-GUIDE.md`, `docs/EXTENSIONS.md`, `docs/TROUBLESHOOTING.md`, prompts, `extensions/workstation-stability/README.md`; `package.json` setup → **3.19.0**; описание Stability в README расширения.
5. Проверить `rules/GEMINI.template.md` и skills на мусор (ссылки на модули проверены — все файлы существуют).
6. Удалить этот `PROGRESS.md`, удалить `tests/tools/*-failing-linux.txt` (или оставить только `autoimport-check.cjs`), commit с понятными сообщениями, push в ветку, **спросить шефа про слияние в `main`**.
7. Итоговый отчёт на русском: таблица «функция / было / стало / скорость / +строк / −строк / итог» (`git diff --stat main...HEAD` для чисел), что проверено реально, что не проверено (ПК шефа офлайн; Windows-тесты только в GitHub Actions; картинки README видны после слияния в `main`).

## 5. Как проверять

- Автоимпорт: создать проект с зависимостями Next.js (см. начало `tests/tools/autoimport-check.cjs`), затем
  `EXCLUDES="**/node_modules/.cache/**,**/.next/**,**/.turbo/**,**/.vercel/**" node tests/tools/autoimport-check.cjs "<IDE>/resources/app/extensions/node_modules/typescript/lib/tsserver.js" <проект> on`.
- Aster: `node scripts/build-aster.cjs && node scripts/package-aster.cjs`; Stability: `node scripts/package-stability.cjs` (после любых правок — пересобрать VSIX и `manifest.json`).
- Размер архива: `git archive --worktree-attributes --format=zip HEAD | wc -c`.
