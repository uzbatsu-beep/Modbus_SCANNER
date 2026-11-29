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

## .02.D.A — initial component acceptance (NOT RUN)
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
