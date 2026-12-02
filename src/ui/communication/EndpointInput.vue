<script setup lang="ts">
import {computed,useId} from "vue";
import {t} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import UiCheckbox from "@/ui/primitives/UiCheckbox.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import ValidationMessage from "@/ui/engineering/ValidationMessage.vue";
import {parseEndpoint,parseEndpointHost,defaultPort,type EndpointDraft,type NetworkMode} from "@/domain/validation/communication";
import {parseIntegerDraft} from "@/domain/validation/integer";
const model=defineModel<EndpointDraft>({required:true});
const props=defineProps<{mode:NetworkMode;disabled?:boolean;scopeOnly?:boolean}>();
const host=computed(()=>parseEndpointHost(model.value.host,props.mode));
const port=computed(()=>parseIntegerDraft(model.value.port,1,65535));
const result=computed(()=>parseEndpoint(model.value,props.mode));
const udp=computed(()=>props.mode==='udp_mbap'||props.mode==='udp_rtu');
const id=useId();
function set<K extends keyof EndpointDraft>(key:K,value:EndpointDraft[K]){model.value={...model.value,[key]:value};}
</script>
<template><div class="comm-field">
 <FormGrid v-if="!scopeOnly"><FormField :label="t(udp?'uiCfUdpHost':'uiDcHost')"><UiInput :model-value="model.host" @update:model-value="set('host',$event)" :invalid="!host.ok" :disabled="disabled" :aria-describedby="!host.ok?id+'-host':undefined"/></FormField><ValidationMessage :id="id+'-host'" :error="host.ok?undefined:host.error"/></FormGrid>
 <FormGrid><label><UiCheckbox :model-value="model.overridePort" @update:model-value="set('overridePort',$event)" :disabled="disabled"/> {{t("uiDcOverride")}}</label><FormField :label="t('port')"><UiInput :model-value="model.overridePort?model.port:String(defaultPort(mode))" @update:model-value="set('port',$event)" inputmode="numeric" :disabled="disabled||!model.overridePort" :invalid="model.overridePort&&!port.ok" :aria-describedby="model.overridePort&&!port.ok?id+'-port':undefined"/></FormField><ValidationMessage :id="id+'-port'" :error="model.overridePort&&!port.ok?port.error:undefined"/></FormGrid>
 <output v-if="result.ok&&!scopeOnly">{{t("uiDcEffectivePort")}}: {{result.value.port}}</output><p v-if="!scopeOnly" class="wb-muted">{{t(udp?"uiCfUdpHostHint":"uiDcHostHint")}}</p>
</div></template>
<style scoped>.comm-field{min-width:0;display:grid;gap:var(--ui-space)}</style>
