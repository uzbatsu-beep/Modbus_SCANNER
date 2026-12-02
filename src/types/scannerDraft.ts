/** Convert validated UI drafts into the canonical scanner IPC types. */
import type {ConnectionConfig,DeviceTarget,ModeSettings,ScanParams,ScanTarget} from "./ipc";
import {makeTransportDraft,MODES,isSerial,parseSerial,parseEndpoint,parseTiming,parseTls,parseIpRange,unitPolicy,type ModeDraft,type TransportMode,type IpRangeDraft,type TransportDraft} from "../domain/validation/communication.ts";
import {parseUnitId,parseUnitRange,type Result} from "../domain/validation/modbus.ts";
export type ScopeDraft={ips:IpRangeDraft;units:{from:string;to:string}};
export type ScannerDraft={transport:TransportDraft;scopes:Record<TransportMode,ScopeDraft>};
const ok=<T>(value:T):Result<T>=>({ok:true,value});
const bad=(error:"syntax"|"range"|"unsupported"):Result<never>=>({ok:false,error});
export function loadTarget(d:ModeDraft,target:DeviceTarget){
 const c=target.connection;d.unit=String(target.unit_id);
 if("serial" in c){
  const s=c.serial;
  d.serial={port:s.port_name,baud:String(s.baud_rate),dataBits:s.data_bits==="seven"?"7":"8",parity:s.parity,stopBits:s.stop_bits==="two"?"2":"1"};
 }else{
  d.endpoint={host:c.endpoint.host,port:String(c.endpoint.port??(c.mode==="tcp_tls"?802:502)),overridePort:c.endpoint.port!==null};
  if("connect_timeout_ms" in c)d.timing.connect=String(c.connect_timeout_ms);
  if(c.mode==="tcp_tls")d.tls={cert:c.tls.client_cert??"",key:c.tls.client_key??""};
 }
}
export function makeScannerDraft(entries:readonly ModeSettings[],params:ScanParams):ScannerDraft{
 const transport=makeTransportDraft(), scopes={} as Record<TransportMode,ScopeDraft>;
 for(const mode of MODES){
  const d=transport.drafts[mode];
  d.timing={connect:"2000",response:String(params.timeout_ms),retries:String(params.retries),gap:String(params.request_gap_ms)};
  scopes[mode]={ips:{kind:"single",single:d.endpoint.host,from:d.endpoint.host,to:d.endpoint.host,cidr:"192.0.2.0/24"},units:{from:"1",to:isSerial(mode)?"247":"1"}};
 }
 for(const entry of entries){
  const mode=entry.target.connection.mode,d=transport.drafts[mode],scope=scopes[mode];loadTarget(d,entry.target);
  d.timing={...d.timing,response:String(entry.response_timeout_ms),retries:String(entry.read_retries),gap:String(entry.request_gap_ms)};
  scope.units={from:String(entry.target.unit_id),to:String(entry.target.unit_id)};
  scope.ips={...scope.ips,single:d.endpoint.host,from:d.endpoint.host,to:d.endpoint.host};
  const saved=entry.scan_scope;
  if(saved?.type==="network_range"&&saved.connection.mode===mode){
   scope.ips={...scope.ips,kind:saved.from===saved.to?"single":"range",single:saved.from,from:saved.from,to:saved.to};
   scope.units={from:String(saved.unit_from),to:String(saved.unit_to)};
  }else if(saved?.type==="unit_id_range"&&isSerial(mode)){
   scope.units={from:String(saved.from),to:String(saved.to)};
  }
 }
 return {transport,scopes};
}
export function connectionFromDraft(mode:TransportMode,d:ModeDraft,host?:string):Result<ConnectionConfig>{
 if(isSerial(mode)){
  const s=parseSerial(d.serial,mode);return s.ok?ok({mode,serial:s.value}):s;
 }
 const p=parseEndpoint({...d.endpoint,host:host??d.endpoint.host},mode);if(!p.ok)return p;
 const timing=parseTiming(d.timing,mode);if(!timing.ok)return timing;
 const endpoint={host:p.value.host,port:d.endpoint.overridePort?p.value.port:null};
 switch(mode){
  case "tcp_mbap":case "tcp_rtu":return ok({mode,endpoint,connect_timeout_ms:timing.value.connect_timeout_ms!});
  case "tcp_tls":{const tls=parseTls(d.tls);return tls.ok?ok({mode,endpoint,connect_timeout_ms:timing.value.connect_timeout_ms!,tls:tls.value}):tls;}
  case "udp_mbap":case "udp_rtu":return ok({mode,endpoint});
 }
}
export function discoveryFromDraft(mode:TransportMode,d:ModeDraft,scope:ScopeDraft):Result<ScanTarget>{
 const units=parseUnitRange(scope.units.from,scope.units.to,unitPolicy(mode));if(!units.ok)return units;
 if(isSerial(mode)){
  const serial=parseSerial(d.serial,mode);return serial.ok?ok({type:"unit_id_range",from:units.value.from,to:units.value.to,port:serial.value,mode:mode==="serial_rtu"?"rtu":"ascii"}):serial;
 }
 const ips=parseIpRange(scope.ips);if(!ips.ok)return ips;
 const connection=connectionFromDraft(mode,d,ips.value.from);if(!connection.ok)return connection;
 return ok({type:"network_range",connection:connection.value,from:ips.value.from,to:ips.value.to,unit_from:units.value.from,unit_to:units.value.to});
}
export function deviceFromDraft(mode:TransportMode,d:ModeDraft):Result<DeviceTarget>{
 const unit=parseUnitId(d.unit,unitPolicy(mode));if(!unit.ok)return unit;
 const connection=connectionFromDraft(mode,d);return connection.ok?ok({connection:connection.value,unit_id:unit.value}):connection;
}
export function scanTiming(mode:TransportMode,d:ModeDraft,base:ScanParams):Result<ScanParams>{
 const timing=parseTiming(d.timing,mode);if(!timing.ok)return timing;
 if(!Number.isInteger(base.ip_concurrency)||base.ip_concurrency<1||base.ip_concurrency>256)return bad("range");
 // Legacy flags are not authoritative for typed network targets.
 return ok({...JSON.parse(JSON.stringify(base)),timeout_ms:timing.value.timeout_ms,retries:timing.value.retries,request_gap_ms:timing.value.request_gap_ms,tcp_framing:"mbap",udp_mbap:false,tls:null});
}
