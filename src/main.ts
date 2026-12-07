import { ViteSSG } from "vite-ssg";
// Package CSS must load before App/bootstrap so @layer vd3 palette adapters
// (open-color, radix, catppuccin) come after :root, [data-palette="fibonacci"].
import "@vanduo-oss/vd3/css";
import "@vanduo-oss/vd3-charts/css";
import "@vanduo-oss/vd3-flowchart/css";
import "./shell/styles/shell.css";
import "./styles/site.css";
import "./shell/styles/layout.css";
import App from "./App.vue";
import { buildRoutes } from "./router";
import { docsScrollBehavior, setupDocsShell } from "./shell/bootstrap";

const routes = buildRoutes();

export const createApp = ViteSSG(
  App,
  {
    base: import.meta.env.BASE_URL,
    routes,
    scrollBehavior: docsScrollBehavior,
  },
  setupDocsShell,
);
