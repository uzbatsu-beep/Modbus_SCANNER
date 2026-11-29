<script setup lang="ts">
import { t } from "@/i18n";
import { computed } from "vue";
import { scanPresentation } from "@/types/uiFoundation";

import { useScannerStore } from "@/stores/scanner";
import { useDevicesStore } from "@/stores/devices";

const scanner = useScannerStore();
const devices = useDevicesStore();

const presentation = computed(() => scanPresentation(scanner.status, scanner.progress));
const statusText = computed<Record<string, string>>(() => ({
  idle: t("statusIdle"),
  preparing: t("statusPreparing"),
  running: t("statusRunning"),
  paused: t("statusPaused"),
  stopping: t("statusStopping"),
  stopped: t("statusStopped"),
  finished: t("statusFinished"),
  "finished-with-errors": t("statusFinishedWithErrors"),
  "finished-unknown": t("statusFinishedUnknown"),
  failed: t("statusFailed"),
}));
</script>

<template>
  <div class="panel controls">
    <div class="controls-left">
      <button v-if="scanner.isRunning" class="danger" @click="scanner.stop()">■ {{ t("stop") }}</button>
      <button v-if="scanner.isRunning" class="warn" @click="scanner.pause()">⏸ {{ t("pause") }}</button>
      <button v-if="scanner.isPaused" class="warn" @click="scanner.resume()">▶ {{ t("resume") }}</button>
      <button v-if="!scanner.canStart && !scanner.isRunning" class="danger" @click="scanner.stop()">
        ■ {{ t("stop") }}
      </button>
      <span class="status"><span class="status-dot" :class="presentation" aria-hidden="true" /> {{ statusText[presentation] }}</span>
    </div>
    <div class="controls-right">
      <span class="found">{{ t("devicesFound") }}: {{ devices.foundCount }}</span>
      <button v-if="devices.foundCount > 0 && scanner.canStart" @click="devices.clear()">
        {{ t("clearResults") }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.controls-left,
.controls-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--fg-dim);
}

.found {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--ok);
}
</style>
