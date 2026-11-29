<script setup lang="ts">
import { t } from "@/i18n";
withDefaults(defineProps<{ variant?: "primary" | "secondary" | "warning" | "danger"; disabled?: boolean; loading?: boolean }>(), { variant: "secondary", disabled: false, loading: false });
</script>
<template>
  <button type="button" :class="variant==='warning'?'warn':variant==='secondary'?undefined:variant" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <slot/><span v-if="loading" class="ui-loading-text"> · {{ t("uiLoading") }}</span>
  </button>
</template>
<style scoped>.ui-loading-text{white-space:normal}</style>
