# ADR-014 — Engineering Inputs & Component Library
Status: accepted by maintainer 2026-11-29. Implementation staged; approval is not acceptance evidence.

## Decision register
| ID | Accepted decision |
|---|---|
| EI-01 | In-house Vue 3/TypeScript components; no external UI framework |
| EI-02 | Canonical zero-based PDU address; DEC/HEX primary; Reference optional with explicit convention and address space |
| EI-03 | Context-specific FC, quantity, address and range validation |
| EI-04 | Common TransportEditor for serial RTU/ASCII, TCP MBAP/RTU/TLS and UDP MBAP/RTU |
| EI-05 | Separate TCP connect and response timeouts |
| EI-06 | Common HEX word/list and PDU/ADU byte editor |
| EI-07 | Typed errors; preserve invalid draft; never silently round, clamp, truncate or substitute zero |
| EI-08 | Permanent offline Component Gallery v2 using actual shared components |
| EI-09 | Global and local active-operation controls intentionally retained on the same state |
| EI-10 | D.A–D.D bounded PRs and intermediate Windows Preview |
| EI-11 | Scanner and Manual pilot; broader migration in .02.E |
| EI-12 | Rust remains authoritative; no duplicated protocol execution in Vue |

## Contracts
DEC and HEX represent the same uint16 PDU address, 0–65535; Reference requires explicit numbering convention, no guessing. FC01/02 read 1–2000 bits; FC03/04 read 1–125 registers; FC05/06 one; FC15 up to 1968 bits; FC16 up to 123 registers. Device limits may be stricter; end address must remain <=65535. Register scan total range is distinct from request quantity. Only supported functions are offered by each context. Unit ID restrictions depend on transport/operation; preserve existing broadcast prohibition. Strict lexical HEX parsing before conversion, no partial parseInt; frame length and protocol validation remain Rust responsibility. Preserve raw drafts and separate transport settings when changing mode. TLS only MBAP, default port 802 vs 502, preserve explicit override; no automatic connection. Serial settings must not be silently replaced with 8N1. Existing IPC support must be audited before exposing modes in live tools; unavailable modes must not silently downgrade.

## Alternatives and consequences
Native controls and existing design tokens retain offline operation, RU/EN, density and keyboard behavior with minimal dependency cost. Shared domain validators are pure TypeScript, not IPC. Backend checks remain mandatory. Gallery is a fixture, not a simulator or physical acceptance. No schema changes, protocol rewrite, release, ruleset changes or mass migration in D.A.

## Stages
- D.A: initial UiButton/IconButton/Input/NumberInput/Select/Checkbox, typed integer validation, Gallery integration; other primitives incrementally as required.
- D.B: AddressInput DEC/HEX/explicit Reference, FunctionCodeSelect, QuantityInput, UnitId/Address ranges, HEX editor and offline tests.
- D.C: TransportEditor, Serial configuration, IP/range/CIDR and timing; seven-mode fixture; audit IPC capability and record any blockers.
- D.D: pilot Scanner/Manual integration, cross-field validation, regression checks, documentation and Windows visual acceptance.
- .02.E: broader migration; .02.F: regressions and Windows acceptance.
See [UI roadmap](../UI_ROADMAP.md), [design system](../UI_DESIGN_SYSTEM.md), [acceptance](../UI_ACCEPTANCE.md). No superseding C.3/C.4/B.3/B.4 obligations.
