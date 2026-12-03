# MANCHO SETTING ANTIGRAVITY

![Windows 10/11](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?style=flat-square)
![Antigravity IDE 2.9.0 · 2.8.0](https://img.shields.io/badge/Antigravity%20IDE-2.9.0%20%7C%202.8.0-4285F4?style=flat-square)
![Next.js · Node.js · React · TS](https://img.shields.io/badge/Stack-Next.js%20%7C%20Node.js%20%7C%20React%20%7C%20TS-10B981?style=flat-square)
![x64 · ARM64](https://img.shields.io/badge/CPU-x64%20%7C%20ARM64-555?style=flat-square)

Готовый профессиональный профиль **Antigravity IDE** для разработки на **Next.js, Node.js, React, TypeScript и Tailwind CSS** на Windows одной командой: чистые и быстрые настройки редактора, пакетная и параллельная установка расширений, темы и шрифты **Aster Atelier**, командная и одиночная панель **GitHub** (Commit, Push, Pull, смена аккаунта GitHub в 1 клик, PR, ветки, Diff View, защита `main` в команде, AI Tab-подсказка commit с учётом стиля репозитория), панель **npm-скриптов**, правила агента без лишних вопросов и встроенный `Doctor`. Затрагивается **только Antigravity IDE** (ни VS Code, ни Cursor, ни системный `npm -g`; глобальный `~/.gitconfig` меняется только при входе в GitHub). AI-подсказки в коде выключены, обычный IntelliSense и автоимпорт из установленных библиотек работают на максимальной скорости. Перед любыми изменениями создаётся резервная копия.

Версия **3.21.1**. Репозиторий: https://github.com/m-safarov/antigravity-workstation · [Скачать ZIP](https://github.com/m-safarov/antigravity-workstation/archive/refs/heads/main.zip)

### Совместимость версий Antigravity IDE (любая версия)

| Статус версии | Версии | Поведение установщика |
| --- | --- | --- |
| **Протестировано (`tested`)** | **2.9.0** (рекомендуется), **2.8.0** | Полная установка, native-автоматизация (`state.vscdb`) и проверка `Doctor` |
| **Проверка схемы (`schema-verified`)** | **Любые будущие и другие сборки** (в том числе снятые с поддержки 2.7.0 и 2.6.0) с неизменной встроенной схемой `unified_state_sync.proto` | Автоматическое криптографическое подтверждение SHA-256 схемы в `out/main.js` → полная установка **включая** native-автоматизацию и AI Tab OFF |
| **Портативный режим (`portable-fallback`)** | Сборки, где формат `state.vscdb` изменился | Установка **всего портативного профиля** (настройки, клавиши, расширения, шрифты, правила, skills, MCP, браузер) с безопасным пропуском прямых записей в `state.vscdb` без риска повредить базу IDE |

2.7.0 и 2.6.0 больше не поддерживаются — обнови IDE до 2.9.0. Официальные установщики с [antigravity.google/download](https://antigravity.google/download):
- **2.9.0:** [x64](https://dl.google.com/edgedl/release2/j0qc3/antigravity/stable/2.9.0-4671306730438656/windows-x64/Antigravity%20IDE.exe) · [ARM64](https://dl.google.com/edgedl/release2/j0qc3/antigravity/stable/2.9.0-4671306730438656/windows-arm64/Antigravity%20IDE.exe)
- **2.8.0:** [x64](https://dl.google.com/edgedl/release2/j0qc3/antigravity/stable/2.8.0-6733682917113856/windows-x64/Antigravity%20IDE.exe) · [ARM64](https://dl.google.com/edgedl/release2/j0qc3/antigravity/stable/2.8.0-6733682917113856/windows-arm64/Antigravity%20IDE.exe)

<a id="quick-start"></a>

## КОД 1 — чистая установка

Полный сброс и установка самой свежей версии профиля с нуля без кэша CDN (как на новом компьютере).

```powershell
& {
  $file = Join-Path $env:TEMP ('workstation-' + [guid]::NewGuid() + '.ps1')
  $url = 'https://raw.githubusercontent.com/m-safarov/antigravity-workstation/main/scripts/bootstrap.ps1'
  $fresh = $url + '?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
  try {
    curl.exe -fsSL --retry 3 --connect-timeout 20 --max-time 120 -H 'Cache-Control: no-cache' -o $file $fresh
    if ($LASTEXITCODE -or -not (Test-Path -LiteralPath $file)) {
      [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072
      Invoke-WebRequest $fresh -Headers @{ 'Cache-Control' = 'no-cache' } -OutFile $file -UseBasicParsing -ErrorAction Stop
    }
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File $file -CleanExtensions
  } finally { Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue }
}
```

- **Где запускать:** обычный **Windows PowerShell** из меню **Пуск** (терминал внутри Antigravity не подходит). Ничего отвечать не нужно: открытая Antigravity IDE закроется сама (несохранённые файлы IDE хранит и откроет снова).
- **Что меняет:** переносит старые папки IDE (`%APPDATA%\Antigravity IDE`, `%USERPROFILE%\.antigravity-ide`, `%USERPROFILE%\.gemini` кроме `backups`, `gemini-cli` и личных `.env`/`github-account.json`/`default-repo.json`) в одну резервную копию `%USERPROFILE%\.gemini\backups\full-reset-<время>`, **полностью очищает кэш и логи IDE**, один раз запускает IDE на чистом профиле, ставит свежую версию профиля, запускает `Doctor`, подключает GitHub (если ещё не подключён — один раз открывает вход в браузере) и **удаляет скачанные файлы установки**.
- **Что сохраняется:** папки проектов, личные `.env`, подключённый GitHub-аккаунт (`github-account.json` + Windows Credential Manager), `default-repo.json`, `gemini-cli` и резервные копии в `%USERPROFILE%\.gemini\backups`: копии старого профиля после КОД 1 (там прежние чаты и вход) и ваши ручные копии не удаляются никогда, из автоматических копий установщика остаются 3 последние каждого вида.

## КОД 2 — обновление

Обновление существующего профиля на месте до самой свежей версии с сохранением личных настроек (подходит и для первой установки без сброса, если IDE уже открывалась хотя бы один раз).

```powershell
& {
  $file = Join-Path $env:TEMP ('workstation-' + [guid]::NewGuid() + '.ps1')
  $url = 'https://raw.githubusercontent.com/m-safarov/antigravity-workstation/main/scripts/bootstrap.ps1'
  $fresh = $url + '?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
  try {
    curl.exe -fsSL --retry 3 --connect-timeout 20 --max-time 120 -H 'Cache-Control: no-cache' -o $file $fresh
    if ($LASTEXITCODE -or -not (Test-Path -LiteralPath $file)) {
      [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072
      Invoke-WebRequest $fresh -Headers @{ 'Cache-Control' = 'no-cache' } -OutFile $file -UseBasicParsing -ErrorAction Stop
    }
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File $file
  } finally { Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue }
}
```

- **Что делает:** заменяет все файлы профиля (настройки, правила, skills) новой версией, ставит недостающие и обновляет устаревшие расширения каталога, **пропускает уже актуальные**, **удаляет старые/нерабочие** расширения, которых больше нет в каталоге (Jelly Cursor, Oxc, Path/npm Intellisense, Import Cost — в backup), и после установки удаляет скачанные файлы.
- **Что сохраняется:** ваши личные тема, шрифты, размер/толщина шрифта, направляющие, вид Error Lens, сторонние расширения, вход в аккаунт, чаты, память агента и папки проектов.
- **Надёжность и скорость:** всегда скачивает свежий `bootstrap.ps1` в обход кэша GitHub CDN (`?t=...` + `Cache-Control: no-cache`), фиксирует один точный commit SHA на всю установку, качает архив ~10 МБ вместо ~21 МБ (без тестов, документации и исходников шрифтов), проверяет 17 расширений Marketplace одним batch-запросом и качает обновления в 4 потока, показывает время каждого шага и откатывает профиль при сбое.

| | КОД 1 — чистая установка | КОД 2 — обновление |
| --- | --- | --- |
| Когда выбирать | Нужен чистый профиль с нуля | Профиль уже стоит, нужно обновиться |
| Личные настройки, тема, шрифты, расширения | Переносятся в backup | **Сохраняются на месте** |
| Кэш IDE | **Удаляется полностью** | Не трогается |
| Старые расширения не из каталога | Уходят вместе с профилем | **Удаляются в backup** |
| Скачанные файлы установки | Удаляются после успеха | Удаляются после успеха |
| Вход, чаты, память агента | Переносятся в backup — войди заново | **Сохраняются на месте** |
| Резервная копия | `%USERPROFILE%\.gemini\backups\full-reset-<время>` | `%USERPROFILE%\.gemini\backups\setup-backup-pre-install-<время>` |

## Что происходит в окне

Установщик показывает заголовок **`MANCHO SETTING ANTIGRAVITY`**, режим (`1 - Clean install` или `2 - Update`) и шаги с прогрессом и временем каждого: **Windows и IDE → Node.js 24+ и Git → скачивание свежей версии → (КОД 1: резервная копия и очистка кэша) → установка → Doctor → подключение GitHub и удаление скачанных файлов**. Вопросов нет. После зелёного **`DONE`** открой Antigravity IDE.

## Подключение GitHub (1 раз — навсегда для Git, панели и AI MCP)

В конце установки, если GitHub ещё не подключён, **один раз открывается вход в GitHub** в браузере (`gh auth login -w`, код уже скопирован в буфер; поддерживает Google, Passkey и 2FA). Если аккаунт уже подключён — установщик просто оставляет его:

- **Токен хранится в Windows Credential Manager** (шифрованное хранилище Windows, без открытых файлов) — не пропадает после перезапуска IDE, перезагрузки ПК и даже после **КОД 1**;
- **Все commits и push** (из панели **Explorer → GitHub**, терминала и агента) автоматически идут от вашего аккаунта GitHub (`id+login@users.noreply.github.com`), никогда от Gmail;
- **Встроенный GitHub MCP без Docker** (`workstation-github-mcp`) сразу работает в AI-чате Antigravity, беря авторизацию напрямую из Windows Credential Manager.

Также можно войти прямо в IDE через **Explorer → GitHub → «Войти в GitHub»** или задать адрес вручную:

```bash
git config --global user.name "login"
git config --global user.email "12345+login@users.noreply.github.com"
```

Почта Google (Gmail) подходит, только если она добавлена в аккаунт GitHub. Иначе GitHub показывает commit серым именем без профиля.

## Что входит в профиль

| Функция | Как работает |
| --- | --- |
| **Next.js, Node.js, React, TS, Tailwind** | Полная поддержка App Router, Server/Client компонентов, Node.js API, `Prisma` (`.prisma`), `YAML` (Docker Compose, GitHub Actions, OpenAPI), `tailwindCSS.classFunctions` (`clsx`, `cn`, `cva`, `twMerge`), file nesting для `next.config.*` и `vite.config.*`, исключение `.next`/`.turbo`/`coverage` из поиска и watcher |
| **Чистые закрывающие теги** | Устаревшее расширение `anteprimorac.html-end-tag-labels` удалено — больше нет серых надписей `/.flex.items-center...` после `</div>`; Tailwind IntelliSense, Highlight Matching Tag и встроенный `editor.linkedEditing` работают полностью |
| **Автоимпорт и Ctrl+Z** | AI ghost text и AI Tab выключены; встроенный TS/JS IntelliSense предлагает импорт из **любой установленной библиотеки** прямо в подсказках (`useRou…` → `useRouter` из `next/navigation`), пути, алиасы `@/` и имена пакетов (`includePackageJsonAutoImports: "on"`, `suggest.paths: true`; проверено tsserver IDE 2.9.0 — 8 из 8); сохранён guard для `Ctrl+Z`/`Ctrl+Y` |
| **Темы и шрифты Aster Atelier** | **`Ctrl+Shift+P` → `Aster Atelier: Темы и шрифты`** — 22 настоящие темы IDE (12 тёмных + 10 светлых) с чётким разделением цветов функций, библиотек, переменных и типов + темы IDE, яркость/контраст кода и 10 офлайн-шрифтов с лигатурами; шрифт и начертание действуют во всех темах |
| **Командная панель GitHub и npm** | **Explorer → GitHub**: точный `upstream`, источник и назначение для Pull/Push, создание **Pull Request** с выбором `head`/`base`, удаление веток (**Local / Remote / Both**) с проверкой branch protection и worktrees, одна **подсказка commit по `Tab`** из реального diff (без авто-commit). Под ней — **npm-скрипты** |
| **Агент без лишних вопросов** | В режимах КОД 1 и КОД 2 применяются разрешённые полномочия full-stack workflow (Always Proceed, MCP Allow) с сохранением явных запретов (`deny` / `false`) и без расширения прав из произвольных репозиториев |
| **Каталог расширений (21)** | 17 расширений из Marketplace (`trackLatest`, включая `Prisma.prisma` и `redhat.vscode-yaml`) + 4 проверенных локальных VSIX (`Aster Atelier`, `Calm TypeScript`, `Git Branch Panel`, `Workstation Stability`) |

## Опциональная локальная ИИ-помощь (восстановление и commit-подсказки)

Установка, обновление, `Doctor` и панель GitHub работают полностью **без ИИ** (`workstationStability.ai.enabled: false` по умолчанию). При желании можно подключить собственный API-ключ:

1. Настройки провайдера и модели (отдельно от секрета, в `settings.json` / **Settings → Workstation Stability**):
   - `workstationStability.ai.enabled`: `true`
   - `workstationStability.ai.provider`: `"gemini"` (или `"openai-compatible"`)
   - `workstationStability.ai.endpoint`: `"https://generativelanguage.googleapis.com/v1beta"`
   - `workstationStability.ai.model`: `"gemini-3.5-flash-lite"`
   - Пример-плейсхолдер (только для документации и `.env.example` — автоматически считается **незаданным**, никогда не коммитьте реальный ключ в Git): `[<YOUR_AI_API_KEY>]`
2. Сохранение ключа (выберите любой удобный локальный способ — ключ никогда не попадает в GitHub):
   - **Способ A (IDE `SecretStorage`, рекомендуется):** нажмите **`Ctrl + Shift + P`** → **`Workstation: Configure AI API Key`** и вставьте ваш личный ключ в скрытое поле (поддерживается замена, очистка; `Esc` сохраняет прежний ключ).
   - **Способ B (локальный личный `.env` вне Git):** создайте файл `%USERPROFILE%\.gemini\config\workstation-setup\.env` со строкой `WORKSTATION_AI_API_KEY=<ваш_ключ>` (см. шаблон [.env.example](.env.example)). Работает во всех проектах на компьютере, включая подсказки commit по `Tab` в панели **GitHub**, и не попадает в репозитории.
3. Проверка соединения:
   - Нажмите **`Ctrl + Shift + P`** → **`Workstation: Test AI Connection`**
   - Расширение выполнит минимальный запрос и покажет короткий redacted-статус (отсутствующий ключ, отклонённый ключ, недоступная модель или сбой сети).

> При запуске из внешнего терминала (вне IDE) `SecretStorage` недоступен — установщик использует безопасное детерминированное восстановление и никогда не сохраняет ключи в репозиторий.

## Если команда остановилась

| Надпись | Что сделать |
| --- | --- |
| `PAUSED: Antigravity IDE is still running and could not be closed` | Установщик сам закрывает IDE; эта надпись значит, что процесс не закрылся. Закрой все окна Antigravity (проверь трей) и вставь ту же команду ещё раз |
| `PAUSED: this is the terminal of an editor` | Открой обычный **Windows PowerShell** из меню Пуск и запусти команду там |
| `STOPPED: Antigravity IDE is not installed` | Установи Antigravity IDE 2.9.0 по ссылке выше и повтори |
| `STOPPED: Antigravity has never been started` | Для КОДА 2: открой IDE один раз, войди в аккаунт, закрой окна и повтори |
| «Похоже, ваша установка Antigravity IDE повреждена» | Это оставил старый Jelly Cursor. Запусти **КОД 2**, затем полностью закрой и открой IDE |
| `[SETUP FAILED]` | Временные файлы staging очищены, профиль откатывается из копии; текст диагностики уже в буфере для чата. Подробнее: [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) |

Нестандартная папка IDE? Перед командой вставь `$env:ANTIGRAVITY_INSTALL_DIR = 'D:\Папка с Antigravity IDE.exe'`.

## Установка через ИИ-агента

| Промпт | Для чего |
| --- | --- |
| [Windows](docs/prompts/WINDOWS-AI-SETUP.md) ([скачать](https://raw.githubusercontent.com/m-safarov/antigravity-workstation/main/docs/prompts/WINDOWS-AI-SETUP.md)) | Любой ИИ-агент с терминалом ставит профиль теми же командами КОД 1 и КОД 2 |
| [macOS](docs/prompts/MAC-AI-SETUP.md) ([скачать](https://raw.githubusercontent.com/m-safarov/antigravity-workstation/main/docs/prompts/MAC-AI-SETUP.md)) | Mac: агент переносит тот же профиль скриптом проекта |

## Что нового в 3.21.1

- Doctor принимает пустой список удалённых расширений и проверяет дубли. Установщик может повторно использовать проверенные пакеты при пустом списке.

## Что нового в 3.21.0

- **Автоимпорт в JS, JSX, TS и TSX.** Напишите имя, нажмите `Ctrl+Space`, выберите предложение с нужным источником и нажмите `Enter`. Редактор добавит строку импорта. Это работает для экспортов пакетов проекта (например, `useState` из React) и ваших файлов с `export`. Глобальным именам вроде `console` импорт не требуется. При закрытом списке `Enter` переносит строку.
- **Перед обновлением** можно увидеть, какие ключи настроек изменятся, какие версии расширений предложены и какие старые пакеты попадут в резервную копию. Из папки репозитория выполните `node bin/workstation-setup.js preview`. Для PowerShell доступна команда `.\scripts\bootstrap.ps1 -PreviewChanges -ExtensionProfile lite`. Профиль `full` устанавливается по умолчанию. Если Marketplace недоступен, предпросмотр помечает версии, которые нужно проверить при установке.
- **Git-панель** коммитит выбранные файлы, сохраняет отдельно подготовленные изменения и сообщает о сбое чтения Git. Если локальная ветка изменилась после подтверждения удаления, панель просит проверить её снова.
- **npm Scripts** показывает скрипты корня и объявленных рабочих пакетов. Любимый скрипт можно закрепить в этом проекте. После ошибки запуска кнопка снова доступна.
- **Aster Atelier** позволяет сохранить оформление в JSON и перенести его в другой профиль через команды экспорта и импорта. Обычное обновление учитывает личные шрифты, тему и настройки каретки.
- **Workstation Stability** показывает, для каких языков проверены настройки. Из диагностики можно перейти к настройке, которая переопределяет профиль.

## Что нового в 3.20.0

- **Высота строки растёт вместе со шрифтом:** `editor.lineHeight: 1.65` (множитель) вместо 25 px. При шрифте 15 всё как раньше, а крупный шрифт из Aster (до 40) больше не налезает на соседние строки.
- **Aster Atelier 2.0.1:** ваши цвета в блоке `[Aster <тема>]` (`textMateRules`, `comments`, свои semantic-ключи) больше не стираются ползунками яркости и контраста и выигрывают у них.
- **Git Branch Panel 1.15.0:** зелёное сообщение об успехе исчезает само через 5 секунд (пока курсор над панелью — ждёт, чтобы ничего не сдвинулось под щелчком). Ошибки, предупреждения, ссылка на Pull Request и сообщения о резервной копии или отложенных изменениях остаются.
- **Тесты без Windows:** весь набор проходит и на Linux (облачные сессии) — Windows-утилиты установщика подставляются только на время тестов. Со старым Node (младше 24) — одно понятное сообщение вместо десятков падений.

### Ранее в 3.19.0

- **Aster Atelier 2.0.0 — 22 настоящие темы IDE:** +5 тёмных (**Darcula, Xcode Dark, Noctis, Andromeda, Bluloco Dark**) и +5 светлых (**Tokyo Night Light, Bluloco Light, Flexoki Light, IntelliJ Light, Xcode Light**), все по одному стандарту (контраст кода ≥ 4.5:1, комментарии ≥ 5:1). Каждая тема теперь видна и в обычном списке тем IDE, поэтому Prisma больше не пишет «Theme 'Visual Studio Dark' does not fully support syntax highlighting»; шрифт, начертание, яркость и контраст работают во всех темах. Старые настройки Aster 1.x переводятся сами. Картинка на странице «Подробности» — на русском, английском и таджикском, без лишнего текста.
- **Исправлено «Похоже, ваша установка Antigravity IDE повреждена»:** Jelly Cursor удалён (его «Restart Now» перезагружал только окно); КОД 2 убирает его патч из IDE и пересчитывает контрольную сумму. Мягкое свечение курсора осталось.
- **Автоимпорт из установленных библиотек:** раньше маски `**/dist/**`, `**/build/**`, `**/out/**` скрывали типы большинства пакетов — теперь импорт `useRouter`, `twMerge`, `formatDistance`, `useQuery`, `clsx`, `Camera`, `motion`, `useState` предлагается прямо в подсказках (на tsserver IDE 2.9.0: было 4 из 8, стало 8 из 8). Удалены дубли: Oxc, Path Intellisense, npm Intellisense, Import Cost.
- **КОД 1 и КОД 2 без вопросов:** IDE закрывается сама, GitHub подключается один раз через браузер, после установки скачанные файлы удаляются, из автоматических резервных копий остаются 3 последние (копии КОД 1 и ручные не удаляются). КОД 1 полностью очищает кэш IDE, КОД 2 пропускает актуальные и удаляет устаревшие расширения. Архив установки ~10 МБ вместо ~21 МБ.
- **Workstation Stability 1.5.0:** без фонового обновления расширений и без патчей чужого кода — меньше работы в фоне. Профиль ускорен: без стартовой вкладки, рекомендаций, телеметрии и экспериментов; TypeScript-сервер получает 3–6 ГБ памяти по объёму RAM.
- **Antigravity IDE 2.7.0 и 2.6.0 больше не поддерживаются** — нужна 2.9.0 или 2.8.0.
- **Git Branch Panel 1.14.0:** карточка репозитория и автора сворачивается, как аккордеон, и по умолчанию закрыта (одна строка с веткой и `↻`); предупреждение об авторе commits видно и в закрытой карточке.

### Ранее в 3.18.0


- **Git Branch Panel 1.13.0 — кнопка «Сменить аккаунт GitHub», защита от зависаний ConPTY/UCRT64 и полный аудит всех действий:**
  - Внизу панели **GitHub** добавлена рабочая кнопка **«Сменить аккаунт GitHub»**: открывает официальный OAuth-вход редактора с правами `repo`, сразу меняет автора commits (`.git/config` + `github-account.json`), переключает `gh auth switch` для `git push`/`git pull` (или даёт 1-клик кнопку «Войти в Git Push» для нового аккаунта).
  - Исправлено дублирование терминалов `GitHub` и `npm: <script>` после перезагрузки IDE (подхватывается существующий живой терминал).
  - Устранены реальные краевые баги: частичный первый commit без `HEAD`, проверка смены `HEAD` после `git commit` (pre-commit hook + ConPTY EOF), детекция конфликтов merge при ConPTY EOF, безопасный `Stash и Pull` (подтверждение до stash + защита от `stash pop` чужого stash), работа в подпапках монорепо, `Diff View` для удалённых/переименованных файлов и свежего `HEAD`, защита от удаления несфетченных удалённых commits, `Stop` dev-сервера в `npm-скриптах` с fallback-таймером, `busy`-блокировка для кнопки `↻` в заголовке, корректный `readGitConfigRemotesFast` с `[include]`/`[includeIf]`, чистый сброс черновиков при смене проекта.
- **Workstation Stability 1.4.7, Aster Atelier 1.10.2, Calm TypeScript 3.5.2, AI Proxy и `bootstrap.ps1`:**
  - **Workstation Stability 1.4.7:** все 10 шрифтовых настроек Aster Atelier освобождены от ложного предупреждения конфликтов `$(warning) Workstation: 9` при смене шрифта; усилена защита битых `maintenance.lock`; отфильтрованы `thought`-блоки Gemini.
  - **Aster Atelier 1.10.2:** живое отслеживание `asterAppearance.fontStyle` без перезапуска, очистка `bold-names` при ручной правке, обновление студии при изменении расширений и неблокирующая фоновая установка шрифтов.
  - **Calm TypeScript 3.5.2:** безопасное восстановление старых резервных копий и свежее чтение `workbench.colorCustomizations` без перезаписи параллельной смены темы.
  - **AI Proxy & `bootstrap.ps1`:** честный `413 Payload Too Large` по UTF-8 байтам, таймаут 12 с и фильтрация `thought`-частей; в `bootstrap.ps1` отделён `stdout` (`Invoke-NativeStdout` + `GH_NO_UPDATE_NOTIFIER=1`) для `gh api user` и исправлено распознавание русского «нет» в интерактивных вопросах (с 3.19.0 вопросов нет).

### Ранее в 3.17.0

- **Git Branch Panel 1.12.1 — профессиональный UI, быстрый запуск `npm-скриптов` с реальными ссылками и умные AI-подсказки:** единая карточка репозитория и автора с inline SVG-иконками; кнопка **`↻`** в заголовке **`GitHub`** и в карточке синхронизирует ветки с GitHub с явным подтверждением; ускорены Commit, ветки и **`npm-скрипты`** (ожидание shell integration снижено с 3 с до 700 мс и кэшируется — последующие скрипты стартуют за 0 мс, ручной Refresh за 0 мс, поток вывода освобождается сразу после поимки URL без фоновой нагрузки, а локальный порт dev-сервера `http://localhost:PORT` определяется автоматически даже без shell integration через безопасный loopback-зонд с кликабельной кнопкой «Открыть»); фоновый 20-секундный опрос приостанавливается при неактивном окне IDE; кэш `repositoryAuthors` ограничен 100 проектами; умный diff+AI-анализатор commit-сообщений с таймаутом 15 с.
- **Aster Atelier 1.10.1 — 12 уникальных тем, чёткие цвета синтаксиса, автоочистка зависших lock-файлов и рабочие картинки в Подробностях:** добавлены 2 про-тёмные темы в стиле One Dark Pro (**One Dark Obsidian**, **One Dark Carbon**) и 2 мягкие светлые темы в стиле Catppuccin Latte без рези в глазах (**Latte Mist**, **Latte Cream**), заменены блёклые палитры (Nord, Ayu Mirage, Light Owl с автомиграцией); чётко разведены цвета пользовательских функций, вызовов библиотек (`support.function`, `defaultLibrary`), переменных, свойств, параметров и типов; исправлено отображение всех скриншотов-инструкций в вкладке «Подробности» Antigravity IDE (HTTPS-ссылки); зависший `aster-application-scope-*.lock` после крэша IDE очищается автоматически.
- **Ускорение установки в 3–5×, 1-разовый официальный вход GitHub и нулевой Docker MCP:** все 21 расширение проверяются **1 batch-запросом**, обновления качаются в 4 потока, шрифты ставятся батчами, `bootstrap.ps1` переиспользует локальный архив, всегда спрашивает `[1] Keep` / `[2] Switch` для GitHub OAuth (Windows Credential Manager) и регистрирует `workstation-github-mcp` без Docker.
- **Долгосрочная стабильность IDE (Workstation Stability 1.4.6 + Calm TypeScript 3.5.1 + Edge Cache):** автовосстановление битых/просроченных lock-файлов (`maintenance.lock`, `install.lock`) после сбоев и перезагрузок Windows, корректная остановка дочернего процесса обновлений и очистка `.tmp` при закрытии IDE, лимит `reviewNotices` (≤32), дедупликация логов профиля и защита `WeakSet`/очереди в Calm TypeScript — 0 накопления мусора и 0% фонового CPU даже спустя месяцы работы.

### Ранее в 3.15.4
- **Каждый commit — от своего аккаунта GitHub, а не от аккаунта Google (GitHub Panel 1.9.4):** автор — аккаунт GitHub, вошедший в редакторе; без входа панель принимает из git только адрес GitHub (`…@users.noreply.github.com`).
- **AI-подсказки commit по `Tab` из коробки (Stability 1.4.3):** защищённый Cloudflare Workers AI-прокси по умолчанию (`workstationStability.ai.proxyUrl`, модель `gemini-3.5-flash-lite`) с умным локальным diff-анализатором в офлайне.
- **Официальная поддержка Antigravity IDE 2.9.0 (`2.9.0-4671306730438656`) + универсальная совместимость с будущими релизами (`schema-verified` / `portable-fallback`).**

[Все настройки](docs/SETTINGS-GUIDE.md) · [Расширения](docs/EXTENSIONS.md) · [Skills](docs/SKILLS.md) · [Как вернуть AI-подсказки](docs/AI-COMPLETION.md) · [Совместимость ПК](docs/HARDWARE-COMPATIBILITY.md) · [Восстановление через чат](docs/CHAT-REPAIR.md)
