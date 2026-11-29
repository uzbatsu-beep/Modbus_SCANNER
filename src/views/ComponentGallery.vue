<script setup lang="ts">
import {computed,ref} from "vue";
import {t} from "@/i18n";
import {useWorkbenchStore} from "@/stores/workbench";
import {previewAddress} from "@/types/uiFoundation";
import UiIcon from "@/ui/UiIcon.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import FormGroup from "@/ui/FormGroup.vue";
const wb=useWorkbenchStore(),address=ref("8193"),checked=ref(true),example=ref("03"),clicks=ref(0);
const value=computed(()=>previewAddress(address.value));
const hex=computed(()=>value.value===null?"—":"0x"+value.value.toString(16).toUpperCase().padStart(4,"0"));
const densities=[{value:"compact",label:"uiCompact"},{value:"standard",label:"uiStandard"},{value:"comfort",label:"uiComfort"}] as const;
const tokens=["--bg","--bg-panel","--bg-input","--border","--fg","--fg-dim","--accent","--ok","--warn","--error"];
const rows=[{addr:"8193",value:"50.00 Hz",quality:"uiGood",cls:"ok"},{addr:"8194",value:"49.98 Hz",quality:"uiStale",cls:"warn"},{addr:"8195",value:"—",quality:"uiTimeout",cls:"error"},{addr:"8196",value:"—",quality:"uiDisconnected",cls:"dim"}] as const;
</script>
<template>
 <div class="gallery"><h1>{{t("navGallery")}}</h1><p class="wb-muted">{{t("uiGalleryHint")}}</p>
  <section class="panel"><h2 class="panel-title">{{t("uiDensity")}}</h2><div class="gallery-controls"><button v-for="d in densities" :key="d.value" :aria-pressed="wb.density===d.value" @click="wb.setDensity(d.value)">{{t(d.label)}}</button></div></section>
  <section class="panel"><h2 class="panel-title">{{t("uiTokens")}}</h2><div class="gallery-tokens"><div v-for="token in tokens" :key="token"><div class="gallery-swatch" :style="{background:'var('+token+')'}"/><code>{{token}}</code></div></div></section>
  <section class="panel"><h2 class="panel-title">{{t("uiControls")}}</h2>
   <div class="gallery-controls"><button class="primary" @click="clicks++">{{t("uiPrimary")}} ({{clicks}})</button><button @click="clicks=0">{{t("uiSecondary")}}</button><button class="danger" @click="clicks=0">{{t("uiDanger")}}</button><button disabled>{{t("uiDisabled")}}</button><button class="ui-icon-button" :aria-label="t('uiFocus')" :title="t('uiFocus')" @click="clicks++"><UiIcon name="settings"/></button></div>
   <FormGroup :label="t('uiAddress')"><p class="wb-muted">{{t("uiGalleryAddressHint")}}</p><FormGrid><FormField :label="t('uiAddress')"><input id="gallery-address" v-model="address" inputmode="numeric" :aria-invalid="value===null" :aria-describedby="value===null?'gallery-error':undefined"/></FormField><output class="mono">{{hex}}</output><span v-if="value===null" id="gallery-error" role="alert">{{t("uiInvalidAddress")}}</span></FormGrid><FormGrid><button v-for="sample in ['0','8193','65535','65536','-1','abc']" :key="sample" @click="address=sample">{{sample}}</button></FormGrid></FormGroup>
   <div class="form-row"><label for="gallery-fc">{{t("function")}}</label><select id="gallery-fc" v-model="example"><option value="03">FC03</option><option value="04">FC04</option></select><label class="gallery-check"><input v-model="checked" type="checkbox"/> {{t("uiChecked")}}</label></div>
  </section>
  <section class="panel"><h2 class="panel-title">{{t("uiQuality")}}</h2><table class="data"><thead><tr><th>DEC</th><th>{{t("values")}}</th><th>{{t("uiQuality")}}</th></tr></thead><tbody><tr v-for="r in rows" :key="r.addr" :class="{selected:checked&&r.addr==='8193'}"><td>{{r.addr}}</td><td>{{r.value}}</td><td><span class="tag" :class="r.cls">{{t(r.quality)}}</span></td></tr></tbody></table></section>
 </div>
</template>
<style scoped>
.gallery{display:grid;gap:var(--ui-space);min-width:0}.gallery h1{font-size:18px}.gallery .panel{margin:0}.gallery-controls{display:flex;flex-wrap:wrap;gap:var(--ui-space);margin-bottom:var(--ui-space)}.gallery-tokens{display:grid;grid-template-columns:repeat(auto-fit,minmax(85px,1fr));gap:var(--ui-space)}.gallery-swatch{height:36px;border:1px solid var(--border);border-radius:var(--ui-radius);margin-bottom:4px}.gallery-check{display:flex;align-items:center;gap:6px}.gallery [aria-invalid="true"]{border-color:var(--error)}.gallery [role="alert"]{color:var(--error)}
</style>
