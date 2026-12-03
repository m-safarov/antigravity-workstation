# Прогресс обновления 3.21.0

Сначала открыть [план](plan.md), затем этот журнал. База — c833152c5fd4bbb8d86f994fd025f5c546667d6b. Номера соответствуют плану.

## Выполнено и проверено

| № | Что сделано | Свидетельство |
|---|---|---|
| 1 | В AGENTS.md указаны порядок чтения, правило «сделал → проверил → записал», сохранение существующих тестов и проверка CI по опубликованному SHA | Оба файла открыты из рабочей копии, ссылки и текст правила проверены |
| 2–4 | `extensions/git-branch-panel/src` сохраняет чужой stage, проверяет SHA ветки при удалении, показывает ошибку чтения Git и реже опрашивает скрытую и неактивную панель | `node --test tests/test-github-panel.mjs tests/test-github-panel-collaboration.mjs tests/test-git-guards.mjs tests/test-github-auth.mjs` — 100/100. Дополнительно прошёл тест паузы опроса. PowerShell 5.1 и 7 проверили VSIX 1.15.1 и его содержимое |
| 5 | Git Panel показывает npm-скрипты корня и пакетов workspaces, хранит закрепление для данного проекта, разрешает повтор после ошибки запуска | `node --test tests/test-npm-scripts.mjs` — 15 из 15, включая неудачный запуск, повтор, закрепление и вложенные пакеты |
| 6–7 | `extensions/aster-appearance` экспортирует и импортирует оформление и измеряет время активации. `extensions/workstation-stability` сохраняет настройки курсора и открывает нужный источник конфликта | Пять наборов `test-aster-studio`, `test-aster-appearance`, `test-project-overrides`, `test-stability` и `test-performance-and-retirements` — 111/111. Проверены сохранение, восстановление при сбое и число опросов шрифтов |
| 8 | CLI и PowerShell показывают предполагаемые изменения и выбирают full или lite. Проверка сравнивает предпросмотр с реальным обновлением временного профиля | `node --test tests/test-installer.mjs` и `npm run test:bootstrap`. PowerShell прошёл 83 проверки, включая preview во время работы IDE и отказ без изменений |
| 9 | Повторное обнаружение путей и чтение шрифтов устранены. Сравнение настроек разделяют Doctor и проверка профиля. Исправлены коды статуса, сортировка Chrome, CPU и длинные пути | Целевые проверки CLI, Chrome, шрифтов, preflight и распаковки за пределами MAX_PATH прошли. Три пары запусков `install --rules-only --dry-run --home <временная папка> --json`: 3.20.0 — 1080/882/862 мс, 3.21.0 — 168/157/156 мс |
| 10 | Собраны пакеты Git Branch Panel 1.15.3, Aster 2.0.2, Stability 1.5.1 и Calm TypeScript 3.5.2, обновлены каталоги и инструкции | Архив поставки содержит четыре актуальных VSIX. Сборка Aster, проверки пакетов и открытие обеих поддерживаемых версий IDE прошли в CI |
| 11 | Опубликован setup 3.21.0. Все шесть workflow одного коммита завершены успешно | Полный SHA и ссылки на результаты приведены ниже |
| 12–13 | JS и TS предлагают экспорты пакетов и файлов по Ctrl+Space. Enter принимает выбранный импорт. На готовой цепочке свойств предлагается импорт отсутствующего имени | В реальном изолированном Antigravity на Windows выполнено 7 проверок клавиатуры и текста: TSX/zod, JSX/React, TS/именованный экспорт, JS/default, глобальное имя и обычный Enter, Quick Fix и Ctrl+Space после z.object. Команда — `node tests/calm-typescript-editor.cjs --auto-imports` |

## GitHub Actions для кода 3.21.0

Коммит [c20b1e08cb18c30de2493ee3918228561e852a30](https://github.com/m-safarov/antigravity-workstation/commit/c20b1e08cb18c30de2493ee3918228561e852a30). Все шесть результатов — `success`.

| Проверка | Результат |
|---|---|
| [Setup checks](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239973) | Lint, macOS, Windows 2022/2025/11 ARM с Node 24 и 26 прошли |
| [Native Windows IDE smoke](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239832) | На трёх версиях Windows для IDE 2.8.0 и 2.9.0 прошли установка, повторный запуск и семь сценариев автоимпорта |
| [Aster actual Antigravity appearance](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239938) | Установка, реальный рендер тем и сохранение настроек при повторном открытии прошли |
| [Verify Aster VSIX build](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239880) | Сборка и проверки поставляемого расширения прошли |
| [Windows browser and MCP tools](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239761) | Настоящий браузер и чтение страницы по MCP прошли на трёх версиях Windows |
| [Real IDE documentation screenshots](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168291400) | Реальный IDE открылся, снимки сохранены как артефакт |

На Windows тесты, использующие POSIX-исполняемые файлы, имеют платформенный пропуск. На хостах без официального bundle отдельные проверки bundle также условны. Оба POSIX-теста прошли на macOS, проверка с официальным bundle выполнена локально и в отдельной матрице настоящей IDE. Личный рабочий профиль не использовался для установки.

## Исправления после первых прогонов

- 10–11. Первый опубликованный коммит `8a87bd45aacc0c2b944b97e4b55fc5fb13946d77` прошёл локальный npm test (696/698, два платформенных пропуска) и семь реальных проверок автоимпорта. [Сборка Aster](https://github.com/m-safarov/antigravity-workstation/actions/runs/47164775431) выявила совпадение имени резервной Git-ссылки при двух удалениях одной ветки в одну секунду. Исправлено в Git Panel 1.15.2. Тест с зафиксированными часами проверил два независимых бэкапа и обе операции (1/1).
- На коммите `eb02254d7532d8c9b369f045f32a1f0c232bb650` [проверка сборки](https://github.com/m-safarov/antigravity-workstation/actions/runs/47165772055) обнаружила изменение формата первой резервной ссылки. Git Panel 1.15.3 сохраняет прежнее имя первой копии, а уникальный суффикс получает только совпадающая ссылка. Оба теста прошли с неповреждёнными исходными проверками. Полная проверка с покрытием прошла 696 из 698 тестов, без ошибок; два POSIX-сценария вынесены также в существующий job macOS.
- Браузерный тест открыл и прочитал настоящий DOM по MCP. Устранена гонка завершения дочернего процесса при закрытии браузера. На Windows прошли обе проверки MCP.
- Итоговый код опубликован в [c20b1e08cb18c30de2493ee3918228561e852a30](https://github.com/m-safarov/antigravity-workstation/commit/c20b1e08cb18c30de2493ee3918228561e852a30). В [проверке macOS](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239973/job/144474163780) прошли оба сценария с POSIX-исполняемыми файлами, пропущенные на локальной Windows. Локальный `npm run test:coverage` с официальным bundle проверил остальные 696. Покрытие строк — 91,33 %.
- [Проверка оформления](https://github.com/m-safarov/antigravity-workstation/actions/runs/47168239938) открыла официальный IDE, применила Tokyo Night Light и получила ожидаемый цвет фона `rgb(230, 231, 237)`; повторное открытие сохранило настройки. Настройки мигания и плавного движения каретки проверены отдельным тестом персонального профиля.

## Исправление после обновления пользователя

- 14. В пользовательском логе «КОД 2» шаг Doctor завершился с 74 успешными проверками и ошибкой `Unexpected end of JSON input` при проверке дублей. Причина воспроизведена на исходной версии и в двух автономных тестах. Индекс `extensions.json` корректен, а `.obsolete` имеет размер 0 байт. Нативный Antigravity интерпретирует такой файл как пустой список.
- Исправлены чтение списка в `lib/doctor.js`, повторное использование проверенных пакетов в `lib/extensions.js` и чтение платформенного инвентаря в `lib/profile-inventory.js`. Тесты сохраняют проверки настоящих дублей, отметок об удалении и повреждённого JSON. Все 23 целевых теста и lint прошли. Doctor версии 3.21.1 на том же пользовательском профиле завершён с кодом 0, 75 успешными проверками и 0 предупреждений. Контрольные суммы двух файлов расширений совпали до и после.
- В [первом прогоне 3.21.1](https://github.com/m-safarov/antigravity-workstation/actions/runs/47175478834) Windows 2025 / IDE 2.8.0 прошёл семь сценариев автоимпорта. Следующий шаг проверки запускался до завершения фонового процесса редактора. В smoke-сценарии для всех трёх переходов используется существующее ожидание штатного выхода до 60 секунд. Сохранены требование закрытия каждого процесса и ошибка при превышении срока.
- В [проверке сборки Aster](https://github.com/m-safarov/antigravity-workstation/actions/runs/47175528491) параллельный тест каталога шрифтов не получил ответ за 60 секунд. В тесте оставлен настоящий запрос к Windows, увеличен только его собственный тайм-аут и добавлен вывод причины сбоя. Локально запрос Windows прошёл за 0,33 с, обе регистрации и отсутствие повторного опроса подтверждены. `npm run test:bootstrap` — 85 проверок пройдены, включая задержанный выход IDE и истечение срока. Проверки orchestration — 20/20.
- На ревизии `9bf35de94fdcd56797a6880879d51f03a23318e0` [Windows 2025 / IDE 2.8.0](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179022245/job/144512754950) прошёл целиком. [Windows 2022 / IDE 2.9.0](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179022245/job/144512755080) в первом запуске выполнил шесть проверок автоимпорта. При седьмой проверке хост расширений завис, запрос CDP завершился по тайм-ауту. [Повторный запуск на том же коммите](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179022245/job/144522473278) прошёл все семь проверок автоимпорта, запуск и установку.

## GitHub Actions для кода 3.21.1

Пункт 14 проверен. Коммит [9bf35de94fdcd56797a6880879d51f03a23318e0](https://github.com/m-safarov/antigravity-workstation/commit/9bf35de94fdcd56797a6880879d51f03a23318e0). Все шесть workflow и 20 заданий завершены успешно.

| Проверка | Итог |
|---|---|
| [Setup checks](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179022369) | 8/8 |
| [Native Windows IDE smoke](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179022245) | 6/6 |
| [Aster actual Antigravity appearance](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179022231) | 1/1 |
| [Verify Aster VSIX build](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179070467) | 1/1 |
| [Windows browser and MCP tools](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179062036) | 3/3 |
| [Real IDE documentation screenshots](https://github.com/m-safarov/antigravity-workstation/actions/runs/47179078690) | 1/1 |

Локальный `npm run test:coverage` с официальным bundle — 697 успешных тестов, 0 ошибок, 2 платформенных пропуска. Оба пропуска проверены в macOS job данного коммита. Проверки из официального bundle также выполнены в Windows native smoke.

## Следующая сессия

Пункты 1–14 проверены. Начать с `.agent/plan.md` и этого журнала. Для новых изменений записать отдельный пункт и результаты проверок нового SHA.

## Исходная проверка

На исходной версии 3.20.0 с официальным bundle IDE 2.9.0 прошли 678 из 680 тестов, два платформенных сценария пропущены. Прежний локальный аудит сохранён в рабочей копии.
