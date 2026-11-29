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
