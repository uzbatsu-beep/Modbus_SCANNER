# C.3 / C.4 — Windows field acceptance / Стендовая приёмка

Planned session: 2026-11-30. Status: NOT RUN. Windows CI and physical validation are independent. Use a dedicated authorized bench, not production equipment. Record exact commit, installer hash, Windows build, device/firmware, adapter, configuration, timeouts, logs and result for each case. Use read-only FC01–04 and FC43 where supported; write tests only on an isolated simulator or expressly authorized safe register. Do not treat unsupported modes as PASS.

| ID | Setup and action | Expected result | Result / evidence |
|---|---|---|---|
| CT-01 | Same COM, same serial settings; Scanner, Manual read, Monitor | One worker, no collision | NOT RUN |
| CT-02 | Same TCP host/port; three tools; fixed Scanner | One compatible socket, no duplicate connections | NOT RUN |
| CT-03 | Two Unit IDs on a gateway | Independent values, shared worker | NOT RUN |
| CT-04 | Different response timeouts per tool | Independent deadlines; connect timeout 2000 ms default | NOT RUN |
| CT-05 | Change framing/TLS on an owned endpoint | Explicit rejection, no downgrade | NOT RUN |
| CT-06 | Serial RTU, ASCII; TCP MBAP, RTU, TLS; UDP MBAP, RTU | Valid replies and exception handling in each supported configuration | NOT RUN |
| CT-07 | Stop Scanner while Monitor continues | Other client remains active | NOT RUN |
| CT-08 | Force timeout and retry a read, capture MBAP | Fresh transaction ID per attempt | NOT RUN |
| CT-09 | Isolated simulator drops write acknowledgement | No automatic write/raw replay | NOT RUN |
| CT-10 | Raw Frame with active leases and after idle | Exclusive ownership; no interleaved traffic | NOT RUN |
| CT-11 | Contended queue and slow reply | Queue wait distinguished from measured RTT | NOT RUN |
| CT-12 | Stop/restart, idle expiry, unplug adapter | No stale ownership or resource leak | NOT RUN |
| CT-13 | Authorized bounded IP range | No persistent worker per discovered IP | NOT RUN |
| CT-14 | Close application during active read | Bounded shutdown; COM/socket released | NOT RUN |
| CT-15 | Monitor valid, exception, timeout, reconnect | History/quality retained; no false zero | NOT RUN |
| CT-16 | Exact SHA Windows CI and QA installers | All required checks pass; record run links | NOT RUN |

## Protocol configuration record

| Mode | Endpoint / port | Unit ID | Framing / TLS / serial parameters | Result |
|---|---|---|---|---|
| Serial RTU | | | | NOT RUN |
| Serial ASCII | | | | NOT RUN |
| TCP MBAP | | | | NOT RUN |
| TCP RTU | | | | NOT RUN |
| TCP TLS (MBAP) | | | | NOT RUN |
| UDP MBAP | | | | NOT RUN |
| UDP RTU | | | | NOT RUN |

## Defects and acceptance

Record expected/actual behavior, reproducible steps, severity, log/capture and issue link. Mark each case PASS, FAIL, BLOCKED, or NOT RUN; unsupported equipment is BLOCKED, not PASS. Keep C.3 implementation gaps separate from C.4 physical verification. No release or merge authorization implied by this template.
