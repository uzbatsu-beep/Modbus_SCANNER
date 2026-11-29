<script setup lang="ts">
import { computed } from "vue";
import UiInput from "./UiInput.vue";
import { parseIntegerDraft } from "@/domain/validation/integer";
const model = defineModel<string>({ required: true });
const props = defineProps<{ min: number; max: number; disabled?: boolean }>();
const result = computed(() => parseIntegerDraft(model.value, props.min, props.max));
</script>
<template><UiInput v-model="model" inputmode="numeric" :disabled="disabled" :invalid="!result.ok"/></template>
