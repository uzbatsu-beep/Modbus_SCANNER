/** Pure presentation contracts; no IPC. */
export type Density = "compact" | "standard" | "comfort";
export const DENSITY_KEY = "modbus-scanner.ui.density.v1";
export function parseDensity(raw:string|null):Density { return raw==="standard"||raw==="comfort"?raw:"compact"; }
export const TOOL_NAV = [
 {path:"/",label:"navScan",icon:"scan"},
 {path:"/results",label:"navResults",icon:"devices",result:"devices"},
 {path:"/results",label:"wbOpenRegisters",icon:"registers",result:"registers"},
 {path:"/results",label:"wbOpenMonitor",icon:"monitor",result:"monitor"},
 {path:"/manual",label:"navManual",icon:"manual"},
 {path:"/traffic",label:"navTraffic",icon:"traffic"},
 {path:"/profiles",label:"navProfiles",icon:"profiles"},
 {path:"/diff",label:"navDiff",icon:"diff"},
 {path:"/settings",label:"navSettings",icon:"settings"},
 {path:"/gallery",label:"navGallery",icon:"gallery"},
] as const;
export type ToolNavItem=typeof TOOL_NAV[number];
export function toolNavigation(development:boolean):readonly ToolNavItem[]{
 return development?TOOL_NAV:TOOL_NAV.filter(item=>item.path!=="/gallery");
}
export function toolActive(item:ToolNavItem,path:string,result:string){return item.path===path&&(!("result" in item)||item.result===result);}
export function previewAddress(raw:string):number|null {
 if(!/^\d+$/.test(raw))return null;
 const n=Number(raw);return Number.isSafeInteger(n)&&n>=0&&n<=65535?n:null;
}

/** Derive terminal result presentation only; never change the scanner lifecycle.
 * A final progress sample is required before claiming success. */
export function scanPresentation(status: import("./generated/ScanStatus").ScanStatus, progress: Pick<import("./generated/ScanProgress").ScanProgress, "status" | "errors"> | null) {
 if (status !== "finished") return status;
 if (progress?.status !== "finished") return "finished-unknown" as const;
 return progress.errors > 0 ? "finished-with-errors" as const : "finished" as const;
}
