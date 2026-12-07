/**
 * Settings store: persisted app config.
 */

import { defineStore } from "pinia";
import { api } from "@/api/mod";
import type { Project, ModeSettings, ConnectionConfig } from "@/types/ipc";
import { rememberMode, findMode } from "@/types/modeSettings";
import { makeDefaultConfig } from "@/types/configDefaults";

export const useSettingsStore = defineStore("settings", {
  state: () => ({
    config: makeDefaultConfig(),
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
        this.config = makeDefaultConfig();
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
