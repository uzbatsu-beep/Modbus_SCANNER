<script setup lang="ts">
import {computed,useId} from "vue";
import {t} from "@/i18n";
import ValidationMessage from "./ValidationMessage.vue";
import {parseHex,formatHex,type HexMode} from "@/domain/validation/modbus";
const model=defineModel<string>({required:true});
const props=defineProps<{mode:HexMode;maxItems:number;label:string;disabled?:boolean}>();
const id=useId();
const result=computed(()=>parseHex(model.value,props.mode,props.maxItems));
const preview=computed(()=>result.value.ok?formatHex(result.value.value,props.mode):"—");
</script>
<template><div class="hex-field"><label :for="id">{{label}} ({{t("uiDbLimit")}}: 1–{{maxItems}})</label><textarea :id="id" v-model="model" class="mono" rows="3" spellcheck="false" :disabled="disabled" :aria-invalid="!result.ok" :aria-describedby="!result.ok?id+'-error':undefined"/><ValidationMessage :id="id+'-error'" :error="result.ok?undefined:result.error"/><output class="mono">{{preview}}</output><span v-if="result.ok">{{t("uiDbCount")}}: {{result.value.length}}</span></div></template>
<style scoped>.hex-field{display:grid;gap:var(--ui-space);min-width:0}label{color:var(--fg-dim)}textarea{box-sizing:border-box;width:100%;min-width:0;background:var(--bg-input);color:var(--fg);border:1px solid var(--border);border-radius:var(--ui-radius);padding:var(--ui-space);font-size:var(--ui-font);resize:vertical}textarea[aria-invalid="true"]{border-color:var(--error)}textarea:focus-visible{outline:2px solid var(--ui-focus);outline-offset:-2px}output{overflow-wrap:anywhere;white-space:pre-wrap}</style>
