<script setup lang="ts">
import { t, fcLabel } from "@/i18n";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import { computed } from "vue";

import type { ScanParams } from "@/types/ipc";
import { FC } from "@/types/ipc";
import { useScannerStore } from "@/stores/scanner";

const params = defineModel<ScanParams>({ required: true });
const props=defineProps<{live?:boolean;register?:boolean;disabled?:boolean}>();

const scanner = useScannerStore();

function splitEntries(value: string): string[] {
  return value.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
}
const allowlistText = computed({
  get: () => (params.value.ip_allowlist ?? []).join(", "),
  set: (v: string) => { params.value.ip_allowlist = splitEntries(v); },
});
const exclusionsText = computed({
  get: () => (params.value.ip_exclusions ?? []).join(", "),
  set: (v: string) => { params.value.ip_exclusions = splitEntries(v); },
});

const READ_FCS = [FC.READ_COILS, FC.READ_DISCRETE_INPUTS, FC.READ_HOLDING_REGISTERS, FC.READ_INPUT_REGISTERS];

const tcpFraming = computed({
  get: (): "mbap" | "rtu" => params.value.tcp_framing ?? "mbap",
  set: (v: "mbap" | "rtu") => {
    params.value.tcp_framing = v;
  },
});

const tlsEnabled = computed({
  get: () => params.value.tls != null,
  set: (enabled: boolean) => {
    params.value.tls = enabled ? { client_cert: null, client_key: null } : null;
  },
});

function toggleProbe(fc: number) {
  const i = params.value.probe_functions.indexOf(fc);
  if (i >= 0) params.value.probe_functions.splice(i, 1);
  else params.value.probe_functions.push(fc);
}
</script>

<template>
  <div class="panel">
    <div class="panel-title">{{ t("scanParamsTitle") }}</div>

    <FormGrid v-if="!live">
      <FormField :label='t("timeout")'><input v-model.number="params.timeout_ms" type="number" min="50" max="10000" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <FormField :label='t("gap")'><input v-model.number="params.request_gap_ms" type="number" min="0" max="1000" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
    </FormGrid>

    <FormGrid >
      <FormField v-if="!live" :label='t("retries")'><input v-model.number="params.retries" type="number" min="0" max="5" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <FormField :label='t("ipConcurrency")'><input v-model.number="params.ip_concurrency" type="number" min="1" max="256" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
    </FormGrid>

    <FormGrid >
      <FormField :label='t("otQuietMode")'><input type="checkbox" v-model="params.quiet_mode" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <span class="hint">{{ t("otQuietHint") }}</span>
    </FormGrid>

    <FormGrid >
      <FormField :label='t("otAllowlist")'><input v-model="allowlistText" class="wide" placeholder="192.168.1.0/24, 10.0.0.5" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
    </FormGrid>
    <FormGrid >
      <FormField :label='t("otExclusions")'><input v-model="exclusionsText" class="wide" placeholder="192.168.1.254" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
    </FormGrid>
    <div class="hint">{{ t("otAllowlistHint") }}</div>

    <FormGrid v-if="!register">
      <label>{{ t("probeFcs") }}</label>
      <label v-for="fc in READ_FCS" :key="fc" class="check">
        <input
          type="checkbox"
          :checked="params.probe_functions.includes(fc)"
          :disabled="(!scanner.canStart||props.disabled)"
          @change="toggleProbe(fc)"
        />
        {{ fcLabel(fc) }}
      </label>
    </FormGrid>

    <FormGrid v-if="!register">
      <FormField :label='t("stopFirst")'><input type="checkbox" v-model="params.stop_on_first" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <FormField :label='t("identify")'><input type="checkbox" v-model="params.identify_devices" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <span class="hint">{{ t("identifyHint") }}</span>
    </FormGrid>

    <FormGrid v-if="!live">
      <FormField :label='t("tcpAdu")'><select v-model="tcpFraming" :disabled="(!scanner.canStart||props.disabled)">
        <option value="mbap">{{ t("mbap") }}</option>
        <option value="rtu">{{ t("rtuOverTcp") }}</option>
      </select></FormField>
      <FormField :label='t("udpMbap")'><input type="checkbox" v-model="params.udp_mbap" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <span class="hint">{{ t("tcpAduHint") }}</span>
    </FormGrid>

    <FormGrid v-if="!live">
      <FormField :label='t("tlsTitle")'><input type="checkbox" v-model="tlsEnabled" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <span class="hint">{{ t("tlsHint") }}</span>
    </FormGrid>

    <FormGrid v-if="!live&&tlsEnabled" >
      <FormField :label='t("tlsCert")'><input v-model="params.tls!.client_cert" class="wide" placeholder="client.pem" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
      <FormField :label='t("tlsKey")'><input v-model="params.tls!.client_key" class="wide" placeholder="client.key" :disabled="(!scanner.canStart||props.disabled)" /></FormField>
    </FormGrid>

    <div class="hint">
      {{ t("uiScanAdvice") }}
    </div>
  </div>
</template>

<style scoped>
.short {
  min-width: auto !important;
}

.check {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: auto !important;
  font-size: 12px;
  cursor: pointer;
}

.hint {
  font-size: 11px;
  color: var(--fg-dim);
  margin-top: 6px;
}
</style>
