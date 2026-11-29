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
 const r=(key,unit,port=502,serial_mode=null)=>({key,target:{kind:"tcp",endpoint:"localhost",port,unit_id:unit,serial:null,serial_mode}});
 const gs=groupDevices([r("b",2),r("a",1),r("c",1,503),r("d",1,502,"ascii")]);
 assert.equal(gs.length,3);
 assert.deepEqual(gs.find(g=>g.records.length===2).records.map(r=>r.key),["a","b"]);
});

test("fitted geometry remains bounded across viewport sizes and visibility permutations",()=>{
 for(const w of [320,526,546,600,712,800,1024,1920])for(const h of [200,306,480,640])for(const leftVisible of [true,false])for(const rightVisible of [true,false]){
 const s={...DEFAULT_LAYOUT,left:480,right:520,bottom:420,leftVisible,rightVisible};const x=fitLayout(s,w,h);
 assert.ok(x.left>=0&&x.right>=0&&x.bottom>=0);
 if(w>=360)assert.ok(w-x.left-x.right-(x.left?6:0)-(x.right?6:0)>=360);
 if(x.left)assert.ok(x.left>=160);if(x.right)assert.ok(x.right>=180);if(x.bottom)assert.ok(h-x.bottom-6>=200);
 }
});

import {parseDensity,TOOL_NAV,toolActive,previewAddress} from "../src/types/uiFoundation.ts";
test("density validates and defaults safely",()=>{for(const x of [null,"","bad","COMPACT"])assert.equal(parseDensity(x),"compact");for(const x of ["compact","standard","comfort"])assert.equal(parseDensity(x),x);});
test("left tool navigation covers routes and distinct result contexts",()=>{assert.deepEqual([...new Set(TOOL_NAV.map(x=>x.path))].sort(),["/","/diff","/gallery","/manual","/profiles","/results","/settings","/traffic"]);assert.equal(new Set(TOOL_NAV.map(x=>x.label)).size,TOOL_NAV.length);for(const tab of ["devices","registers","monitor"])assert.equal(TOOL_NAV.filter(x=>toolActive(x,"/results",tab)).length,1);});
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
