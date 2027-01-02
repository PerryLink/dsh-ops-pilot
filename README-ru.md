<div align="center">

# dsh-ops-pilot

**Read-only ассистент диагностики контейнеров и кластеров для DSH (Docker / Compose / Kubernetes / SSH): маскирование логов, изоляция namespace и контролируемое выполнение Fail-Closed**

> Создано для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Основные возможности

- **Мультирантайм-диагностика только для чтения**: Охватывает Docker (включая Windows `//./pipe/docker_engine`), Docker Compose, Kubernetes и обнаружение/проверку SSH-целей.
- **3-уровневый режим «только чтение» по умолчанию**: Запускается с `readOnly: true`, открывая только 6 read-only инструментов; `ops_exec_guarded` скрыт до включения режима записи и требует Fail-Closed `ctx.approval`.
- **Изоляция namespace и жёсткая блокировка команд**: Запросы Kubernetes ограничены списком `allowedNamespaces`; даже в контролируемом режиме `kubectl exec/delete/apply` и `docker run --privileged` заблокированы навсегда.
- **Ограниченные логи с авторедакцией и изоляция секретов**: `ops_tail_logs` соблюдает лимиты `maxLogLines` и `maxSummaryBytes` (`8192` байт) с автоматическим маскированием секретов, а read-only SSH работает через `dsh-keyseam` и блокирует конвейеры и перенаправления.

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Сразу начинайте работу в режиме только для чтения с `ops_list_targets`, `ops_inspect_container` и `ops_tail_logs`.

## Встроенные инструменты

| Инструмент | По умолчанию (`readOnly: true`) | Назначение |
| --- | --- | --- |
| `ops_list_targets` | Доступен (только чтение) | Список целей Docker (включая именованный канал Windows), Compose, Kubernetes и SSH. |
| `ops_inspect_container` | Доступен (только чтение) | Просмотр статуса контейнера, портов, ресурсов и замаскированных метаданных конфигурации. |
| `ops_tail_logs` | Доступен (только чтение) | Чтение логов в пределах `maxLogLines` и `maxSummaryBytes` с автоматическим маскированием. |
| `ops_k8s_get` | Доступен (только чтение) | Read-only запрос ресурсов Kubernetes в пределах `allowedNamespaces`. |
| `ops_k8s_events` | Доступен (только чтение) | Получение предупреждений и событий планирования Kubernetes в разрешённых namespace. |
| `ops_ssh_readonly` | Доступен (только чтение) | Выполнение read-only SSH-диагностики через `dsh-keyseam` (конвейеры и перенаправления запрещены). |
| `ops_exec_guarded` | Скрыт (режим записи + одобрение) | Требует `readOnly: false` и Fail-Closed `ctx.approval`; по-прежнему жёстко блокирует `kubectl exec/delete/apply` и `docker run --privileged`. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает плагин `dsh-ops-pilot`. |
| `readOnly` | `boolean` | `true` | 3-уровневый режим только для чтения; при `true` доступны только 6 read-only инструментов. |
| `allowedNamespaces` | `string[]` | `["default"]` | Белый список namespace Kubernetes, разрешённых для инспекции. |
| `maxLogLines` | `number` | `200` | Максимальное число строк логов, возвращаемых за один вызов `ops_tail_logs`. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер сводки в байтах, возвращаемой модели (G8). |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Без открытых учётных данных и гигиена shell**: SSH-ключи изолированы на стороне хоста через `dsh-keyseam`; read-only SSH отклоняет конвейеры, перенаправления и цепочки команд.
- **Одобрение Fail-Closed и жёсткие ограничения**: При недоступном или отклонённом одобрении `ops_exec_guarded` немедленно прерывается, а разрушительные команды кластера и привилегированные контейнеры заблокированы в коде.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, модульные тесты, шлюзы `G1–G8` и синхронизацию README на 11 языках. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
