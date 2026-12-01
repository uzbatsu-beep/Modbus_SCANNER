<script setup lang="ts">
import { reactive } from "vue";
defineOptions({name:"ScanView"});

import ScanFormSerial from "@/components/scan/ScanFormSerial.vue";
import ScanFormIp from "@/components/scan/ScanFormIp.vue";
import ScanParamsForm from "@/components/scan/ScanParamsForm.vue";
import ScanControls from "@/components/scan/ScanControls.vue";
import RegisterScanForm from "@/components/scan/RegisterScanForm.vue";
import LogPanel from "@/components/common/LogPanel.vue";
import type { ScanParams, ScanTarget } from "@/types/ipc";
import { useScannerStore } from "@/stores/scanner";
import { useSettingsStore } from "@/stores/settings";
import { scannerModeSettings } from "@/types/modeSettings";

const scanner = useScannerStore();
const settings = useSettingsStore();

/** Local editable copy of scan params (saved back to config on start). */
const params = reactive<ScanParams>(JSON.parse(JSON.stringify(settings.config.scan_params)));

async function start(target: ScanTarget) {
  try {
    settings.config.scan_params = JSON.parse(JSON.stringify(params));
    const entry=scannerModeSettings(target,params);
    if(entry)settings.rememberMode("scanner",entry);
    await settings.save();
    await scanner.start(target, params);
  } catch (e) {
    scanner.addLog("error", `start failed: ${e}`);
  }
}
</script>

<template>
  <div class="scan-view">
    <ScanControls />

    <div class="scan-grid">
      <ScanFormSerial :params="params" @start="start" />
      <ScanFormIp :params="params" @start="start" />
      <RegisterScanForm @start="start" />
      <div class="scan-params"><ScanParamsForm v-model="params" /></div>
    </div>

    <LogPanel />
  </div>
</template>

<style scoped>
.scan-view{container:scanner / inline-size;min-width:0}
.scan-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--ui-space);align-items:start}
.scan-grid>*{min-width:0}
.scan-params{grid-column:1/-1}
@container scanner (min-width:950px){.scan-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container scanner (min-width:1350px){.scan-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
</style>
