import { defineStore } from "pinia";
import { DEFAULT_LAYOUT, LAYOUT_KEY, clampPanel, parseLayout, type Panel, type ResultTab } from "@/types/workbenchLayout";

import { DENSITY_KEY,parseDensity,type Density } from "@/types/uiFoundation";
function initialDensity(){try{return parseDensity(localStorage.getItem(DENSITY_KEY));}catch{return "compact" as const;}}
function initial() {
  try { return parseLayout(localStorage.getItem(LAYOUT_KEY)); }
  catch { return {...DEFAULT_LAYOUT}; }
}
export const useWorkbenchStore = defineStore("workbench", {
  state: () => ({ layout: initial(), density:initialDensity(), resultTab: "devices" as ResultTab, storageError: false }),
  actions: {
    setDensity(value:Density){this.density=parseDensity(value);try{localStorage.setItem(DENSITY_KEY,this.density);}catch{this.storageError=true;}},
    resize(panel:Panel, value:number) { this.layout[panel]=clampPanel(panel,value); },
    toggle(panel:Panel) {
      const key = panel==="left"?"leftVisible":panel==="right"?"rightVisible":"bottomVisible";
      this.layout[key]=!this.layout[key];
    },
    reset() { this.layout={...DEFAULT_LAYOUT}; this.persist(); },
    persist() {
      try { localStorage.setItem(LAYOUT_KEY,JSON.stringify(this.layout)); this.storageError=false; }
      catch { this.storageError=true; }
    },
  },
});
