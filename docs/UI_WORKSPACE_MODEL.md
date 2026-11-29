# Workspace Manager — approved contract / Утверждённый контракт

Maintainer approved W-01–W-16 on 2026-11-29. Variant B. This is a design contract, not implemented functionality. Exact API/schema details below are initial design and may be refined without violating the approved behavior.

| ID | Approved requirement |
|---|---|
| W-01 | Independent tabs; one tab group initially |
| W-02 | Open activates existing object/tool tab; explicit Duplicate creates a separate view |
| W-03 | Close last view of active Monitor: Continue in background / Stop and close / Cancel |
| W-04 | Restore tabs and parameters; no automatic I/O |
| W-05 | Inspector follows active tab, with Pin/Unpin |
| W-06 | One active project |
| W-07 | Bounded view cache and independent drafts |
| W-08 | Session Manager, individual Stop and Stop All |
| W-09 | Duplicate View distinct from New Session |
| W-10 | Pinned Inspector cannot change active command target |
| W-11 | Initial LRU cache of four mounted workspace views including active view; tune after measurements |
| W-12 | Ready-to-execute Write/Raw payloads not restored by default; never replay or restore confirmation |
| W-13 | Sessions in Bottom Dock |
| W-14 | Reorder, pin tabs, Close Others, Close All |
| W-15 | Defer split views and floating windows |
| W-16 | Implement .05.A–G in bounded stages |

## Identity and ownership
Illustrative TypeScript; runtime binding is separate and never serialized:
```ts
type WorkspaceKind = 'scanner' | 'registers' | 'manual' | 'monitor'
  | 'diagnostics' | 'traffic' | 'profile' | 'oscilloscope';
type WorkspaceContext =
  | { type: 'project'; projectId: string }
  | { type: 'connection'; connectionId: string }
  | { type: 'device'; deviceId: string }
  | { type: 'profile'; profileId: string }
  | { type: 'monitor'; definitionId: string };
interface WorkspaceDescriptor {
  id: string; projectId: string; kind: WorkspaceKind;
  context: WorkspaceContext; title: string; pinned: boolean;
  dirty: boolean; createdAt: number; lastActivatedAt: number;
}
```
Stable descriptor and draft outlive mounted view. Runtime SessionId, operation ID, worker generation and physical lease are distinct. Default open key is project + tool + canonical context; explicit Duplicate gets a new ID and copies editable view settings without executing requests. Never duplicate unsaved mutable shared profile edits without an explicit conflict policy. Duplicate Monitor view attaches to same session; New Session is a separate explicit start-capable definition. No polling starts on open, mount, duplicate, activate or restore. Current backend singleton capability is displayed honestly until B.3.

## Lifecycle and close policy
- Switch/evict views: keep draft, detach view subscriptions/timers/DOM, do not stop backend.
- Close non-last monitor view: remove view only. Close last active monitor view: Background / Stop and close / Cancel. Background preserves discoverability in Sessions; Stop and close waits for authoritative terminal acknowledgement; on failure leave view and error visible.
- Scanner active close follows same proposed lifecycle policy; Manual in-flight read can cancel only while supported by backend. After Write/Raw TX, do not claim cancellation or retry; preserve result or uncertain outcome. Dirty edits use Save / Discard / Cancel.
- Reorder/pin: pin protects from bulk close by default (proposed detail), explicit close still allowed. Close Others/All use same dirty/active-operation guards for each eligible view; cancel never silently discards or stops an operation.
- Inspector Pin stores selected object reference; it is read context, not command target. On deletion show missing object, never retarget silently. Workspace command captures explicit context before confirmation.
- Project switch: validate new project, resolve edits and active operations, await scoped stop/resource release, advance project generation. If cleanup fails, keep existing project and show error; no stale event accepted in new project.
- Cache initial four mounted views total (active + at most three inactive), LRU eviction of inactive views. Drafts independent; validate persistence and bound cache; use measurements before changing size.
- Persist versioned preferences separately from project workspace state; restore object references, tab order/pin/active selection and non-sensitive read parameters; exclude active sessions, leases, write/raw payloads and confirmation. Invalid schema or missing reference -> recovery view, not silent retarget.

## Session Manager
Sessions tab in Bottom Dock and active count in status bar; show real backend lifecycle, operation/tool, target, requested and actual timing when available, errors and attached/background views. Reopen view attaches to existing session. Background is presentation state, not runtime state. Stop Session scoped to one session. Stop All confirms current project scope, blocks new starts while stopping, waits for each backend result, reports failures and does not falsely show stopped. Disconnect/Shutdown are separate ownership/lifecycle operations. Stop All is NOT an equipment emergency stop and sends no equipment stop command. Do not implement simulated multiple sessions as real capability.

## Staged delivery
| Stage | Scope / verification |
|---|---|
| .05.A | Registry, stable IDs, typed context; identity and invalid references |
| .05.B | TabBar, open/activate/duplicate/close, pin/reorder/bulk close |
| .05.C | Independent drafts, four-view LRU, eviction and recreation |
| .05.D | Inspector follow/pin, explicit command target |
| .05.E | Versioned persistence, restore without I/O, missing-object recovery |
| .05.F | Sessions in Bottom Dock, actual scoped stop and background attachment; requires backend B.3 |
| .05.G | Integration regressions, Windows Preview, performance and Windows visual acceptance |

See [State model](UI_STATE_MODEL.md), [Roadmap](UI_ROADMAP.md), [UI acceptance](UI_ACCEPTANCE.md). Tests: two tabs same/different object, duplicate view without new session, explicit new session, closing last view, failed stop, bulk close/pin/dirty, 5+ views eviction, restore without requests, inspector target isolation, stale events across project switch. All runtime verification remains pending implementation.
