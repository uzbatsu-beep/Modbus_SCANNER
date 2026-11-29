# ADR-012 — Modular Engineering Workbench UI

Date: 2026-11-29. Status: architectural direction approved by maintainer; detailed contracts pending review.

Context: PR #25 merged, existing UI uses a useful grid shell but global selected device, result tab and monitor session. We need object-oriented engineering workflows without coupling UI lifetime to transport ownership.

Decision: retain Rust/Tauri/Vue/Pinia/TypeScript/Router, adopt modular shell, real project hierarchy, design tokens and three density modes, staged migration with separate UI roadmap. Workspace Manager concept is open for detailed discussion; do not treat variant B or close/restore policy as approved.

Alternatives: keep singleton routes (limited multi-device workflows); full IDE docking/rewrite (complexity and regressions); staged modular workbench (chosen direction). Consequences: explicit context and state ownership, typed IPC gateway, existing workflows preserved, backend gaps still gate real capabilities. No code or dependencies change in this ADR. No new release authorization.

See [architecture](../UI_ARCHITECTURE.md), [roadmap](../UI_ROADMAP.md), [workspace discussion](../UI_WORKSPACE_MODEL.md), [reference study](../UI_REFERENCE_STUDY.md).
