<script setup lang="ts">
const model = defineModel<string>({ required: true });
defineProps<{ options: readonly { value: string; label: string; disabled?: boolean }[]; disabled?: boolean; invalid?: boolean }>();
</script>
<template><select v-model="model" :disabled="disabled" :aria-invalid="invalid || undefined"><option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">{{ option.label }}</option></select></template>
