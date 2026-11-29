<script setup lang="ts">
import UiButton from "./UiButton.vue";
import UiIcon from "@/ui/UiIcon.vue";
defineProps<{ icon: string; label: string; disabled?: boolean; loading?: boolean }>();
</script>
<template><UiButton class="ui-icon-button" :aria-label="label" :title="label" :disabled="disabled" :loading="loading"><UiIcon :name="icon"/></UiButton></template>
