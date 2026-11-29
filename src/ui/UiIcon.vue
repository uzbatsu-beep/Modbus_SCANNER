<script setup lang="ts">
const props=defineProps<{name:string}>();
const paths:Record<string,string>={
 scan:"M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5 M8 12h8",
 devices:"M5 5h14v14H5z M9 9h6v6H9z M2 9h3 M2 15h3 M19 9h3 M19 15h3",
 registers:"M3 4h18v16H3z M3 9h18 M3 14h18 M9 4v16",monitor:"M3 12h4l3-7 4 14 3-7h4",
 manual:"M4 5h16v14H4z M7 9l4 3-4 3 M13 15h4",traffic:"M3 8h17 M16 4l4 4-4 4 M21 16H4 M8 12l-4 4 4 4",
 profiles:"M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8",
 diff:"M5 3h6v18H5z M14 3h5v18h-5 M7 8h2 M7 12h2 M15 16h3",
 settings:"M12 3v4 M12 17v4 M3 12h4 M17 12h4 M5.6 5.6l3 3 M15.4 15.4l3 3 M18.4 5.6l-3 3 M8.6 15.4l-3 3 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10",
 gallery:"M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z",
 left:"M3 4h18v16H3z M9 4v16",right:"M3 4h18v16H3z M15 4v16",bottom:"M3 4h18v16H3z M3 14h18",
 reset:"M4 10a8 8 0 1 1 1 7 M4 4v6h6",sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",moon:"M20 15a8 8 0 0 1-11-11 8 8 0 1 0 11 11",
};
</script>
<template><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path :d="paths[props.name] || paths.gallery"/></svg></template>
<style scoped>.ui-icon{width:16px;height:16px;flex:none;vertical-align:middle}</style>
