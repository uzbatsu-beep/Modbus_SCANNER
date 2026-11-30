# UI-ARCH.01 — Graphical Interface Architecture & Engineering Workbench Design

Revision 2026-11-29. Baseline main c153f5f85135a0496a8f29237a1865e988b19f92. Direction approved by maintainer; detailed implementation contracts are proposals unless explicitly marked approved. Documentation only.

## Approved
Modular Engineering Workbench; project object hierarchy; Design System; Compact/Standard/Comfort density; staged source organization and migration; separate UI roadmap. Workspace Manager W-01–W-16 approved 2026-11-29; see contract. Windows Preview channel approved for rapid UI review. Keep Rust/Tauri 2, Vue 3, TypeScript, Pinia and Vue Router. No wholesale rewrite.

## Evidence from baseline
| Source | Actual architecture | Risk / opportunity |
|---|---|---|
| [App.vue](../src/App.vue) | Grid shell, KeepAlive only Scan/Results | Page lifetime differs from tool lifetime; manual draft lost on remount |
| [workbench.ts](../src/stores/workbench.ts) | layout plus global resultTab | No independent workspace IDs |
| [devices.ts](../src/stores/devices.ts) | array, single selectedKey, full snapshot | concurrent refresh and selection replacement risk |
| [scanner.ts](../src/stores/scanner.ts) | refresh on each device/IP change | repeated full IPC transfer; not yet benchmarked |
| [monitor.ts](../src/stores/monitor.ts) | one sessionId, merge by sequence | cannot represent multiple backend sessions; history copy overhead |
| [traffic.ts](../src/stores/traffic.ts) | global array and listener flag | snapshot/event race and subscription cleanup risk |
| [ManualView.vue](../src/views/ManualView.vue) | form and reply local to page; 8N1 fixed in builder | retain independent draft and use typed transport settings |
| [MonitorPanel.vue](../src/components/results/MonitorPanel.vue) | controls, values, trends, metrics, logger | split by responsibility rather than line count |
| [DeviceTarget.ts](../src/types/generated/DeviceTarget.ts) and former ManualTarget.ts (baseline only; removed in D.D.A.2b) | legacy target kind and serial settings | network framing/TLS not fully represented at baseline |
| [main.css](../src/styles/main.css) | shared CSS and theme variables | extract tokens and semantic components incrementally |

These are code inspection findings, not claims of observed runtime failures or measured slowdowns.

## Target dependency direction
```text
app bootstrap
  -> shell / command registry / workspace host
  -> features: scanner, manual, monitor, diagnostics, profiles
  -> application services + domain state (Pinia)
  -> typed IPC gateway
  -> Rust backend (authoritative sessions, transport, protocol, quality)
ui primitives + tokens <- shell and features
domain models must not depend on Vue views
```
Use app/, shell/, workspaces/, features/, domain/, services/, stores/, ui/, styles/, types/, i18n/ as staged boundaries. Keep existing folders until each migration has parity tests. No circular feature imports. UI primitives do not invoke IPC. Feature controllers own workflow and command execution; Rust validates every operation. Router navigates major sections, not every device tab. Do not create sockets from view mounts.

## Project model (approved hierarchy, detailed schema proposed)
Project -> connection definitions -> devices -> register identities/tags. Profiles are reusable references, workspaces reference objects, recordings/reports are project artifacts. Discovery results are observations, not automatically saved configuration. Connection definition ID, physical resource key, runtime worker generation, device ID, Unit ID, session ID and workspace ID are distinct. Transport identity excludes Unit ID and response timeout; use Rust compatibility rules. Register identity preserves address space and zero-based address. No reinterpretation of unknown framing, TLS or FC. Do not store credentials or restart writes automatically. Project schema changes require separate approval and validation.
  
## Boundaries and non-goals
Preserve existing workflows, explicit Manual write/raw confirmation, read-only discovery/monitor, quality/history, RU/EN and saved theme. No plugin marketplace, floating docking framework, enterprise authorization, version bump or protocol rewrite in UI-ARCH.01. C.3 outstanding framing/TLS IPC, exclusive Raw handoff, shutdown, queue timing and CT/SR verification remain open; C.4 and later transport work are not superseded.

## Companion contracts
[UI roadmap](UI_ROADMAP.md), [design system](UI_DESIGN_SYSTEM.md), [workspace contract](UI_WORKSPACE_MODEL.md), [state model](UI_STATE_MODEL.md), [event model](UI_EVENT_MODEL.md), [performance](UI_PERFORMANCE.md), [acceptance](UI_ACCEPTANCE.md), [reference study](UI_REFERENCE_STUDY.md).

## RU
Утверждены модульная инженерная среда, структура проекта, система компонентов, три плотности и поэтапная миграция. W-01–W-16 утверждены; детали схемы и численные критерии требуют уточнения. Интерфейс управляет объектами и командами, Rust остаётся источником истины для транспорта и сеансов. UI-ARCH.01 не изменяет код приложения.

## Preview channel
[Windows Preview](WINDOWS_PREVIEW.md) enables rapid branch-level visual feedback; no installer/release or QA equivalence. UI-ARCH.01 remains documentation; preview is separate build infrastructure.

## Approved engineering input boundary
See [ADR-014](adr/014-engineering-inputs.md). Feature views depend on shared engineering components and native-control primitives; both may depend on pure domain validators. No reverse dependency or IPC from primitives. Preserve drafts separately from validated values. Existing folder migration is incremental, not wholesale.
