<script setup lang="ts">
import {computed,ref} from "vue";
import {t} from "@/i18n";
import UiSelect from "@/ui/primitives/UiSelect.vue";
import FormField from "@/ui/FormField.vue";
import FormGroup from "@/ui/FormGroup.vue";
import FormGrid from "@/ui/FormGrid.vue";
import AddressInput from "@/ui/engineering/AddressInput.vue";
import FunctionCodeSelect from "@/ui/engineering/FunctionCodeSelect.vue";
import QuantityInput from "@/ui/engineering/QuantityInput.vue";
import UnitIdInput from "@/ui/engineering/UnitIdInput.vue";
import AddressRangeInput from "@/ui/engineering/AddressRangeInput.vue";
import UnitIdRangeInput from "@/ui/engineering/UnitIdRangeInput.vue";
import HexEditor from "@/ui/engineering/HexEditor.vue";
import {functionsFor,parseAddress,parseQuantity,parseUnitId,type AddressDraft,type FunctionContext,type UnitPolicy} from "@/domain/validation/modbus";
const context=ref<FunctionContext>("read");
const fc=ref(3);
const contexts=computed(()=>[{value:"read",label:t("uiDbRead")},{value:"write",label:t("uiDbWrite")},{value:"scan",label:t("uiDbScan")},{value:"protocol",label:t("uiDbProtocol")}]);
const contextModel=computed({get:()=>context.value,set:(v:string)=>{
 const next=v as FunctionContext;context.value=next;
 // No silent FC substitution. Select appears empty until an allowed FC is explicitly selected.
}});
const address=ref<AddressDraft>({format:"dec",raw:"8193"});
const addressValue=computed(()=>{const a=parseAddress(address.value,fc.value);return a.ok?a.value:null;});
const qty=ref("10");
const policy=ref<UnitPolicy>("serial");
const policyModel=computed({get:()=>policy.value,set:(v:string)=>policy.value=v as UnitPolicy});
const policies=computed(()=>[{value:"serial",label:t("uiDbSerial")},{value:"mbap",label:t("uiDbMbap")}]);
const unit=ref("1");
const addrRange=ref<{from:AddressDraft;to:AddressDraft}>({from:{format:"dec",raw:"0"},to:{format:"dec",raw:"65535"}});
const unitRange=ref({from:"1",to:"247"});
const word=ref("0x2001"),words=ref("0001 FFFF 1234"),bytes=ref("03 00 00 00 0A");
const valid=computed(()=>functionsFor(context.value).some(x=>x===fc.value)&&addressValue.value!==null&&parseQuantity(qty.value,fc.value,addressValue.value).ok&&parseUnitId(unit.value,policy.value).ok);
</script>
<template>
 <section class="panel"><h2 class="panel-title">{{t("uiDbEngineering")}}</h2><p class="wb-muted">{{t("uiDbNoCommand")}}</p>
  <FormGroup :label="t('function')">
   <FormGrid><FormField :label="t('uiDbContext')"><UiSelect v-model="contextModel" :options="contexts"/></FormField><FormField :label="t('function')"><FunctionCodeSelect v-model="fc" :context="context"/></FormField></FormGrid>
   <AddressInput v-model="address" :fc="fc" :label="t('uiDbAddress')"/>
   <p class="wb-muted">{{t("uiDbReferenceHint")}}</p>
   <QuantityInput v-model="qty" :fc="fc" :start="addressValue"/>
   <FormGrid><FormField :label="t('uiDbUnitPolicy')"><UiSelect v-model="policyModel" :options="policies"/></FormField></FormGrid>
   <UnitIdInput v-model="unit" :policy="policy"/>
   <p><span class="tag" :class="valid?'ok':'error'">{{t(valid?"uiDbValid":"uiDbInvalid")}}</span> {{t("uiDbNoCommand")}}</p>
  </FormGroup>
  <FormGroup :label="t('uiDbRange')"><AddressRangeInput v-model="addrRange" :fc="fc"/></FormGroup>
  <FormGroup :label="t('uiDbUnitRange')"><UnitIdRangeInput v-model="unitRange" :policy="policy"/></FormGroup>
 </section>
 <section class="panel"><h2 class="panel-title">{{t("uiDbHex")}}</h2><p class="wb-muted">{{t("uiDbHexHint")}}</p><div class="hex-grid">
  <HexEditor v-model="word" mode="word" :max-items="1" :label="t('uiDbWord')"/>
  <HexEditor v-model="words" mode="words" :max-items="123" :label="t('uiDbWords')"/>
  <HexEditor v-model="bytes" mode="bytes" :max-items="513" :label="t('uiDbBytes')"/>
 </div><p class="wb-muted">{{t("uiDbFixture")}}</p></section>
</template>
<style scoped>.panel{min-width:0;margin:0}.hex-grid{display:grid;gap:var(--ui-space);grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}.panel :deep(.ui-form-group){margin-bottom:var(--ui-space)}</style>
