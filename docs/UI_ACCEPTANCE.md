# UI acceptance / Приёмка графического интерфейса

Draft matrix for later implementation, all NOT RUN for UI-ARCH.01. Baseline source inspection only. Record exact SHA, installer hash, Windows/ WebView2 version, DPI, viewport, theme/density, expected/actual, evidence and issue. Status PASS/FAIL/BLOCKED/NOT RUN; CI is not visual or physical acceptance.

| ID | Criterion | Status |
|---|---|---|
| UI-A01 | 1024x640, 1366x768, 1920x1080; proposed DPI 100/125/150%; center usable | NOT RUN |
| UI-A02 | Resize/hide/restore panels via mouse and keyboard; corrupt preference recovery | NOT RUN |
| UI-A03 | Dark/light + Compact/Standard/Comfort, RU/EN no truncation of critical values | NOT RUN |
| UI-A04 | Manual drafts independent across tabs; no mount-triggered I/O | NOT RUN |
| UI-A05 | Stable selection under filter/sort and data delta | NOT RUN |
| UI-A06 | Active session remains visible when view hidden; scoped stop | NOT RUN |
| UI-A07 | Explicit active-tab close/dirty policy; project switch no stale events | NOT RUN |
| UI-A08 | Connection selector accurate framing/TLS, busy/conflict and no downgrade | NOT RUN |
| UI-A09 | FC/address space, signed/unsigned values, quality, last good/stale correct | NOT RUN |
| UI-A10 | Traffic list/detail/bytes correlate, filtering does not mutate capture | NOT RUN |
| UI-A11 | Trend signed zero, axes, gaps, cursor/freeze independent of acquisition | NOT RUN |
| UI-A12 | Burst/large grid benchmark, no unbounded queue or listener growth | NOT RUN |
| UI-A13 | Keyboard focus, shortcuts, accessible names, status not color-only | NOT RUN |
| UI-A14 | Required CI, frontend tests, generated bindings, Windows QA exact SHA | NOT RUN |
  
Retain [transport acceptance](CROSS_TOOL_FIELD_ACCEPTANCE.md) separately. No new release gates until reviewed. UI-ARCH.01 exit: linked docs, decision register, no functional change, normal CI; .02 and later implement relevant tests.

## W-01–W-16 and Preview additions (all NOT RUN)
| ID | Criterion |
|---|---|
| UI-A15 | Duplicate View shares existing session; New Session requires explicit start; opening/restore/eviction no I/O |
| UI-A16 | Close last active view background/stop/cancel; failed stop remains visible; Stop All scoped and reports failures |
| UI-A17 | Pinned Inspector independent of command target; tab pin/order/bulk close obey dirty and running guards |
| UI-A18 | Fifth mounted view evicts inactive LRU, drafts independent; restore tabs and read parameters, not runtime/write/raw |
| UI-A19 | Preview artifact exact SHA, checksum, visible PREVIEW title, independent config/WebView settings and no startup exchange; copy project |

See [workspace contract](UI_WORKSPACE_MODEL.md) and [preview](WINDOWS_PREVIEW.md).
## First Preview feedback — .02.A–B (NOT RUN)
UI-A20: one header, all tools reachable from left panel, restore hidden panels, no dead help/duplicate top navigation. UI-A21: RU/ENG immediate visible labels, restart persistence, no communication restart. UI-A22: both themes, three densities, Gallery validation and keyboard focus, no device requests; verify on exact Windows Preview at 1024x640 and larger. Technical labels further audited in .02.E.

## Visual acceptance evidence 2026-11-29
Maintainer screenshot series and checked V-11 checklist: language/theme/density/layout restoration and no automatic exchange reported. Preview-versus-stable isolation not tested. Gallery 65535 → FFFF, 65536/-1/abc rejected, three densities and Tab verified by user. Empty views and traffic observed; populated device/register/trend data not tested. V-10 partial: label/control wrapping and viewport-dependent columns identified. V-12 hardware regression NOT RUN. Follow-up: workspace width independent of viewport, atomic labels, active controls, RU/ENG, neutral stopped vs red fault, Preview metadata, no startup exchange. No hardware PASS claimed.

## PR #29 — Component Gallery second visual acceptance, 2026-11-29
Maintainer evidence: Windows Preview head ac2ce70901535141c01594bf1181543ddb8e150b (build run 5.1 shown in Settings; checksum, DPI and WebView2 version not supplied). Screenshot series and explicit maintainer confirmations CG-01.04/.05, CG-03.01–04, CG-04.07/.08, CG-05.01–03. Combined manual/visual assessment: CG-01 5/6, CG-02 7/7, CG-03 4/4, CG-04 8/8, CG-05 3/3; total 27 PASS, 1 FAIL (CG-01.03 danger hover). Traffic 16→16 and Events 12→12 in observed Gallery scenario, not proof of all possible paths. Address samples 0/8193/65535 and invalid 65536/-1/abc, recovery to 8193; six theme/density pairs and narrow center observed. UI-018 separately observed: finished 8/8, errors 8, found 0, green dot. User approved UI-017 and UI-018 fixes. Full Windows and physical transport acceptance remain open.

### Corrective Preview acceptance (NOT RUN)
| ID | Criterion |
|---|---|
| UI-017.R1 | Light/Dark: primary, secondary, warning and danger retain readable colors on hover, active, focus and disabled; repeat Danger reset in Gallery |
| UI-018.R1 | Completed scan with 8 errors shows amber dot and localized finished-with-errors in Scanner and StatusBar; stopped remains neutral, failed red; no final result yet remains neutral |
| UI-018.R2 | Completed scan with zero errors shows green; Pause/Resume/Stop remain available globally and locally as appropriate; no change to lifecycle |

## .02.D.A — initial component acceptance (completed 2026-11-29)
| ID | Criterion |
|---|---|
| DA-01 | Primary/secondary/warning/danger default, hover, active, keyboard focus in both themes |
| DA-02 | Disabled and loading suppress activation (mouse/keyboard), loading state readable |
| DA-03 | Native text input/select/checkbox and labeled icon button keyboard-accessible |
| DA-04 | Strict decimal draft: 0,8193,65535 valid; empty,65536,-1,abc,1.5,1e3,12abc invalid; no silent replacement; recover to valid |
| DA-05 | Both languages and all densities; narrow workspace wrapping; no clipped critical fields |
| DA-06 | Gallery no traffic/events generated by demo controls; existing global/local scan commands unchanged |
| DA-07 | Existing CI, Windows QA and exact SHA Windows Preview; record visual review separately |

No physical acceptance or release claimed. D.B–D.D criteria to be expanded in corresponding PRs.


### PR #31 — D.A acceptance evidence (2026-11-29)

Maintainer tested Windows Preview x64 v1.0.1, build 10.1, source SHA `18e0c6b7f016420d14d2d5d2be9b8922e2d8ac71`. PR merged by maintainer at `239dca6e4e1ccee2c48d8edb62c596d840cd0923`. Evidence applies to the tested Preview, not a subsequent merge build. [PR acceptance log](https://github.com/uzbatsu-beep/Modbus_SCANNER/pull/31#issuecomment-7257715241). Windows/WebView2 version, DPI, viewport and downloaded ZIP checksum not supplied.

| ID | Result | Evidence / scope |
|---|---|---|
| DA-01 | PASS | Maintainer confirmed both themes, hover/active/focus and counter actions; primary increments, secondary/warning/danger reset. |
| DA-02 | PASS 7/7 | Disabled/loading mouse and keyboard blocking, loading text, recovery and both themes. |
| DA-03 | PASS 10/10 | Native controls and keyboard; Select coverage limited to FC03/FC04 demo options. Full context-specific FC coverage in D.B. |
| DA-04 | PASS 12/12 | Valid 0/8193/65535, invalid 65536/-1/abc/empty/1.5/1e3/12abc; recovery and no silent correction. |
| DA-05 | PASS 10/10 | Six theme/density pairs, both locale switches, narrow and restored workspace. No issues reported. |
| DA-06 | PASS 3/3 (targeted) | Maintainer observed unchanged Traffic/Events counters and no scan launched by Gallery actions. Scanner command code unchanged in PR #31; global/local command runtime retest excluded, not claimed as newly tested. |
| DA-07 | PASS | CI, Windows QA and Preview successful on tested source SHA. |

CI [46269990304](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46269990304): Frontend, Governance and Windows Backend success; native Linux/macOS skipped per Windows-first policy. [Windows QA 46269990256](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46269990256) success. [Preview 46271064073](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46271064073) success; artifact `15313919576`, `modbus-scanner-v1.0.1-windows-preview-x64-18e0c6b7f016-r10-a1`.

D.A acceptance: 7/7 groups accepted within stated scope. No physical transport acceptance or official release claimed. Earlier UI-018 runtime and full Windows acceptance obligations remain separate.

### Proposed regression policy refinement

Record each completed block immediately in the PR discussion, tied to exact tested SHA/build and evidence; consolidate into this document at stage closure. Reuse confirmed results on unchanged builds; select regression tests based on impacted code when a new build changes behavior. Prefer automatic architecture checks for primitive/Gallery dependency boundaries (no communication IPC), with targeted manual isolation checks only when relevant dependencies change. This is a proposed follow-up improvement, not implemented by this documentation change. Full theme/density matrix remains appropriate for shared token/layout changes and final Windows acceptance. Do not treat unchanged counters in one scenario as universal proof of IPC isolation.

## .02.D.B — targeted acceptance (completed 2026-11-29)
| ID | Criterion |
|---|---|
| DB-01 | DEC/HEX/REF5/REF6 round-trip with 8193, 0, 65535; REF5 unrepresentable at 9999; Reference prefix follows FC; DEC 40001 differs from REF5 40001; invalid draft retained on failed switch |
| DB-02 | Context filters read/scan FC01–04, Manual write FC05/06/16, protocol fixture includes FC15 (0x0F); invalid prior selection not silently replaced; quantity limits and address overflow, no coercion |
| DB-03 | Address range 0–65535 count 65536, reversed invalid; serial Unit ID 1–247 vs MBAP 1–255; zero rejected, reversed Unit ID range invalid |
| DB-04 | HEX word/list and byte mode normalized output; reject partial tokens, odd nibble, malformed separators, item limit overflow; raw input preserved |
| DB-05 | New engineering sections readable in both languages and representative narrow layout; keyboard labels/errors accessible. No full D.A matrix repeat unless impacted |
| DB-06 | Pure validator regressions, code boundary inspection, CI/Windows QA/exact-SHA Windows Preview; targeted manual review; no live communication or physical acceptance |

Existing D.A results retained. Automated tests do not establish WebView visual behavior. No release or live request integration in D.B.


### PR #33 — D.B acceptance evidence (2026-11-29)

Maintainer tested Windows Preview x64 v1.0.1 build 12.1, source SHA `a7e6329bfc1f7888a57b637f50a0ab583ac8e037`. PR #33 merged by maintainer at `a8e2112b805c107e3086044294c374df61b28a28`. Evidence applies to the tested Preview, not a separate merge build. [PR acceptance log](https://github.com/uzbatsu-beep/Modbus_SCANNER/pull/33#issuecomment-7259429925). Exact Windows/WebView2 versions, DPI, viewport and downloaded ZIP checksum were not supplied.

| ID | Result | Evidence / scope |
|---|---|---|
| DB-01 | PASS 9/9 | DEC/HEX/REF5/REF6, FC prefix mismatch retained and rejected, boundaries, ambiguity, invalid HEX and blocked format switching. |
| DB-02 | PASS 13/13 | Four contexts, no automatic FC substitution, FC quantity limits, address overflow and dynamic revalidation without losing draft. FC15 remains offline protocol reference only. |
| DB-03 | PASS 12/12 | Unit ID policy, zero rejection, inclusive and reversed ranges, bounds; mixed DEC 8193 to HEX 0x2003 returned 3 elements. |
| DB-04 | PASS 13/13 | Word, word list and RAW byte lexical validation, normalization, invalid draft retention/recovery; 123/124 word and 513/514 byte fixtures tested. RAW cap is a demonstration limit, not a Modbus ADU limit. |
| DB-05 | PASS 6/6 | Both themes, localization, narrow layout, long HEX output and keyboard navigation; no defects reported. |
| DB-06 | PASS | Required CI, Windows QA, exact-SHA Preview and targeted manual review complete. |

CI [46280363269](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46280363269) passed (Frontend, Governance and Windows Backend; Linux/macOS intentionally skipped). [Windows QA 46280363295](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46280363295) and [Preview 46281377403](https://github.com/uzbatsu-beep/Modbus_SCANNER/actions/runs/46281377403) passed; artifact `15318452003`, `modbus-scanner-v1.0.1-windows-preview-x64-a7e6329bfc1f-r12-a1`.

D.B: 6/6 groups accepted, 53/53 manual subchecks reported PASS. No defects reported. No live Scanner/Manual integration, hardware/protocol acceptance or official release claimed. Earlier runtime and full Windows acceptance obligations remain separate.

### Maintainer feedback and proposed test scope for D.C–D.D

Maintainer questioned the continued Gallery-only testing. Gallery is an offline reference and component fixture, not evidence of working-tool integration. Retain the ADR-014 sequence: D.C communication components with targeted checks of new behavior; D.D Scanner/Manual pilot integration with practical workflows, including explicit operation/transport capability verification. Prefer automated boundary cases and prepared copyable data, avoid repeating D.A/D.B manual matrices unless impacted. No architecture change or new live capability authorized by this documentation entry.
