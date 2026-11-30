/**
 * Settings store: persisted app config.
 */

import { defineStore } from "pinia";
import { api } from "@/api/mod";
import type { Config, Project, ModeSettings, ConnectionConfig } from "@/types/ipc";
import { rememberMode, findMode } from "@/types/modeSettings";

const DEFAULT_CONFIG: Config = {
  language: "ru",
  theme: "dark",
  scan_params: {
    timeout_ms: 800,
    request_gap_ms: 20,
    retries: 1,
    probe_functions: [0x03, 0x04, 0x01, 0x02],
    stop_on_first: false,
    register_plan: [],
    ip_concurrency: 32,
    identify_devices: true,
    tcp_framing: "mbap",
    udp_mbap: false,
    tls: null,
    ip_allowlist: [],
    ip_exclusions: [],
    quiet_mode: false,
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

export const useSettingsStore = defineStore("settings", {
  state: () => ({
    config: { ...DEFAULT_CONFIG } as Config,
    loaded: false,
    saving: false,
    loadedProject: null as Project | null,
  }),

  actions: {
    modeSetting(tool: "scanner"|"manual", mode: ConnectionConfig["mode"]) {
      return findMode(tool === "scanner" ? this.config.scanner_modes : this.config.manual_modes, mode);
    },
    rememberMode(tool: "scanner"|"manual", entry: ModeSettings) {
      if (tool === "scanner") this.config.scanner_modes=rememberMode(this.config.scanner_modes,entry);
      else this.config.manual_modes=rememberMode(this.config.manual_modes,entry);
    },
    async load() {
      try {
        this.config = await api.config.load();
      } catch {
        this.config = { ...DEFAULT_CONFIG };
      } finally {
        this.loaded = true;
      }
    },

    async save() {
      this.saving = true;
      try {
        await api.config.save(this.config);
      } finally {
        this.saving = false;
      }
    },
  },
});
