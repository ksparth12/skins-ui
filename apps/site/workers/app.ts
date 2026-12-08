import { createRequestHandler } from "react-router";
import { analytics } from "./analytics";

const requestHandler = createRequestHandler(() => import("virtual:react-router/server-build"), import.meta.env.MODE);

export default {
  fetch(request, _env, ctx) {
    return analytics(request, ctx) ?? requestHandler(request);
  },
} satisfies ExportedHandler<Env>;
