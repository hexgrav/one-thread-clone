// Entry point: publish runtime config, then boot the three.js/WebAudio runtime.
// The runtime is loaded dynamically so window.__OT_CONFIG exists before it evaluates.
import { siteConfig } from "../config/site.config.js";
import { applyIdentity } from "./identity.js";

// Optional preview override: ?identity=hexgrave (or study) without editing the config file.
const requested = new URLSearchParams(window.location.search).get("identity");
if (requested && siteConfig.identities?.[requested]) siteConfig.identity = requested;

window.__OT_CONFIG = siteConfig;
window.__ONE_THREAD_CONFIG = siteConfig;

import("./runtime/site.runtime.js")
  .then(() => {
    // Study mode leaves the DOM as the runtime built it; other identities are rewritten here.
    try {
      applyIdentity(siteConfig);
    } catch (err) {
      console.warn("[identity] could not apply profile", err);
    }
  })
  .catch((err) => {
    console.error("[one-thread] runtime failed to load", err);
  });
