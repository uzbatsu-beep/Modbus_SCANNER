import type { Config } from "./ipc";

export function makeDefaultConfig(): Config {
  return {
    language: "ru",
    theme: "dark",
    scan_params: {
      timeout_ms: 800,
      request_gap_ms: 20,
      retries: 1,
      probe_functions: [0x03, 0x04, 0x01, 0x02],
      stop_on_first: false,
      register_plan: [],
      ip_concurrency: 8,
      identify_devices: true,
      tcp_framing: "mbap",
      udp_mbap: false,
      tls: null,
      ip_allowlist: [],
      ip_exclusions: [],
      quiet_mode: true,
    },
    scanner_modes: [],
    manual_modes: [],
    last_serial: null,
    last_tcp_host: null,
    last_tcp_port: 502,
    last_udp_host: null,
    last_udp_port: 502,
    export_dir: null,
    export_format: "csv",
    tags: [],
    profiles: [],
  };
}
