# UI state model / Модель состояния

Proposed details, 2026-11-29. Backend remains authoritative for discovered values, connection ownership, actual timing, session state and quality. UI owns presentation, drafts, selection and preferences. Avoid a single giant store and avoid replicating transport logic.

| State | Authority | Scope / persistence |
|---|---|---|
| Project definitions | validated Rust project API | project, versioned file |
| Connection definitions | backend | project, stable ID |
| Runtime worker/session | Rust | runtime only, generation/session ID |
| Device observations | Rust snapshot/delta | bounded UI projection, keyed by ID |
| Registers/tags | Rust canonical register identity | project definition plus runtime samples |
| Manual draft | feature workspace | workspace ID; read parameters/non-sensitive draft only; no ready Write/Raw payload or confirmation |
| UI active selection | workspace store | stable ID, not array index |
| Theme/density/layout | settings store | local versioned preferences |

Use normalized keyed entities and stable ordered IDs where useful; derived filter/sort projections do not mutate entities. Keep user drafts independent of live values. On refresh, apply by generation/revision; ignore obsolete responses. Do not reset selection merely because an object is filtered out; deleted object yields explicit fallback. Domain identity must include framing/TLS where relevant; no reliance on JSON.stringify ordering for identity. Preserve FC/address space and raw words. No ad hoc decoding in components.
  
## Command model
Typed command ID, context, arguments, canExecute, execute, structured result. Context snapshot captured before asynchronous confirmation/dispatch; revalidate backend target and permissions. No write through generic global selected device. Commands can be exposed via menus, toolbar, keyboard and context menus without duplicate business logic. Busy state scoped to operation, not whole app.
  
## Regression
Out-of-order snapshot, selection after reorder/filter, invalid/missing object, switch project with queued response, two draft states, duplicate command and failed persistence. Restore project references only after validation. [Events](UI_EVENT_MODEL.md) · [Workspace](UI_WORKSPACE_MODEL.md).

## Approved workspace refinements
W-01–W-16: separate descriptor, draft, runtime binding and mounted view (initial LRU four total); duplicate view does not start a session. Pinned Inspector never determines command target. Persist versioned project workspace state separately from runtime; restore without I/O. Stop All scoped to current project; report authoritative terminal outcomes. [Approved contract](UI_WORKSPACE_MODEL.md).
