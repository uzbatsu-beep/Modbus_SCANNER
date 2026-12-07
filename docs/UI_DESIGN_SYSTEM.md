# UI Design System / Дизайн-система

Direction approved 2026-11-29; component APIs and dimensions below proposed. Preserve current light/dark and RU/EN settings. Theme changes alter presentation only.

## Token layers
Primitive palette/spacing/font -> semantic tokens (surface, text, border, focus, selection, status) -> component tokens (row height, toolbar height, control padding). No hard-coded colors in feature templates except deliberate chart series defined by theme. Status text and icon supplement color. Selected, hover, disabled, focus and error remain distinct. Monospace for addresses, hex, raw and timing; tabular numerals for aligned values. Respect Windows scaling and keyboard focus. Persist theme and density independently; corrupt settings reset safely without changing project.

| Density | Proposed row | Intended use |
|---|---:|---|
| Compact (recommended default) | 24 px | register maps and high density |
| Standard | 32 px | general engineering |
| Comfort | 42 px | touch/large display |
These are CSS pixels, not acceptance thresholds; validate at DPI scaling. Do not clip translated labels or focus outline.

## Component contracts
Basic: Button, IconButton, Input, Select, Checkbox, Dialog, Notification, EmptyState. Form labels and accessible names; disabled reason for unavailable engineering commands.
Engineering: HexInput, AddressInput, FunctionCodeSelect, UnitIdInput; explicit base and address space, typed validation, never silently round or clamp invalid write input.
Communication: ConnectionSelector, TransportEditor, ConnectionStatus; select stable connection ID and distinguish disconnected/busy/fault/idle; no network calls from primitives.
Data: DataGrid, TreeView, PropertyGrid, RegisterTable; stable row key, selection, keyboard/copy; virtualization behind same API.
Workspace: TabBar, WorkspacePanel, Splitter, Toolbar; close/activate events, focus restoration.
Diagnostics: QualityIndicator, ErrorIndicator, TrafficFrame, MetricValue; missing values are not zero; last good and stale explicit.
Visualization: TrendChart, Oscilloscope, BitViewer; acquisition independent of rendering; labels/units/quality.
  
## Migration
Extract CSS tokens from [main.css](../src/styles/main.css) first; maintain compatibility aliases and current layout. Migrate high-reuse controls one feature at a time. Test dark/light, each density, keyboard and RU/EN. No new UI framework in this phase. If a library is later considered, compare license, offline bundling, accessibility, API stability and measured performance.

## UI-ARCH.02.A–B — Preview feedback (2026-11-29)
Maintainer approved Gallery and design principles; Preview feedback requested removing redundant non-functional top menus, moving tools to left panel and short single-language RU/ENG. Single header retains language/theme, panel visibility/reset and active-operation controls. Left navigation covers existing routes and result contexts; restore hidden panel via header. Settings retains project files/diagnostics. Results internal context tabs retained until Workspace Manager. Tokens extracted, density persisted separately, 24/32/42 CSS-px row targets; actual dimensions subject to content/DPI. Gallery synthetic only, inline vector icons, no dependencies. .02.C–F remain later. No backend change.

## .02.C initial implementation
FormField wraps a single control in its associated label; FormGrid wraps field units, FormGroup provides fieldset. Scanner uses container width rather than viewport; initial thresholds 950/1350 CSS px provisional. Neutral idle/stopped, pending preparing/paused/stopping, green running/finished, red failed. Gallery demonstrates shared primitives and address presets. Preview Settings shows build provenance injected at build, unspecified for other builds; Release profile is not a distribution channel. Further localization, contrast, comprehensive basic controls, validation and all-screen migration remain iterative. Windows visual checks pending.

## Approved corrections UI-017 / UI-018 (2026-11-29)
Action fills are separate from status palette. Generic hover/active excludes primary, danger and warn; each has explicit foreground, fill, hover, active and inset focus. Disabled remains noninteractive; loading/component API and comprehensive Gallery matrix are deferred to .02.D. Completed operation is not equivalent to successful result: finished with errors uses amber and explicit RU/EN text, finished without errors uses green, finished awaiting final progress uses neutral. Idle/stopped neutral; preparing/paused/stopping amber; running green; failed red. Shared pure presentation helper; no backend or IPC change. Visual re-test required. Global and local Stop/Pause/Resume are intentionally retained on the same scanner state; the header remains available outside Scanner.

## .02.D.A — initial component library
EI-01–EI-12 accepted in [ADR-014](adr/014-engineering-inputs.md). D.A adds native-control wrappers under src/ui/primitives and pure integer validation under src/domain/validation. UiButton exposes primary/secondary/warning/danger, disabled and loading (native disabled during loading); UiIconButton requires accessible label; UiInput/UiNumberInput keep raw string draft; UiSelect uses typed string options; UiCheckbox uses native checkbox semantics. Keep existing FormField/Grid/Group and tokens. Gallery exercises actual components and maintains prior address presets, FC, quality, density and language. Further dialogs, notifications and specialized components are incremental; D.B/D.C/D.D scopes remain open. No actual equipment I/O from Gallery. No claim of visual or hardware acceptance until evidence.

## .02.D.B — Engineering Inputs & HEX Editor
ADR-014 governs this stage. The engineering controls are separate from live command execution and compose existing native primitives.
- AddressInput stores an explicit `{format, raw}` draft; pure parse yields a zero-based uint16 PDU address. DEC/HEX primary; HEX accepts optional 0x. Reference 5/6 digits uses explicit area prefix (0 coils, 1 discrete inputs, 3 input registers, 4 holding registers) plus one-based offset. REF5 supports offsets 1–9999, REF6 1–65536; reject nonrepresentable conversion. Invalid nonempty draft blocks base conversion and stays visible; empty draft can change base. FC change does not reinterpret a mismatching Reference.
- FunctionCodeSelect filters by read/scan (1–4), Manual write (5/6/16), or offline protocol fixture (1–6/15/16). FC15 is documented and tested in the fixture but not implemented by Manual command. FC labels for 15/16 include decimal and wire HEX notation; existing other labels retained. Switching context retains previous FC until explicit compatible selection, with invalid presentation; no automatic command.
- QuantityInput uses FC-specific limits and optional PDU start, checks last-address overflow. AddressRangeInput supports a full 65536-address scan range independently of request quantity. UnitIdInput/UnitIdRangeInput require non-broadcast 1–247 for serial/RTU framing and 1–255 for MBAP; actual operation-specific policy audited in D.C/D.D before live integration.
- HexEditor modes word, words, bytes; word accepts 1–4 digits optional 0x; words allow whitespace/comma/semicolon separated tokens, malformed separators rejected. Byte mode accepts contiguous even-length HEX or exact whitespace-separated byte pairs. Normalized preview separate from raw draft; item cap explicit. Gallery caps 1 word, 123 words and 513 raw bytes are fixtures, not authorization to send; transport-specific ADU limits, CRC/LRC, framing, FC05 write-value semantics remain backend/D.D responsibilities.
- Pure validators in src/domain/validation/modbus.ts use shared strict decimal validator. Explicit TS extension imports enabled with noEmit for native Node 22 strip-types test compatibility. Typed error messages localized RU/EN. New Gallery sections exercise real engineering components, preserve D.A fixtures. No IPC, no live Scanner/Manual migration, no transport or release change.

## .02.D.C — communication components
TransportEditor composes EndpointInput, SerialConfigEditor, TimingEditor and existing UnitIdInput; IpRangeInput is independent. Seven mode-specific drafts retain raw settings and explicit port override; default 802 TLS/502 otherwise; TLS cannot combine with RTU. Windows-first COM input, RTU 8 data bits, ASCII 7/8 are conservative fixture choices (backend can express 5–8, OS remains authoritative). Separate connect/response timeouts, read retries and scan gap; write/raw single-shot policy. IPv4 scope single/range/CIDR /16–/32, inclusive, no expansion or automatic reorder. Endpoint accepts strict IPv4 or ASCII hostname; IPv6 and Unicode IDN are deferred, not removed from live tools. TLS pair path fields only; no filesystem access. See [audit and acceptance](UI_COMMUNICATION_ACCEPTANCE.md). No live IPC mapping or transport execution in this stage.

## Development-only Component Gallery

Gallery is registered and navigable in Vite development builds only. Production and packaged Windows Preview builds omit its route and component chunk; the former URL redirects to Scanner. Gallery remains an offline developer fixture, not a production acceptance surface.
