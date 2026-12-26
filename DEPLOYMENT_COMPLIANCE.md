# Global History v1 部署合规说明

更新日期：2026-12-13

## 1. 当前结论

`feat/global-history-v1` 已完成本地最小增量，但**尚未提交、推送、创建公网部署或绑定域名**。

当前仓库仍包含上游 CHGIS/Hartwell 派生的郡、州、府边界源数据，且合规审计已确认运行时 bundle 中存在 `prefectures` 数据。因此：

- 不能把当前完整仓库直接作为商业公网站点发布；
- 仅关闭地图图层不等于完成数据合规，因为浏览器仍可能下载对应数据；
- GitHub Pages / Vercel / Netlify 配置已准备，但自动部署工作流默认不会通过合规闸门；
- 若要公网部署，必须先取得授权、移除/替换受限数据，或生成不含受限图层的公开构建。

## 2. 数据与许可清单

| 数据/代码 | 当前状态 | 公网/商用判断 | 处理方式 |
|---|---|---|---|
| 上游代码、脚本、自建疆域轮廓 | GPL-3.0 | 可衍生、可商用，但必须保留许可证、版权、修改声明和上游链接；SaaS 分发需遵守 GPL 对应源码提供义务 | 保留 `LICENSE`、README、上游仓库链接和 `GLOBAL_V1_NOTICE.md`；不得冒充官方 |
| `polities` 政权轮廓 | 源自 `aourednik/historical-basemaps`，GPL-3.0，经手工调整 | 随 GPL-3.0 处理；仍需保留来源和许可 | 保留上游声明；新增视觉不得复制其素材 |
| `regions` 一级政区 | 依据史籍手工绘制，仓库按 GPL-3.0 处理 | 仍建议保留来源说明；历史边界本身存在学术争议 | 保留近似边界声明，不宣称精确测绘边界 |
| CHGIS V6 / Hartwell 派生 `prefectures` | 上游 README 明确：默认学术、非商业使用，**不得再分发**；不适用 GPL-3.0 | 不能默认随 GitHub Pages、Vercel、Netlify 或商业 SaaS 公开发布；也不能仅靠前端隐藏图层规避 | 默认关闭；公网构建前移除源数据和生成 bundle 中的 prefecture 几何，或取得书面授权/替换为可再分发数据 |
| CBDB | 早期调研为 CC BY-NC-SA 4.0；需按实际数据集和版本复核 | 非商业、署名-相同方式共享；不适合未经授权的闭源商业 SaaS 或衍生数据库 | 不把 CBDB 行级数据打入商业公开包；如需使用，单独确认许可和署名 |
| DataV / 高德等地图服务 | 官方条款可能限制生产、商用、数据再分发或需申请 key | 未完成当前运行时端点审计前，不默认用于公网生产 | 用审计脚本检查；如需使用，确认企业授权、key、配额、隐私政策和地图审图要求 |
| 谭其骧《中国历史地图集》图像/数据 | 仓库未包含；不得扫描、复制、导入 | 高风险 | 不使用其图片、扫描件或数据；用自有绘制、公共领域或开放许可数据替代 |
| 新增世界史条目 | 原创摘要草稿；古代文献链接到 Wikisource 等公共领域文本；现代事实参考第三方页面 | 文字版权和翻译授权仍需项目方确认；不得复制大段现代译文 | 每条保留来源、版权、翻译、史学审核状态；未审核前标记 draft |

## 3. 本地学术覆盖开关

默认配置：

```js
window.JIANGSHAN_DEPLOY_CONFIG.allowRestrictedLayers = false
```

这会：

- 取消“州道政区”复选框默认选中；
- 初始隐藏 `#grp-prefectures` 与 `#grp-region-labels`；
- 阻止 `?hover=` 深链或地点解析逻辑自动重新打开受限图层。

仅在你已确认自己的使用场景符合 CHGIS/Hartwell 条款时，可在本地临时开启：

```text
http://127.0.0.1:8123/?allowRestrictedLayers=1
```

也可在浏览器控制台执行：

```js
localStorage.setItem("jiangshan.allowRestrictedLayers", "1");
location.reload();
```

该开关只影响本地浏览器显示，不授予分发权，也不会从仓库或构建产物中删除数据。

## 4. 公网构建闸门

运行：

```bash
node scripts/audit_public_distribution.mjs --strict
```

或：

```bash
bash scripts/build_public_site.sh
```

预期在未完成数据清理前失败，关键 blocker 为：

- `chgis-source-data`：`data/atlas/**` 中存在 CHGIS/Hartwell 派生数据；
- `generated-prefecture-bundle`：`js/atlas_snapshots.js` 中存在 `prefectures` 数组。

如果已取得书面授权或完成数据替换，可在明确承担合规责任后使用：

```bash
GH_ALLOW_RESTRICTED_DATA=1 bash scripts/build_public_site.sh --allow-restricted
```

该绕过只用于已授权场景，不代表脚本自动确认法律许可。

## 5. 推荐的公网发布路径

### 方案 A：先做“无 CHGIS 郡州府层”的公开版本

适合第一版面向海外用户的最小公网验证。

1. 从运行时 bundle 中移除或不生成 `prefectures` 几何；
2. 不复制完整 `data/atlas/` 源目录；
3. 保留 GPL 代码、`polities`、`regions`、古地名、事件、人物等已确认可随 GPL 分发的功能；
4. 世界史模块只发布已完成来源和翻译审核的条目；
5. 运行 `node scripts/audit_public_distribution.mjs --strict`，确认无 blocker；
6. 再执行 `bash scripts/build_public_site.sh`。

注意：仅删除 `data/atlas` 源文件不够，因为 `js/atlas_snapshots.js` 可能已经内嵌生成结果。需要修改构建流程或生成无 prefecture 的公开 bundle。

### 方案 B：取得 CHGIS 商用/再分发授权

若要保留郡州府边界：

1. 从 CHGIS / Harvard Dataverse 官方渠道确认当前版本、授权主体、商用费用、署名和再分发范围；
2. 保存授权邮件、合同或许可证文件；
3. 在 `data/atlas/README.md` 或独立 `LICENSE-DATA.md` 中记录授权范围；
4. 再允许公网构建和部署。

### 方案 C：替换为可再分发地图数据

可评估 Natural Earth、OpenStreetMap/OpenHistoricalMap、OHM 等数据，但必须逐项核验：

- 数据许可是否允许商用、SaaS、衍生和再分发；
- 是否要求署名、相同方式共享或数据库署名；
- 历史边界的年代、精度和争议表达是否满足内容要求；
- 中国境内地图服务是否涉及测绘、审图、备案和数据出境要求。

## 6. 部署配置

已准备：

- `.github/workflows/deploy-global-v1.yml`：手动触发的 GitHub Pages 工作流，先审计再构建；
- `vercel.json`：Vercel 静态构建配置；
- `netlify.toml`：Netlify 构建与 `world-history` 路由配置。

这些文件不会自动推送或部署。只有在你明确确认后，才执行：

```bash
git add -A
git commit -m "feat: global history v1 visual, i18n skeleton and world context"
git push -u origin feat/global-history-v1
```

GitHub Pages 还需要在仓库 Settings → Pages 中选择 GitHub Actions 作为来源。Vercel/Netlify 则需要你登录并授权连接仓库；当前未创建任何线上项目、域名或付费资源。

## 7. 上线前仍需确认

1. 部署主体、域名、隐私政策、Cookie/统计和数据出境；
2. 是否允许商业变现，以及 GPL-3.0 对 SaaS 源码提供义务的具体影响；
3. 世界史内容的英文母语审校、史学审核和争议标注；
4. 日文、韩文等后续语言的翻译流程；
5. 地图数据的中国境内合规、审图和备案要求；
6. 是否保留上游官方站点链接、版权声明和“非官方衍生”说明。

## 8. 本地验证记录（2026-12-13）

使用 Playwright + 无头 Chromium 在 `http://127.0.0.1:8123/` 验证，8 项全部通过，未捕获页面运行时错误：

- 桌面中文首页：地图 SVG、时间轴、世界史入口、受限图层默认关闭；
- 英文切换：URL 为 `?year=-403&lang=en`，语言选择器为 `en`，界面文案和世界史入口为英文；
- 年份深链：`?year=-100&lang=en` 正确进入 Western Han；
- 世界史页：7 张草稿卡片、6 个时期筛选、来源/版权/翻译/审核状态均渲染；
- 秦代筛选：仅显示 1 条；
- 无结果搜索：显示英文空状态；
- 390px 移动端首页：无横向溢出，地图、底部时间轴和导航可用；
- 390px 移动端世界史页：7 张卡片正常渲染，无横向溢出。

截图和结构化报告位于仓库外的验证目录：

- `../jiangshan-map-verification/screenshots/`
- `../jiangshan-map-verification/verification-report.json`

验证过程中拦截了 Google Fonts 请求，因此字体网络失败不计入页面运行时错误；正式部署前仍需确认字体加载、字体许可和离线回退。

## 9. 已实现的公开构建过滤（2026-12-14）

已在不删除原始数据的前提下实现公开产物生成：

```bash
bash scripts/build_public_site.sh
```

该命令会：

1. 复制运行时静态文件，不复制完整 `data/atlas/`、`scripts/`、`tests/` 等源码/研究目录；
2. 显式删除候选目录中的 `data/atlas/` 与独立 `geojson/`；
3. 在沙箱中解码 `js/atlas_boot.js`、`js/atlas_snapshots.js` 和 `js/snapshots/*.js`，递归移除 `prefectures`、`prefectureFeatures`、`prefecture_geometry` 集合；
4. 生成 `dist-public/js/public-build-marker.js`，注入 `window.JIANGSHAN_PUBLIC_BUILD=true`；
5. 对 `dist-public` 执行文本审计和 JSON/运行时 bundle 结构验证。

本次构建处理 19 个快照 bundle，移除 115 个受限政区集合；原始 `data/atlas/`、本地学术版 `js/atlas_snapshots.js` 和 `js/snapshots/` 均未修改。`dist-public/` 已加入 `.gitignore`，不会作为源码提交。

公开产物验证结果：

- `audit_public_distribution.mjs --root dist-public --strict`：0 blocker、0 warning，扫描 79 个文本文件；
- `verify_public_build.mjs`：81 项结构检查全部通过，397 个文件，19 个快照 bundle，未发现 `prefectures` 数据键；
- Playwright 验证公开构建 `http://127.0.0.1:8124/`：9 项通过、0 运行时错误、0 个对 `data/atlas` 或 `.geojson` 的网络请求；
- 公开构建中“州道政区”复选框禁用，并显示“几何已移除、URL 开关无法恢复”的说明。

源码树审计仍保留 2 个已知 blocker：`chgis-source-data` 与 `generated-prefecture-bundle`。这表示本地完整学术版仍不能直接公开发布；只有经过过滤的 `dist-public` 候选通过自动闸门。自动扫描不能替代法律授权确认，若后续恢复郡州府图层，仍需取得 CHGIS/Hartwell 商用与再分发授权。

## 10. CC0 1909 单断面替代原型（2026-12-14）

在确认不存在可替代 CHGIS/Hartwell 全朝代序列的开放郡州府数据后，已接入一个明确受限的 CC0 原型：

- 数据源：Virtual Shanghai《Prefectures in 1909 Qing China (boundaries)》；
- 许可：CC0 1.0，可商用、修改、再分发，无强制署名；礼貌署名 Virtual Shanghai / ENP-China；
- 覆盖：仅 1909 年一个清代断面，273 个多边形；
- 属性限制：本次下载的 V1 shapefile 不含府名属性，界面不伪造名称；
- 坐标：Xian 1980 / Gauss-Kruger zone 19 已转换为 WGS84；
- 交互：时间轴仅在 1909 年启用开关，离开该年份自动禁用并隐藏；图层开关、来源链接、许可和“不得外推到其他朝代”的提示均已接入；
- 数据文件：`js/historical-alt-1909-data.js`、`data/historical-alternatives/geojson/prefectures-1909-v1.geojson`、`data/historical-alternatives/1909-license.json`；
- 生成脚本：`scripts/build_virtual_shanghai_1909.py`。

该原型不能替代 CHGIS/Hartwell 的秦至清连续政区时间序列，也不能解决其他朝代、地区和府名缺失问题。公开构建审计仍为 0 blocker、0 warning；结构验证 83 项通过。源码树仍有 2 个 CHGIS/Hartwell blocker，但 CC0 GeoJSON 已通过机器可读 sidecar 识别为开放许可数据。

若要发布完整历史郡州府图层，仍需：

1. 取得 CHGIS/Hartwell 商业、再分发和衍生数据书面授权；或
2. 委托有测绘/地图编制资质的单位依据历史文献重新编绘，并完成地图审核；或
3. 接受“仅 1909 单断面 + 政权轮廓/点位/自绘一级政区”的公开版本，不宣称具备历代郡州府覆盖。
