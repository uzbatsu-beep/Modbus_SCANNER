<script setup lang="ts">
import {t, type TranslationKey} from "@/i18n";
import type {EngineeringError} from "@/domain/validation/modbus";
defineProps<{error?: EngineeringError; id?: string}>();
const labels: Record<EngineeringError, TranslationKey> = {
 required:"uiDbRequired", syntax:"uiDbSyntax", range:"uiDbOutOfRange", unsupported:"uiDbUnsupported",
 space:"uiDbSpace", order:"uiDbOrder", overflow:"uiDbOverflow", unrepresentable:"uiDbUnrepresentable", length:"uiDbLength"
};
</script>
<template><span v-if="error" :id="id" class="engineering-error" role="alert">{{t(labels[error])}}</span></template>
<style scoped>.engineering-error{color:var(--error);overflow-wrap:anywhere;font-size:var(--ui-font)}</style>
