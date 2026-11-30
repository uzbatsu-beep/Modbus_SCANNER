# UI-ARCH.02.D.D.A — IPC & Connection Foundation

Approved 2026-11-30; [ADR-015](adr/015-unified-ipc-connection-foundation.md). Baseline `258750edab796ad84b8f72fcb9b619b86175c6e5`. No new live transport capability is claimed at checkpoint creation.

## Audit evidence / blockers

- `scanner/types.rs`: DeviceTarget carries coarse kind, endpoint, port, Unit ID, serial and serial_mode; ManualTarget duplicates it. ScanParams holds tcp_framing, udp_mbap and tls globally. No configurable connect timeout in current IPC.
- `commands/modbus_cmd.rs`: fixed TCP MBAP / UDP RTU definitions and coarse RAW size/broadcast/decode rules. `scanner/monitor.rs`: same network defaults. `scanner/engine.rs`: network configuration derived from global ScanParams; multiple coarse device-key construction sites.
- `communication/service.rs`: shared PreparedRequest already available; unit validation currently distinguishes serial kind, not RTU-over-IP. Preserve existing structured request validation and leases.
- `transport/connection.rs` and `connection/lifecycle.rs`: physical resource identity and compatibility separate; connect timeout included in compatibility. UDP accepts numeric socket address only.
- `commands/scanner.rs`: project v2 explicitly checked; targets and key links in records, history, tags require coordinated v3 cutover. `state.rs`: coarse last_tcp/last_udp settings. `ManualView.vue`: hardcoded 8N1.
- `transport/tcp.rs`: TLS handshake uses configured connect timeout separately from TCP connection establishment; worker bounds total opening by MAX_OPEN. Confirm combined timeout semantics at D.D.A.2; do not claim total opening budget yet.
- D.C validated IPv4/ASCII hostname UI fixture. IPv6 and IDN were deferred there; new contract validation initially follows that fixture, preserving old live paths until cutover. Do not silently remove previously supported endpoints at cutover.

## CF acceptance matrix
| ID | Criterion | Initial status |
|---|---|---|
| CF-01 | Seven tagged modes serialize/deserialize without information loss | NOT RUN |
| CF-02 | Reject incompatible transport fields/configuration | NOT RUN |
| CF-03 | Generated bindings match Rust | NOT RUN |
| CF-04 | Complete target propagated to discovery, register scan, Manual and Monitor | NOT RUN |
| CF-05 | No TLS/plain, RTU/MBAP silent downgrade | NOT RUN |
| CF-06 | Default ports and overrides | NOT RUN |
| CF-07 | Connect timeout reaches Connection Manager independently | NOT RUN |
| CF-08 | Response timeout excluded from resource identity | NOT RUN |
| CF-09 | Different units share compatible connection | NOT RUN |
| CF-10 | Incompatible settings rejected | NOT RUN |
| CF-11 | RAW actual wire framing, PDU/ADU size and broadcast validation | NOT RUN |
| CF-12 | Write/RAW single-shot, explicit confirmation, exclusive resource | NOT RUN |
| CF-13 | Stable Device Key distinguishes modes/access settings, no secret exposure | NOT RUN |
| CF-14 | Project v3 round-trip targets and references | NOT RUN |
| CF-15 | Unsupported old schemas rejected without alteration | NOT RUN |
| CF-16 | Scoped cancellation, ownership/release, shutdown preserved | NOT RUN |
| CF-17 | Existing regression suite and new contract/propagation tests | NOT RUN |
| CF-18 | Exact-SHA Windows-first CI, QA and Preview | NOT RUN |

## Scope
No manual Gallery matrix repeat. D.D.A automatic evidence, D.D.B/C actual working tools, D.D.D integration acceptance. Physical communication, TLS and measured timing remain separate. Keep global/local controls and existing safeguards. No official release or merge authorized by this document.

## D.D.A.1 — initial contract checkpoint (2026-11-30)
- Added Rust `communication/contract.rs`: seven tagged connection variants, existing constructor mapping, validated serial framing, endpoint, port, connect timeout and TLS path pairing; wire framing derived from actual runtime definition, unit limits and ADU sizes.
- Structured CommunicationService unit check now uses actual framing (including RTU over TCP/UDP). Scanner direct paths and RAW remain to be aligned in D.D.A.2; no full seven-mode IPC propagation claim.
- D.C EndpointInput now explicitly requires numeric IPv4 for UDP, with localized hint and frontend regression. TCP still accepts ASCII hostname. Existing live forms unchanged; IPv6 endpoint parity to be audited before full cutover.
- Added deterministic Rust tests for JSON round-trip, illegal combinations, explicit settings and Unit ID boundaries. Added frontend endpoint regression. Tests authored, not executed locally. CI on exact head pending.
- Transitional stage: existing DeviceTarget/ManualTarget and generated bindings remain unchanged to avoid partial incompatible cutover. TS derives on new connection types; generator registration/export and unified DeviceTarget are outstanding before D.D.A completion.
- D.D.A.2–4, CF-03–05/07–18 overall acceptance, project v3, identity and persistence, runtime RAW policy and live form adaptation remain open. No merge or release.
