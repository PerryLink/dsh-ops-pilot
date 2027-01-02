<div align="center">

# dsh-ops-pilot

**Copiloto de diagnóstico somente leitura para contêineres e clusters no DSH (Docker / Compose / Kubernetes / SSH): logs mascarados, isolamento de namespaces e execução controlada Fail-Closed**

> Feito para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Inspeção somente leitura multi-runtime**: Cobre Docker (incluindo Windows `//./pipe/docker_engine`), Docker Compose, Kubernetes e descoberta/status de destinos SSH.
- **Padrão somente leitura em 3 camadas**: Inicia com `readOnly: true`, expondo apenas 6 ferramentas de diagnóstico; `ops_exec_guarded` permanece oculta até habilitar o modo de escrita e exige `ctx.approval` Fail-Closed.
- **Isolamento de namespaces e bloqueio rígido**: Leituras no Kubernetes ficam restritas a `allowedNamespaces`; mesmo no modo controlado, `kubectl exec/delete/apply` e `docker run --privileged` são bloqueados permanentemente.
- **Logs limitados com mascaramento automático**: `ops_tail_logs` aplica `maxLogLines` e `maxSummaryBytes` (`8192` bytes) com redação automática de segredos, enquanto o SSH somente leitura usa `dsh-keyseam` e bloqueia pipes e redirecionamentos.

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Comece imediatamente em modo somente leitura com `ops_list_targets`, `ops_inspect_container` e `ops_tail_logs`.

## Ferramentas integradas

| Ferramenta | Padrão (`readOnly: true`) | Finalidade |
| --- | --- | --- |
| `ops_list_targets` | Exposta (somente leitura) | Listar destinos Docker (incluindo named pipe do Windows), Compose, Kubernetes e SSH. |
| `ops_inspect_container` | Exposta (somente leitura) | Inspecionar status do contêiner, mapeamento de portas, recursos e metadados mascarados. |
| `ops_tail_logs` | Exposta (somente leitura) | Consultar logs limitados por `maxLogLines` e `maxSummaryBytes` com mascaramento automático. |
| `ops_k8s_get` | Exposta (somente leitura) | Consultar recursos do Kubernetes somente leitura dentro de `allowedNamespaces`. |
| `ops_k8s_events` | Exposta (somente leitura) | Obter alertas e eventos de agendamento do Kubernetes nos namespaces permitidos. |
| `ops_ssh_readonly` | Exposta (somente leitura) | Executar diagnósticos SSH somente leitura via `dsh-keyseam` (sem pipes ou redirecionamentos). |
| `ops_exec_guarded` | Oculta (modo escrita + aprovação) | Requer `readOnly: false` e `ctx.approval` Fail-Closed; mantém bloqueio rígido para `kubectl exec/delete/apply` e `docker run --privileged`. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Ativa ou desativa o plugin `dsh-ops-pilot`. |
| `readOnly` | `boolean` | `true` | Padrão somente leitura em 3 camadas; expõe apenas as 6 ferramentas somente leitura quando `true`. |
| `allowedNamespaces` | `string[]` | `["default"]` | Lista de permissões de namespaces Kubernetes autorizados para inspeção. |
| `maxLogLines` | `number` | `200` | Número máximo de linhas de log retornadas por chamada a `ops_tail_logs`. |
| `maxSummaryBytes` | `number` | `8192` | Limite máximo em bytes para resumos retornados ao modelo (G8). |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Zero credenciais em texto simples e higiene de shell**: Chaves SSH permanecem isoladas no host via `dsh-keyseam`; SSH somente leitura recusa pipes, redirecionamentos e encadeamento de comandos.
- **Aprovação Fail-Closed e guardrails rígidos**: Qualquer aprovação indisponível ou recusada aborta `ops_exec_guarded`, e comandos destrutivos de cluster ou contêineres privilegiados permanecem bloqueados no código.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa typecheck, build, testes unitários, gates `G1–G8` e verificação sincronizada dos READMEs em 11 idiomas. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
