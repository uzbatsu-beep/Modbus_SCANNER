# UI-ARCH.02.D.C — communication capability audit and acceptance

2026-11-29. Source audited at main `a8e2112b805c107e3086044294c374df61b28a28`. Offline components only; no protocol, IPC, live Scanner/Manual, dependencies, release, Ruleset or generated-binding change. PR #34 remains independent; do not overwrite its D.B evidence. ADR-014 is authoritative.

## Existing backend / IPC capability

| Mode | Discovery (ScanTarget + ScanParams) | Manual read/write/raw (ManualTarget) | Register Scan / Monitor |
|---|---|---|---|
| Serial RTU | unit_id_range + mode rtu | rtu + serial params | Basic identity exists; audit before pilot |
| Serial ASCII | unit_id_range + mode ascii | ascii + serial params | Basic identity exists; audit before pilot |
| TCP MBAP | ip_range tcp + tcp_framing mbap, tls null | tcp (fixed MBAP) | Basic identity exists; audit before pilot |
| TCP RTU | ip_range tcp + tcp_framing rtu, tls null | **Blocked: fixed MBAP** | Advanced framing identity not carried |
| TCP TLS | ip_range tcp + tcp_framing mbap, tls set | **Blocked: no TLS field** | Advanced TLS identity not carried |
| UDP MBAP | ip_range udp + udp_mbap true | **Blocked: fixed RTU ADU** | Advanced framing identity not carried |
| UDP RTU | ip_range udp + udp_mbap false | udp (fixed RTU) | Basic identity exists; audit before pilot |

Representable is not physically tested, and does not imply authorization. DeviceTarget lacks typed network framing/TLS identity; audit register/monitor routing and preserve current behavior. Scanner engine uses shared NetworkProtocol; Manual definition hardcodes TCP MBAP/UDP RTU. Both currently pass default TCP connect timeout 2000 ms; neither ScanParams nor ManualTiming exposes a connect timeout. D.D must either extend authoritative IPC with generated bindings or keep unsupported options explicitly blocked/fixed. No silent fallback. No claim of complete seven-mode live integration.

Sources: [configuration](../src-tauri/src/communication/configuration.rs), [engine](../src-tauri/src/scanner/engine.rs), [Manual commands](../src-tauri/src/commands/modbus_cmd.rs), [ScanParams](../src/types/generated/ScanParams.ts), former ManualTarget (historical D.C baseline; replaced by DeviceTarget in D.D.A.2b), [ManualTiming](../src/types/generated/ManualTiming.ts), [DeviceTarget](../src/types/generated/DeviceTarget.ts), [IP strategy](../src-tauri/src/scanner/strategies.rs), [TLS](../src-tauri/src/transport/tls.rs).

## Draft policies / implementation decisions
- Mode-specific raw drafts; explicit port override toggle retains inactive raw draft; default 502 or 802 TLS. No DNS resolution, COM enumeration, open/connect, scan, IPC or key/cert reading. Mode switch does not rewrite settings.
- Windows fixture serial COM positive number; positive u32 baud, RTU 8 / ASCII 7 or 8, none/even/odd, 1/2 stops. Conservative framing choices rather than exposing every backend serial option. OS/driver support and physical framing acceptance separate.
- IPv4 strict dotted decimal (no leading zeros), ASCII hostname, no embedded port, URL or IPv6. IPv6/IDN validation deferred, live tools unchanged.
- IPv4 single/range/CIDR /16–/32; max 65536 inclusive addresses; CIDR host bits normalized only in separate output; reversed range rejected rather than backend's automatic reorder. No array expansion. Count is mathematical scope, not reachable devices or permission. Existing allowlist/exclusions unchanged.
- TCP connect 1–20000 ms (backend MAX_OPEN 20 s), response 50–10000 ms, read retries 0–5, request gap 0–1000 ms; connect hidden for UDP/serial. Writes and RAW remain single-shot; no live timing application. TLS paths both set or both empty; Rust validates certificate/trust.
- Unit policy MBAP 1–255; RTU framing 1–247 per D.B fixture. Preserve broadcast restrictions; D.D audit per actual operation.
- D.C manual scope deliberately shortened; no repeated full D.A/D.B matrix. Prepared data for boundaries if needed. No architecture-level static import guard yet; pure modules and offline code review plus existing CI.

## Targeted acceptance (completed 2026-11-30)
| ID | Criterion |
|---|---|
| DC-01 | Switch all seven modes; per-mode raw drafts retained (including invalid values); port default 502/802, explicit override retained; TLS only MBAP; capability labels distinguish blocked Manual paths |
| DC-02 | Serial RTU 8 and ASCII 7/8; COM/baud errors; parity and stop bits preserved across switching; TLS path pair validation |
| DC-03 | IPv4/hostname/port validation; single, range, CIDR /24, /16, /32; reject reversed/oversized/malformed; raw draft retained; count and normalized scope visible |
| DC-04 | Separate TCP connect and response values; hide connect for UDP/serial; range validation; read retries and single-shot write/raw policy |
| DC-05 | Targeted new UI review RU/EN and representative theme/narrow layout; no D.A/D.B repetition. CI + Windows QA + exact-SHA Preview; log evidence and limitations separately |

No hardware acceptance. No actual packet, certificate, port or connection test in Gallery. D.D practical tool integration remains next.

## PR #35 — D.C acceptance evidence (2026-11-30)

Maintainer tested Windows Preview x64 v1.0.1 Build 15.1, source SHA `7feda816ec0342341bdc3d55fe3137279db9f91b`, artifact `15322890455`. PR #35 merged at `37fa4e706aec57762e10cff127e028c718c93da9`. Evidence applies to the Preview SHA, not a separately tested merge build. [Acceptance log](https://github.com/uzbatsu-beep/Modbus_SCANNER/pull/35#issuecomment-7268774702).

| ID | Result | Evidence |
|---|---|---|
| DC-01 | PASS 8/8 | Seven modes, conditional fields, independent drafts, default ports, override and invalid-draft retention/recovery, Discovery/Manual capability indicators. |
| DC-02 | PASS 8/8 | RTU/ASCII data bits, parity, stop bits, framing retention, COM/baud validation, empty/paired TLS paths and rejection of one-sided paths. |
| DC-03 | PASS 10/10 | IPv4/hostname/port syntax and limits, single IP, inclusive cross-octet range, reversed/oversized range rejection, CIDR and invalid-draft recovery. |
| DC-04 | PASS 8/8 | Separate connect/response timing, boundary and lexical validation, mode-specific retention, single-shot Write/RAW policy indication. |
| DC-05 | PASS 4/4 | Light/dark themes, RU/EN, narrow TLS layout and keyboard navigation; automated checks also passed. |

CI [46291748474](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46291748474): Frontend, Governance and Windows Backend PASS; Linux/macOS intentionally skipped under Windows-first policy. [Windows QA 46291748556](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46291748556) and [Preview 46291748531](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46291748531) PASS on tested SHA.

**D.C: 5/5 groups complete, 38/38 maintainer-reported manual subchecks PASS, no defects reported.** Exact Windows/WebView2 versions, DPI, viewport dimensions and downloaded ZIP checksum not supplied. No physical transport, DNS, certificate loading/authentication, timing measurement, on-wire retries, actual live IPC mapping or official release acceptance claimed. Existing unresolved UI/runtime and communication obligations remain separate.

## Next stage — D.D (proposal; approval required)

Move primary manual acceptance to working Scanner and Manual tools. First audit actual Rust/IPC identity, timing, persistence and cross-tool handoff; then agree a bounded D.D.A foundation before implementation. Advanced framing/TLS and configurable connect timing must either be mapped authoritatively or explicitly blocked, never silently downgraded. Preserve read-only scanning/monitoring, single-shot confirmed Write/RAW, cancellation, resource ownership and global/local active-operation controls. No repeat of D.A–D.C matrices unless impacted. No implementation or architecture approval implied by this evidence entry.
