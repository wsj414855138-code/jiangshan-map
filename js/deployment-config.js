/*
 * Deployment compliance gate for the Global History v1 derivative.
 *
 * Default: CHGIS-derived prefecture geometry is hidden and cannot be force
 * enabled by deep links or hover behavior. A local academic override may be
 * used only on a machine where the user has verified the data license.
 *
 * This file does not remove data from the repository or from generated
 * bundles. Public distribution still requires the audit script and legal
 * review described in DEPLOYMENT_COMPLIANCE.md.
 */
(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var stored = null;
  try {
    stored = window.localStorage.getItem("jiangshan.allowRestrictedLayers");
  } catch (error) {
    stored = null;
  }

  var publicBuild = window.JIANGSHAN_PUBLIC_BUILD === true;
  var localOverride =
    !publicBuild &&
    (params.get("allowRestrictedLayers") === "1" ||
      stored === "1" ||
      window.__JIANGSHAN_ALLOW_RESTRICTED_LAYERS__ === true);

  window.JIANGSHAN_DEPLOY_CONFIG = {
    version: "global-history-v1",
    publicBuild: publicBuild,
    publicDistributionReady: publicBuild,
    allowRestrictedLayers: Boolean(localOverride),
    restrictedLayerIds: ["prefectures"],
    restrictedData: [
      "CHGIS V6 / Robert M. Hartwell China Historical GIS-derived prefecture boundaries",
      "CBDB-derived content: CC BY-NC-SA 4.0",
      "DataV / Amap-derived tiles or boundaries: verify current terms before production use"
    ],
    notice: publicBuild
      ? "This public build excludes CHGIS/Hartwell-derived prefecture geometry. The layer cannot be restored by a URL override because the data is not included in the static bundle."
      : "Prefecture-level boundaries are disabled by default for public deployment. " +
        "Local academic use may be enabled with ?allowRestrictedLayers=1 after confirming the source license."
  };
})();
