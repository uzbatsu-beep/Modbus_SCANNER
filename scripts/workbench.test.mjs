import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULT_LAYOUT,parseLayout,clampPanel,fitLayout,groupDevices} from "../src/types/workbenchLayout.ts";
test("layout persistence validates schema and clamps invalid dimensions",()=>{
 assert.deepEqual(parseLayout("{"),DEFAULT_LAYOUT);
 assert.deepEqual(parseLayout('{"version":9,"left":300}'),DEFAULT_LAYOUT);
 const l=parseLayout(JSON.stringify({version:1,left:999,right:-10,bottom:200,leftVisible:false,rightVisible:"false",bottomTab:"traffic"}));
 assert.equal(l.left,480);assert.equal(l.right,180);assert.equal(l.bottom,200);assert.equal(l.leftVisible,false);assert.equal(l.rightVisible,true);assert.equal(l.bottomTab,"traffic");
 assert.deepEqual(parseLayout(JSON.stringify(l)),l);
 assert.equal(clampPanel("bottom",NaN),DEFAULT_LAYOUT.bottom);
});
test("layout fit retains center and never mutates saved widths or visibility",()=>{
 const state={...DEFAULT_LAYOUT,left:480,right:520,bottom:420};
 const a=fitLayout(state,1024,480);
 assert.ok(1024-a.left-a.right-12>=360);assert.ok(480-a.bottom-6>=200);
 assert.equal(fitLayout(state,600,250).right,0);
 assert.equal(fitLayout(state,400,250).left,0);
 assert.equal(fitLayout({...state,leftVisible:false,rightVisible:false,bottomVisible:false},1024,640).bottom,0);
 assert.equal(state.right,520);assert.equal(state.rightVisible,true);
});
test("grouping distinguishes port and framing and preserves unit identity",()=>{
 const r=(key,unit,port=502,mode="tcp_mbap")=>({key:`dev3:${mode}:${port}:${unit}`,target:{connection:{mode,endpoint:{host:"localhost",port},connect_timeout_ms:key==="a"?4000:2000},unit_id:unit}});
 const gs=groupDevices([r("b",2),r("a",1),r("c",1,503),r("d",1,502,"tcp_rtu")]);
 assert.equal(gs.length,3);
 assert.deepEqual(gs.find(g=>g.records.length===2).records.map(r=>r.target.unit_id),[1,2]);
});

test("fitted geometry remains bounded across viewport sizes and visibility permutations",()=>{
 for(const w of [320,526,546,600,712,800,1024,1920])for(const h of [200,306,480,640])for(const leftVisible of [true,false])for(const rightVisible of [true,false]){
 const s={...DEFAULT_LAYOUT,left:480,right:520,bottom:420,leftVisible,rightVisible};const x=fitLayout(s,w,h);
 assert.ok(x.left>=0&&x.right>=0&&x.bottom>=0);
 if(w>=360)assert.ok(w-x.left-x.right-(x.left?6:0)-(x.right?6:0)>=360);
 if(x.left)assert.ok(x.left>=160);if(x.right)assert.ok(x.right>=180);if(x.bottom)assert.ok(h-x.bottom-6>=200);
 }
});

import {parseDensity,TOOL_NAV,toolNavigation,toolActive,previewAddress} from "../src/types/uiFoundation.ts";
test("density validates and defaults safely",()=>{for(const x of [null,"","bad","COMPACT"])assert.equal(parseDensity(x),"compact");for(const x of ["compact","standard","comfort"])assert.equal(parseDensity(x),x);});
test("left tool navigation covers routes and distinct result contexts",()=>{assert.deepEqual([...new Set(TOOL_NAV.map(x=>x.path))].sort(),["/","/diff","/gallery","/manual","/profiles","/results","/settings","/traffic"]);assert.equal(new Set(TOOL_NAV.map(x=>x.label)).size,TOOL_NAV.length);for(const tab of ["devices","registers","monitor"])assert.equal(TOOL_NAV.filter(x=>toolActive(x,"/results",tab)).length,1);});
test("production navigation excludes only the gallery",()=>{
 assert.deepEqual(toolNavigation(true),TOOL_NAV);
 assert.deepEqual(toolNavigation(false),TOOL_NAV.filter(item=>item.path!=="/gallery"));
 assert.ok(!toolNavigation(false).some(item=>item.path==="/gallery"));
});
test("gallery address accepts exact decimal uint16",()=>{for(const x of ["","-1","65536","1.5","0x20","1e3","abc"])assert.equal(previewAddress(x),null);assert.equal(previewAddress("0"),0);assert.equal(previewAddress("65535"),65535);});

import {scanPresentation} from "../src/types/uiFoundation.ts";
test("scanner presentation separates lifecycle from terminal outcome",()=>{
 for(const state of ["idle","preparing","running","paused","stopping","stopped","failed"]){
  assert.equal(scanPresentation(state,{status:"finished",errors:8}),state);
 }
 assert.equal(scanPresentation("finished",{status:"finished",errors:0}),"finished");
 assert.equal(scanPresentation("finished",{status:"finished",errors:8}),"finished-with-errors");
 assert.equal(scanPresentation("finished",null),"finished-unknown");
 assert.equal(scanPresentation("finished",{status:"running",errors:0}),"finished-unknown");
});

import {parseIntegerDraft} from "../src/domain/validation/integer.ts";
test("integer drafts preserve strict decimal syntax and uint16 boundaries",()=>{
 for(const [raw,value] of [["0",0],["8193",8193],["65535",65535],["0001",1]])assert.deepEqual(parseIntegerDraft(raw,0,65535),{ok:true,value});
 for(const raw of ["65536","-1","999999999999999999999"])assert.deepEqual(parseIntegerDraft(raw,0,65535),{ok:false,error:"range"});
 for(const raw of ["abc","12abc","1.5","1e3","0x20","+1"," 1","1 ","-"])assert.deepEqual(parseIntegerDraft(raw,0,65535),{ok:false,error:"syntax"});
 assert.deepEqual(parseIntegerDraft("",0,65535),{ok:false,error:"required"});
});
test("integer validation accepts signed context, rejects bad configuration",()=>{
 assert.deepEqual(parseIntegerDraft("-32768",-32768,32767),{ok:true,value:-32768});
 assert.deepEqual(parseIntegerDraft("-0",0,65535),{ok:true,value:0});
 assert.deepEqual(parseIntegerDraft("0",1,65535),{ok:false,error:"range"});
 assert.throws(()=>parseIntegerDraft("1",2,1),RangeError);
 assert.throws(()=>parseIntegerDraft("1",0,Infinity),RangeError);
});

import {parseAddress,formatAddress,changeAddressFormat,functionsFor,parseQuantity,parseAddressRange,parseUnitId,parseUnitRange,parseHex,formatHex} from "../src/domain/validation/modbus.ts";
const addr=(format,raw)=>({format,raw});
test("D.B DEC/HEX/Reference exact address conversion and mismatch rejection",()=>{
 for(const [fc,prefix] of [[1,"0"],[2,"1"],[3,"4"],[4,"3"],[5,"0"],[6,"4"],[15,"0"],[16,"4"]]){
  for(const n of [0,1,8193,9998,9999,65535]){
   for(const format of ["dec","hex","ref6",...(n<=9998?["ref5"]:[])]){
    const formatted=formatAddress(n,format,fc);assert.equal(formatted.ok,true);
    assert.deepEqual(parseAddress(addr(format,formatted.value),fc),{ok:true,value:n});
   }
  }
  assert.equal(formatAddress(0,"ref5",fc).value,prefix+"0001");
  assert.equal(formatAddress(65535,"ref6",fc).value,prefix+"65536");
  assert.equal(formatAddress(9999,"ref5",fc).error,"unrepresentable");
 }
 assert.equal(parseAddress(addr("ref5","30001"),3).error,"space");
 assert.equal(parseAddress(addr("ref5","40000"),3).error,"range");
 assert.equal(parseAddress(addr("ref6","465537"),3).error,"range");
 assert.equal(parseAddress(addr("dec","40001"),3).value,40001);
 assert.equal(parseAddress(addr("ref5","40001"),3).value,0);
 for(const s of ["12ZZ","0x","-1","0x10000","1.5","FF "," F"])assert.equal(parseAddress(addr("hex",s),3).ok,false);
 const invalid=addr("dec","12abc");assert.equal(changeAddressFormat(invalid,"hex",3).ok,false);assert.deepEqual(invalid,addr("dec","12abc"));
 assert.deepEqual(changeAddressFormat(addr("dec","8193"),"hex",3),{ok:true,value:addr("hex","0x2001")});
 assert.equal(changeAddressFormat(addr("dec","65535"),"ref5",3).error,"unrepresentable");
 assert.deepEqual(changeAddressFormat(addr("dec",""),"hex",3),{ok:true,value:addr("hex","")});
});
test("D.B function contexts and quantity limits do not clamp draft",()=>{
 assert.deepEqual(functionsFor("read"),[1,2,3,4]);assert.deepEqual(functionsFor("scan"),[1,2,3,4]);assert.deepEqual(functionsFor("write"),[5,6,16]);assert.ok(functionsFor("protocol").includes(15));
 for(const [fc,max] of [[1,2000],[2,2000],[3,125],[4,125],[5,1],[6,1],[15,1968],[16,123]]){
  assert.equal(parseQuantity(String(max),fc,65536-max).ok,true);
  assert.equal(parseQuantity(String(max),fc,65537-max).error,"overflow");
  assert.equal(parseQuantity(String(max+1),fc).error,"range");
  for(const raw of ["0","-1","1.5","1e3","12x",""])assert.equal(parseQuantity(raw,fc).ok,false);
 }
 assert.equal(parseQuantity("1",43).error,"unsupported");
 assert.equal(parseQuantity("1",3,65535).ok,true);assert.equal(parseQuantity("2",3,65535).error,"overflow");
});
test("D.B ranges and Unit ID policy distinguish full scan span from request",()=>{
 assert.deepEqual(parseAddressRange(addr("dec","0"),addr("hex","FFFF"),3),{ok:true,value:{from:0,to:65535,count:65536}});
 assert.equal(parseAddressRange(addr("dec","10"),addr("dec","9"),3).error,"order");
 assert.equal(parseAddressRange(addr("dec","10"),addr("dec","65536"),3).error,"range");
 for(const policy of ["serial","mbap"]){assert.equal(parseUnitId("0",policy).ok,false);assert.equal(parseUnitId("1",policy).ok,true);assert.equal(parseUnitId("256",policy).ok,false);}
 assert.equal(parseUnitId("247","serial").ok,true);assert.equal(parseUnitId("248","serial").ok,false);assert.equal(parseUnitId("255","mbap").ok,true);
 assert.deepEqual(parseUnitRange("1","247","serial"),{ok:true,value:{from:1,to:247,count:247}});assert.equal(parseUnitRange("2","1","serial").error,"order");
});
test("D.B strict word and byte parsing, malformed separators and overflow",()=>{
 assert.deepEqual(parseHex("0x2001","word",1),{ok:true,value:[8193]});
 assert.deepEqual(parseHex("0, 0xFFFF; 1234","words",3),{ok:true,value:[0,65535,4660]});
 assert.deepEqual(parseHex("030000000A","bytes",5),parseHex("03 00 00 00 0A","bytes",5));
 assert.equal(formatHex([0,65535],"words"),"0000 FFFF");assert.equal(formatHex([3,0,10],"bytes"),"03 00 0A");
 for(const raw of ["12ZZ","10000","-1","0x","1e3Z","1,,2","1;","1, ;2",""])assert.equal(parseHex(raw,"words",3).ok,false);
 for(const raw of ["0x03","3","03 0","03,04","030","03 GG","03 0000"])assert.equal(parseHex(raw,"bytes",20).ok,false);
 assert.equal(parseHex("1 2","word",2).error,"length");assert.equal(parseHex("00 01","bytes",1).error,"length");assert.equal(parseHex("000102","bytes",2).error,"length");
});

import {MODES,makeTransportDraft,defaultPort,isSerial,isTcp,unitPolicy,parseIpv4,parseHost,parseEndpoint,parseIpRange,parseSerial,isValidSerialPortName,parseTls,parseTiming,capability} from "../src/domain/validation/communication.ts";
test("D.C seven independent drafts, exact default ports and capabilities",()=>{
 const d=makeTransportDraft();assert.equal(MODES.length,7);
 d.drafts.tcp_mbap.endpoint.port="1502";d.drafts.tcp_mbap.endpoint.overridePort=true;
 d.drafts.serial_rtu.serial.baud="19200";d.drafts.tcp_mbap.timing.connect="4000";
 for(const m of MODES){const x=d.drafts[m];if(!isSerial(m)){assert.equal(defaultPort(m),m==="tcp_tls"?802:502);assert.equal(parseEndpoint(x.endpoint,m).value.port,m==="tcp_mbap"?1502:defaultPort(m));}assert.equal(capability(m,"discovery"),"mapped");assert.equal(isTcp(m),m.startsWith("tcp"));assert.equal(unitPolicy(m),["tcp_mbap","tcp_tls","udp_mbap"].includes(m)?"mbap":"serial");}
 assert.equal(d.drafts.serial_ascii.serial.baud,"9600");assert.equal(d.drafts.tcp_tls.timing.connect,"2000");
 for(const m of ["tcp_rtu","tcp_tls","udp_mbap"])assert.equal(capability(m,"manual"),"blocked");
 for(const m of ["serial_rtu","serial_ascii","tcp_mbap","udp_rtu"])assert.equal(capability(m,"manual"),"mapped");
 assert.equal(capability("tcp_mbap","monitor"),"audit");
 assert.equal(parseEndpoint({...d.drafts.tcp_mbap.endpoint,port:"",overridePort:true},"tcp_mbap").ok,false);
 assert.equal(parseEndpoint({...d.drafts.tcp_mbap.endpoint,overridePort:false},"tcp_mbap").value.port,502);
});
test("D.C IPv4 and hostname validation, exact CIDR and bounded inclusive ranges",()=>{
 for(const ip of ["0.0.0.0","255.255.255.255","192.0.2.1"])assert.equal(parseIpv4(ip).ok,true);
 for(const ip of ["01.2.3.4","1.2.3","1.2.3.256","1.2.3.4 ","1e1.2.3.4"])assert.equal(parseIpv4(ip).ok,false);
 for(const host of ["localhost","plc-1.example","192.0.2.1"])assert.equal(parseHost(host).ok,true);
 for(const host of ["http://plc","plc:502","-plc","plc..local","1.2.3.999","127.1","0x7f000001","::1","1.2.3.0x01"," "])assert.equal(parseHost(host).ok,false);
 const d={kind:"cidr",single:"192.0.2.1",from:"192.0.2.1",to:"192.0.2.10",cidr:"192.0.2.123/24"};
 assert.deepEqual(parseIpRange(d),{ok:true,value:{from:"192.0.2.0",to:"192.0.2.255",count:256}});
 assert.equal(parseIpRange({...d,cidr:"255.255.255.255/32"}).value.count,1);
 assert.equal(parseIpRange({...d,cidr:"192.0.0.0/16"}).value.count,65536);
 for(const cidr of ["192.0.0.0/15","0.0.0.0/0","192.0.2.0/33","192.0.2.0/24/1","192.0.2.0/2e1"])assert.equal(parseIpRange({...d,cidr}).ok,false);
 assert.equal(parseIpRange({...d,kind:"range"}).value.count,10);
 assert.equal(parseIpRange({...d,kind:"range",from:"192.0.2.11"}).error,"order");
 assert.equal(parseIpRange({...d,kind:"range",from:"192.0.0.0",to:"192.1.0.0"}).ok,false);
 assert.equal(parseIpRange({...d,kind:"single"}).value.count,1);
});
test("D.C serial framing, paired TLS paths and independent timing with single-shot writes",()=>{
 const d=makeTransportDraft("COM3").drafts;
 assert.equal(parseSerial(d.serial_rtu.serial,"serial_rtu").ok,true);
 assert.equal(parseSerial(d.serial_ascii.serial,"serial_ascii").ok,true);
 assert.equal(parseSerial({...d.serial_rtu.serial,dataBits:"7"},"serial_rtu").ok,false);
 for(const baud of ["0","-1","1e3","4294967296","9600x"])assert.equal(parseSerial({...d.serial_rtu.serial,baud},"serial_rtu").ok,false);
 assert.equal(parseSerial({...d.serial_rtu.serial,port:"COM0"},"serial_rtu").ok,false);
 assert.deepEqual(parseTls({cert:"",key:""}),{ok:true,value:{client_cert:null,client_key:null}});
 assert.equal(parseTls({cert:"client.pem",key:""}).ok,false);assert.equal(parseTls({cert:"client.pem",key:"client.key"}).ok,true);
 const t={connect:"4000",response:"500",retries:"5",gap:"1000"};
 assert.deepEqual(parseTiming(t,"tcp_tls"),{ok:true,value:{connect_timeout_ms:4000,timeout_ms:500,retries:5,request_gap_ms:1000}});
 assert.equal(parseTiming(t,"tcp_tls","write").value.retries,0);assert.equal(parseTiming(t,"tcp_tls","raw").value.retries,0);
 assert.equal(parseTiming({...t,connect:"0"},"tcp_mbap").ok,false);assert.equal(parseTiming({...t,connect:"20001"},"tcp_mbap").ok,false);
 assert.equal(parseTiming({...t,connect:"invalid"},"udp_mbap").value.connect_timeout_ms,null);
 for(const [key,v] of [["response","49"],["response","10001"],["retries","6"],["gap","1001"],["response","1e3"]])assert.equal(parseTiming({...t,[key]:v},"tcp_mbap").ok,false);
});

test("serial syntax accepts cross-platform names without claiming OS availability",()=>{
 const valid=["COM1","COM3","COM12",String.raw`\\.\COM10`,String.raw`\\.\COM256`,"/dev/ttyS0","/dev/ttyUSB0","/dev/ttyACM0","/dev/serial/by-id/usb-example","/dev/tty.usbserial-A900","/dev/cu.usbmodem1101","com3"];
 const invalid=[""," ","COM0","COM","ttyUSB0","/dev/","./dev/ttyS0","192.168.1.1","COM3\n","COM3\u0000","/dev/tty\u007f","/dev/../etc/passwd","/dev//ttyUSB0","/dev/ttyUSB0/","/dev/tty\u2028"," COM3"];
 for(const mode of ["serial_rtu","serial_ascii"]){
  const d=makeTransportDraft().drafts[mode].serial;
  assert.equal(d.port,"");
  for(const port of valid){
   assert.equal(isValidSerialPortName(port),true,port);
   const result=parseSerial({...d,port},mode);
   assert.equal(result.ok,true,port);assert.equal(result.value.port_name,port);
  }
  for(const port of invalid){
   assert.equal(isValidSerialPortName(port),false,port);
   assert.deepEqual(parseSerial({...d,port},mode),{ok:false,error:port===""?"required":"syntax"});
  }
 }
});
test("D.D.A UDP endpoint requires literal IPv4 while TCP permits hostname",()=>{
 for(const m of ["udp_mbap","udp_rtu"]){
  for(const host of ["localhost","plc-01.local","127.1","192.0.2.01","192.0.2.256","192.0.2.1:502"]){
   assert.equal(parseEndpoint({host,port:"502",overridePort:false},m).ok,false);
  }
  assert.deepEqual(parseEndpoint({host:"192.0.2.1",port:"1502",overridePort:true},m),{ok:true,value:{host:"192.0.2.1",port:1502}});
 }
 for(const m of ["tcp_mbap","tcp_rtu","tcp_tls"])assert.equal(parseEndpoint({host:"plc-01.local",port:"502",overridePort:false},m).ok,true);
});

import {basicTarget,targetMode,targetEndpoint,targetPort} from "../src/types/deviceTarget.ts";
test("D.D.A canonical target projection retains exact protocol and defaults",()=>{
 const tls={connection:{mode:"tcp_tls",endpoint:{host:"192.0.2.1",port:null},connect_timeout_ms:4000,tls:{client_cert:null,client_key:null}},unit_id:255};
 assert.equal(targetMode(tls),"tcp_tls");assert.equal(targetPort(tls),802);assert.equal(targetEndpoint(tls),"192.0.2.1");
 const serial={port_name:"COM7",baud_rate:19200,data_bits:"seven",parity:"even",stop_bits:"two"};
 const target=basicTarget("ascii","",502,1,serial);assert.equal(targetMode(target),"serial_ascii");assert.equal(targetEndpoint(target),"COM7");assert.equal(targetPort(target),null);assert.deepEqual(target.connection.serial,serial);
});

import {rememberMode,findMode,scannerModeSettings} from "../src/types/modeSettings.ts";
test("mode persistence replaces only one mode and snapshots inputs",()=>{
 const entry=(mode,timeout)=>({target:{connection:{mode,endpoint:{host:"192.0.2.1",port:502}},unit_id:1},response_timeout_ms:timeout,read_retries:0,request_gap_ms:0});
 let list=rememberMode([],entry("udp_rtu",800));list=rememberMode(list,entry("udp_mbap",1000));
 const next=entry("udp_rtu",2000);const updated=rememberMode(list,next);next.response_timeout_ms=1;
 assert.equal(list.length,2);assert.equal(findMode(list,"udp_rtu").response_timeout_ms,800);
 assert.equal(findMode(updated,"udp_rtu").response_timeout_ms,2000);assert.equal(findMode(updated,"udp_mbap").response_timeout_ms,1000);
});
test("discovery records actual framing and never stores serial sweep guesses",()=>{
 const p={timeout_ms:750,retries:2,request_gap_ms:20,tcp_framing:"mbap",udp_mbap:true,tls:{client_cert:null,client_key:null}};
 const ip={type:"ip_range",from:"192.0.2.0/24",to:null,port:1802,kind:"tcp"};
 const tls=scannerModeSettings(ip,p);assert.equal(tls.target.connection.mode,"tcp_tls");assert.equal(tls.target.connection.endpoint.port,1802);
 assert.equal(scannerModeSettings({...ip,kind:"udp"},p).target.connection.mode,"udp_mbap");
 assert.equal(scannerModeSettings({type:"serial_auto"},p),null);
 assert.equal(scannerModeSettings(ip,{...p,tcp_framing:"rtu"}),null);
});

import {makeScannerDraft,discoveryFromDraft,deviceFromDraft,scanTiming} from "../src/types/scannerDraft.ts";
test("Scanner typed range preserves framing, timeout, scope and independent mode settings",()=>{
 const params={timeout_ms:800,retries:1,request_gap_ms:20,ip_concurrency:32,tcp_framing:"rtu",udp_mbap:true,tls:null};
 const w=makeScannerDraft([],params);
 const d=w.transport.drafts.tcp_tls;
 d.timing.connect="3400";d.endpoint={host:"unused",port:"1802",overridePort:true};d.tls={cert:"client.pem",key:"client.key"};
 const s=w.scopes.tcp_tls;s.ips={kind:"cidr",cidr:"192.0.2.123/30",single:"",from:"",to:""};s.units={from:"254",to:"255"};
 const result=discoveryFromDraft("tcp_tls",d,s);assert.equal(result.ok,true);
 assert.deepEqual(result.value,{type:"network_range",connection:{mode:"tcp_tls",endpoint:{host:"192.0.2.120",port:1802},connect_timeout_ms:3400,tls:{client_cert:"client.pem",client_key:"client.key"}},from:"192.0.2.120",to:"192.0.2.123",unit_from:254,unit_to:255});
 const p=scanTiming("tcp_tls",d,params);assert.equal(p.ok,true);
 const entry=scannerModeSettings(result.value,p.value);
 const restored=makeScannerDraft([entry],params);
 assert.deepEqual(restored.scopes.tcp_tls.units,{from:"254",to:"255"});
 assert.equal(restored.scopes.tcp_tls.ips.from,"192.0.2.120");
 assert.equal(restored.transport.drafts.tcp_tls.timing.connect,"3400");
 assert.equal(restored.transport.drafts.tcp_mbap.timing.connect,"2000");
 assert.equal(discoveryFromDraft("tcp_rtu",w.transport.drafts.tcp_rtu,s).ok,false);
 d.tls.key="";assert.equal(discoveryFromDraft("tcp_tls",d,s).ok,false);
});
test("Scanner register target validates exact serial framing and unit boundaries",()=>{
 const w=makeScannerDraft([],{timeout_ms:800,retries:1,request_gap_ms:20});
 const d=w.transport.drafts.serial_ascii;
 d.serial={port:"COM9",baud:"19200",dataBits:"7",parity:"even",stopBits:"2"};
 d.unit="247";
 assert.deepEqual(deviceFromDraft("serial_ascii",d),{ok:true,value:{connection:{mode:"serial_ascii",serial:{port_name:"COM9",baud_rate:19200,data_bits:"seven",parity:"even",stop_bits:"two"}},unit_id:247}});
 d.unit="255";assert.equal(deviceFromDraft("serial_ascii",d).ok,false);
});

import {makeDefaultConfig} from "../src/types/configDefaults.ts";
import {createPinia,setActivePinia} from "pinia";
import {useLocaleStore} from "../src/stores/locale.ts";
import {t,trafficStatusLabel} from "../src/i18n/index.ts";
test("new scan defaults and independent configs preserve explicit scan preferences",()=>{
 const config=makeDefaultConfig();
 assert.equal(config.scan_params.quiet_mode,true);
 assert.equal(config.scan_params.ip_concurrency,8);
 assert.deepEqual(config.scan_params.ip_allowlist,[]);
 const mode="tcp_mbap",d=makeScannerDraft([],config.scan_params).transport.drafts[mode];
 assert.equal(scanTiming(mode,d,config.scan_params).value.ip_concurrency,8);
 config.scan_params.quiet_mode=false;config.scan_params.ip_concurrency=32;
 const restored=scanTiming(mode,d,JSON.parse(JSON.stringify(config.scan_params)));
 assert.equal(restored.value.quiet_mode,false);assert.equal(restored.value.ip_concurrency,32);
 assert.equal(makeDefaultConfig().scan_params.quiet_mode,true);
 assert.equal(makeDefaultConfig().scan_params.ip_concurrency,8);
});
test("traffic headers and all known statuses switch RU/EN without changing raw values",()=>{
 setActivePinia(createPinia());
 const locale=useLocaleStore();
 const keys=["trafficTime","trafficTransport","trafficAddress","trafficFunction","trafficStatus"];
 const statuses=["ok","timeout","error","exception","invalid"];
 for(const [lang,headers,labels] of [
  ["ru",["Время","Транспорт","Адрес","Функция","Статус"],["Успешно","Таймаут","Ошибка","Исключение","Некорректный ответ"]],
  ["en",["Time","Transport","Address","Function","Status"],["OK","Timeout","Error","Exception","Invalid response"]],
 ]){
  locale.lang=lang;
  assert.deepEqual(keys.map(t),headers);
  assert.deepEqual(statuses.map(trafficStatusLabel),labels);
  assert.equal(trafficStatusLabel("future_status"),"future_status");
 }
 assert.deepEqual(statuses,["ok","timeout","error","exception","invalid"]);
});
