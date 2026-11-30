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
