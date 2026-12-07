<script setup lang="ts">
import {computed,useId} from "vue";
import {t} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import ValidationMessage from "@/ui/engineering/ValidationMessage.vue";
import {parseSerial,isValidSerialPortName,type SerialDraft,type SerialMode} from "@/domain/validation/communication";
const model=defineModel<SerialDraft>({required:true});
const props=defineProps<{mode:SerialMode;disabled?:boolean;ports?:string[];sweep?:boolean}>();
const id=useId();
const result=computed(()=>parseSerial(model.value,props.mode));
const bits=computed(()=> (props.mode==="serial_rtu"?["8"]:["7","8"]).map(v=>({value:v,label:v})));
const parity=computed(()=>[{value:"none",label:t("uiDcNone")},{value:"even",label:t("uiDcEven")},{value:"odd",label:t("uiDcOdd")}]);
const stops=[{value:"1",label:"1"},{value:"2",label:"2"}];
function set(key:keyof SerialDraft,value:string){model.value={...model.value,[key]:value};}
</script>
<template><div class="comm-field">
 <FormGrid v-if="ports?.length"><FormField :label="t('uiSiAvailablePorts')"><UiSelect :model-value="model.port" @update:model-value="set('port',$event)" :options="Array.from(new Set([model.port,...ports])).filter(Boolean).map(p=>({value:p,label:p}))" :disabled="disabled"/></FormField></FormGrid>
 <FormGrid><FormField :label="t('port')"><UiInput :model-value="model.port" @update:model-value="set('port',$event)" :disabled="disabled" :invalid="!isValidSerialPortName(model.port)" :aria-describedby="id"/></FormField><FormField v-if="!sweep" :label="t('baud')"><UiInput :model-value="model.baud" @update:model-value="set('baud',$event)" inputmode="numeric" :disabled="disabled" :aria-describedby="id"/></FormField></FormGrid>
 <FormGrid v-if="!sweep"><FormField :label="t('uiDcDataBits')"><UiSelect :model-value="model.dataBits" @update:model-value="set('dataBits',$event)" :options="bits" :disabled="disabled"/></FormField><FormField :label="t('uiDcParity')"><UiSelect :model-value="model.parity" @update:model-value="set('parity',$event)" :options="parity" :disabled="disabled"/></FormField><FormField :label="t('uiDcStopBits')"><UiSelect :model-value="model.stopBits" @update:model-value="set('stopBits',$event)" :options="stops" :disabled="disabled"/></FormField></FormGrid>
 <ValidationMessage :id="id" :error="result.ok?undefined:result.error"/><p class="wb-muted">{{t("uiDcSerialHint")}}</p>
</div></template>
<style scoped>.comm-field{min-width:0;display:grid;gap:var(--ui-space)}</style>
