<script setup lang="ts">
import {computed} from "vue";
import {t,fcLabel} from "@/i18n";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import {functionsFor,type FunctionContext} from "@/domain/validation/modbus";
const model=defineModel<number>({required:true});
const props=defineProps<{context:FunctionContext;disabled?:boolean}>();
const codes=computed(()=>functionsFor(props.context));
const options=computed(()=>codes.value.map(fc=>({value:String(fc),label:fc===15?t("uiDbFc15"):fc===16?t("uiDbFc16"):fcLabel(fc)})));
const selected=computed({get:()=>String(model.value),set:(v:string)=>{const n=Number(v);if(codes.value.some(fc=>fc===n))model.value=n;}});
</script>
<template><UiSelect v-model="selected" :options="options" :invalid="!codes.some(fc=>fc===model)" :disabled="disabled"/></template>
