<script setup lang="ts">
const model = defineModel<boolean>({ required: true });
defineProps<{ disabled?: boolean }>();
</script>
<template><input v-model="model" type="checkbox" :disabled="disabled"/></template>
