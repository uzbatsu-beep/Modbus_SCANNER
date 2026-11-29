<script setup lang="ts">
import {computed,useId} from "vue";
import {t} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import ValidationMessage from "./ValidationMessage.vue";
import {parseQuantity,functionRule} from "@/domain/validation/modbus";
const model=defineModel<string>({required:true});
const props=defineProps<{fc:number;start:number|null;disabled?:boolean}>();
const id=useId();
const result=computed(()=>parseQuantity(model.value,props.fc,props.start));
const rule=computed(()=>functionRule(props.fc));
</script>
<template><div class="engineering-field"><label :for="id">{{t("uiDbQuantity")}}</label><div class="engineering-row"><UiInput :id="id" v-model="model" inputmode="numeric" class="mono" :disabled="disabled" :invalid="!result.ok" :aria-describedby="!result.ok?id+'-error':undefined"/><span v-if="rule">{{t("uiDbLimit")}}: 1–{{rule.max}} {{t(rule.space==="coils"||rule.space==="discrete_inputs"?"uiDbBits":"uiDbRegisters")}}</span></div><ValidationMessage :id="id+'-error'" :error="result.ok?undefined:result.error"/></div></template>
<style scoped>.engineering-field{display:grid;gap:var(--ui-space);min-width:0}.engineering-row{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ui-space)}label{color:var(--fg-dim)}input{min-width:0;max-width:100%}</style>
