<div align="center">

# dsh-ops-pilot

**Copiloto de diagnóstico operativo en solo lectura para contenedores y clústeres en DSH (Docker / Compose / Kubernetes / SSH): registros redactados, aislamiento de namespaces y ejecución controlada Fail-Closed**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Inspección de solo lectura multientorno**: Cubre Docker (incluido Windows `//./pipe/docker_engine`), Docker Compose, Kubernetes y descubrimiento/estado de destinos SSH.
- **Modo de solo lectura en 3 capas por defecto**: Inicia con `readOnly: true` exponiendo solo 6 herramientas de diagnóstico; `ops_exec_guarded` permanece oculta hasta habilitar escritura y exige `ctx.approval` Fail-Closed.
- **Aislamiento de namespaces y bloqueo estricto**: Las consultas de Kubernetes se limitan a `allowedNamespaces`; incluso en modo controlado, `kubectl exec/delete/apply` y `docker run --privileged` están bloqueados permanentemente.
- **Registros acotados con redacción automática**: `ops_tail_logs` aplica `maxLogLines` y `maxSummaryBytes` (`8192` bytes) con ocultación automática de secretos, mientras SSH de solo lectura usa `dsh-keyseam` y bloquea tuberías y redirecciones.

## Inicio rápido

Instala el complemento en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Empieza de inmediato en modo de solo lectura con `ops_list_targets`, `ops_inspect_container` y `ops_tail_logs`.

## Herramientas integradas

| Herramienta | Por defecto (`readOnly: true`) | Propósito |
| --- | --- | --- |
| `ops_list_targets` | Expuesta (solo lectura) | Listar destinos Docker (incluido named pipe de Windows), Compose, Kubernetes y SSH. |
| `ops_inspect_container` | Expuesta (solo lectura) | Inspeccionar estado del contenedor, puertos, recursos y metadatos de configuración enmascarados. |
| `ops_tail_logs` | Expuesta (solo lectura) | Consultar registros limitados por `maxLogLines` y `maxSummaryBytes` con redacción automática. |
| `ops_k8s_get` | Expuesta (solo lectura) | Consultar recursos de Kubernetes en solo lectura dentro de `allowedNamespaces`. |
| `ops_k8s_events` | Expuesta (solo lectura) | Obtener alertas y eventos de programación de Kubernetes en namespaces permitidos. |
| `ops_ssh_readonly` | Expuesta (solo lectura) | Ejecutar diagnósticos SSH en solo lectura vía `dsh-keyseam` (sin tuberías ni redirecciones). |
| `ops_exec_guarded` | Oculta (modo escritura + aprobación) | Requiere `readOnly: false` y `ctx.approval` Fail-Closed; mantiene bloqueo estricto de `kubectl exec/delete/apply` y `docker run --privileged`. |

## Configuración

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Habilita o deshabilita el complemento `dsh-ops-pilot`. |
| `readOnly` | `boolean` | `true` | Protección de solo lectura en 3 capas; expone solo las 6 herramientas de solo lectura cuando es `true`. |
| `allowedNamespaces` | `string[]` | `["default"]` | Lista blanca de namespaces de Kubernetes permitidos para inspección. |
| `maxLogLines` | `number` | `200` | Número máximo de líneas devueltas por llamada a `ops_tail_logs`. |
| `maxSummaryBytes` | `number` | `8192` | Presupuesto máximo en bytes para resúmenes devueltos al modelo (G8). |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y límites de seguridad

- **Cero credenciales en texto plano e higiene de shell**: Las claves SSH se aíslan en el host mediante `dsh-keyseam`; SSH de solo lectura rechaza tuberías, redirecciones y comandos encadenados.
- **Aprobación Fail-Closed y barreras ineludibles**: Cualquier aprobación rechazada o no disponible aborta `ops_exec_guarded`, y los comandos destructivos de clúster o contenedores privilegiados permanecen bloqueados en código.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta typecheck, compilación, pruebas unitarias, compuertas `G1–G8` y verificación sincronizada de README en 11 idiomas. Consulta [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
