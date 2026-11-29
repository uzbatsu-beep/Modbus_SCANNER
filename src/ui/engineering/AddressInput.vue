<script setup lang="ts">
import {computed,ref,useId} from "vue";
import {t} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import ValidationMessage from "./ValidationMessage.vue";
import {parseAddress,changeAddressFormat,formatAddress,type AddressDraft,type AddressFormat,type EngineeringError} from "@/domain/validation/modbus";
const model=defineModel<AddressDraft>({required:true});
const props=defineProps<{fc:number;label:string;disabled?:boolean}>();
const id=useId();
const blocked=ref<EngineeringError>();
const result=computed(()=>parseAddress(model.value,props.fc));
const raw=computed({get:()=>model.value.raw,set:(v:string)=>{blocked.value=undefined;model.value={...model.value,raw:v};}});
const format=computed({get:()=>model.value.format,set:(v:string)=>{
 const next=changeAddressFormat(model.value,v as AddressFormat,props.fc);
 if(next.ok){model.value=next.value;blocked.value=undefined;}else{blocked.value=next.error;}
}});
const options=computed(()=>[{value:"dec",label:"DEC"},{value:"hex",label:"HEX"},{value:"ref5",label:t("uiDbRef5")},{value:"ref6",label:t("uiDbRef6")}]);
const preview=computed(()=>{const r=result.value;if(!r.ok)return "—";const h=formatAddress(r.value,"hex",props.fc);return h.ok?`${r.value} · ${h.value}`:"—";});
// Changing to an unrepresentable format is blocked; force the native select to reflect the retained format.
function restoreFormat(event:Event){const el=event.target as HTMLSelectElement;el.value=model.value.format;}
</script>
<template>
 <div class="engineering-field">
  <label :for="id">{{label}}</label>
  <div class="engineering-row">
   <UiSelect v-model="format" :options="options" :aria-label="t('uiDbFormat')" :disabled="disabled" @change="restoreFormat"/>
   <UiInput :id="id" v-model="raw" class="mono" :disabled="disabled" :invalid="!result.ok" :aria-describedby="!result.ok?id+'-error':undefined"/>
   <output class="mono">{{preview}}</output>
  </div>
  <ValidationMessage :id="id+'-error'" :error="result.ok?undefined:result.error"/>
  <div v-if="blocked"><span>{{t("uiDbSwitchBlocked")}} </span><ValidationMessage :error="blocked"/></div>
 </div>
</template>
<style scoped>.engineering-field{display:grid;gap:var(--ui-space);min-width:0}.engineering-row{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ui-space)}.engineering-row input,.engineering-row select{min-width:0;max-width:100%}.engineering-field label{color:var(--fg-dim)}output{overflow-wrap:anywhere}</style>
