<script setup lang="ts">
import {computed} from "vue";
import {t} from "@/i18n";
import AddressInput from "./AddressInput.vue";
import ValidationMessage from "./ValidationMessage.vue";
import {parseAddressRange,type AddressDraft} from "@/domain/validation/modbus";
const model=defineModel<{from:AddressDraft;to:AddressDraft}>({required:true});
const props=defineProps<{fc:number;disabled?:boolean}>();
const from=computed({get:()=>model.value.from,set:(v:AddressDraft)=>model.value={...model.value,from:v}});
const to=computed({get:()=>model.value.to,set:(v:AddressDraft)=>model.value={...model.value,to:v}});
const result=computed(()=>parseAddressRange(from.value,to.value,props.fc));
</script>
<template><div class="range-grid"><AddressInput v-model="from" :label="t('uiDbFrom')" :fc="fc" :disabled="disabled"/><AddressInput v-model="to" :label="t('uiDbTo')" :fc="fc" :disabled="disabled"/><output v-if="result.ok">{{t("uiDbCount")}}: {{result.value.count}}</output><ValidationMessage v-else-if="result.error==='order'" :error="result.error"/></div></template>
<style scoped>.range-grid{display:grid;gap:var(--ui-space);min-width:0}</style>
