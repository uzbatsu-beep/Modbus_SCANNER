import type { ConnectionConfig, DeviceTarget, ModeSettings, ScanParams, ScanTarget } from "./ipc";
import { parseIpRange } from "../domain/validation/communication.ts";

/** Replace exactly one mode; preserve other modes and the other tool's list. */
export function rememberMode(entries: readonly ModeSettings[], entry: ModeSettings): ModeSettings[] {
 return [...entries.filter(e=>e.target.connection.mode!==entry.target.connection.mode), JSON.parse(JSON.stringify(entry)) as ModeSettings];
}
export function findMode(entries: readonly ModeSettings[], mode: ConnectionConfig["mode"]): ModeSettings|undefined {
 return entries.find(e=>e.target.connection.mode===mode);
}
export function scannerModeSettings(target: ScanTarget, params: ScanParams): ModeSettings|null {
 let device: DeviceTarget;
 switch(target.type){
  case "serial_auto": return null; // never persist guessed baud/framing as a known target
  case "unit_id_range":
   device={connection:{mode:target.mode==="ascii"?"serial_ascii":"serial_rtu",serial:target.port},unit_id:target.from};
   break;
  case "network_range": device={connection:target.connection,unit_id:target.unit_from}; break;
  case "single_device": device=target.target; break;
  case "register_scan": device=target.scan.target; break;
  case "ip_range": {
   const range=parseIpRange({kind:target.from.includes("/")?"cidr":target.to?"range":"single",from:target.from,to:target.to??"",single:target.from,cidr:target.from});
   if(!range.ok)return null;
   const endpoint={host:range.value.from,port:target.port};
   let connection:ConnectionConfig;
   if(target.kind==="udp")connection={mode:params.udp_mbap?"udp_mbap":"udp_rtu",endpoint};
   else if(params.tls){
    if(params.tcp_framing==="rtu")return null;
    connection={mode:"tcp_tls",endpoint,connect_timeout_ms:2000,tls:params.tls};
   }else connection={mode:params.tcp_framing==="rtu"?"tcp_rtu":"tcp_mbap",endpoint,connect_timeout_ms:2000};
   device={connection,unit_id:1};break;
  }
 }
 return {target:device,response_timeout_ms:params.timeout_ms,read_retries:params.retries,request_gap_ms:params.request_gap_ms,scan_scope:target.type==="network_range"||target.type==="unit_id_range"?target:null};
}
