<script setup lang="ts">
import { computed,ref } from "vue";
import { t } from "@/i18n";
import { useScannerStore } from "@/stores/scanner";
import { useMonitorStore } from "@/stores/monitor";
import { useWorkbenchStore } from "@/stores/workbench";
import { useSettingsStore } from "@/stores/settings";
import UiIcon from "@/ui/UiIcon.vue";
const scanner=useScannerStore(),monitor=useMonitorStore(),wb=useWorkbenchStore(),settings=useSettingsStore();
const commandBusy=ref(false),preferenceBusy=ref(false);
const langs=["ru","en"] as const;
const panels=computed(()=>[{key:"left" as const,label:t("wbExplorer"),visible:wb.layout.leftVisible},{key:"right" as const,label:t("wbInspector"),visible:wb.layout.rightVisible},{key:"bottom" as const,label:t("wbBottom"),visible:wb.layout.bottomVisible}]);
async function command(action:()=>Promise<unknown>){
 if(commandBusy.value)return;commandBusy.value=true;
 try{await action();}catch(e){scanner.addLog("error",String(e));}finally{commandBusy.value=false;}
}
async function preference(key:"language"|"theme",value:string){
 if(preferenceBusy.value||settings.saving||!settings.loaded||settings.config[key]===value)return;
 preferenceBusy.value=true;const previous=settings.config[key];settings.config[key]=value;
 try{await settings.save();}catch(e){settings.config[key]=previous;scanner.addLog("error",String(e));}finally{preferenceBusy.value=false;}
}
</script>
<template>
 <header class="wb-header"><div class="wb-commandbar" :aria-label="t('wbCommands')">
  <strong class="wb-brand">Modbus Scanner</strong>
  <button v-if="scanner.status==='running'" :disabled="commandBusy" @click="command(()=>scanner.pause())">{{ t("pause") }}</button>
  <button v-if="scanner.isPaused" :disabled="commandBusy" @click="command(()=>scanner.resume())">{{ t("resume") }}</button>
  <button v-if="!scanner.canStart" class="danger" :disabled="commandBusy||scanner.status==='stopping'" @click="command(()=>scanner.stop())">{{ t("wbStopScan") }}</button>
  <button v-if="monitor.running" class="danger" :disabled="monitor.busy||commandBusy" @click="command(()=>monitor.stop())">{{ t("wbStopMonitor") }}</button>
  <span class="wb-spacer"/>
  <div class="ui-language" role="group" :aria-label="t('language')"><button v-for="lang in langs" :key="lang" :aria-pressed="settings.config.language===lang" :disabled="!settings.loaded||settings.saving||preferenceBusy" @click="preference('language',lang)">{{ lang==='ru'?'RU':'ENG' }}</button></div>
  <button class="ui-icon-button" :disabled="!settings.loaded||settings.saving||preferenceBusy" :title="t('theme')" :aria-label="t('theme')" @click="preference('theme',settings.config.theme==='dark'?'light':'dark')"><UiIcon :name="settings.config.theme==='dark'?'sun':'moon'"/></button>
  <span class="wb-command-divider"/>
  <button v-for="p in panels" :key="p.key" class="ui-icon-button" :aria-pressed="p.visible" :title="p.label" :aria-label="p.label" @click="wb.toggle(p.key)"><UiIcon :name="p.key"/></button>
  <button class="ui-icon-button" :title="t('wbResetLayout')" :aria-label="t('wbResetLayout')" @click="wb.reset()"><UiIcon name="reset"/></button>
 </div></header>
</template>
