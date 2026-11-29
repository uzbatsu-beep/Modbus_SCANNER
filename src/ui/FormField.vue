<script setup lang="ts">
defineProps<{label:string}>();
</script>
<template><label class="ui-form-field"><span class="ui-field-label">{{ label }}</span><span class="ui-field-control"><slot/></span></label></template>
