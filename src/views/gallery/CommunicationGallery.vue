<script setup lang="ts">
import {ref} from "vue";
import {t} from "@/i18n";
import TransportEditor from "@/ui/communication/TransportEditor.vue";
import IpRangeInput from "@/ui/communication/IpRangeInput.vue";
import FormGroup from "@/ui/FormGroup.vue";
import {makeTransportDraft,type IpRangeDraft} from "@/domain/validation/communication";
const transport=ref(makeTransportDraft("COM3"));
const scope=ref<IpRangeDraft>({kind:"cidr",single:"192.0.2.1",from:"192.0.2.1",to:"192.0.2.10",cidr:"192.0.2.0/24"});
</script>
<template><section class="panel"><h2 class="panel-title">{{t("uiDcCommunication")}}</h2><TransportEditor v-model="transport"/><FormGroup :label="t('uiDcScope')"><IpRangeInput v-model="scope"/></FormGroup></section></template>
<style scoped>.panel{min-width:0;margin:0;display:grid;gap:var(--ui-space)}</style>
