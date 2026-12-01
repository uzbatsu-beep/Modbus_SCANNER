import type { ConnectionConfig, DeviceTarget, SerialPortParams } from "./ipc";

export function targetEndpoint(target: DeviceTarget): string {
 const c=target.connection; return "serial" in c ? c.serial.port_name : c.endpoint.host;
}
export function targetPort(target: DeviceTarget): number|null {
 const c=target.connection; return "endpoint" in c ? c.endpoint.port??(c.mode==="tcp_tls"?802:502) : null;
}
export function targetMode(target: DeviceTarget): ConnectionConfig["mode"] {return target.connection.mode;}
/** Explicit adapter for the existing four-mode forms, until their D.D.B/C integration. */
export function basicTarget(kind:"rtu"|"ascii"|"tcp"|"udp",host:string,port:number,unit_id:number,serial:SerialPortParams):DeviceTarget {
 switch(kind){
  case "rtu":return {connection:{mode:"serial_rtu",serial},unit_id};
  case "ascii":return {connection:{mode:"serial_ascii",serial},unit_id};
  case "tcp":return {connection:{mode:"tcp_mbap",endpoint:{host,port},connect_timeout_ms:2000},unit_id};
  case "udp":return {connection:{mode:"udp_rtu",endpoint:{host,port}},unit_id};
 }
}

/** Compare frozen watch targets with the selected device, ignoring timing.
 * DeviceRecord.key remains the Rust-generated canonical identity. */
export function sameTargetAccess(a:DeviceTarget,b:DeviceTarget):boolean {
 const x=a.connection,y=b.connection;
 if(a.unit_id!==b.unit_id||x.mode!==y.mode)return false;
 if("serial" in x&&"serial" in y){
  const norm=(p:string)=>{const m=/^(?:\\\\\.\\)?COM([0-9]+)$/i.exec(p);return m&&Number(m[1])>0?"COM"+Number(m[1]):p;};
  return norm(x.serial.port_name)===norm(y.serial.port_name)&&x.serial.baud_rate===y.serial.baud_rate&&x.serial.data_bits===y.serial.data_bits&&x.serial.parity===y.serial.parity&&x.serial.stop_bits===y.serial.stop_bits;
 }
 if(!("endpoint" in x)||!("endpoint" in y))return false;
 if(x.endpoint.host.toLowerCase()!==y.endpoint.host.toLowerCase()||targetPort(a)!==targetPort(b))return false;
 if(x.mode==="tcp_tls"&&y.mode==="tcp_tls")return x.tls.client_cert===y.tls.client_cert&&x.tls.client_key===y.tls.client_key;
 return true;
}
