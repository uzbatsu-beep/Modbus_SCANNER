# Workspace Manager — detailed discussion proposal / Проект для обсуждения

Status: concept accepted for discussion; behavior and schema NOT approved. No implementation in UI-ARCH.01.

## Alternatives
| Variant | Description | Tradeoff |
|---|---|---|
| A | current singleton routes + retained form drafts | simplest, cannot host several independent tools |
| B (recommended) | one tab group, typed per-object workspaces; optional split later | bounded complexity, stable contexts, incremental migration |
| C | full docking, split groups, floating windows immediately | high focus, DPI, persistence and lifecycle complexity; defer |
  
## Proposed model
```ts
type WorkspaceKind = 'scanner' | 'registers' | 'manual' | 'monitor' | 'diagnostics' | 'profiles';
interface WorkspaceDescriptor {
  id: string; kind: WorkspaceKind; projectId: string;
  connectionId?: string; deviceId?: string; sessionId?: string;
  title: string; pinned: boolean; dirty: boolean;
}
```
Illustrative UI contract, not generated IPC. Session ID is backend-issued and runtime-only; stable descriptors refer to stable project objects. Workspace descriptor, form draft, active operation, backend session, worker generation and connection are separate lifecycles. One monitor session may have several views; never create duplicate polling because a second view opens.

## Proposed interactions
Open registers from device tree -> activate existing matching object tab; Manual can duplicate explicitly for comparison; context Inspector follows active tab unless pinned. Switching tabs never starts/stops I/O. Closing a tab with no running operation removes view only. For active session close, prompt: keep running in session list / stop then close / cancel. For unsaved edits prompt save/discard/cancel. Project switch waits for authorized stop/cleanup or explicitly cancels switch; no old events accepted into new project. On restart restore descriptors and non-sensitive drafts, not leases, running sessions or raw/write execution. Missing object yields repair/close view, no automatic retarget.

## Decisions to discuss
W-01: one tab group initially or split view from first iteration?
W-02: default one tab per object/tool; explicit Duplicate for Manual?
W-03: close running monitor: keep running or require explicit stop? proposed prompt.
W-04: restore tabs and drafts on restart? never auto-transmit.
W-05: inspector follows tab or supports pinning?
W-06: single project initially or multiple projects in one process?
W-07: inactive view cache cap and eviction policy; proposed drafts persisted separately, not unlimited KeepAlive.
W-08: background session list in status/dock and explicit Stop All? scope and confirmation.
  
## Acceptance after agreement
Open two device tabs, independent draft/selection, navigate away/back without I/O; close active tab per chosen policy; active session visible when tab hidden; project generation rejects stale updates; reload restores only UI context; no unauthorized replay. Until B.3 backend supports independent sessions, show existing single-session constraint honestly. [State model](UI_STATE_MODEL.md) · [Roadmap](UI_ROADMAP.md).
