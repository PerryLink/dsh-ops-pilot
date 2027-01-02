<div align="center">

# dsh-ops-pilot

**DSH용 컨테이너·클러스터 읽기 전용 운영 트러블슈팅 코파일럿(Docker / Compose / Kubernetes / SSH): 로그 자동 마스킹, 네임스페이스 격리 및 Fail-Closed 제어 실행**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 기능

- **멀티 런타임 읽기 전용 점검**: Docker(Windows `//./pipe/docker_engine` 포함), Docker Compose, Kubernetes, SSH 대상 검색 및 상태 진단을 통합 제공합니다.
- **3계층 기본 읽기 전용**: 기본값 `readOnly: true`로 6개의 읽기 전용 도구만 노출하며, `ops_exec_guarded`는 숨김 상태로 유지되고 쓰기 모드에서도 Fail-Closed `ctx.approval` 승인이 필수입니다.
- **네임스페이스 격리 및 고위험 명령 하드 차단**: Kubernetes 조회는 `allowedNamespaces`로 제한되며, 제어 실행 모드에서도 `kubectl exec/delete/apply` 및 `docker run --privileged`를 영구 차단합니다.
- **로그 줄/바이트 제한 및 자동 마스킹**: `ops_tail_logs`는 `maxLogLines`와 `maxSummaryBytes`(`8192`바이트) 제한 및 자동 민감정보 마스킹을 적용하고, 읽기 전용 SSH는 `dsh-keyseam`을 사용하며 파이프와 리다이렉션을 차단합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

설치 직후 읽기 전용 모드에서 `ops_list_targets`, `ops_inspect_container`, `ops_tail_logs`를 바로 사용할 수 있습니다.

## 내장 도구

| 도구 | 기본값(`readOnly: true`) | 용도 |
| --- | --- | --- |
| `ops_list_targets` | 노출됨(읽기 전용) | Docker(Windows 명명된 파이프 포함), Compose, Kubernetes, SSH 대상 목록 조회. |
| `ops_inspect_container` | 노출됨(읽기 전용) | 컨테이너 상태, 포트 매핑, 리소스 사용량, 마스킹된 설정 메타데이터 확인. |
| `ops_tail_logs` | 노출됨(읽기 전용) | `maxLogLines` 및 `maxSummaryBytes` 제한과 자동 마스킹이 적용된 로그 조회. |
| `ops_k8s_get` | 노출됨(읽기 전용) | `allowedNamespaces` 내에서 Kubernetes 리소스 읽기 전용 조회. |
| `ops_k8s_events` | 노출됨(읽기 전용) | 허용된 네임스페이스의 Kubernetes 경고 및 스케줄링 이벤트 조회. |
| `ops_ssh_readonly` | 노출됨(읽기 전용) | `dsh-keyseam`을 통한 읽기 전용 SSH 진단 실행(파이프·리다이렉션 차단). |
| `ops_exec_guarded` | 숨김(쓰기 모드 + 승인) | `readOnly: false` 및 Fail-Closed `ctx.approval` 필요; `kubectl exec/delete/apply`와 `docker run --privileged`는 계속 하드 차단. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-ops-pilot` 플러그인 활성화 여부. |
| `readOnly` | `boolean` | `true` | 3계층 읽기 전용 기본값; `true`일 때 읽기 전용 6개 도구만 노출. |
| `allowedNamespaces` | `string[]` | `["default"]` | 조회를 허용할 Kubernetes 네임스페이스 허용 목록. |
| `maxLogLines` | `number` | `200` | `ops_tail_logs` 호출당 반환할 최대 로그 줄 수. |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환하는 요약의 최대 바이트 예산(G8). |

자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 및 보안 경계

- **평문 자격증명 제거 및 셸 위생**: SSH 키와 호스트 인증은 `dsh-keyseam`으로 호스트 측에 격리되며, 읽기 전용 SSH는 파이프, 리다이렉션, 명령 체이닝을 거부합니다.
- **Fail-Closed 승인 및 우회 불가 가드레일**: 승인이 불가하거나 거부되면 `ops_exec_guarded`가 즉시 중단되며, 파괴적 클러스터 명령과 특권 컨테이너 실행은 코드 수준에서 영구 차단됩니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md) 및 [LICENSE](LICENSE)를 참고하세요.
