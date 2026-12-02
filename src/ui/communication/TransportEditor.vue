<script setup lang="ts">
import {computed} from "vue";
import {t,type TranslationKey} from "@/i18n";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import UiInput from "@/ui/primitives/UiInput.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import FormGroup from "@/ui/FormGroup.vue";
import ValidationMessage from "@/ui/engineering/ValidationMessage.vue";
import UnitIdInput from "@/ui/engineering/UnitIdInput.vue";
import EndpointInput from "./EndpointInput.vue";
import SerialConfigEditor from "./SerialConfigEditor.vue";
import TimingEditor from "./TimingEditor.vue";
import {MODES,isSerial,unitPolicy,parseSerial,parseEndpoint,parseTiming,parseTls,capability,type TransportDraft,type ModeDraft,type TransportMode,type Operation,type NetworkMode,type SerialMode} from "@/domain/validation/communication";
import {parseUnitId} from "@/domain/validation/modbus";
const model=defineModel<TransportDraft>({required:true});
const props=defineProps<{disabled?:boolean;live?:boolean;range?:boolean;serialOnly?:boolean;ports?:string[]}>();
const labels:Record<TransportMode,string>={serial_rtu:"Serial RTU",serial_ascii:"Serial ASCII",tcp_mbap:"TCP MBAP",tcp_rtu:"TCP RTU",tcp_tls:"TCP TLS (MBAP)",udp_mbap:"UDP MBAP",udp_rtu:"UDP RTU"};
const options=computed(()=>MODES.filter(m=>!props.serialOnly||isSerial(m)).map(m=>({value:m,label:labels[m]})));
const active=computed(()=>model.value.drafts[model.value.mode]);
const networkMode=computed(()=>model.value.mode as NetworkMode);
const serialMode=computed(()=>model.value.mode as SerialMode);
const tls=computed(()=>parseTls(active.value.tls));
const valid=computed(()=>{
 const mode=model.value.mode,d=active.value;
 const endpoint=isSerial(mode)?parseSerial(d.serial,mode):parseEndpoint(d.endpoint,mode);
 return endpoint.ok&&parseTiming(d.timing,mode).ok&&parseUnitId(d.unit,unitPolicy(mode)).ok&&(mode!=="tcp_tls"||tls.value.ok);
});
const ops:{key:Operation;label:TranslationKey}[]=[{key:"discovery",label:"uiDcDiscovery"},{key:"manual",label:"uiDcManual"},{key:"register",label:"uiDcRegister"},{key:"monitor",label:"uiDcMonitor"}];
const states={mapped:"uiDcMapped",blocked:"uiDcBlocked",audit:"uiDcAudit"} as const;
function selectMode(value:string){if(MODES.some(m=>m===value))model.value={...model.value,mode:value as TransportMode};}
function set<K extends keyof ModeDraft>(key:K,value:ModeDraft[K]){const m=model.value.mode;model.value={...model.value,drafts:{...model.value.drafts,[m]:{...active.value,[key]:value}}};}
</script>
<template><div class="transport-editor">
 <FormGrid><FormField :label="t('uiDcProtocol')"><UiSelect :model-value="model.mode" @update:model-value="selectMode" :options="options" :disabled="disabled"/></FormField></FormGrid>
 <p class="wb-muted">{{t("uiDcModeDraft")}}</p>
 <FormGroup v-if="isSerial(model.mode)" :label="t('uiDcSerial')"><SerialConfigEditor :model-value="active.serial" @update:model-value="set('serial',$event)" :mode="serialMode" :ports="ports" :sweep="serialOnly" :disabled="disabled"/></FormGroup>
 <FormGroup v-else :label="t('uiDcEndpoint')"><EndpointInput :model-value="active.endpoint" @update:model-value="set('endpoint',$event)" :mode="networkMode" :scope-only="range" :disabled="disabled"/></FormGroup>
 <FormGroup v-if="model.mode==='tcp_tls'" :label="t('uiDcTls')"><FormGrid><FormField :label="t('uiDcCert')"><UiInput :model-value="active.tls.cert" @update:model-value="set('tls',{...active.tls,cert:$event})" :disabled="disabled" :invalid="!tls.ok"/></FormField><FormField :label="t('uiDcKey')"><UiInput :model-value="active.tls.key" @update:model-value="set('tls',{...active.tls,key:$event})" :disabled="disabled" :invalid="!tls.ok"/></FormField></FormGrid><ValidationMessage :error="tls.ok?undefined:tls.error"/><p class="wb-muted">{{t("uiDcTlsHint")}}</p></FormGroup>
 <UnitIdInput v-if="!range" :model-value="active.unit" @update:model-value="set('unit',$event)" :policy="unitPolicy(model.mode)" :disabled="disabled"/>
 <FormGroup :label="t('uiDcTiming')"><TimingEditor :model-value="active.timing" @update:model-value="set('timing',$event)" :mode="model.mode" :live="live" :disabled="disabled"/></FormGroup>
 <div v-if="!live" class="capabilities"><span v-for="op in ops" :key="op.key">{{t(op.label)}}: <span class="tag" :class="capability(model.mode,op.key)==='mapped'?'ok':'warn'">{{t(states[capability(model.mode,op.key)])}}</span></span></div>
 <p v-if="!live"><span class="tag" :class="valid?'ok':'error'">{{t(valid?"uiDbValid":"uiDbInvalid")}}</span> {{t("uiDcFixture")}}</p>
</div></template>
<style scoped>.transport-editor{min-width:0;display:grid;gap:var(--ui-space)}.capabilities{display:flex;flex-wrap:wrap;gap:var(--ui-space)}.capabilities>span{overflow-wrap:anywhere}</style>
