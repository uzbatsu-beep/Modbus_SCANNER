# Reference study / Сравнительное исследование интерфейсов

Desk research 2026-11-29, official documentation. Describes documented UX, not proprietary source architecture, benchmarks or hands-on testing. Adapt principles, not artwork or code.

| Product / primary source | Documented pattern | Proposed adaptation |
|---|---|---|
| [VS Code UI](https://code.visualstudio.com/docs/editing/getting-started/userinterface), [custom layout](https://code.visualstudio.com/docs/configure/custom-layout) | editor groups, activity bar, command palette, supporting panels | command registry, workspace tabs, optional split later |
| [IntelliJ tool windows](https://www.jetbrains.com/help/idea/tool-windows.html), [layouts](https://www.jetbrains.com/help/idea/manipulating-the-tool-windows.html), [editor](https://www.jetbrains.com/help/idea/using-code-editor.html) | tool windows, saved sizes/layout, editor tabs and keyboard focus | persistent panel geometry, keyboard, bounded view cache; avoid unlimited docking |
| [TIA Portal project view](https://docs.tia.siemens.cloud/r/en-us/v21/introduction-to-the-tia-portal/user-interface-and-operation/layout-of-the-user-interface/project-view), [project tree](https://docs.tia.siemens.cloud/r/en-us/v20/introduction-to-the-tia-portal/user-interface-and-operation/layout-of-the-user-interface/project-tree/function-and-structure-of-the-project-tree) | project tree, work area, inspector tied to object | real connection/device hierarchy, object-based actions and context |
| [Wireshark main window](https://www.wireshark.org/docs/wsug_html_chunked/ChUseMainWindowSection.html), [display filtering](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkDisplayFilterSection.html) | packet list, decoded details, bytes linked to selection; display filters | correlated TX/RX transaction list, decoded PDU and highlighted bytes; filters do not delete capture |
| [TwinCAT Scope architecture](https://infosys.beckhoff.com/content/1033/te13xx_tc3_scopeview/182271499.html), [basic concept](https://infosys.beckhoff.com/content/1033/te13xx_tc3_scopeview/6193952267.html), [scope project](https://infosys.beckhoff.com/content/1033/te13xx_tc3_scopeview/182322699.html) | independent recording configurations, view/server split, pause chart while recording continues | session independent of display; chart groups, axis/unit/series, freeze not Stop |
  
## Engineering platform guidance
[Vue performance](https://vuejs.org/guide/best-practices/performance): virtualize large lists; consider shallow reactivity for large immutable structures. [Tauri frontend communication](https://v2.tauri.app/develop/calling-frontend/): events for simple notifications, channels worth considering for ordered high-throughput streams; remove listeners at lifecycle end. [Tauri IPC](https://v2.tauri.app/concept/inter-process-communication/): typed command/event boundaries. These are implementation guidance, not evidence of current project performance.
  
## Conclusions
Use TIA as object model reference, VS Code as shell/workspace reference, IntelliJ for focus/layout conventions, Wireshark for diagnostic correlation, TwinCAT for acquisition/display separation. No general IDE extension framework, no all-at-once docking, no imitation of proprietary visual assets. Further hands-on UX and comparative benchmark remain open.
