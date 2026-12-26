/*
 * Minimal CC0 single-cross-section administrative-unit prototype.
 *
 * This is NOT a replacement for CHGIS/Hartwell's multi-dynasty time series.
 * The dataset covers only 1909 and the V1 download lacks unit names. The layer
 * is enabled only at the supported timeline year and always shows its source
 * and coverage limitation.
 */
(function () {
  "use strict";

  var DATA = window.HISTORICAL_ALT_1909;
  var SUPPORTED_YEAR = 1909;

  function install(Controller) {
    if (!Controller || Controller.prototype.__alt1909Installed) return;
    Controller.prototype.__alt1909Installed = true;

    var originalBindDom = Controller.prototype._bindDom;
    Controller.prototype._bindDom = function () {
      var result = originalBindDom ? originalBindDom.apply(this, arguments) : undefined;
      this.grpAlt1909 = document.getElementById("grp-alt-1909");
      this.chkAlt1909 = document.getElementById("chk-alt-1909");
      this.alt1909Status = document.getElementById("alt-1909-status");
      if (this.chkAlt1909) {
        this.chkAlt1909.addEventListener("change", () => {
          this._syncAlt1909Layer();
        });
      }
      this._syncAlt1909Layer();
      return result;
    };

    var originalJump = Controller.prototype.jumpToYear;
    Controller.prototype.jumpToYear = function () {
      var result = originalJump ? originalJump.apply(this, arguments) : undefined;
      this._syncAlt1909Layer();
      return result;
    };

    var originalApplyLocale = Controller.prototype.applyLocale;
    Controller.prototype.applyLocale = function () {
      var result = originalApplyLocale ? originalApplyLocale.apply(this, arguments) : undefined;
      this._syncAlt1909Layer();
      return result;
    };

    Controller.prototype._alt1909IsEnglish = function () {
      return this.locale === "en";
    };

    Controller.prototype._alt1909StatusText = function (supported, checked) {
      var en = this._alt1909IsEnglish();
      var year = Number.isFinite(this.year) ? this.year : "—";
      if (!supported) {
        return en
          ? "CC0 sample: only the 1909 Qing administrative-unit cross-section is available. The switch is enabled when the timeline reaches 1909; current year: " + year + "."
          : "CC0 样例仅覆盖 1909 年清代府级断面；时间轴到达 1909 年时可开启。当前年份：" + year + "。";
      }
      if (!checked) {
        return en
          ? "Available at 1909 only. These are digitized late-Qing administrative units, not a multi-dynasty commandery/prefecture series; the V1 file has no unit-name attributes."
          : "仅在 1909 年可用。这是清末府级断面的数字化样例，不是历代郡州府时间序列；V1 文件不含府名属性。";
      }
      return en
        ? "Showing 273 digitized Qing administrative-unit polygons from 1909. Source: Virtual Shanghai / ENP-China, CC0 1.0. Do not extrapolate this single cross-section to other years."
        : "正在显示 1909 年清代府级数字化多边形 273 个。来源：Virtual Shanghai / ENP-China，CC0 1.0；不得外推到其他朝代或年份。";
    };

    Controller.prototype._renderAlt1909 = function () {
      if (!this.grpAlt1909 || !DATA || !DATA.features) return;
      if (this._alt1909Rendered) return;

      this.grpAlt1909.innerHTML = "";
      var fragment = document.createDocumentFragment();
      DATA.features.forEach(function (feature) {
        if (!feature || !feature.geometry || !this.projector) return;
        var d = this.projector.shapeToSvgPath(feature.geometry, false);
        if (!d) return;
        var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d);
        path.setAttribute("class", "alt-1909-shape");
        path.setAttribute("data-alt-id", String(feature.properties && feature.properties.id || ""));
        var title = document.createElementNS("http://www.w3.org/2000/svg", "title");
        title.textContent = "1909 Qing administrative unit #" +
          (feature.properties && feature.properties.id || "") +
          " — CC0 Virtual Shanghai sample; no name attribute in V1";
        path.appendChild(title);
        fragment.appendChild(path);
      }, this);
      this.grpAlt1909.appendChild(fragment);
      this._alt1909Rendered = true;
    };

    Controller.prototype._syncAlt1909Layer = function () {
      if (!this.grpAlt1909 || !this.chkAlt1909 || !this.alt1909Status) return;

      var supported = this.year === SUPPORTED_YEAR;
      if (!supported) {
        this.chkAlt1909.disabled = true;
        this.chkAlt1909.checked = false;
        this.grpAlt1909.classList.add("is-hidden");
      } else {
        this.chkAlt1909.disabled = false;
        if (this.chkAlt1909.checked) {
          this._renderAlt1909();
          this.grpAlt1909.classList.remove("is-hidden");
        } else {
          this.grpAlt1909.classList.add("is-hidden");
        }
      }

      this.alt1909Status.textContent = this._alt1909StatusText(
        supported,
        this.chkAlt1909.checked
      );
      this.chkAlt1909.title = this._alt1909IsEnglish()
        ? "CC0 single 1909 Qing cross-section; not a multi-dynasty prefecture dataset"
        : "CC0 单一年份清代府级断面；不是历代郡州府数据集";
    };
  }

  if (Array.isArray(window.__ATLAS_MIXINS)) {
    window.__ATLAS_MIXINS.push(install);
  } else {
    window.__ATLAS_MIXINS = [install];
  }
})();
