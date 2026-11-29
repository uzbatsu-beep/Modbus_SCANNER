<script setup lang="ts">
import {computed} from "vue";
import {t} from "@/i18n";
import UnitIdInput from "./UnitIdInput.vue";
import ValidationMessage from "./ValidationMessage.vue";
import {parseUnitRange,type UnitPolicy} from "@/domain/validation/modbus";
const model=defineModel<{from:string;to:string}>({required:true});
const props=defineProps<{policy:UnitPolicy;disabled?:boolean}>();
const from=computed({get:()=>model.value.from,set:(v:string)=>model.value={...model.value,from:v}});
const to=computed({get:()=>model.value.to,set:(v:string)=>model.value={...model.value,to:v}});
const result=computed(()=>parseUnitRange(from.value,to.value,props.policy));
</script>
<template><div class="range-grid"><UnitIdInput v-model="from" :label="t('uiDbFrom')" :policy="policy" :disabled="disabled"/><UnitIdInput v-model="to" :label="t('uiDbTo')" :policy="policy" :disabled="disabled"/><output v-if="result.ok">{{t("uiDbCount")}}: {{result.value.count}}</output><ValidationMessage v-else-if="result.error==='order'" :error="result.error"/></div></template>
<style scoped>.range-grid{display:grid;gap:var(--ui-space);min-width:0}</style>
