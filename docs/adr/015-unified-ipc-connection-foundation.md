# ADR-015 — Unified IPC & Connection Foundation

Status: accepted by maintainer 2026-11-30. UI-ARCH.02.D.D.A. Approval is not implementation or acceptance evidence.
Source baseline: `258750edab796ad84b8f72fcb9b619b86175c6e5`. D.C acceptance recorded by PR #36. Related: [ADR-011](011-unified-communication-service.md), [ADR-014](014-engineering-inputs.md), [C.3 contract](../CROSS_TOOL_INTEGRATION.md).

## Accepted decisions

| ID | Decision |
|---|---|
| CFD-01 | Variant B: one typed IPC contract; retain existing CommunicationService, ConnectionManager and transport implementation |
| CFD-02 | Rust tagged enum representing seven modes, Rust authoritative and generated TypeScript bindings |
| CFD-03 | One DeviceTarget shared by Manual, Scanner, Register Scan and Monitor; eliminate duplicate ManualTarget at cutover |
| CFD-04 | Connect timeout belongs to TCP connection configuration; response timeout belongs to operation; default connect 2000 ms |
| CFD-05 | Preserve C.3 ownership, compatible leases, scheduler, cancellation, lifecycle and diagnostics |
| CFD-06 | New device key distinguishes protocol and access configuration; resource identity, compatibility and device identity separate |
| CFD-07 | Project schema v3; reject unsupported older versions explicitly without altering source files; no v2 migration |
| CFD-08 | Independent settings for all seven modes; preserve unrelated UI settings |
| CFD-09 | UDP numeric IP only; align UI and Rust; no UDP DNS resolution |
| CFD-10 | MBAP unit 1–255, RTU/ASCII framing unit 1–247 including RTU over TCP/UDP; reject broadcast |
| CFD-11 | RAW supports all seven modes, PDU and full ADU; explicit confirmation, exclusive resource ownership, zero automatic retries |
| CFD-12 | Defer FC15 structured Manual write expansion to separate stage |
| CFD-13 | D.D.A.1–4 in one bounded PR with separate commits |
| CFD-14 | CF-01–18 automatic checks, Windows-first CI/QA/Preview; practical acceptance in D.D.B/C; no full Gallery repeat |

Maintainer addition: proceed systematically toward a maximally functional application without distractions from secondary factors. No new dependencies, connection catalog, scheduler rewrite, release promotion, Ruleset changes or broad UI redesign in D.D.A. No merge before review.

## Architecture contract

- One typed connection configuration with serial RTU/ASCII (actual serial settings), TCP MBAP/RTU/TLS (endpoint + connect timeout, TLS parameters only in TLS), UDP MBAP/RTU (numeric IP + port). Default ports 502/802 only when unspecified. Reuse existing configuration constructors rather than duplicate protocol execution. Invalid fields or conflicting mode combinations rejected; no silent fallback or clamping.
- Connection configuration is separate from device Unit ID, response timeout, read retries, function and request payload. Request gap remains operation-specific. Preserve distinct defaults of existing tools. Validate connect 1–20000 ms, response 50–10000 ms, read retries 0–5, scanner gap 0–1000 ms at applicable IPC boundary.
- Preserve physical resource key and compatibility checks: same COM or TCP/UDP endpoint cannot acquire conflicting settings; Unit ID and response timeout do not split workers. Device identity includes mode and access identity, excludes request timing and secret material. Define exact stable key encoding and TLS access identity during D.D.A.3; do not disclose key paths or contents in identifiers, logs or exports.
- Discoveries, register scans, records, watches and project history retain exact protocol and access parameters. No reconstruction from mutable global ScanParams for a known target. Maintain scan allowlist/exclusions and quiet gate.
- Preserve C.3 WRR 3:2:1, queue 128/reserve 8 Manual, independent Stop, reset-to-TX admission, bounded discovery, centralized shutdown, separate RTT and queue wait, current Monitor scheduler. Structured write confirmation and single-shot RAW unchanged. Existing C.3/C.4/B.3/B.4 obligations remain separate until evidenced.
- RAW full ADU may be intentionally malformed, but bounds and broadcast checks follow actual wire framing: RTU 256, ASCII 513, MBAP 260; PDU 253. Do not silently normalize malformed ADU. Preserve exclusive lease and no automatic replay.
- Project v3 includes complete targets in live results and snapshots. Reject unsupported schema before mutating state or files. Preserve tags/register spaces and consistent identity. Decide exact configuration persistence and TLS identity encoding before v3 cutover. No storing key content.
- Keep TS drafts separate from validated IPC values; regenerate with existing Rust generator, do not manually edit generated files. No auto-connect on editing or restoring state.

## Staged implementation (single PR)
1. D.D.A.1: typed contract and validation, mapping to current constructors, serialization checks; generated bindings before active IPC cutover.
2. D.D.A.2: propagate through all Rust callers and actual framing, timing, unit policy, RAW; minimal frontend adapters only.
3. D.D.A.3: stable device/access identity, project v3, independent mode settings, cross-tool propagation and persistence.
4. D.D.A.4: deterministic end-to-end contract/regression checks, generated binding drift, docs and Windows checks. D.D.B Scanner and D.D.C Manual remain working-form integration.

See [acceptance criteria and implementation evidence](../UI_CONNECTION_FOUNDATION.md). No claim that approval or an intermediate commit completes D.D.A.
