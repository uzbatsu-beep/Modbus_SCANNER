/**
 * Router: main layout tabs.
 */

import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "scan",
      component: () => import("@/views/ScanView.vue"),
    },
    {
      path: "/results",
      name: "results",
      component: () => import("@/views/ResultsView.vue"),
    },
    {
      path: "/profiles",
      name: "profiles",
      component: () => import("@/views/ProfilesView.vue"),
    },
    {
      path: "/diff",
      name: "diff",
      component: () => import("@/views/DiffView.vue"),
    },
    {
      path: "/traffic",
      name: "traffic",
      component: () => import("@/views/TrafficView.vue"),
    },
    {
      path: "/manual",
      name: "manual",
      component: () => import("@/views/ManualView.vue"),
    },
    ...(import.meta.env.DEV ? [{ path:"/gallery", name:"gallery", component:()=>import("@/views/ComponentGallery.vue") }] : []),
    {
      path: "/settings",
      name: "settings",
      component: () => import("@/views/SettingsView.vue"),
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

export default router;
