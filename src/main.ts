import { ViteSSG } from "vite-ssg";
import App from "./App.vue";
import { buildRoutes } from "./router";
import { docsScrollBehavior, setupDocsShell } from "./shell/bootstrap";
import "@vanduo-oss/vd3/css";
import "@vanduo-oss/vd3-charts/css";
import "@vanduo-oss/vd3-flowchart/css";
import "./shell/styles/shell.css";
import "./styles/site.css";
import "./shell/styles/layout.css";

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
