import { createRequestHandler } from "react-router";
import { analytics } from "./analytics";
import { mcp } from "./mcp";

const requestHandler = createRequestHandler(() => import("virtual:react-router/server-build"), import.meta.env.MODE);

export default {
  fetch(request, _env, ctx) {
    return analytics(request, ctx) ?? mcp(request) ?? requestHandler(request);
  },
} satisfies ExportedHandler<Env>;
