# UI-ARCH.02.D.D.A — IPC & Connection Foundation

Approved 2026-11-30; [ADR-015](adr/015-unified-ipc-connection-foundation.md). Baseline `258750edab796ad84b8f72fcb9b619b86175c6e5`. No new live transport capability is claimed at checkpoint creation.

## Historical audit evidence / blockers at D.D.A start

- `scanner/types.rs`: DeviceTarget carries coarse kind, endpoint, port, Unit ID, serial and serial_mode; ManualTarget duplicates it. ScanParams holds tcp_framing, udp_mbap and tls globally. No configurable connect timeout in current IPC.
- `commands/modbus_cmd.rs`: fixed TCP MBAP / UDP RTU definitions and coarse RAW size/broadcast/decode rules. `scanner/monitor.rs`: same network defaults. `scanner/engine.rs`: network configuration derived from global ScanParams; multiple coarse device-key construction sites.
- `communication/service.rs`: shared PreparedRequest already available; unit validation currently distinguishes serial kind, not RTU-over-IP. Preserve existing structured request validation and leases.
- `transport/connection.rs` and `connection/lifecycle.rs`: physical resource identity and compatibility separate; connect timeout included in compatibility. UDP accepts numeric socket address only.
- `commands/scanner.rs`: project v2 explicitly checked; targets and key links in records, history, tags require coordinated v3 cutover. `state.rs`: coarse last_tcp/last_udp settings. `ManualView.vue`: hardcoded 8N1.
- `transport/tcp.rs`: TLS handshake uses configured connect timeout separately from TCP connection establishment; worker bounds total opening by MAX_OPEN. Confirm combined timeout semantics at D.D.A.2; do not claim total opening budget yet.
- D.C validated IPv4/ASCII hostname UI fixture. IPv6 and IDN were deferred there; new contract validation initially follows that fixture, preserving old live paths until cutover. Do not silently remove previously supported endpoints at cutover.

## CF acceptance matrix (initial baseline; closure still open)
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

## D.D.A.1 — verification and branch transition (2026-11-30)
PR #37 checkpoint `54868cb95786df962008ea26ae706a638ef5ad29`: CI [46369404718](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46369404718), Windows QA [46369404723](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46369404723), Preview [46369404715](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46369404715) and [46370405808](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46370405808) all PASS. Frontend, Governance, Windows Backend PASS; Linux/macOS intentionally skipped. PR #37 already merged before continuation; main `cc516d872d25b1f86c7761f7aa03fb1a75d158a7`. Continue on follow-up PR rather than rewriting merged history. CFD-13 implementation sequence retained, PR boundary changed. No overall CF acceptance claimed.

## D.D.A.2a — wire encoding and unit policy (2026-11-30)
- Shared WireFormat PDU encoder used by Scanner/CommunicationService and legacy Manual. RAW preparation derives actual framing from connection definition, preserves full ADU bytes, checks bounds and recognizable embedded unit (including reserved RTU addresses), generates fresh MBAP transaction ID for PDU mode. Intentional malformed frames with unrecognizable unit remain allowed; no protocol repair. Existing confirmations, temporary worker isolation, single-shot policy and scheduler unchanged.
- Scanner discovery uses 1/255 only for MBAP; RTU-framed network modes use 1. Fixed targets and dispatch validate actual framing Unit ID. Added regression tests for raw encoding/bounds and scan strategy unit policy.
- Legacy four-mode Manual IPC, separate response parsers, global scan framing and old target remain. D.D.A.2b must propagate typed targets, actual response parsing and complete generated bindings; RAW idle-cache retirement, exact opening timeout semantics, project v3, identity and persisted settings remain open. No claim of seven-mode live Manual, hardware acceptance or CF completion.
- Tests authored; local compilation not executed. Await exact-head Windows-first gates. No dependency, release or Ruleset changes.

## D.D.A.2b — unified target cutover (2026-11-30)
Previous PR #38 HEAD `05e76a488e36b790162b7d89987b94591f13b40e`: Windows CI [46379517532](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46379517532), QA [46379517498](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46379517498), Preview [46379517590](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46379517590) PASS. PR #38 was already merged during continuation; main `cd8239bb268f501fecc46486a68587f902026d9e`. Follow-up PR starts from that merge; keep D.D.A.2b bounded to requested contract.
- Single DeviceTarget stores tagged ConnectionConfig and Unit ID. Manual requests use it directly. IP discovery resolves the range's mode once and passes complete per-device targets; fixed target Scanner and Monitor use target definition rather than mutable global scan framing. WireFormat decoder verifies response FC, unit and MBAP transaction ID. Legacy discovery-wide controls still select IP-range mode and use default 2000 ms connect timeout until form integration.
- Project schema boundary becomes v3 now because target JSON changes; stored targets and old schema rejection validated. Device key and independent persisted mode settings remain D.D.A.3. Existing v2 project files are not rewritten.
- Rust generator exports ConnectionConfig and NetworkEndpoint and removes obsolete ManualTarget. Generated snapshot must come from ts-rs via existing Windows CI; no local Cargo available. No required gate bypass. Frontend consumer migration and exact-head tests are required before review.
- No hardware or final CF acceptance claimed. RAW idle-cache retirement, exact opening timeout semantics, stable device identity, persisted settings and D.D.A.4 still open.

- PR #39 initial CI Frontend workbench test detected an obsolete impossible fixture (`tcp` with `serial_mode=ascii`); replaced with explicit TCP RTU, keeping the three-group assertion. Added exact TLS discovery → fixed scan regression against conflicting global defaults and all-seven-mode DeviceTarget serialization coverage. Initial Windows generator result pending; no acceptance claimed.

- Initial Windows cargo check caught old DeviceTarget field access in metrics (`E0615`); migrated metrics and measurement test fixtures to the canonical API. Re-run required; generated binding output is still pending.

- Windows CI 46383120294: cargo check PASS; frontend workbench 19/19 PASS. The real ts-rs generation revealed that combining `deny_unknown_fields` with the serde tag and rename attributes caused the generated enum to lose its `mode` discriminator. Separate serde attributes; retain strict deserialization. Imported all other generated file changes directly from the CI diff, including removal of ManualTarget; regenerate ConnectionConfig with the corrected attributes and re-run gates. API and data-model documentation updated. No CF-03 PASS until exact-SHA drift check passes.

- Windows CI 46383574263: cargo check PASS; the real generator now emits the required internally tagged seven-mode ConnectionConfig. Imported its exact output from job 141728266607 (the drift gate intentionally failed until this file was checked in). Fixed two stale Markdown links to the removed ManualTarget binding; preserve historical D.C evidence. All placeholders removed. Final exact-head CI/QA/Preview pending; no merge or physical acceptance claimed.

### D.D.A.2b — final consumer correction (2026-11-30)
- PR #39 HEAD `10192de3dfd019e680104bc75ebdb3a481d8563f`: [CI 46384020438](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46384020438) Windows backend PASS (cargo check, generated IPC drift check, 181/181 tests, 16/16 protocol smoke); Governance PASS; frontend register identity 3/3, measurement 3/3, workbench 19/19 PASS. Frontend typecheck FAIL with TS2339 at StatusBar.vue:62 (removed DeviceTarget.kind and DeviceTarget.endpoint). [Windows QA 46384020435](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46384020435) and [Windows Preview 46384020683](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46384020683) failed for the same frontend errors.
- Correct StatusBar to use existing canonical targetMode and targetEndpoint projections, preserving Unit ID and status layout. No change to Rust, generated bindings, dependencies, protocol behavior or CI gates. Re-run all existing checks on corrected HEAD before approval. No hardware acceptance or merge.

## D.D.A.3 — identity and persistence (2026-11-30)
PR #39 merged at `096fe7d78dbb2dccf42426314238267cdbefbf57`, exact head `50eb74c51ead417acd16804c37fd019d8bde8b7f`: [CI 46406876262](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46406876262), [QA 46406876090](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46406876090), [Preview 46406876120](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46406876120) PASS. D.D.A.2b implementation gate complete; physical tests remain separate.
- Device identity: `dev3:<mode>:<sha256 access tuple>:<unit>`. Access tuple includes mode, normalized endpoint/effective port, serial baud/bits/parity/stops or configured TLS certificate/key path pair; excludes connect/response timing and retries. No key file reads, no DNS, no path literals in device key. SHA-256 is deterministic identification, not encryption; changes to certificate contents at the same path do not change configured access identity. Use already locked sha2 0.10.9 as direct dependency (no new resolved packages). Resource keys and lease compatibility remain independent and unchanged.
- Scanner discovery, failed probe reporting, register-map insertion, Monitor register-span validation use one DeviceTarget key. UI grouping uses access prefix; inspector uses canonical raw watch or tag references. CSV/XML transport labels and metrics report mode, not coarse kind. JSON project stores configured target paths for restoration; private-key contents are never read for identity.
- Project v3 validates exact key/target pairs and duplicate keys in every current/historical snapshot before mutation or write. v1/v2 and provisional v3 containing old record keys rejected; old files unchanged. Tags for currently absent devices remain unresolved, never rebound to an ambiguous old key. No migration or deletion of old tags.
- Config retains existing filename, preferences, tags and profiles; adds separate Scanner/Manual last-used ModeSettings vectors with one entry per mode. Rust validates target, timing bounds and uniqueness. Empty defaults on old config. TS store replaces only selected mode. Serial Auto guesses are not stored as known settings. Legacy forms remain limited to their existing controls; full seven-mode editor restoration is D.D.B/C.
- Regression cases: identity across seven modes, explicit/default port, hostname case, timing independence, serial framing, TLS path identity, v3 history mismatch and duplicate detection, config round-trip and independent mode settings. Windows CI/QA/Preview and generated snapshots pending. No hardware claim, no merge.

- Wired mode snapshots into existing Scanner start and Manual request actions; restore visible connection fields from the corresponding saved mode without connecting automatically. Manual preserves read retries separately from single-shot write/RAW and captures the request before persisting. Scanner IP range saves normalized starting IP only (not scope history); serial sweep is not guessed. Legacy Scanner's global operation controls remain global until D.D.B; full seven-mode editor integration is still D.D.B/C. Inspector compares frozen access settings without request timing. No additional UI features.

- Initial PR #40 CI [46412785109](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46412785109): Windows cargo check PASS, frontend register identity 3/3, measurement 3/3, workbench 21/21 PASS, Governance PASS; frontend typecheck and binding drift failed only on pending generated files. Imported exact ts-rs output for Config, ModeSettings and index from Windows job 141827696487. No placeholders remain. Re-run exact-head Windows gates before acceptance.

## D.D.A.4 — scope and field evidence (2026-12-02)

Maintainer approved adding FT-01–FT-03 to the single Foundation Closure PR. Baseline `d48ab5e393cfa4c67ea13080cbdeb4631656c85b` (PR #40 merged; CI 46413229499, QA 46413229745 and Preview 46413229481 PASS on PR head d8a5065a9671b8760e67cf495aa1197ce80853cc). No physical acceptance of that SHA claimed.

Field screenshots dated 2026-12-01 (exact Preview SHA/build not established; displayed legacy device key): TCP MBAP 192.168.0.168:502 Unit 1 FC03 OK 40.2 ms; FC01/02/04 exception 01; Unit 255 all four primary probes exception 0B. Endpoint classification valid Modbus, 1 OK/7 exceptions, 8 primary probes in 2.8 s. Traffic 16 frames/transactions shown, including 8 FC43/MEI14 attempts returning exception 0B. Register scan FC03 addresses 12288–12300 inclusive, 13 values in one request, UI incorrectly 1/14 (7%) finished. Monitor FC03 0x3006: 18/18 successful, RTT avg/P95 37.80/46.25 ms, current 555, min/max 551/555. Evidence from screenshots, not a new test on the current PR.

| ID | Approved correction | Evidence status |
|---|---|---|
| FT-01 | Gateway exceptions 0A/0B remain valid endpoint evidence, but do not create a downstream DeviceRecord; other valid exceptions remain limited-response evidence. | Implementation + loopback test added, pending CI |
| FT-02 | FC43 only after positive data response, once per canonical device per scan, including concurrent probes; no FC43 for gateway-only responses. | Implementation + loopback test added, pending CI |
| FT-03 | Adaptive progress uses unique resolved addresses (readable or conclusive singleton EXC02), not estimated requests; abort and unresolved timeouts must not claim 100%. Event/poll counts share source. | Implementation + loopback success/abort tests added, pending CI |

FT-04 (preserve Discovery results when reading register map): D.D.B. FT-05 (trend scale), FT-06 (AVG display precision): Monitor integration. No additional PR for these observations. Complete foundation closure still requires RAW exclusive idle-cache retirement, unified TCP/TLS opening budget, strict timing validation, typed IP range contract, and CF-01–18 evidence. This initial commit is not closure or merge authorization.

### D.D.A.4 — FT-02 regression fixture alignment (2026-12-02)
- Initial HEAD `3400e5c3a21036decffc642a84f6111b6b966203`: Windows Preview [46801955574](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46801955574) PASS; Frontend and Governance PASS; CI [46801955636](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46801955636) and Windows QA [46801955599](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46801955599) each report 187 passed / 1 failed. New FT-01–03 tests passed. Both failing jobs report the same legacy Quiet Mode fixture expecting four exchanges (two discovery + two FC43), now incompatible with approved FT-02 (one FC43 per confirmed device). The server expected an extra MBAP request after scan completion and reported UnexpectedEof.
- Update only that fixture to require exactly three exchanges, with one each of FC03, FC04 and FC43, preserving the original inter-request timing assertions. Existing dedicated Quiet Mode retry test and connection pacing test remain unchanged. Production rate limiter and FC43 logic unchanged. No skipped tests or gate relaxation. Exact-head rerun required. Original D.D.A.4 closure items remain open; no merge.

## D.D.B Scanner integration — approved 2026-12-02
PR #41 merged at `aa242c905b193d86c2a6322b1422f70ba456c179`; exact head 516fb513bdec330f4c7a04b61c55ffdf0db8b490 CI 46807367661, Windows QA 46807367669 and Preview 46814169829 PASS. FT-01–03 passed automatic tests, physical retest pending. Original closure not complete; maintainer approved moving typed Scanner range, TCP/TLS connect budget and Scanner validation to PR #42, RAW/Manual obligations to PR #43. CF closure remains open.
- Added typed NetworkRange with exact ConnectionConfig and inclusive IPv4/Unit ranges. Legacy IpRange remains for existing CLI/REST consumers; new UI must not rely on global framing. Strict timing, serial range/sweep, register block/plan and ascending IP validation before acquiring resources. Preserve allowlist/exclusions and Quiet Mode.
- TCP socket connect and TLS handshake share one absolute deadline (no duplicated timeout). FT-04 accumulated canonical DeviceRecord data; per-run IP classifications, request statistics and found count reset. Explicit clear remains separate. Added targeted typed range and accumulation regressions. All tests pending execution on new head.

- Single Scanner workspace uses existing TransportEditor, EndpointInput, SerialConfigEditor, IpRangeInput, TimingEditor, UnitIdRangeInput, AddressRangeInput, FunctionCodeSelect and primitives. Discovery uses NetworkRange; Register Scan uses DeviceTarget and optionally the selected device; Auto preserves existing sweep engine and explicit baud/parity candidates. Legacy flags hidden in live UI. Explicit read-only Serial diagnostic retained. Local/global Stop/Pause/Resume preserved. Save successful starts to independent mode entries, including optional discovery scope (legacy config defaults to null). Restore normalized ranges and mode timing, no auto-connect. Serial Auto guesses are not persisted. New generated ScanTarget/ModeSettings output must be committed from ts-rs before review. No local Cargo available.

### SI verification checkpoint
Initial Backend CI 46817265503: Frontend and Governance PASS, cargo check E0382 (progress read after drop(engine)). Preserve deliberate connection cleanup: clone only run-local seen-device counter before dropping EngineParams and pass that to terminal progress; no extended transport lease. Added offline draft/IPC regression tests and persisted scope validation. New exact-head results and actual generated files still pending.

| ID | Planned verification | Evidence status |
|---|---|---|
| SI-01 | Seven-mode editor and exact IPC | PASS 6/6 manual |
| SI-02 | Independent modes and discovery scope restoration | PARTIAL PASS 5/5 drafts; restart pending |
| SI-03 | COM enumeration and serial framing | PASS 7/7 manual |
| SI-04 | Single IP/range/CIDR and scope validation | NOT RUN (manual) |
| SI-05 | Strict timing, common TCP/TLS deadline | NOT RUN (manual) |
| SI-06 | Unit ranges and framing boundaries | NOT RUN (manual) |
| SI-07 | Serial Auto | NOT RUN (manual) |
| SI-08 | Register map DEC/HEX/Reference | NOT RUN (manual) |
| SI-09 | FT-01–03 exact-build physical retest | NOT RUN (physical) |
| SI-10 | FT-04 accumulated records, current-run statistics | NOT RUN (manual) |
| SI-11 | Pause/Resume/Stop and leases | NOT RUN (manual) |
| SI-12 | Exact-head Windows CI/QA/Preview | PASS (automated) |

- CI 46817916838: Windows cargo check PASS; Frontend register identity 3/3, measurement 3/3, workbench 23/23 PASS, Governance PASS. Both drift and frontend typecheck failed because committed generated ScanTarget/ModeSettings were still old. Imported exact ts-rs output from job 143244089735; no manual editing of generated files. Also completed FT-04 latest-probe failure updates without discarding historical device/register data; Serial Auto now explicitly supports framing/stop-bit candidates per serial mode, not just parity and baud. Added loopback unreachable-device and TLS stall regressions. Local credential file I/O occurs before the shared network connection deadline. Final exact-head CI/QA/Preview pending.

### Current acceptance evidence — 2026-12-05
## D.D.B Windows acceptance — Build 37.1
PR #42 merged at `238112d3010595a88924c34830d0b2c46e0a3953`; Preview source `3f56f7f31bfa9bd2f521a07dd64e6caacda9b97b` has identical Git tree `ee526a7d2dcc62298894066cbcb1c42a142e4a10`. [Windows Preview Build 37.1 ZIP](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46827851016/artifacts/15579095565) (artifact 15579095565, 7,334,628 bytes, not expired at verification). [CI](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46818293403) and [Windows QA](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46818293490) PASS; Windows Rust 192/192, protocol smoke 22/22. Generated bindings gate PASS. Native Linux/macOS intentionally skipped. SI-01 manual acceptance PASS 6/6; SI-02 draft independence PASS 5/5 (restart persistence pending); SI-03 manual acceptance PASS 7/7; SI-04–11 NOT RUN; SI-12 automated Windows gates PASS for source SHA. No hardware claim. Initial acceptance block SI-01: launch, three modes, seven transports in Discovery/Register, serial-only choices in Serial Auto, conditional controls and no duplicate legacy framing selectors. Subsequent acceptance blocks to be recorded from maintainer evidence. 

| Acceptance group | Status | Evidence |
|---|---|---|
| SI-01 | PASS 6/6 | Maintainer confirmed Build 37.1 launch, three Scanner modes, all seven transport choices in Discovery and Register Scanner, serial-only RTU/ASCII in Serial Auto, correct conditional fields and absence of duplicate framing/TLS controls. No remarks. No physical communication claimed. |
| SI-02 | PARTIAL PASS — 5/5 draft checks | Maintainer confirmed independent TCP MBAP, UDP RTU and TCP TLS IP/port/Unit ID range/timing drafts, no cross-mode mutation, invalid port 65536 retained and corrected to 1502. No remarks. Persistence after application restart not tested. |
| SI-03 | PASS 7/7 | Maintainer confirmed COM enumeration refresh and actual list selection, manual COM syntax, baud validation, RTU 8 / ASCII 7–8 data bits, independent parity/stop bits, and recovery after invalid input. No remarks. Physical serial exchange not tested. |
| SI-12 | PASS | Exact-source Windows CI, QA, Preview and identical merged tree. |

Next: SI-04 IPv4 scope and CIDR validation, normalized inclusive ranges and port override. SI-02 restart persistence remains to be verified after accepted scan starts.

See [audit findings](AUDIT_2026-12-05.md). Historical pending statements above refer to their original checkpoints, not current CI. No CF closure claim.
