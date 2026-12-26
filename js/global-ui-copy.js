/*
 * Minimal English copy overlay for Global History v1.
 * Existing upstream translations remain untouched. This file only handles
 * newly added controls and provides a small mutation observer because the
 * atlas app re-renders parts of the header.
 */
(function () {
  "use strict";

  function langFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var lang = params.get("lang");
    if (lang === "en") return "en";
    if (lang === "zh" || lang === "zh-tw" || lang === "zh-Hans" || lang === "zh-Hant") return "zh";
    return document.documentElement.lang === "en" ? "en" : "zh";
  }

  function setTextIfChanged(node, value) {
    if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
      if (node.placeholder !== value) node.placeholder = value;
    } else if (node.textContent !== value) {
      node.textContent = value;
    }
  }

  function applyCopy() {
    var lang = langFromUrl();
    document.querySelectorAll("[data-gh-zh][data-gh-en]").forEach(function (node) {
      var value = lang === "en" ? node.getAttribute("data-gh-en") : node.getAttribute("data-gh-zh");
      setTextIfChanged(node, value);
    });

    var config = window.JIANGSHAN_DEPLOY_CONFIG || {};
    var note = document.getElementById("gh-restricted-note");
    if (note) {
      var noteText;
      if (config.publicBuild) {
        noteText = lang === "en"
          ? "This public build excludes CHGIS/Hartwell-derived prefecture geometry. A URL override cannot restore it because the data is not included."
          : "公开构建已移除 CHGIS/Hartwell 派生州道政区几何；URL 开关无法恢复，因为数据未包含在静态产物中。";
      } else {
        noteText = lang === "en"
          ? "CHGIS-derived prefecture boundaries are disabled by default for public deployment. Local academic use can be enabled with ?allowRestrictedLayers=1 after confirming the license."
          : "州道政区含 CHGIS 派生边界，公网部署默认关闭；确认许可后，可在本地学术用途下用 ?allowRestrictedLayers=1 临时开启。";
      }
      setTextIfChanged(note, noteText);
    }

    var prefectureCheckbox = document.getElementById("chk-prefectures");
    if (prefectureCheckbox && config.publicBuild) {
      prefectureCheckbox.disabled = true;
      prefectureCheckbox.checked = false;
      prefectureCheckbox.title = lang === "en"
        ? "Not included in this public build: CHGIS/Hartwell-derived geometry was removed."
        : "公开构建未包含该图层：CHGIS/Hartwell 派生几何已移除。";
    }
  }

  var observer = new MutationObserver(function () {
    // Disconnect before writing so the copy update cannot queue another
    // childList mutation and create an observer feedback loop.
    observer.disconnect();
    applyCopy();
    startObserving();
  });

  function startObserving() {
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
      subtree: false
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function start() {
    applyCopy();
    if (document.body) startObserving();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
