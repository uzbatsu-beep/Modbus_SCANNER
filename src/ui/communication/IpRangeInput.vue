<script setup lang="ts">
import {computed,useId} from "vue";
import {t,type TranslationKey} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import ValidationMessage from "@/ui/engineering/ValidationMessage.vue";
import {parseIpRange,type IpRangeDraft} from "@/domain/validation/communication";
const model=defineModel<IpRangeDraft>({required:true});
defineProps<{disabled?:boolean}>();
const id=useId();
const options=computed(()=>[{value:"single",label:t("uiDcSingle")},{value:"range",label:t("uiDcRange")},{value:"cidr",label:t("uiDcCidr")}]);
const fields=computed(()=>{const a:{key:"single"|"from"|"to"|"cidr";label:TranslationKey}[]=model.value.kind==="single"?[{key:"single",label:"uiDcSingle"}]:model.value.kind==="range"?[{key:"from",label:"uiDbFrom"},{key:"to",label:"uiDbTo"}]:[{key:"cidr",label:"uiDcCidr"}];return a;});
const result=computed(()=>parseIpRange(model.value));
function setKind(value:string){if(value==="single"||value==="range"||value==="cidr")model.value={...model.value,kind:value};}
function set(key:"single"|"from"|"to"|"cidr",value:string){model.value={...model.value,[key]:value};}
</script>
<template><div class="comm-field"><FormGrid><FormField :label="t('uiDbMode')"><UiSelect :model-value="model.kind" @update:model-value="setKind" :options="options" :disabled="disabled"/></FormField></FormGrid><FormGrid><FormField v-for="f in fields" :key="f.key" :label="t(f.label)"><UiInput :model-value="model[f.key]" @update:model-value="set(f.key,$event)" :disabled="disabled" :invalid="!result.ok" :aria-describedby="!result.ok?id:undefined"/></FormField></FormGrid><ValidationMessage :id="id" :error="result.ok?undefined:result.error"/><output v-if="result.ok" class="mono">{{result.value.from}} – {{result.value.to}} · {{result.value.count}}</output><p class="wb-muted">{{t("uiDcRangeHint")}}</p></div></template>
<style scoped>.comm-field{min-width:0;display:grid;gap:var(--ui-space)}output{overflow-wrap:anywhere}</style>
