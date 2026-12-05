# Windows Preview / Предварительные Windows-сборки

Approved goal 2026-11-29: rapid visual and architectural review of working branches, separate from QA and official release. Initial implementation uses a standalone Windows x64 executable in a GitHub Actions ZIP artifact, no installer. [Workflow](../.github/workflows/windows-preview.yml).

## Build channels
| Channel | Trigger | Output | Evidence |
|---|---|---|---|
| Windows Preview | Own PR with relevant changes; manual branch run once workflow available on default branch | ZIP: executable, checksum, build info, GPL license | frontend typecheck/build, native build, manifest/config checks only |
| Windows QA | Existing PR/main/manual policy | NSIS EXE + MSI | existing protocol tests and packaging |
| Official Release | Explicit verified manual dispatch | Versioned release installers | exact-main CI/QA, restored platform checks, physical bench evidence |

Preview never creates tag/release, does not modify versions or release gates, and cannot be used as QA evidence. Read-only Actions token; no fork PR builds, no pull_request_target, no secrets or publishing permission. Exact PR head or dispatch SHA. Old pending builds on same PR/ref cancelled. Artifact retained 14 days; run/attempt/SHA in name. Separate Rust cache key; no claim of measured build-time gain.

## How to obtain
1. Open repository Actions -> Windows Preview (ZIP, no release) or a PR check. Select completed successful run and verify commit.
2. Download its Artifacts ZIP (GitHub sign-in may be required); extract into a separate folder. Example name: modbus-scanner-v1.0.1-windows-preview-x64-<sha>-r<run>-a<attempt>.
3. Read BUILD-INFO.txt and compare Get-FileHash -Algorithm SHA256 .\\Modbus-Scanner-Preview.exe with SHA256SUMS.txt.
4. Run the extracted executable on an isolated Windows 10/11 x64 test PC with Microsoft Edge WebView2 Runtime. Unsigned binary; verify origin and hash; do not disable system safeguards.
5. Record source SHA, run URL, screenshots, theme, DPI, actual results and issue/PR. No installation required, but WebView2 and any system runtime prerequisites must already be present.

## Isolation
[Tauri overlay](../src-tauri/tauri.preview.conf.json) sets identifier com.modbus-scanner.preview, product name and visible PREVIEW window title; stable app remains com.modbus-scanner.app. Tauri app_config_dir and default WebView data directory are identifier-based: intended separation of config-v2.json and localStorage. See [Tauri config files](https://v2.tauri.app/develop/configuration-files/) and [configuration reference](https://v2.tauri.app/reference/config/). Runtime isolation must be verified on Windows. This is not a fully portable sandbox: app data is still written under user profile; explicit project/log/export paths can access the same files. Use copies, not originals. Never run preview and stable build simultaneously against the same physical bus/device; connection ownership is process-local. No physical I/O on automatic launch.

## Verification
- Config contract tests verify separate ID, title, stable window settings and unchanged security/IPC/version overlay.
- Workflow verifies exact checkout SHA, npm ci, manifest consistency, actual native build, unchanged lockfiles, nonempty executable and checksum metadata.
- Windows manual: launch, PREVIEW title, change theme, restart, verify stable settings untouched, use copied project, test no startup exchange, capture screenshots; no bench PASS claim.
- Initial artifact delivery and launch verified; Build 37.1 current acceptance evidence in [foundation journal](UI_CONNECTION_FOUNDATION.md). Stable/Preview runtime isolation remains unverified. Preview is convenience, not release gate or substitute for required CI. [QA](WINDOWS_QA.md) · [Release gates](RELEASE_GATES.md).
