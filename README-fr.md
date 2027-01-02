<div align="center">

# dsh-ops-pilot

**Copilote de diagnostic en lecture seule pour conteneurs et clusters sous DSH (Docker / Compose / Kubernetes / SSH) : journaux masqués, isolation par namespace et exécution encadrée Fail-Closed**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Inspection multi-runtime en lecture seule** : Couvre Docker (y compris Windows `//./pipe/docker_engine`), Docker Compose, Kubernetes et la découverte/vérification des cibles SSH.
- **Lecture seule à 3 couches par défaut** : Démarre avec `readOnly: true` en exposant uniquement 6 outils de diagnostic ; `ops_exec_guarded` reste masqué jusqu'à l'activation du mode écriture et exige `ctx.approval` Fail-Closed.
- **Isolation des namespaces et blocage strict** : Les lectures Kubernetes sont limitées à `allowedNamespaces` ; même en mode encadré, `kubectl exec/delete/apply` et `docker run --privileged` restent bloqués définitivement.
- **Journaux bornés avec masquage automatique** : `ops_tail_logs` applique `maxLogLines` et `maxSummaryBytes` (`8192` octets) avec masquage automatique des secrets, tandis que SSH en lecture seule passe par `dsh-keyseam` et bloque pipes et redirections.

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

Démarrez immédiatement en lecture seule avec `ops_list_targets`, `ops_inspect_container` et `ops_tail_logs`.

## Outils intégrés

| Outil | Par défaut (`readOnly: true`) | Rôle |
| --- | --- | --- |
| `ops_list_targets` | Exposé (lecture seule) | Lister les cibles Docker (y compris named pipe Windows), Compose, Kubernetes et SSH. |
| `ops_inspect_container` | Exposé (lecture seule) | Inspecter l'état du conteneur, les ports, les ressources et les métadonnées de configuration masquées. |
| `ops_tail_logs` | Exposé (lecture seule) | Consulter les journaux bornés par `maxLogLines` et `maxSummaryBytes` avec masquage automatique. |
| `ops_k8s_get` | Exposé (lecture seule) | Interroger en lecture seule les ressources Kubernetes dans `allowedNamespaces`. |
| `ops_k8s_events` | Exposé (lecture seule) | Récupérer les alertes et événements d'ordonnancement Kubernetes dans les namespaces autorisés. |
| `ops_ssh_readonly` | Exposé (lecture seule) | Exécuter des diagnostics SSH en lecture seule via `dsh-keyseam` (pipes et redirections bloqués). |
| `ops_exec_guarded` | Masqué (mode écriture + approbation) | Requiert `readOnly: false` et `ctx.approval` Fail-Closed ; bloque toujours `kubectl exec/delete/apply` et `docker run --privileged`. |

## Configuration

| Clé | Type | Défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive le plugin `dsh-ops-pilot`. |
| `readOnly` | `boolean` | `true` | Lecture seule à 3 couches ; expose uniquement les 6 outils en lecture seule lorsque `true`. |
| `allowedNamespaces` | `string[]` | `["default"]` | Liste blanche des namespaces Kubernetes autorisés pour l'inspection. |
| `maxLogLines` | `number` | `200` | Nombre maximal de lignes renvoyées par appel à `ops_tail_logs`. |
| `maxSummaryBytes` | `number` | `8192` | Budget maximal en octets pour les résumés renvoyés au modèle (G8). |

Voir [docs/configuration.md](docs/configuration.md) pour tous les détails.

## Écosystème et périmètre de sécurité

- **Zéro identifiant en clair et hygiène shell** : Les clés SSH restent isolées côté hôte via `dsh-keyseam` ; SSH en lecture seule rejette les pipes, redirections et commandes chaînées.
- **Approbation Fail-Closed et garde-fous stricts** : Toute approbation indisponible ou refusée interrompt `ops_exec_guarded`, et les commandes destructrices de cluster ou conteneurs privilégiés restent bloquées dans le code.

## Développement et licence

```bash
pnpm run check
```

Exécute le contrôle de types, la compilation, les tests unitaires, les portes `G1–G8` et la synchronisation des README en 11 langues. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
