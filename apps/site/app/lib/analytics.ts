import { SITE_DOMAIN } from "./site";

/**
 * Visit statistics: no cookies, no personal data. The tracker and its events are served from this
 * site's own address (see workers/analytics.ts), so the page talks to nobody else.
 */
export const ANALYTICS_ORIGIN = "https://analytics.wensity.com";
/** This site's tracker on that server. It ships in every page, so it is not a secret. */
export const ANALYTICS_SCRIPT_ID = "pa-xtXRslKjaj0Qp3jC571-T";

export const ANALYTICS_SCRIPT_PATH = "/stats/script.js";
export const ANALYTICS_EVENT_PATH = "/stats/event";

/**
 * Queues calls made before the tracker has loaded, then starts it. Events go to this site's relay,
 * and only the real site reports: any other host (a preview, a copy) drops the event.
 */
export const ANALYTICS_INIT = `window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
plausible.init({endpoint:${JSON.stringify(ANALYTICS_EVENT_PATH)},transformRequest:function(e){return location.hostname===${JSON.stringify(SITE_DOMAIN)}?e:null}});`;
