<script setup lang="ts">
const model = defineModel<string>({ required: true });
defineProps<{ disabled?: boolean; invalid?: boolean; inputmode?: "text" | "numeric" | "decimal" }>();
</script>
<template><input v-model="model" type="text" :inputmode="inputmode" :disabled="disabled" :aria-invalid="invalid || undefined"/></template>
<style scoped>input[aria-invalid="true"]{border-color:var(--error)}</style>
