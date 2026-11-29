# UI performance / Производительность

Proposed baseline and measurement plan, not achieved results. Preserve Rust acquisition rate independently of rendering. Measure on documented Windows hardware, WebView2/runtime, build SHA, DPI and screen size. Use deterministic offline fixtures plus isolated bench. Compare before/after same scenario.

| Scenario | Proposed load | Measure |
|---|---|---|
| Discovery | 100/1k/10k devices or observations | IPC messages/bytes, render latency, memory, selection |
| Register grid | 1k/10k/65,536 rows | sort/filter latency, DOM count, scroll frame time |
| Monitor | 10/100/500 channels, 10k history each where supported | update time, memory, actual sampling and gaps |
| Traffic | 100/1k events per second synthetic | queue, dropped/evicted counts, UI responsiveness |
| Workspace | 1/5/10/20 tabs synthetic | mount/switch, memory, cache disposal |
| Trend | 1/4/16 series, 10k samples | frame time, signed axis, gaps, extrema |
  
These are stress-fixture sizes, not supported capacity or promised real Modbus poll rates. Propose initial UI targets: p95 tab switch <=150 ms after warm load, p95 local input response <=100 ms, p95 visible update latency <=250 ms under agreed representative workload. Confirm hardware and targets before gating. Record p50/p95/p99, peak RSS, long tasks, IPC volume, visible update frequency, actual wire RTT and queue wait separately. No invented PASS or performance gain.
  
Virtualize lists when benchmark shows benefit, cap visible history, use stable keys and shallow immutable projections where suitable, coalesce rendering, preserve backend logging. Trend decimation must preserve extrema, order and quality gaps; never downsample authoritative history. Compare existing SVG with canvas/WebGL only when measurement justifies change. Offline synthetic replay must not trigger actual PLC traffic.
