<script setup lang="ts">
import {computed,useId} from "vue";
import {t,type TranslationKey} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import ValidationMessage from "@/ui/engineering/ValidationMessage.vue";
import {isTcp,type TimingDraft,type TransportMode} from "@/domain/validation/communication";
import {parseIntegerDraft} from "@/domain/validation/integer";
const model=defineModel<TimingDraft>({required:true});
const props=defineProps<{mode:TransportMode;disabled?:boolean;live?:boolean}>();
const id=useId();
const fields=computed(()=>{const all:{key:keyof TimingDraft;label:TranslationKey;min:number;max:number}[]=[{key:"connect",label:"uiDcConnect",min:1,max:20000},{key:"response",label:"uiDcResponse",min:50,max:10000},{key:"retries",label:"uiDcReadRetries",min:0,max:5},{key:"gap",label:"uiDcGap",min:0,max:1000}];return all.filter(f=>f.key!=="connect"||isTcp(props.mode)).map(f=>({...f,result:parseIntegerDraft(model.value[f.key],f.min,f.max)}));});
function set(key:keyof TimingDraft,value:string){model.value={...model.value,[key]:value};}
</script>
<template><div class="comm-field"><FormGrid v-for="f in fields" :key="f.key"><FormField :label="t(f.label)"><UiInput :model-value="model[f.key]" @update:model-value="set(f.key,$event)" inputmode="numeric" :invalid="!f.result.ok" :disabled="disabled" :aria-describedby="!f.result.ok?id+'-'+f.key:undefined"/></FormField><span>{{f.min}}–{{f.max}}</span><ValidationMessage :id="id+'-'+f.key" :error="f.result.ok?undefined:f.result.error"/></FormGrid><p v-if="isTcp(mode)" class="wb-muted">{{t(live?'uiSiConnectHint':'uiDcConnectHint')}}</p><p class="wb-muted">{{t("uiDcSingleShot")}}</p></div></template>
<style scoped>.comm-field{min-width:0;display:grid;gap:var(--ui-space)}</style>
