<script setup lang="ts">
import { t } from "@/i18n";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import { computed, reactive } from "vue";

import type { ScanParams, ScanTarget } from "@/types/ipc";
import { useScannerStore } from "@/stores/scanner";
import { useSettingsStore } from "@/stores/settings";

defineProps<{ params: ScanParams }>();
const emit = defineEmits<{ (e: "start", target: ScanTarget): void }>();

const scanner = useScannerStore();
const settings = useSettingsStore();

const form = reactive({
  kind: "tcp" as "tcp" | "udp",
  from: settings.config.last_tcp_host ?? "192.168.1.1",
  to: "" as string,
  port: settings.config.last_tcp_port ?? 502,
});

const canStart = computed(
  () => form.from.length > 0 && form.port > 0 && form.port < 65536 && scanner.canStart
);

function start() {
  const target: ScanTarget = {
    type: "ip_range",
    from: form.from,
    to: form.to || null,
    port: form.port,
    kind: form.kind,
  };
  emit("start", target);
}
</script>

<template>
  <div class="panel">
    <div class="panel-title">{{ t("ipPanelTitle") }}</div>

    <FormGrid class="">
      <FormField :label='t("transport")'><select v-model="form.kind" :disabled="scanner.isRunning">
        <option value="tcp">TCP (MBAP)</option>
        <option value="udp">UDP (RTU-over-UDP)</option>
      </select></FormField>
    </FormGrid>

    <FormGrid class="">
      <label>IP: {{ t("from") }}</label>
      <input v-model="form.from" :placeholder="t('ipHint')" :disabled="scanner.isRunning" />
      <FormField :label='t("to")'><input v-model="form.to" :placeholder="t('ipToHint')" :disabled="scanner.isRunning" /></FormField>
    </FormGrid>

    <FormGrid class="">
      <FormField :label='t("port")'><input v-model.number="form.port" type="number" min="1" max="65535" :disabled="scanner.isRunning" /></FormField>
      <span class="hint">{{ t("portStandardHint") }}</span>
    </FormGrid>

    <FormGrid class="">
      <label>{{ t("uiNote") }}</label>
      <span class="hint">
        {{ t("ipNote") }}
      </span>
    </FormGrid>

    <FormGrid class="">
      <label />
      <button class="primary" :disabled="!canStart" @click="start">
        ▶ {{ t("scanNetwork") }}
      </button>
    </FormGrid>
  </div>
</template>

<style scoped>
.short {
  min-width: auto !important;
}

.hint {
  font-size: 11px;
  color: var(--fg-dim);
}
</style>
