<script setup lang="ts">
import { t, fcLabel } from "@/i18n";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import { computed, reactive, ref, toRaw } from "vue";

import type { DeviceTarget, RegisterScanMode, ScanTarget } from "@/types/ipc";
import { basicTarget, targetEndpoint, targetPort, targetMode } from "@/types/deviceTarget";
import { useDevicesStore } from "@/stores/devices";
import { useScannerStore } from "@/stores/scanner";

const emit = defineEmits<{ (e: "start", target: ScanTarget): void }>();

const scanner = useScannerStore();
const devices = useDevicesStore();

const form = reactive({
  kind: "tcp" as "rtu" | "ascii" | "tcp" | "udp",
  endpoint: "192.168.1.1",
  port: 502,
  unit_id: 1,
  serial_port: "COM3",
  baud_rate: 9600,
  function: 0x03,
  start: 0,
  end: 999,
  mode: "balanced" as RegisterScanMode,
  batch: 0,
});

const selectedTarget=ref<DeviceTarget|null>(null);
const isSerial = computed(() => form.kind === "rtu" || form.kind === "ascii");
const validRange = computed(()=>Number.isInteger(form.start)&&Number.isInteger(form.end)&&form.start>=0&&form.end<=65535&&form.start<=form.end);
const canStart = computed(
  () =>
    (selectedTarget.value!==null || (isSerial.value?form.serial_port.trim().length>0:form.endpoint.trim().length>0)) &&
    validRange.value &&
    scanner.canStart
);

function useSelected() {
  const dev=devices.selected;
  if (!dev) return;
  // Snapshot the exact discovered mode and access settings. No reconstruction
  // from global scan framing or default serial parameters.
  selectedTarget.value=structuredClone(toRaw(dev.target));
  form.unit_id=dev.target.unit_id;
}
function target(): DeviceTarget {
  if (selectedTarget.value) return {...selectedTarget.value,unit_id:form.unit_id};
  return basicTarget(form.kind,form.endpoint.trim(),form.port,form.unit_id,{
    port_name:form.serial_port.trim(),baud_rate:form.baud_rate,data_bits:"eight",parity:"none",stop_bits:"one",
  });
}

function start() {
  if (!canStart.value) return;
  emit("start", {
    type: "register_scan",
    scan: {
      target: target(),
      function: form.function,
      start: form.start,
      end: form.end,
      mode: form.mode,
      batch: form.batch,
    },
  });
}
</script>

<template>
  <div class="panel">
    <div class="panel-title">{{ t("regScanTitle") }}</div>

    <FormGrid class="">
      <FormField :label='t("transport")'><span v-if="selectedTarget">{{ targetMode(selectedTarget) }}</span><select v-else v-model="form.kind" :disabled="scanner.isRunning">
        <option value="tcp">TCP</option>
        <option value="udp">UDP</option>
        <option value="rtu">RTU (serial)</option>
        <option value="ascii">ASCII (serial)</option>
      </select></FormField>
      <FormField :label='t("unit")'><input v-model.number="form.unit_id" type="number" min="0" max="255" :disabled="scanner.isRunning" /></FormField>
      <button v-if="devices.selected" :disabled="scanner.isRunning" @click="useSelected">
        {{ t("fromSelected") }}
      </button>
      <button v-if="selectedTarget" :disabled="scanner.isRunning" @click="selectedTarget=null">{{ t("transport") }}: {{ targetEndpoint(selectedTarget) }}{{ targetPort(selectedTarget) ? ":"+targetPort(selectedTarget) : "" }} ×</button>
    </FormGrid>

    <FormGrid v-if="!selectedTarget && !isSerial" class="">
      <FormField :label='t("host")'><input v-model="form.endpoint" placeholder="192.168.1.1" :disabled="scanner.isRunning" /></FormField>
      <FormField :label='t("port")'><input v-model.number="form.port" type="number" min="1" max="65535" :disabled="scanner.isRunning" /></FormField>
    </FormGrid>

    <FormGrid v-else-if="!selectedTarget" class="">
      <FormField :label='t("port")'><input v-model="form.serial_port" placeholder="COM3" :disabled="scanner.isRunning" /></FormField>
      <FormField :label='t("baud")'><input v-model.number="form.baud_rate" type="number" :disabled="scanner.isRunning" /></FormField>
    </FormGrid>

    <FormGrid class="">
      <FormField :label='t("function")'><select v-model.number="form.function" :disabled="scanner.isRunning">
        <option :value="0x01">{{ fcLabel(0x01) }}</option>
        <option :value="0x02">{{ fcLabel(0x02) }}</option>
        <option :value="0x03">{{ fcLabel(0x03) }}</option>
        <option :value="0x04">{{ fcLabel(0x04) }}</option>
      </select></FormField>
      <FormField :label='t("uiAddressFrom")'><input v-model.number="form.start" type="number" min="0" max="65535" :disabled="scanner.isRunning" /></FormField>
      <FormField :label='t("to")'><input v-model.number="form.end" type="number" min="0" max="65535" :disabled="scanner.isRunning" /></FormField>
    </FormGrid>

    <FormGrid class="">
      <FormField :label='t("strategy")'><select v-model="form.mode" :disabled="scanner.isRunning">
        <option value="quick">{{ t("quickMode") }}</option>
        <option value="balanced">{{ t("balancedMode") }}</option>
        <option value="deep">{{ t("deepMode") }}</option>
      </select></FormField>
      <FormField :label='t("blockSize")'><input v-model.number="form.batch" type="number" min="0" max="2000" :disabled="scanner.isRunning" /></FormField>
    </FormGrid>

    <FormGrid class="">
      <label />
      <button class="primary" :disabled="!canStart" @click="start">
        ▶ {{ t("scanAddresses") }} {{ validRange ? form.end - form.start + 1 : "—" }} {{ t("addresses") }}
      </button>
      <span v-if="!validRange" role="alert" class="ui-field-error">{{ t("uiInvalidRange") }}</span>
      <span class="hint">
        {{ t("timeoutRules") }}
      </span>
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
