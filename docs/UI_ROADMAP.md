# Intermediate UI roadmap / Промежуточная дорожная карта UI

Revision 2026-11-29. Approved to maintain a separate UI roadmap. Sequence below is the planning proposal, not authorization for every implementation or a replacement for [ROADMAP](ROADMAP.md). UI-ARCH IDs are stable; PR numbers are allocated by GitHub. Original PR #26–43 numbers remain indicative scope labels.

| ID | Scope | Dependency / exit gate |
|---|---|---|
| UI-ARCH.01 | Architecture & reference study | Approved direction captured, W-01–W-16 recorded, docs checked |
| UI-ARCH.02 | Tokens and primitive library | .01; existing screens retain theme/keyboard behavior; density tests |
| UI-ARCH.03 | Command dispatcher and context | .02; explicit typed target, command enablement, confirmation and error path |
| UI-ARCH.04 | Domain state and event gateway | .01/.03; sequence, resync, subscription cleanup and burst tests |
| UI-ARCH.05 | Workspace Manager | approved [contract](UI_WORKSPACE_MODEL.md), .05.A–G; .03/.04; independent drafts; no fictitious backend sessions |
| UI-ARCH.06 | Connection Manager UI | .03/.04 and backend connection API/typed framing/TLS; aligns with 17.C |
| UI-ARCH.07 | Project Explorer | .05/.06 and approved schema; real object IDs and discovery promotion |
| UI-ARCH.08 | Engineering DataGrid | .02/.04; measured virtualization; stable selection, sort/filter/copy |
| UI-ARCH.09 | Monitor and Diagnostics workspaces | .05/.06/.08 and B.3/B.4; independent scoped sessions and correlated traffic |
| UI-ARCH.10 | Trends & Oscilloscope | .09; signed axis, quality gaps, timestamps, freeze, bounded rendering |
| UI-ARCH.11 | UI Performance & Windows Acceptance | incremental baseline from .01; final exact-build review |

## Parallel track
UI-ARCH.02–04 can be developed with mock IPC, offline fixtures and existing single-session backend. Real independent monitoring requires B.3. Connection editor requires typed backend settings and ownership APIs. Complete outstanding C.3 items and C.4 before claiming communication acceptance; do not hide open criteria behind UI milestones. No automatic release after documentation or CI. No renumbering of backlog R identifiers.

## Workflow
One bounded change per PR, document dependencies, exact SHA, regression evidence and known limitations. Windows-first CI/QA unchanged. Visual Windows testing and physical bench acceptance are separate. No feature implementation in .01. Workspace behavior approved; implementation reviewed stage by stage; performance thresholds approved before becoming mandatory gates.

## UI-PREVIEW.01 — Windows Preview delivery
Parallel build infrastructure approved for rapid review. [Windows Preview](WINDOWS_PREVIEW.md): ZIP executable from exact branch SHA, separate app identity and configuration, no installer, no release. Initial implementation before .02; use preview feedback for .02–.11. Does not replace required CI, Windows QA or C.4.

## UI-ARCH.02 sequence
.A–B token extraction, left tool navigation, RU/ENG and Component Gallery; .C basic components; .D engineering controls; .E migration; .F regressions and Windows acceptance. Review via [Windows Preview](WINDOWS_PREVIEW.md). W-01–W-16 runtime and C.4/B.3/B.4 remain separate.

## UI-ARCH.02.C — visual acceptance corrections (2026-11-29)
Approved: UI-001 Activity Bar / Project Explorer (.05–.07), UI-002 context inspector (.05.D), UI-003 redundant Results navigation after .05, UI-004 responsive Scanner, UI-005 remove disabled Start placeholder, UI-006 RU/ENG audit (.02.C–E), UI-007 typography and contrast (.02.C–F), UI-008 Gallery grows with shared components, UI-009 Scanner log migration to Bottom Dock (.02.E; preserve access/history), UI-011 build metadata, UI-012 engineering fields (.02.D), UI-013 atomic fields, UI-014 container queries, UI-016 lifecycle colors. UI-015 validation feedback to be extended in .02.D; UI-010 sequence/timing audit B.4. Initial implementation uses FormField/Grid/Group, Scanner layout at workspace widths 950/1350 CSS px and semantic status colors. Full migration, contrast measurements, Gallery expansion, metadata and runtime QA remain open until verified.

## Post-PR #29 correction (approved 2026-11-29)
UI-017 semantic button hover/active/focus and UI-018 scan outcome distinction in a bounded corrective PR before .02.D. CG acceptance 27/28; corrective visual rerun pending. Global and local scanner controls intentionally retained, not duplicate navigation to remove. .02.D full Engineering Inputs and component APIs remain separate for detailed agreement. See [acceptance](UI_ACCEPTANCE.md).

## UI-ARCH.02.D — approved 2026-11-29
All EI-01–EI-12 accepted; see [ADR-014](adr/014-engineering-inputs.md).

| Stage | Scope | Exit gate |
|---|---|---|
| .02.D.A | Basic Components + strict integer validation + Gallery | Existing Gallery behavior preserved; offline regressions, CI and Windows Preview review |
| .02.D.B | Engineering Inputs + HEX editor | Explicit address base and FC context, boundary/invalid tests |
| .02.D.C | Communication Components | Seven-mode offline matrix; no silent downgrade, separate timeout and serial drafts |
| .02.D.D | Scanner/Manual pilot integration | Typed request validation, no regressions, Windows Preview acceptance |
| .02.E | Broader screen migration | Parity and documented remaining limitations |
| .02.F | Regression and Windows acceptance | Exact-build evidence |

Each stage requires review before merge; PR numbering allocated by GitHub. D.A accepted (PR #31, evidence PR #32); maintainer authorized D.B next. Keep UI-010 in B.4; keep global and local Stop/Pause/Resume.

## .02.D.B — implementation scope
B.1 pure address/FC/quantity/range validation; B.2 engineering inputs (AddressInput, FunctionCodeSelect, QuantityInput, UnitIdInput, AddressRangeInput, UnitIdRangeInput); B.3 common HEX editor; B.4 offline Gallery integration, regressions and targeted Preview review. These are subdivisions of UI-ARCH.02.D.B, not transport B.3/B.4. D.C transport policy and D.D live Scanner/Manual migration remain separate. No repeat of accepted D.A manual checks unless affected. No merge before review.

## .02.D.C — communication component implementation
Maintainer authorized D.C after D.B acceptance (PR #33 discussion, evidence PR #34 pending at branch creation). Bounded scope: D.C.1 seven-mode draft and capability audit; D.C.2 serial/endpoint/timing/TLS editors; D.C.3 IPv4 scope validation; D.C.4 offline Gallery and deterministic tests. See [D.C capability audit and targeted acceptance](UI_COMMUNICATION_ACCEPTANCE.md). D.D remains the working Scanner/Manual pilot; no unsupported mode or connect timeout exposed in live IPC. No repeat of D.A/D.B manual matrices unless impacted. No merge before review.

## .02.D.D — approved 2026-11-30
D.C accepted 38/38 manual subchecks (PR #36). [ADR-015](adr/015-unified-ipc-connection-foundation.md) records CFD-01–14. D.D.A.1–4: typed contract, backend propagation, identity/persistence, regressions in one PR, followed by D.D.B Scanner integration, D.D.C Manual integration and D.D.D integration acceptance. See [CF criteria](UI_CONNECTION_FOUNDATION.md). D.D.A is not a replacement for C.3/C.4/B.3/B.4 or an official release. Primary manual acceptance moves to working tools.

### D.D.A checkpoint transition (2026-11-30)
PR #37 initial checkpoint merged with successful Windows-first gates. D.D.A continues on a follow-up PR: .2a shared wire encoding and Unit ID policy; .2b typed IPC propagation; .3 identity/persistence; .4 final regression. See [development evidence](UI_CONNECTION_FOUNDATION.md). No overall acceptance or merge authorization implied.

D.D.A.2b unified target and common decoder follow PR #38 merge. Project v3 schema boundary accompanies the incompatible target shape. D.D.A.3 completes identity and mode persistence; D.D.A.4 verifies CF matrix. No UI redesign or additional feature scope.

D.D.A.3 (PR #40): canonical device/access identity, Project v3 identity validation, independent per-tool mode settings and targeted regressions. D.D.A.4 remains final CF evidence; no new UI redesign or release scope.

### D.D.A.4 — field corrections approved 2026-12-02
Include FT-01 gateway exception classification, FT-02 one-shot device identification, FT-03 adaptive address progress in the single Foundation Closure PR. FT-04 retained for D.D.B; FT-05–06 retained for Monitor integration. See [field evidence and scope](UI_CONNECTION_FOUNDATION.md#dda4--scope-and-field-evidence-2026-12-02). No new feature scope or separate field-fix PR.

## D.D.B — Scanner Integration (approved 2026-12-02)
Single PR #42: Discovery, Serial Auto, Register Scanner; seven modes; shared engineering components; independent settings; FT-04 accumulation; typed range, shared TCP/TLS deadline and strict IPC validation; SI-01–12. RAW/Manual remaining obligations move to #43; FT-05–06 remain Monitor migration. No extra PR, dependencies or merge before review.

## Current checkpoint — 2026-12-05
PR #37–40 foundation checkpoints merged; #41 FT-01–03 merged; #42 Scanner Integration merged. D.D.B acceptance in progress (SI-01/03 and SI-12 PASS; SI-02 draft checks PASS, restart pending; SI-04–11 NOT RUN). Next: finish Scanner acceptance, then D.D.C Manual (planned #43), D.D.D integration acceptance. See [audit findings](AUDIT_2026-12-05.md). Do not close CF, C.4 or physical gates prematurely.
