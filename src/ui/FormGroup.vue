<script setup lang="ts">
defineProps<{label:string}>();
</script>
<template><fieldset class="ui-form-group"><legend>{{ label }}</legend><slot/></fieldset></template>
