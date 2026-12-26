/*
 * World-history comparison module for Global History v1.
 * The page is a static, dependency-free renderer. Content is draft data and
 * must not be published as reviewed historical copy until source, translation,
 * and historian checks are complete.
 */
(function () {
  "use strict";

  var I18N = {
    zh: {
      kicker: "世界史对照 · 首批种子条目",
      title: "同一时间，不同世界",
      lede: "这里不是完整世界史年表，而是面向海外历史爱好者的对照实验：把中国事件与同期地中海、欧洲、亚洲或全球网络中的事件并置。每条都保留来源、版权状态、翻译状态和史学审核状态。",
      statusTitle: "发布前状态",
      status1: "内容状态：草稿",
      status2: "翻译状态：机翻待母语审校",
      status3: "史料状态：仅引用公开来源，不复制受版权保护的大段译文或图片",
      search: "搜索事件、人物、地点或来源",
      all: "全部",
      emptyTitle: "没有匹配条目",
      emptyBody: "当前筛选或搜索没有结果。这不是“历史上没有发生”，而是首批种子数据尚未覆盖该时段；可在内容素材包中补充条目。",
      loadErrorTitle: "数据未能加载",
      loadErrorBody: "请通过本地静态服务器打开本页（例如 python3 -m http.server），不要直接使用 file:// 打开。",
      china: "中国线索",
      world: "世界同期线索",
      compare: "对照说明",
      sources: "来源与许可",
      copyright: "版权",
      translation: "翻译",
      review: "史学审核",
      back: "返回中国历史地图",
      footer: "本模块为非官方衍生实验，基于 DeanChensj/jiangshan-map 的 GPL-3.0 代码与数据声明。新增文字为原创草稿；不代表上游项目官方内容。"
    },
    en: {
      kicker: "World-history context · first seed entries",
      title: "Same years, different worlds",
      lede: "This is not a complete world chronology. It is a pilot for global history readers: Chinese events are placed beside contemporary developments in the Mediterranean, Europe, Asia, or global networks. Every entry keeps source, copyright, translation, and historian-review status.",
      statusTitle: "Pre-publication status",
      status1: "Content: draft",
      status2: "Translation: machine-translated, pending native review",
      status3: "Sources: short references and public-domain links only; no large copyrighted translations or images are copied",
      search: "Search events, people, places, or sources",
      all: "All",
      emptyTitle: "No matching entries",
      emptyBody: "The current filter or search returned no results. This does not mean nothing happened; the first seed set simply does not cover that period yet. Add entries through the content kit.",
      loadErrorTitle: "Data could not be loaded",
      loadErrorBody: "Open this page through a local static server, for example python3 -m http.server, rather than directly via file://.",
      china: "China context",
      world: "Contemporary world context",
      compare: "Why compare",
      sources: "Sources & licenses",
      copyright: "Copyright",
      translation: "Translation",
      review: "Historian review",
      back: "Back to the Chinese history map",
      footer: "This is an unofficial derivative experiment based on DeanChensj/jiangshan-map under GPL-3.0 and its data notices. New prose is original draft and is not official upstream content."
    }
  };

  var PERIODS = [
    { id: "all", labelZh: "全部", labelEn: "All" },
    { id: "qin", labelZh: "秦", labelEn: "Qin" },
    { id: "han", labelZh: "汉", labelEn: "Han" },
    { id: "tang", labelZh: "唐", labelEn: "Tang" },
    { id: "ming", labelZh: "明", labelEn: "Ming" },
    { id: "qing", labelZh: "清", labelEn: "Qing" }
  ];

  function currentLang() {
    var params = new URLSearchParams(window.location.search);
    var lang = params.get("lang");
    if (lang === "zh" || lang === "zh-Hans" || lang === "zh-TW" || lang === "zh-tw") return "zh";
    if (lang === "en") return "en";
    return navigator.language && navigator.language.toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function text(value, lang) {
    if (!value) return "";
    if (typeof value === "string") return value;
    return value[lang] || value.zh || value.en || "";
  }

  function localizedField(obj, base, lang) {
    if (!obj) return "";
    if (obj[base] && typeof obj[base] === "object") return text(obj[base], lang);
    var preferred = lang === "zh" ? "Zh" : "En";
    var fallback = lang === "zh" ? "En" : "Zh";
    return obj[base + preferred] || obj[base + fallback] || "";
  }

  function periodLabel(id, lang) {
    var period = PERIODS.find(function (item) { return item.id === id; });
    if (!period) return id || "";
    return lang === "zh" ? period.labelZh : period.labelEn;
  }

  function yearLabel(entry, lang) {
    if (lang === "zh" && typeof entry.year === "number") {
      if (entry.year < 0) return "公元前" + (-entry.year) + "年";
      if (entry.year > 0) return "公元" + entry.year + "年";
      return "公元元年";
    }
    return entry.yearLabel || "";
  }

  var STATUS_LABELS = {
    draft: { zh: "草稿", en: "Draft" },
    machine_translated_pending_native_review: {
      zh: "机翻待母语审校",
      en: "Machine translation · pending native review"
    },
    pending: { zh: "待史学审核", en: "Historian review pending" },
    reviewed: { zh: "已审核", en: "Reviewed" },
    approved: { zh: "已发布", en: "Approved" }
  };

  function statusLabel(status, lang) {
    var label = STATUS_LABELS[status];
    return label ? (lang === "zh" ? label.zh : label.en) : (status || "");
  }

  function setText(id, value) {
    var node = document.getElementById(id);
    if (node) node.textContent = value;
  }

  function renderChrome(lang) {
    var copy = I18N[lang];
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    document.title = lang === "zh"
      ? "世界史对照 · 江山时序衍生版"
      : "World History Context · Jiangshan Derivative";
    setText("gh-kicker", copy.kicker);
    setText("gh-title", copy.title);
    setText("gh-lede", copy.lede);
    setText("gh-status-title", copy.statusTitle);
    setText("gh-status-1", copy.status1);
    setText("gh-status-2", copy.status2);
    setText("gh-status-3", copy.status3);
    setText("gh-search", copy.search);
    setText("gh-back", copy.back);
    setText("gh-footer", copy.footer);
    var search = document.getElementById("gh-search-input");
    if (search) search.placeholder = copy.search;
    var back = document.getElementById("gh-back-link");
    if (back) {
      back.href = lang === "en" ? "./?lang=en" : "./";
      back.textContent = lang === "en" ? copy.back : "返回地图";
    }
    var atlasLink = document.getElementById("gh-atlas-link");
    if (atlasLink) {
      atlasLink.href = lang === "en" ? "./?lang=en" : "./?lang=en";
      atlasLink.textContent = lang === "en" ? "English atlas" : "英文版地图";
    }
  }

  function renderFilters(lang, active, onChange) {
    var host = document.getElementById("gh-filters");
    host.innerHTML = PERIODS.map(function (period) {
      var label = lang === "zh" ? period.labelZh : period.labelEn;
      var selected = period.id === active ? " is-active" : "";
      return '<button type="button" class="gh-filter-btn' + selected + '" data-period="' + escapeHtml(period.id) + '">' +
        escapeHtml(label) + "</button>";
    }).join("");
    host.querySelectorAll(".gh-filter-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        onChange(button.getAttribute("data-period"));
      });
    });
  }

  function badge(label, className) {
    return '<span class="gh-badge ' + escapeHtml(className) + '">' + escapeHtml(label) + "</span>";
  }

  function renderCard(entry, lang) {
    var chinaTitle = localizedField(entry.china, "title", lang);
    var chinaSummary = localizedField(entry.china, "summary", lang);
    var worldTitle = localizedField(entry.world, "title", lang);
    var worldSummary = localizedField(entry.world, "summary", lang);
    var compare = text(entry.comparison, lang);
    var sources = (entry.sources || []).map(function (source) {
      return '<a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(source.title) + "</a> <span>· " + escapeHtml(source.license || "") + "</span>";
    }).join("<br>");

    return '<article class="gh-card">' +
      '<div class="gh-card-head">' +
        '<div><div class="gh-year">' + escapeHtml(yearLabel(entry, lang)) + '</div>' +
        '<div class="gh-era">' + escapeHtml(periodLabel(entry.period, lang)) + "</div></div>" +
        '<div class="gh-badges">' +
          badge(statusLabel(entry.contentStatus || "draft", lang), "draft") +
          badge(statusLabel(entry.translationStatus || "pending", lang), "review") +
          badge(statusLabel(entry.historianReviewStatus || "pending", lang), "source") +
        "</div>" +
      "</div>" +
      '<section class="gh-event-block"><h3>' + escapeHtml(chinaTitle) + "</h3><p>" + escapeHtml(chinaSummary) + "</p></section>" +
      '<section class="gh-event-block"><h3>' + escapeHtml(worldTitle) + "</h3><p>" + escapeHtml(worldSummary) + "</p></section>" +
      '<section class="gh-event-block gh-compare"><h3>' + escapeHtml(I18N[lang].compare) + "</h3><p>" + escapeHtml(compare) + "</p></section>" +
      '<div class="gh-meta">' +
        "<div><strong>" + escapeHtml(I18N[lang].sources) + ":</strong><br>" + sources + "</div>" +
        "<div><strong>" + escapeHtml(I18N[lang].copyright) + ":</strong> " + escapeHtml(entry.copyrightStatus || "") + "</div>" +
        "<div><strong>" + escapeHtml(I18N[lang].translation) + ":</strong> " + escapeHtml(entry.translationStatus || "") + "</div>" +
        "<div><strong>" + escapeHtml(I18N[lang].review) + ":</strong> " + escapeHtml(entry.historianReviewStatus || "") + "</div>" +
      "</div>" +
    "</article>";
  }

  function renderEmpty(lang, loadError) {
    var copy = I18N[lang];
    var title = loadError ? copy.loadErrorTitle : copy.emptyTitle;
    var body = loadError ? copy.loadErrorBody : copy.emptyBody;
    return '<div class="gh-empty"><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(body) + "</p></div>";
  }

  function matches(entry, query) {
    if (!query) return true;
    var haystack = [
      entry.yearLabel,
      entry.period,
      entry.china.titleZh, entry.china.titleEn,
      entry.china.summaryZh, entry.china.summaryEn,
      entry.world.titleZh, entry.world.titleEn,
      entry.world.summaryZh, entry.world.summaryEn,
      entry.comparison.zh, entry.comparison.en,
      (entry.sources || []).map(function (s) { return s.title + " " + s.url; }).join(" ")
    ].join(" ").toLowerCase();
    return haystack.indexOf(query.toLowerCase()) !== -1;
  }

  function init() {
    var lang = currentLang();
    var state = { period: "all", query: "", entries: [], loadError: false };
    renderChrome(lang);

    function draw() {
      var filtered = state.entries.filter(function (entry) {
        return (state.period === "all" || entry.period === state.period) && matches(entry, state.query);
      });
      var host = document.getElementById("gh-cards");
      var count = document.getElementById("gh-count");
      if (count) {
        count.textContent = lang === "zh"
          ? "显示 " + filtered.length + " / " + state.entries.length + " 条"
          : "Showing " + filtered.length + " / " + state.entries.length;
      }
      if (!filtered.length) {
        host.innerHTML = renderEmpty(lang, state.loadError);
      } else {
        host.innerHTML = filtered.map(function (entry) { return renderCard(entry, lang); }).join("");
      }
    }

    function changePeriod(period) {
      state.period = period;
      renderFilters(lang, period, changePeriod);
      draw();
    }

    renderFilters(lang, state.period, changePeriod);

    var search = document.getElementById("gh-search-input");
    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value.trim();
        draw();
      });
    }

    fetch("./data/world-history/seed.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        state.entries = Array.isArray(data.entries) ? data.entries : [];
        draw();
      })
      .catch(function () {
        state.loadError = true;
        draw();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
