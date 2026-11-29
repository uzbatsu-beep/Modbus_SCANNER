# UI event model / IPC и события

Proposal 2026-11-29. Current [api gateway](../src/api/mod.ts) wraps invoke/listen, stores own bindings; scanner refreshes complete results on frequent events. No measured throughput baseline yet.

## Target
One typed gateway owns startup and teardown subscriptions. Low-rate lifecycle events use Tauri events; evaluate Tauri Channels for high-throughput ordered deltas only after measurement. Commands return acknowledgement/structured error; status follows authoritative backend lifecycle. Keep generated ts-rs types generated; regenerate and test drift on any IPC changes.
  
Proposed envelope: stream ID, project generation, session/worker generation where relevant, monotonic sequence, payload type, backend timestamp. Snapshot carries watermark; apply only deltas after watermark; duplicate ignored, gap triggers one coalesced resync. On reconnect or project switch invalidate old subscriptions; buffer bounded events during initial snapshot; overflow explicitly resyncs. Do not treat receipt order as proof of wire order. Traffic history remains bounded; visible drops/evictions and log export semantics distinct.
  
## Incremental implementation
1. Retain UnlistenFn handles; idempotent startup and rollback on partial bind failure, cleanup at app lifecycle end.
2. Single-flight refresh with trailing dirty flag and stale response guard; eliminate full snapshot per device event where typed payload supports upsert.
3. Batch UI projections by measured budget; preserve every required sample in backend, no false zero or hidden data-loss.
4. Introduce stream generations and snapshot/delta contract with Rust only where needed; compare event vs channel with offline harness.
  
Tests: bind twice, partial failure/retry, unsubscribe, events during snapshot, duplicate/out-of-order/gap, late project event, burst, error propagation and terminal state. No network session starts because a view mounts. [State](UI_STATE_MODEL.md) · [Performance](UI_PERFORMANCE.md).
