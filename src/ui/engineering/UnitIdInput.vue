<script setup lang="ts">
import {computed,useId} from "vue";
import {t} from "@/i18n";
import UiInput from "@/ui/primitives/UiInput.vue";
import ValidationMessage from "./ValidationMessage.vue";
import {parseUnitId,type UnitPolicy} from "@/domain/validation/modbus";
const model=defineModel<string>({required:true});
const props=defineProps<{policy:UnitPolicy;label?:string;disabled?:boolean}>();
const id=useId();
const result=computed(()=>parseUnitId(model.value,props.policy));
</script>
<template><div class="engineering-field"><label :for="id">{{label||t("uiDbUnitId")}}</label><div class="engineering-row"><UiInput :id="id" v-model="model" inputmode="numeric" class="mono" :disabled="disabled" :invalid="!result.ok" :aria-describedby="!result.ok?id+'-error':undefined"/><span>1–{{policy==="serial"?247:255}}</span></div><ValidationMessage :id="id+'-error'" :error="result.ok?undefined:result.error"/></div></template>
<style scoped>.engineering-field{display:grid;gap:var(--ui-space);min-width:0}.engineering-row{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ui-space)}label{color:var(--fg-dim)}input{min-width:0;max-width:100%}</style>
