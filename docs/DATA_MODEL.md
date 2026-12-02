# Engineering data model / Модель данных

Target design, 2026-11-26; not current implementation. R02 precedes R01.

## Identity
- Project: stable project ID, schema version, devices, connections, tag definitions, views and session references.
- Connection: stable ID; transport, endpoint, port or serial configuration, framing, timeout. Separate mutable connection settings from device identity.
- Device: stable ID, connection ID, Unit ID, reported identity/firmware and optional profile reference. Preserve legacy target keys as migration metadata, not permanent IDs.
- Register key: (device ID, address space, zero-based PDU address). Address spaces: coils (FC01), discrete inputs (FC02), holding (FC03), input (FC04). Read FC is derived from address space; writes and access rights are separate.
- Tag: stable ID, register key, length, decode spec, scale, unit, label, optional profile origin. Several interpretations of the same raw range are allowed; a watch refers to tag ID, not just address.
- Sample: tag ID, session ID, timestamp, raw words/bits, typed value, quality, transaction reference. Retain last good separately from latest observation; missing/invalid is not zero.

## Prototype schema boundary (PR #13)

Maintainer decision: backward compatibility with old projects is not required at prototype stage. Project schema v2 is a clean break. No automatic migration of v1 tags; unsupported versions are rejected before state/file changes. Save to a new file; existing incompatible projects are not overwritten. The config uses `config-v2.json`, leaving the old `config.json` untouched. CSV/JSON profiles with explicit FC01–FC04 retain their existing format.

In PR #13 the current device_key is retained until the connection/device manager is implemented. Implement AddressSpace, RegisterKey, RegisterSpan, independent TagDefinition.id and optional profile_id. Manual tags have independently generated IDs; profile tags use deterministic identity (device, profile, function, address, name). Reapplying a profile replaces only its tags on that device. Unchanged tags retain their ID; changed source/name produces a new ID. Duplicate identical profile identity is rejected. Multiple differently named interpretations of the same source are allowed.

Current scalar numeric types consume one or two registers; bit spaces accept one UINT16 (0/1) until BOOL support. ASCII profile width is one word until the extended type model. Bounds and decode width are validated. FC01–FC04 are the only read functions mapped to address spaces. Write permissions are not inferred.

## Quality
Good, stale, timeout, Modbus exception (with code), invalid response, transport failure, decode error, not sampled, unresolved. Track raw acquisition separately from decoding. Use monotonic elapsed measurements and wall-clock timestamps for export.

## Acceptance
Round-trip new v2 fixtures; reject unsupported versions; distinguish same address in FC03/FC04 and two devices; ensure profile application, monitor, chart, log and export retain same tag identity and value. Generated IPC types checked in CI. See [DATA_TYPES](DATA_TYPES.md), [PROFILE_SCHEMA](PROFILE_SCHEMA.md).

PR #14 implements the first measurement engine: frozen watch, session-scoped observation sequence, raw/typed quality, bounded history, deltas and Logger v2. See [MEASUREMENT_ENGINE](MEASUREMENT_ENGINE.md).

## D.D.A.2b — project v3 boundary

PR #39 introduces one `DeviceTarget` with tagged `ConnectionConfig` and Unit ID. The project format is now v3; v1/v2 are rejected without file modification. Device and historical record targets retain the exact transport variant. Identity and per-mode configuration persistence remain D.D.A.3, so full v3 acceptance is pending. `config-v2.json` is unchanged.

RU: формат проекта v3 хранит точную конфигурацию транспорта в едином DeviceTarget; старые проекты отклоняются без перезаписи. Новый ключ устройства и сохранение независимых настроек режимов — D.D.A.3.

## D.D.A.3 — canonical access and saved mode settings

`DeviceRecord.key = dev3:<mode>:<SHA-256 access tuple>:<unit>`. Effective port, normalized host/COM alias, serial framing and configured TLS path pair determine access; connect/response timeouts and retries do not. Resource ownership is still separate. Configured path identity is not certificate-content identity. Project v3 validates current/history keys and duplicates; provisional coarse-key v3 files are rejected unchanged, as are v1/v2. Missing devices leave tags unresolved. The `config-v2.json` file now stores separate `scanner_modes`/`manual_modes` vectors of last-used `ModeSettings`, with strict validation and empty defaults for earlier settings. No automatic connection when loading. Full editor migration remains D.D.B/C.

### D.D.B accumulated Scanner results
Project device records accumulate by canonical DeviceTarget key: successful probe and register reads update the corresponding address space without replacing other records or prior probe data. ScanStats, current-run found count and IP classifications reset at start; device table counts are cumulative. Stored ModeSettings optionally contain the last validated discovery scope per mode. This does not grant permission for a later scan: current allowlist and scope validation are mandatory.
