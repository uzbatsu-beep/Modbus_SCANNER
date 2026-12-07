/** Offline drafts and validation only. No DNS, I/O, IPC or transport creation. */
import {parseIntegerDraft} from "./integer.ts";
import type {Result} from "./modbus.ts";
export const MODES=["serial_rtu","serial_ascii","tcp_mbap","tcp_rtu","tcp_tls","udp_mbap","udp_rtu"] as const;
export type TransportMode=typeof MODES[number];
export type NetworkMode=Exclude<TransportMode,"serial_rtu"|"serial_ascii">;
export type SerialMode=Extract<TransportMode,"serial_rtu"|"serial_ascii">;
export type Operation="discovery"|"manual"|"register"|"monitor";
export type SerialDraft={port:string;baud:string;dataBits:string;parity:string;stopBits:string};
export type EndpointDraft={host:string;port:string;overridePort:boolean};
export type TlsDraft={cert:string;key:string};
export type TimingDraft={connect:string;response:string;retries:string;gap:string};
export type ModeDraft={serial:SerialDraft;endpoint:EndpointDraft;tls:TlsDraft;timing:TimingDraft;unit:string};
export type TransportDraft={mode:TransportMode;drafts:Record<TransportMode,ModeDraft>};
export type IpRangeDraft={kind:"single"|"range"|"cidr";single:string;from:string;to:string;cidr:string};
const ok=<T>(value:T):Result<T>=>({ok:true,value});
const fail=(error:"required"|"syntax"|"range"|"order"|"overflow"|"unsupported"):Result<never>=>({ok:false,error});
export function isSerial(m:TransportMode):m is SerialMode{return m==="serial_rtu"||m==="serial_ascii";}
export function isTcp(m:TransportMode):boolean{return m==="tcp_mbap"||m==="tcp_rtu"||m==="tcp_tls";}
export function defaultPort(m:NetworkMode):number{return m==="tcp_tls"?802:502;}
export function unitPolicy(m:TransportMode):"serial"|"mbap"{return m==="tcp_mbap"||m==="tcp_tls"||m==="udp_mbap"?"mbap":"serial";}
export function makeTransportDraft(serialPort = ""):TransportDraft{
 const drafts={} as Record<TransportMode,ModeDraft>;
 for(const m of MODES) drafts[m]={
  serial:{port:serialPort,baud:"9600",dataBits:m==="serial_ascii"?"7":"8",parity:m==="serial_ascii"?"even":"none",stopBits:"1"},
  endpoint:{host:"192.0.2.1",port:String(m==="tcp_tls"?802:502),overridePort:false},
  tls:{cert:"",key:""},timing:{connect:"2000",response:"1000",retries:"0",gap:"0"},unit:"1"
 };
 return {mode:"tcp_mbap",drafts};
}
export function parseIpv4(raw:string):Result<number>{
 if(raw==="")return fail("required");
 const parts=raw.split(".");
 if(parts.length!==4||parts.some(s=>!/^(0|[1-9][0-9]{0,2})$/.test(s)))return fail("syntax");
 const n=parts.map(Number);
 if(n.some(v=>v>255))return fail("range");
 return ok(n.reduce((a,b)=>a*256+b,0));
}
export function formatIpv4(n:number):string{
 return [24,16,8,0].map(shift=>Math.floor(n/2**shift)%256).join(".");
}
export function parseHost(raw:string):Result<string>{
 if(!raw)return fail("required");
 if(/^[0-9.]+$/.test(raw)){const ip=parseIpv4(raw);return ip.ok?ok(raw):ip;}
 // ASCII hostname only; no URL, port, whitespace, ambiguous numeric IPv4 or IPv6.
 const labels=raw.split(".");
 if(raw.length>253||!labels.every(p=>/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(p)))return fail("syntax");
 if(/^(?:0x[0-9a-f]+|[0-9]+)$/i.test(labels[labels.length-1]??""))return fail("syntax");
 return ok(raw);
}
export function parseEndpointHost(raw:string,m:NetworkMode):Result<string>{
 if(m==="udp_mbap"||m==="udp_rtu"){const ip=parseIpv4(raw);return ip.ok?ok(raw):ip;}
 return parseHost(raw);
}
export function parseEndpoint(d:EndpointDraft,m:NetworkMode):Result<{host:string;port:number}>{
 const host=parseEndpointHost(d.host,m);if(!host.ok)return host;
 const port=d.overridePort?parseIntegerDraft(d.port,1,65535):ok(defaultPort(m));
 return port.ok?ok({host:host.value,port:port.value}):port;
}
export function parseIpRange(d:IpRangeDraft):Result<{from:string;to:string;count:number}>{
 let a:number,b:number;
 if(d.kind==="cidr"){
  const parts=d.cidr.split("/");
  if(parts.length!==2)return fail(d.cidr===""?"required":"syntax");
  const ip=parseIpv4(parts[0]);if(!ip.ok)return ip;
  const mask=parseIntegerDraft(parts[1],16,32);if(!mask.ok)return mask;
  const size=2**(32-mask.value);a=Math.floor(ip.value/size)*size;b=a+size-1;
 }else{
  const first=parseIpv4(d.kind==="single"?d.single:d.from);if(!first.ok)return first;
  a=first.value;
  if(d.kind==="range"){const last=parseIpv4(d.to);if(!last.ok)return last;b=last.value;}else b=a;
 }
 if(a>b)return fail("order");
 if(b-a+1>65536)return fail("range");
 return ok({from:formatIpv4(a),to:formatIpv4(b),count:b-a+1});
}
/** Syntax only: OS enumeration/opening is a separate operation. */
export function isValidSerialPortName(port:string):boolean {
 if(!port || port.trim()!==port || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(port))return false;
 if(/^(?:\\\\\.\\)?COM[1-9][0-9]*$/i.test(port))return true;
 if(!port.startsWith("/dev/")||port.includes("\\"))return false;
 return port.slice(5).split("/").every(part=>part!==""&&part!=="."&&part!==".."&&part.trim()===part);
}
export function parseSerial(d:SerialDraft,m:SerialMode):Result<{port_name:string;baud_rate:number;data_bits:"eight"|"seven";parity:"none"|"even"|"odd";stop_bits:"one"|"two"}>{
 if(!d.port)return fail("required");
 if(!isValidSerialPortName(d.port))return fail("syntax");
 const baud=parseIntegerDraft(d.baud,1,4294967295);if(!baud.ok)return baud;
 if(!(d.dataBits==="8"||(m==="serial_ascii"&&d.dataBits==="7")))return fail("unsupported");
 const parity=d.parity;if(parity!=="none"&&parity!=="even"&&parity!=="odd")return fail("unsupported");
 if(d.stopBits!=="1"&&d.stopBits!=="2")return fail("unsupported");
 return ok({port_name:d.port,baud_rate:baud.value,data_bits:d.dataBits==="8"?"eight":"seven",parity,stop_bits:d.stopBits==="1"?"one":"two"});
}
export function parseTls(d:TlsDraft):Result<{client_cert:string|null;client_key:string|null}>{
 // Path strings only; no file access. Reject one-sided mutual TLS configuration.
 if(!d.cert&&!d.key)return ok({client_cert:null,client_key:null});
 if(!d.cert.trim()||!d.key.trim())return fail("required");
 if(d.cert!==d.cert.trim()||d.key!==d.key.trim()||/[\u0000-\u001f]/.test(d.cert+d.key))return fail("syntax");
 return ok({client_cert:d.cert,client_key:d.key});
}
export function parseTiming(d:TimingDraft,m:TransportMode,operation:"read"|"write"|"raw"="read"):Result<{connect_timeout_ms:number|null;timeout_ms:number;retries:number;request_gap_ms:number}>{
 const connect=isTcp(m)?parseIntegerDraft(d.connect,1,20000):ok(null);if(!connect.ok)return connect;
 const response=parseIntegerDraft(d.response,50,10000);if(!response.ok)return response;
 const retries=parseIntegerDraft(d.retries,0,5);if(!retries.ok)return retries;
 const gap=parseIntegerDraft(d.gap,0,1000);if(!gap.ok)return gap;
 return ok({connect_timeout_ms:connect.value,timeout_ms:response.value,retries:operation==="read"?retries.value:0,request_gap_ms:gap.value});
}
/** Capability of existing IPC, not physical proof. Register/monitor need an identity audit before mapping advanced modes. */
export function capability(m:TransportMode,op:Operation):"mapped"|"blocked"|"audit"{
 if(op==="discovery")return "mapped";
 if(op==="manual")return ["serial_rtu","serial_ascii","tcp_mbap","udp_rtu"].includes(m)?"mapped":"blocked";
 return ["serial_rtu","serial_ascii","tcp_mbap","udp_rtu"].includes(m)?"audit":"blocked";
}
