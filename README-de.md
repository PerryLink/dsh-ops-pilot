<div align="center">

# dsh-ops-pilot

**Nur-Lese-Fehlerdiagnose-Copilot für Container und Cluster in DSH (Docker / Compose / Kubernetes / SSH): geschwärzte Logs, Namespace-Isolation und Fail-Closed-gesicherte Ausführung**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Multi-Runtime-Inspektion im Nur-Lese-Modus**: Deckt Docker (inkl. Windows `//./pipe/docker_engine`), Docker Compose, Kubernetes und SSH-Zielerkennung samt Zustandsprüfung ab.
- **3-stufiger Nur-Lese-Standard**: Startet mit `readOnly: true` und gibt nur 6 Nur-Lese-Werkzeuge frei; `ops_exec_guarded` bleibt ausgeblendet und erfordert im Schreibmodus Fail-Closed `ctx.approval`.
- **Namespace-Isolation & harte Befehlssperren**: Kubernetes-Abfragen sind auf `allowedNamespaces` beschränkt; selbst im geschützten Modus bleiben `kubectl exec/delete/apply` und `docker run --privileged` dauerhaft gesperrt.
- **Begrenzte, geschwärzte Logs & Geheimnis-Isolation**: `ops_tail_logs` begrenzt Ausgaben über `maxLogLines` sowie `maxSummaryBytes` (`8192` Bytes) mit automatischer Schwärzung; Nur-Lese-SSH nutzt `dsh-keyseam` und blockiert Pipes sowie Umleitungen.

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Starte direkt im Nur-Lese-Modus mit `ops_list_targets`, `ops_inspect_container` und `ops_tail_logs`.

## Integrierte Werkzeuge

| Werkzeug | Standard (`readOnly: true`) | Zweck |
| --- | --- | --- |
| `ops_list_targets` | Freigegeben (Nur-Lese) | Docker- (inkl. Windows Named Pipe), Compose-, Kubernetes- und SSH-Ziele auflisten. |
| `ops_inspect_container` | Freigegeben (Nur-Lese) | Container-Status, Port-Mappings, Ressourcennutzung und maskierte Konfigurationsmetadaten prüfen. |
| `ops_tail_logs` | Freigegeben (Nur-Lese) | Protokolle begrenzt durch `maxLogLines` und `maxSummaryBytes` mit automatischer Schwärzung abrufen. |
| `ops_k8s_get` | Freigegeben (Nur-Lese) | Kubernetes-Ressourcen innerhalb von `allowedNamespaces` schreibgeschützt abfragen. |
| `ops_k8s_events` | Freigegeben (Nur-Lese) | Kubernetes-Warnungen und Scheduling-Ereignisse in erlaubten Namespaces abrufen. |
| `ops_ssh_readonly` | Freigegeben (Nur-Lese) | Nur-Lese-SSH-Diagnosen über `dsh-keyseam` ausführen (Pipes & Umleitungen gesperrt). |
| `ops_exec_guarded` | Ausgeblendet (Schreibmodus + Freigabe) | Erfordert `readOnly: false` und Fail-Closed `ctx.approval`; sperrt weiterhin `kubectl exec/delete/apply` und `docker run --privileged`. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert das Plugin `dsh-ops-pilot`. |
| `readOnly` | `boolean` | `true` | 3-stufiger Nur-Lese-Standard; gibt bei `true` nur die 6 Nur-Lese-Werkzeuge frei. |
| `allowedNamespaces` | `string[]` | `["default"]` | Positivliste der für Inspektionen zulässigen Kubernetes-Namespaces. |
| `maxLogLines` | `number` | `200` | Maximale Anzahl an Logzeilen pro `ops_tail_logs`-Aufruf. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell zurückgegebene Zusammenfassungen (G8). |

Vollständige Details findest du in [docs/configuration.md](docs/configuration.md).

## Ökosystem & Sicherheitsgrenze

- **Keine Klartext-Zugangsdaten & Shell-Hygiene**: SSH-Schlüssel bleiben hostseitig über `dsh-keyseam` isoliert; Nur-Lese-SSH lehnt Pipes, Umleitungen und verkettete Befehle ab.
- **Fail-Closed-Freigabe & harte Leitplanken**: Bei fehlender oder abgelehnter Freigabe wird `ops_exec_guarded` sofort abgebrochen; destruktive Cluster-Befehle und privilegierte Container bleiben im Code hart gesperrt.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typecheck, Build, Unit-Tests, `G1–G8`-Gates und die 11-sprachige README-Synchronitätsprüfung aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
