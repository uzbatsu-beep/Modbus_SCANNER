<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
defineOptions({name:"ScanView"});
import {t} from "@/i18n";
import ScanParamsForm from "@/components/scan/ScanParamsForm.vue";
import ScanControls from "@/components/scan/ScanControls.vue";
import LogPanel from "@/components/common/LogPanel.vue";
import TransportEditor from "@/ui/communication/TransportEditor.vue";
import IpRangeInput from "@/ui/communication/IpRangeInput.vue";
import UnitIdRangeInput from "@/ui/engineering/UnitIdRangeInput.vue";
import UnitIdInput from "@/ui/engineering/UnitIdInput.vue";
import AddressRangeInput from "@/ui/engineering/AddressRangeInput.vue";
import AddressInput from "@/ui/engineering/AddressInput.vue";
import QuantityInput from "@/ui/engineering/QuantityInput.vue";
import FunctionCodeSelect from "@/ui/engineering/FunctionCodeSelect.vue";
import ValidationMessage from "@/ui/engineering/ValidationMessage.vue";
import UiButton from "@/ui/primitives/UiButton.vue";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import UiInput from "@/ui/primitives/UiInput.vue";
import UiCheckbox from "@/ui/primitives/UiCheckbox.vue";
import FormField from "@/ui/FormField.vue";
import FormGrid from "@/ui/FormGrid.vue";
import {useScannerStore} from "@/stores/scanner";
import {useSettingsStore} from "@/stores/settings";
import {useDevicesStore} from "@/stores/devices";
import {useSerialStore} from "@/stores/serial";
import {api} from "@/api/mod";
import {BAUD_RATES,type DeviceTarget,type ScanParams,type ScanTarget,type RegisterScanMode,type SerialFraming,type ParitySerde,type DataBitsSerde,type StopBitsSerde} from "@/types/ipc";
import {scannerModeSettings} from "@/types/modeSettings";
import {makeScannerDraft,loadTarget,discoveryFromDraft,deviceFromDraft,scanTiming} from "@/types/scannerDraft";
import {isSerial,unitPolicy,parseIpRange,parseSerial} from "@/domain/validation/communication";
import {parseAddressRange,parseUnitRange,functionRule,parseAddress,parseQuantity,parseUnitId,type AddressDraft,type Result} from "@/domain/validation/modbus";
import {parseIntegerDraft} from "@/domain/validation/integer";

const scanner=useScannerStore(),settings=useSettingsStore(),devices=useDevicesStore(),serial=useSerialStore();
const params=ref<ScanParams>(JSON.parse(JSON.stringify(settings.config.scan_params)));
const work=ref(makeScannerDraft(settings.config.scanner_modes,params.value));
const automatic=ref(makeScannerDraft(settings.config.scanner_modes,params.value));automatic.value.transport.mode="serial_rtu";
const kind=ref<"discovery"|"auto"|"register">("discovery");
const editor=computed({get:()=>kind.value==="auto"?automatic.value.transport:work.value.transport,set:v=>{if(kind.value==="auto")automatic.value.transport=v;else work.value.transport=v;}});
const mode=computed(()=>editor.value.mode),active=computed(()=>editor.value.drafts[mode.value]);
const scope=computed(()=> (kind.value==="auto"?automatic.value:work.value).scopes[mode.value]);
const disabled=computed(()=>!scanner.canStart||busy.value||diagnosticBusy.value);
const busy=ref(false),diagnosticBusy=ref(false),failure=ref(""),diagnosticResult=ref("");
const range=ref<{from:AddressDraft;to:AddressDraft}>({from:{format:"dec",raw:"0"},to:{format:"dec",raw:"999"}});
const fc=ref(3),strategy=ref<RegisterScanMode>("balanced"),batch=ref("0");
type SweepChoices={bauds:number[];parities:ParitySerde[];bits:DataBitsSerde[];stops:StopBitsSerde[]};
const defaultSweep=(ascii:boolean):SweepChoices=>({bauds:[9600,2400,19200,4800,38400,57600,115200,1200],parities:["none","even","odd"],bits:ascii?["seven","eight"]:["eight"],stops:["one"]});
const sweeps=reactive({serial_rtu:defaultSweep(false),serial_ascii:defaultSweep(true)});
const sweep=computed(()=>sweeps[mode.value==="serial_ascii"?"serial_ascii":"serial_rtu"]);
const diag=reactive({unit:"1",fc:3,address:{format:"dec",raw:"0"} as AddressDraft,quantity:"1"});
const portNames=computed(()=>serial.ports.map(p=>p.port_name));
const modeOptions=computed(()=>[{value:"discovery",label:t("uiSiDiscovery")},{value:"auto",label:t("uiSiAuto")},{value:"register",label:t("uiSiRegister")}]);
const strategyOptions=computed(()=>[{value:"quick",label:t("uiSiQuick")},{value:"balanced",label:t("uiSiBalanced")},{value:"deep",label:t("uiSiDeep")}]);
watch(()=>settings.loaded,loaded=>{if(loaded){params.value=JSON.parse(JSON.stringify(settings.config.scan_params));work.value=makeScannerDraft(settings.config.scanner_modes,params.value);automatic.value=makeScannerDraft(settings.config.scanner_modes,params.value);automatic.value.transport.mode="serial_rtu";}},{immediate:true});
onMounted(()=>serial.refresh());
function changeKind(v:string){if(v==="discovery"||v==="auto"||v==="register"){kind.value=v;failure.value="";}}
function chooseStrategy(v:string){if(v==="quick"||v==="balanced"||v==="deep")strategy.value=v;}
function toggle<T>(list:T[],value:T,on:boolean){return on?Array.from(new Set([...list,value])):list.filter(x=>x!==value);}
function useSelected(){
 if(!devices.selected)return;
 const target=JSON.parse(JSON.stringify(devices.selected.target)) as DeviceTarget;
 work.value.transport.mode=target.connection.mode;
 loadTarget(work.value.transport.drafts[target.connection.mode],target);
 kind.value="register";
}
const timing=computed(()=>scanTiming(mode.value,active.value,params.value));
const candidate=computed<Result<ScanTarget>>(()=>{
 if(kind.value==="discovery")return discoveryFromDraft(mode.value,active.value,scope.value);
 if(kind.value==="register"){
  const device=deviceFromDraft(mode.value,active.value);if(!device.ok)return device;
  const addresses=parseAddressRange(range.value.from,range.value.to,fc.value);if(!addresses.ok)return addresses;
  const b=parseIntegerDraft(batch.value,0,functionRule(fc.value)?.max??0);if(!b.ok)return b;
  return {ok:true,value:{type:"register_scan",scan:{target:device.value,function:fc.value,start:addresses.value.from,end:addresses.value.to,mode:strategy.value,batch:b.value}}};
 }
 const m=mode.value;if(!isSerial(m))return {ok:false,error:"unsupported"};
 const config=parseSerial(active.value.serial,m);if(!config.ok)return config;
 const units=parseUnitRange(scope.value.units.from,scope.value.units.to,"serial");if(!units.ok)return units;
 const choices=sweep.value;
 if(!choices.bauds.length||!choices.parities.length||!choices.bits.length||!choices.stops.length)return {ok:false,error:"required"};
 const framings:SerialFraming[]=choices.bits.flatMap(data_bits=>choices.parities.flatMap(parity=>choices.stops.map(stop_bits=>({data_bits,parity,stop_bits}))));
 return {ok:true,value:{type:"serial_auto",sweep:{port_name:config.value.port_name,mode:m==="serial_rtu"?"rtu":"ascii",baud_rates:[...choices.bauds],framings,discovery_unit_ids:[1,2,3,4,5,10,20,100,247],unit_from:units.value.from,unit_to:units.value.to}}};
});
const count=computed(()=>{
 if(kind.value!=="discovery")return null;
 const units=parseUnitRange(scope.value.units.from,scope.value.units.to,unitPolicy(mode.value));if(!units.ok)return null;
 if(isSerial(mode.value))return units.value.count*params.value.probe_functions.length;
 const ips=parseIpRange(scope.value.ips);return ips.ok?ips.value.count*units.value.count*params.value.probe_functions.length:null;
});
const canStart=computed(()=>!disabled.value&&candidate.value.ok&&timing.value.ok&&(kind.value==="register"||params.value.probe_functions.length>0));
async function start(){
 if(!canStart.value||!candidate.value.ok||!timing.value.ok)return;
 const target=JSON.parse(JSON.stringify(candidate.value.value)) as ScanTarget,p=JSON.parse(JSON.stringify(timing.value.value)) as ScanParams;
 busy.value=true;failure.value="";
 try{await scanner.start(target,p);}
 catch(e){failure.value=String(e);scanner.addLog("error",failure.value);busy.value=false;return;}
 try{
  settings.config.scan_params=p;
  const entry=scannerModeSettings(target,p);
  if(entry)settings.rememberMode("scanner",entry);
  await settings.save();
 }catch(e){failure.value=String(e);scanner.addLog("error",failure.value);}
 finally{busy.value=false;}
}
const diagRequest=computed(()=>{
 const m=mode.value;if(!isSerial(m))return null;
 const s=parseSerial(active.value.serial,m),u=parseUnitId(diag.unit,"serial"),a=parseAddress(diag.address,diag.fc);
 if(!s.ok||!u.ok||!a.ok||!timing.value.ok)return null;
 const q=parseQuantity(diag.quantity,diag.fc,a.value);if(!q.ok)return null;
 return {port_name:s.value.port_name,baud_rate:s.value.baud_rate,data_bits:s.value.data_bits==="seven"?7:8,parity:s.value.parity,stop_bits:s.value.stop_bits==="two"?2:1,mode:m==="serial_rtu"?"rtu":"ascii",unit_id:u.value,function:diag.fc,address:a.value,quantity:q.value,timeout_ms:timing.value.value.timeout_ms};
});
async function testPort(read:boolean){
 if(disabled.value||!diagRequest.value)return;
 diagnosticBusy.value=true;diagnosticResult.value="";
 try{const res=await api.serial.testPort({...diagRequest.value,test_modbus:read});diagnosticResult.value=res.error?res.error:res.modbus_responded?(res.exception_code===null?t("serialTestReadOk"):t("serialTestException")+" "+res.exception_code.toString(16))+" · "+(res.response_hex??"—"):res.opened?t("serialTestOpenOk"):t("serialTestError");}
 catch(e){diagnosticResult.value=String(e);}finally{diagnosticBusy.value=false;}
}
</script>

<template>
 <div class="scan-view">
  <ScanControls/>
  <div class="panel scanner-workspace">
   <FormGrid><FormField :label="t('uiDbMode')"><UiSelect :model-value="kind" :options="modeOptions" @update:model-value="changeKind" :disabled="disabled"/></FormField>
    <UiButton v-if="kind==='register'" :disabled="disabled||!devices.selected" @click="useSelected">{{t('uiSiUseSelected')}}</UiButton>
   </FormGrid>
   <div class="scanner-config">
    <div class="scanner-section">
     <TransportEditor v-model="editor" live :range="kind!=='register'" :serial-only="kind==='auto'" :ports="portNames" :disabled="disabled"/>
     <FormGrid v-if="isSerial(mode)"><UiButton :disabled="disabled||serial.loading" @click="serial.refresh()">↻ {{t('uiSiAvailablePorts')}}</UiButton><span v-if="serial.error" role="alert">{{serial.error}}</span></FormGrid>
    </div>
    <div class="scanner-section">
     <template v-if="kind==='discovery'">
      <IpRangeInput v-if="!isSerial(mode)" v-model="scope.ips" :disabled="disabled"/>
      <FormField :label="t('unitRange')"><UnitIdRangeInput v-model="scope.units" :policy="unitPolicy(mode)" :disabled="disabled"/></FormField>
      <output v-if="count!==null">{{t('uiSiPrimaryProbes')}}: {{count}}</output>
     </template>
     <template v-else-if="kind==='auto'">
      <p class="wb-muted">{{t('autoDiscoveryHint1')}} {{t('autoDiscoveryHint2')}}</p>
      <FormField :label="t('baud')"><div class="choice-grid"><label v-for="b in BAUD_RATES" :key="b"><UiCheckbox :model-value="sweep.bauds.includes(b)" :disabled="disabled" @update:model-value="sweep.bauds=toggle(sweep.bauds,b,$event)"/> {{b}}</label></div></FormField>
      <FormField :label="t('parity')"><div class="choice-grid"><label v-for="p in (['none','even','odd'] as const)" :key="p"><UiCheckbox :model-value="sweep.parities.includes(p)" :disabled="disabled" @update:model-value="sweep.parities=toggle(sweep.parities,p,$event)"/> {{p}}</label></div></FormField>
      <FormField :label="t('uiDcDataBits')"><div class="choice-grid"><label v-for="b in (mode==='serial_ascii'?(['seven','eight'] as const):(['eight'] as const))" :key="b"><UiCheckbox :model-value="sweep.bits.includes(b)" :disabled="disabled" @update:model-value="sweep.bits=toggle(sweep.bits,b,$event)"/> {{b==='seven'?7:8}}</label></div></FormField>
      <FormField :label="t('uiDcStopBits')"><div class="choice-grid"><label v-for="s in (['one','two'] as const)" :key="s"><UiCheckbox :model-value="sweep.stops.includes(s)" :disabled="disabled" @update:model-value="sweep.stops=toggle(sweep.stops,s,$event)"/> {{s==='one'?1:2}}</label></div></FormField>
      <UnitIdRangeInput v-model="scope.units" policy="serial" :disabled="disabled"/>
     </template>
     <template v-else>
      <FormField :label="t('function')"><FunctionCodeSelect v-model="fc" context="scan" :disabled="disabled"/></FormField>
      <AddressRangeInput v-model="range" :fc="fc" :disabled="disabled"/>
      <FormField :label="t('strategy')"><UiSelect :model-value="strategy" @update:model-value="chooseStrategy" :options="strategyOptions" :disabled="disabled"/></FormField>
      <FormField :label="t('blockSize')"><UiInput v-model="batch" inputmode="numeric" :disabled="disabled"/></FormField>
      <p class="wb-muted">{{t('uiSiAdaptiveHint')}}</p>
     </template>
     <ScanParamsForm v-model="params" live :register="kind==='register'" :disabled="disabled"/>
     <ValidationMessage :error="candidate.ok?undefined:candidate.error"/>
     <ValidationMessage :error="timing.ok?undefined:timing.error"/>
     <p v-if="failure" role="alert">{{failure}}</p>
     <UiButton variant="primary" :disabled="!canStart" :loading="busy" @click="start">▶ {{t('uiSiStart')}}</UiButton>
    </div>
   </div>
   <details v-if="isSerial(mode)&&kind!=='auto'">
    <summary>{{t('serialCommunicationTest')}}</summary>
    <div class="scanner-section">
     <UnitIdInput v-model="diag.unit" policy="serial" :disabled="disabled"/>
     <FunctionCodeSelect v-model="diag.fc" context="read" :disabled="disabled"/>
     <AddressInput v-model="diag.address" :fc="diag.fc" :label="t('address')" :disabled="disabled"/>
     <QuantityInput v-model="diag.quantity" :fc="diag.fc" :start="diagRequest?.address??null" :disabled="disabled"/>
     <FormGrid><UiButton :disabled="disabled||!diagRequest" @click="testPort(false)">{{t('serialPortTest')}}</UiButton><UiButton :disabled="disabled||!diagRequest" @click="testPort(true)">{{t('serialCommunicationTest')}}</UiButton></FormGrid>
     <output v-if="diagnosticResult">{{diagnosticResult}}</output>
    </div>
   </details>
  </div>
  <LogPanel/>
 </div>
</template>
<style scoped>
.scan-view{container:scanner / inline-size;min-width:0;display:grid;gap:var(--ui-space)}
.scanner-workspace,.scanner-section{display:grid;gap:var(--ui-space);min-width:0}
.scanner-config{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--ui-space);align-items:start}
.choice-grid{display:flex;flex-wrap:wrap;gap:var(--ui-space)}
.choice-grid label{display:inline-flex;align-items:center;gap:4px}
@container scanner (min-width:950px){.scanner-config{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
