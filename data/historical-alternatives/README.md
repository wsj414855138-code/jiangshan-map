# 可公开再分发的中国历史政区 / 郡州府替代几何数据源 · 调研报告

> 调研日期：2026-12-14 · 调研范围：仓库 `jiangshan-map`（分支 `feat/global-history-v1`）当前 `prefecture`（郡 / 州 / 府）图层所用 CHGIS V6 + Hartwell 派生几何的可替代公开数据源。
> 约束：不改业务代码、不提交、不推送；所有许可与结论附可访问来源 URL；未能核实的条目标注“未核实”，不编造许可或链接。
>
> **一句话结论：不存在与 CHGIS/Hartwell 同等朝代覆盖、同等精度、可自由再分发的公开中国郡州府边界数据。** 可再分发的公开几何要么是现代边界（不可冒充古代郡州府），要么是政权 / 王国级轮廓（不含郡州府），要么是小朝代、单断面、低覆盖或许可受限的学术数据集。

---

## 0. 结论先行（给产品 / 决策的最短版本）

### 0.1 最可行的 1–2 个原型选择（仅限公开再分发场景）

| 原型选择 | 用途边界 | 许可要点 | 为什么只能是“辅助层” |
| --- | --- | --- | --- |
| **A. `aourednik/historical-basemaps`（GPL-3.0，GeoJSON，政权 / 王国级轮廓）** | 仅用于 `polities`（政权轮廓）层，即朝代疆域 / 帝国范围的示意底图；**不得下沉为郡 / 州 / 府边界** | GPL-3.0：衍生数据库须同许可开源；需署名 Ourednik / historical-basemaps | 图层粒度是 country / kingdom / empire，无郡州府多边形；边界为世界 / 大洲尺度近似精度（README 自述 BORDERPRECISION 1–3，世界尺度适配） |
| **B. Virtual Shanghai · Prefectures in 1909 Qing China（CC0 1.0，仅清宣统元年 1909 一个断面的府级边界）** | 仅可作为**清代末年单一断面**的府级几何补充样例；不能外推到秦、汉、唐、宋、元、明或清其他年份 | CC0 1.0：可商用、可修改、可再分发，无署名强制要求（学术礼貌性引用除外） | 只有 1909 一年、仅清代府级；上游底图为 1909 年商务印书馆《大清帝国全图》；覆盖范围与精度未在本报告中独立复核到多边形级别 |

> 注意：A 与 B 都**不能替代**仓库现有 CHGIS/Hartwell 郡州府图层在多朝代（战国 → 清）上的覆盖。

### 0.2 明确不可替代的差距（Gap Analysis）

1. **粒度差距**：公开开放数据里没有成体系的“郡 / 州 / 府”多边形。开放数据普遍止于 ADM0（国家 / 政权）或 ADM1（省 / 邦 / 州，现代一级政区）；ADM2 以下在中国境内多为现代县界，且许可或坐标受限。
2. **朝代时间序列差距**：CHGIS V6 覆盖 221 BCE–1911 CE 的时变政区；公开替代数据要么无时间维度（现代边界），要么只覆盖个别年代断面（如 Virtual Shanghai 1909）。
3. **空间覆盖差距**：OHM 中国历史政区为众包补绘，明、清部分省府边界有零星记录（详见 §1），唐以前郡级覆盖与完整性未核实到可批量再分发的程度；与 CHGIS “核心省份”体系化覆盖不可同日而语。
4. **许可差距**：GADM、CCTS（中研院中华文明之时空基础架构）、DGSD（宋代地名录）、CHGIS/Hartwell 本体均为学术 / 非商用或需单独协议；不能直接进入 GPL-3.0 公开仓库再分发。
5. **合规差距**：任何在中国境内公开的地图（含历史疆界）须符合《地图管理条例》与《公开地图内容表示规范》；使用境外开放数据绘制中国国界、历史疆界、台湾、南海诸岛等，存在“问题地图”与地图审核风险（§4、§7）。现代省界、现代县界不得作为古代郡州府边界对外发布。

### 0.3 可发布折中方案（在不引入受限几何的前提下）

- **公开版本只保留**：政权轮廓层（basemaps，GPL-3.0）+ 治所 / 地名点位（如 WHG/GeoNames 等点位数据，许可逐项核对）+ 仓库自绘的一级政区示意层（`regions`，仓库自有文本推断几何，继续走 GPL-3.0）。
- **郡州府层在公开导出中继续默认关闭**（与现有 `scripts/export_geojson.js --with-prefectures` 行为一致）；公开 README 明确声明：公开版本不含历史郡州府边界，现有 CHGIS/Hartwell 派生图层仅限本地学术 / 非商业浏览，不得从仓库转载。
- **若产品将来需要公开带郡州府边界**：唯一稳妥路径是取得 CHGIS（必要时含 Hartwell 数据）商业 / 再分发书面授权（§7.1），或委托有测绘 / 地图编制资质的单位依据历史文献重新编绘并送审。
- **底图合规**：公开版本若叠加现代地理底图，优先使用经审核的标准地图或已合规授权的底图；境外开放数据（NE、OSM、OHM）中的中国边界不能直接作为对外发布的国界 / 历史疆界依据。

### 0.4 生成文件

- 本报告：`data/historical-alternatives/README.md`
- 对照表：`data/historical-alternatives/source-comparison.csv`

---

## 1. OpenHistoricalMap（OHM）

### 1.1 数据与许可

| 项 | 结论 | 证据 |
| --- | --- | --- |
| 项目性质 | 基于 OSM 技术栈的协作式历史地图；保留同一要素随时间变化的多个版本 | Wikipedia: OpenHistoricalMap（§1.6 链接） |
| 数据许可 | **要素级独立授权**：项目鼓励新贡献以 **CC0** 公有领域贡献；但已有一部分要素以 **ODbL**（同 OSM）或 **CC BY-SA** 贡献。整体数据库不能简单标注为“纯 CC0”；批量再分发前须按要素核查标签内许可 | Wikipedia 许可章节；OHM Taginfo（未直接抓取，标注未核实） |
| 软件许可 | 站点软件 GPLv2（与数据许可分开，不作为几何数据依据） | Wikipedia: OpenHistoricalMap |
| 商用 / 衍生 | CC0 要素可商用、可衍生；ODbL / CC BY-SA 要素须署名，且 ODbL 衍生数据库须相同方式共享 | ODbL 4.4 share-alike（Open Data Commons / OSMF FAQ，§1.6） |
| 获取方式 | ① 每周 planet 转储（OSM XML / Protocol Buffers）；② 专用 Overpass 实例 `https://overpass-api.openhistoricalmap.org/api/interpreter`；③ REST API；④ 矢量瓦片 | OHM Contributing Wiki（中文）；Wikipedia Usage 章节 |
| 署名 / 相同方式 | 对 ODbL / CC BY-SA 要素须署名 “OpenHistoricalMap contributors” 并标注许可；CC0 要素无法定署名义务（建议保留来源记录以备溯源） | OSMF Attribution Guidelines；ODbL 文本 |

### 1.2 中国 / 朝代 / 郡州府覆盖（独立复核结果）

- OHM 中国专题 Wiki（`Open_Historical_Map/Projects/China`）列出子方向：CHGIS、方志、清代广东 / 广西 / 浙江 / 福建台湾省部分省府边界、当代万县地区等；另有明代府州列表 Wiki 页。**但 Wiki 条目为任务清单 / 协作笔记，不等于已入库、已闭合、可批量导出的多边形数据集。**
- **郡州府多边形覆盖、朝代完整度、几何精度：未核实到足以做再分发决策的程度。** 众包数据存在缺失、重叠、拓扑不闭合、年代标签不一致等常见问题；不建议在未逐图层核验许可与质量的情况下批量打包进公开仓库。
- 时间标签：要素可携带起止年代（`start_date` / `end_date` 等 OSM 风格标签），项目支持时间滑块；具体标签体系以 OHM Wiki 与实际数据为准（未逐字段抓取，标注未核实）。

### 1.3 风险与最小可行用途

- **合规风险**：境外众包数据，中国境内测绘 / 审图与数据出境问题与 OSM 同源（§3.3）；历史疆界画法未必符合国内规范。
- **许可混编风险**：CC0 与 ODbL / CC BY-SA 混在同一数据库，抽包再分发时若不剥离非 CC0 要素，会违反对应许可。
- **最小可行用途**：内部原型 / 研究阶段按年代点位与参考边界检索；**不建议**作为公开发布版本的郡州府几何来源。

### 1.4 证据 URL

- OHM 中国项目 Wiki：https://www.openstreetmap.org/wiki/Open_Historical_Map/Projects/China
- OHM 明代项目 Wiki：https://www.openstreetmap.org/wiki/OpenHistoricalMap/Projects/China/Ming
- OHM 贡献 / 下载方式 Wiki（中文）：https://openstreetmap.org/wiki/Zh-hans:OpenHistoricalMap/Contributing
- OHM planet：http://planet.openhistoricalmap.org/
- OHM Overpass：https://overpass-api.openhistoricalmap.org/api/interpreter
- Wikipedia（许可与用法综述）：https://en.wikipedia.org/wiki/OpenHistoricalMap
- ODbL 文本与 OSMF FAQ：https://osmfoundation.org/wiki/Licence_and_Legal_FAQ

---

## 2. Natural Earth（NE）

### 2.1 许可（已核实官方 Terms of Use）

- **全部 raster + vector 数据为公版（public domain）**：可修改、电子传播、印刷，可用于个人、教育与商业用途；**无需许可、无法定署名要求**；礼貌性引注 “Made with Natural Earth.”。
- 来源：Natural Earth 官方 Terms of Use（§2.4）。
- 衍生 / 再分发：公版数据无 share-alike 义务；Wikidata 名称数据为 CC0（NE 官方页面注明）。

### 2.2 是否历史数据（关键否定结论）

- **Natural Earth 是当代 / 基准参考地图集，不是历史 GIS 数据集。** 图层为当前（或制作版本时点）国家、省州、海岸线、交通、居民地等；**不含中国古代郡 / 州 / 府边界，也不提供按历史年代切换的时变几何。**
- 具体文件：
  - `admin_1_states_provinces`：国家内部一级政区（省 / 州 / 邦）多边形；1:10m 含全球 4,500+ 个一级区划；1:110m 该文件当时仅含美国（NE 官网 110m 页面 Issue 说明）。**这些是现代一级政区，不是古代郡州府。**
  - `admin_0`：国家 / 主权实体边界（含争议地区编码与 claim 线）。
- 年代 / 精度：比例尺 1:10m、1:50m、1:110m；为制图综合后的基准几何，不适合精确面积 / 界址量算。

### 2.3 中国边界 / 地图合规风险

- NE 默认按 **de facto（实际控制）** 绘制边界，争议地区另附 claim 线（NE Disputed boundaries policy）；其国界表达体系与国内《公开地图内容表示规范》对中国国界、台湾、南海诸岛、钓鱼岛等的要求**不能自动对齐**。
- 因此 NE 几何可用于海外演示、学术示意、非中国境内发布的制图；**面向中国公众发布的地图，不能直接采用 NE 的中国国界 / 争议边界画法**，应替换为经审核的标准地图边界。

### 2.4 最小可行用途

- 现代世界底图轮廓、海岸线、国家轮廓示意；**禁止**把 NE 的现代省界（admin_1）标注为古代郡 / 州 / 府。

### 2.5 证据 URL

- Terms of Use（公版声明）：https://www.naturalearthdata.com/about/terms-of-use/
- About：https://www.naturalearthdata.com/about/
- 1:10m Cultural Vectors（admin_1 文件说明）：https://www.naturalearthdata.com/Downloads/10m-Cultural-Vectors/
- 1:110m Admin 1 States/Provinces：https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-1-states-provinces/
- Disputed boundaries policy：https://www.naturalearthdata.com/about/disputed-boundaries-policy/
- 中国表示规范（国内合规对照）：https://www.gov.cn/gongbao/content/2023/content_5752310.htm

---

## 3. OpenStreetMap / Overpass API

### 3.1 许可（已核实官方版权页与 OSMF 指南）

- 数据许可：**ODbL 1.0**；可复制、分发、传输、改编，前提是署名 OpenStreetMap 及贡献者；**基于数据修改或新建的数据库只能以相同许可（ODbL）分发**（share-alike，ODbL §4.4）。
- 署名要求：地图类产出须标注 © OpenStreetMap contributors 并链接 ODbL / 版权页；数据库型产出须在数据库内署名并附 ODbL 文本或许可链接（OSMF Attribution Guidelines）。
- 文档 / 瓦片样式：CC BY-SA 2.0（与底层几何数据许可区分）。

### 3.2 历史边界能力（关键否定结论）

- OSM 主库维护**现行**地理要素；过时要素一般被删除，不维护完整的历史政区时间序列多边形。关系历史（relation history）可查看单个对象编辑版本，但不等同于成体系的历代政区边界数据集，也不能据此重建秦 / 汉 / 唐 / 宋郡州府。
- OSM 中国 Wiki 明确其行政区划体系对应**现行**省、地、县、乡三级体系；无古代郡州府图层。

### 3.3 测绘 / 审图 / 数据出境与批量再分发义务

- **测绘合规**：中国大陆对测绘活动实行资质管理；众包采集与境外服务器托管的 OSM 数据在国内使用涉及测绘法规、地图审核与地理信息数据安全问题（境外综述 Wikipedia: Restrictions on geographic data in China；国内法规以《测绘法》《地图管理条例》为准，§4.4）。本报告不对具体合规结论作法律意见；上线前应由法务 / 资质单位复核。
- **批量抽取义务**：从 OSM 抽取大量或实质性部分内容进入新数据库，构成 Derivative Database，须 ODbL 同许可开放并署名；仅出图（Produced Work）可另定条款，但应按要求提供底层数据获取途径。
- **边界画法**：OSM 争议地区遵循当地实际控制等社区规则，与国内公开地图规范存在差异；不能作为国内发布国界 / 历史疆界依据。

### 3.4 最小可行用途

- 现代城市 / 道路 / 居民地参考检索（研究与内部原型）；不作为古代政区几何来源；不批量打包历史边界声称。

### 3.5 证据 URL

- OSM 版权与许可（中文）：https://www.openstreetmap.org/copyright?locale=zh-TW
- OSMF Attribution Guidelines：https://osmfoundation.org/wiki/Attribution_Guidelines
- OSMF Licence and Legal FAQ：https://osmfoundation.org/wiki/Licence_and_Legal_FAQ
- OSM 中国行政区划 Wiki：https://www.openstreetmap.org/wiki/中國行政區劃
- 境外综述（限制背景，非国内法规原文）：https://en.wikipedia.org/wiki/Restrictions_on_geographic_data_in_China
- 国内法规：§4.4 链接

---

## 4. 中国政府 / 民政部 / 自然资源部 / 天地图 / 国家地理信息公共服务平台

### 4.1 总体性质（关键否定结论）

- 官方渠道提供的是**当代**行政区划、地名、标准地图与基准地理信息；**不提供古代郡 / 州 / 府历史边界的开放可再分发几何数据集。** 不能把当代省界、县界作为古代政区对外发布。

### 4.2 天地图（国家地理信息公共服务平台）

| 项 | 结论 |
| --- | --- |
| 服务形式 | 行政区划 API（V2.0）：地名 / 编码查询中心点、轮廓、上级区划；省市县名称编码对照表与可视化数据可下载；使用前需申请 Key |
| 许可 / 商用 | 具体商用、再分发、坐标使用条款以天地图开放平台服务协议为准（本报告未抓取到协议全文，标注**未核实**）；不属于公开开源数据集，不能默认可自由打包再分发 |
| 历史数据 | 无历代郡州府历史边界；轮廓为现行区划 |
| 合规 | 面向公众的地图成果须符合地图审核与内容表示规范；API 轮廓数据不得脱离平台协议二次封装分发 |
| 证据 | http://lbs.tianditu.gov.cn/server/administrative.html ；http://lbs.tianditu.gov.cn/server/administrative2.html ；https://www.tianditu.gov.cn |

### 4.3 自然资源部 · 标准地图服务系统

- `bzdt.ch.mnr.gov.cn` 免费提供标准地图（中国地图、世界地图、专题 / 参考地图），格式以 JPG、EPS 等为主；**直接使用须标注审图号；对标准地图进行编辑改动后须重新履行地图审核程序**（自然资源部留言回复，§4.6）。
- 矢量边界：公众版 1:100 万、1:25 万部分图层可在天地图“成果目录”注册后查询下载；仍属当代基准地理信息，非历史政区。
- 历史疆界表示：依据历史资料、按实际历史疆界绘制；具体历史地图如需公开，纳入地图审核管理（§4.4 法规）。

### 4.4 法规与资质框架（国内公开地图必须遵守）

- **《地图管理条例》（国务院令第 664 号）**：地图编制单位应依法取得测绘资质；向社会公开的地图应经审核并标注审图号；历史疆界、行政区域界线等须符合国家规定；不符合标准的地图不得出版、展示、登载、销售、进出口。
- **《地图审核管理规定》**：审查国界、行政区域界线 / 范围、历史疆界、地名与重要地理信息数据；世界地图、历史地图等无明确审核依据的，由自然资源主管部门商外交部审核。
- **《公开地图内容表示规范》（自然资规〔2023〕2 号）**：中国国界按标准样图；历史疆界依据历史资料按实际历史疆界绘制；县级以上界线按标准画法图；台湾省、南海诸岛、钓鱼岛及附属岛屿等有专门表示规定。
- 证据：
  - 地图管理条例：https://www.gov.cn/zhengce/2015-12/14/content_5023591.htm
  - 地图审核管理规定：https://www.gov.cn/zhengce/2019-08/13/content_5711407.htm
  - 公开地图内容表示规范（国务院公报）：https://www.gov.cn/gongbao/content/2023/content_5752310.htm

### 4.5 民政部 · 行政区划与地名库、省界数据

- **国家地名信息库（dmfw.mca.gov.cn）**：标准地名、行政区划调整、界线界桩等信息查询；以地名 / 属性信息为主，**不是开放打包下载的历史边界矢量库**。
- **省级行政区域界线信息管理系统数据**：使用单位须向民政部信息中心书面申请、经勘界办审查同意并签订使用协议；未经允许不得向第三方提供或转让，编绘 / 格式转换后的成果对外发布提供亦受限；企事业单位商业 / 工程使用以合作方式开发（民政部暂行办法，§4.6）。
- 结论：官方省界数据受协议与用途约束，**不属于可自由再分发的开放几何**，且为当代界线。

### 4.6 证据 URL

- 民政部省界数据使用管理暂行办法：https://www.mca.gov.cn/gdnps/mobile/content.jsp?id=1662004999980008184
- 民政部国家地名信息库公告（2022 版）：https://www.mca.gov.cn/n152/n165/c39518/content.html
- 自然资源部留言回复（标准地图 / 矢量数据获取）：https://www.mnr.gov.cn/hd/index_6715.html ；https://gi.mnr.gov.cn/202609/t20260916_2938489.html
- 标准地图服务系统：http://bzdt.ch.mnr.gov.cn/

---

## 5. 其他历史 GIS 与公开数据集（许可分级）

> 分级定义：**【明确开放许可】** 许可文本清晰、允许商用 / 再分发 / 衍生（署名或同享义务另注）；**【学术 / 非商用】** 仅限学术研究、教育或非商业；商用或再分发需另行授权；**【许可不明】** 未找到 LICENSE / 条款页；**【疑似抓取 / 侵权】** 由第三方镜像、抓取或二次打包上游受限数据，许可链条不清。

### 5.1 CHGIS V6（中国历史地理信息系统）—— 现状本体，不可公开再分发

| 项 | 结论 |
| --- | --- |
| 覆盖 | 221 BCE–1911 CE；聚落点与历史行政单位；V6 含县、府级时间序列更新；核心省份体系化覆盖（CHGIS Intro） |
| 许可（官方 V6 页） | **free for academic research; no commercial use, resale, or redistribution permitted.** 学术研究免费；禁止商用、转售与再分发 |
| 商用路径 | 需 CHGIS 管理委员会单独提供商业数据协议（复旦版权声明 §7.1）；居住 / 主要使用地在中国大陆的，需复旦大学历史地理研究中心许可 |
| 几何粒度 | 含府 / 县级历史政区多边形与点位；是当前仓库 `prefecture` 层的上游之一 |
| 证据 | https://chgis.fairbank.fas.harvard.edu/data/chgis/v6/ ；https://chgis.fas.harvard.edu/pages/intro/ ；https://yugong.fudan.edu.cn/CHGIS/bqsm.htm ；Dataverse: https://dataverse.harvard.edu/dataverse/chgis_v6 |

### 5.2 Hartwell China Historical GIS —— 与 CHGIS 同源管理，不可公开再分发

| 项 | 结论 |
| --- | --- |
| 覆盖 | 唐 741、北宋 1080、南宋 1200、元 1290、明 1391 五个断面；基于“co-location”方法，以现代县级单元拼合历史区域近似形状；为仓库 `prefecture` 层另一上游 |
| 许可 | Hartwell 数据集由 Hartwell 夫人捐赠哈佛燕京学社，随 CHGIS 体系在 Harvard Dataverse 永久典藏；**其使用条款应比照 CHGIS 学术 / 非商业、不得再分发处理；单独商业授权须向 CHGIS 管理委员会 / 哈佛方面确认（未在公开页面抓到 Hartwell 独立 LICENSE 文本，标注未核实）** |
| 典藏地址 | http://dx.doi.org/10.7910/DVN/29302 ；https://chgis.fas.harvard.edu/data/hartwell/ |
| 精度注意 | README（仓库 `data/atlas/README.md`）已注明该方法在部分县界上存在问题；不得作为权威边界引用 |

### 5.3 GADM（Database of Global Administrative Areas）—— 【学术 / 非商用】，且为现代区划

- 许可（官网及多家镜像转述一致）：**academic and other non-commercial use free; redistribution or commercial use not allowed without prior permission (license).** 奥地利部分图层例外为 CC BY-SA 2.0。
- 性质：全球当代行政区域 ADM0–ADM6；**无古代中国郡州府**；中国各级边界为现代区划。
- 商用 / 再分发：须事先取得许可；不适合直接进入公开仓库。
- 证据：https://gadm.org/data.html ；ArcGIS 镜像转述 GADM license：https://m.arcgis.com/home/item.html?id=e3b670deb196474386221988fe4b705d

### 5.4 GeoNames —— 【明确开放许可 CC BY 4.0】，但几乎无边界多边形

- 许可：CC BY 4.0；允许商用、衍生、再分发；须署名 GeoNames（数据聚合自 NGA 及各国统计 / 测绘机构等，署名义务按 GeoNames 要求）。
- 几何：`shapes_simplified_low` 等仅为简化国家边界；**省级以下边界多边形基本不提供**；地名点位为现代地名体系，不含历代郡州府历史多边形。
- 用途：地名 / 坐标参考、反向地理编码候选；不能提供郡州府边界。
- 证据：http://download.geonames.org/export/dump/ ；http://download.geonames.org/export/

### 5.5 Wikidata / Wikimedia Commons 地图数据 —— 【逐文件许可】，覆盖零散、粒度不一

- Commons 接受 CC BY、CC BY-SA、ODbL、CC0、Public Domain 等地图数据（GeoJSON / KML / TopoJSON / CSV）；Wikidata 通过 P3896（geoshape）链接 Commons 多边形。
- 现状：历史中国府级位置图多为 SVG 示意位置图（如 “某府位置图 1820.svg”，常见 CC BY-SA 4.0）；**不是成套、闭合、可导出的府级边界矢量数据集**；CC BY-SA 要素衍生须相同方式共享。
- 文件体积限制：Commons GeoJSON 上限 2MB；大型历史区划包无法整包存放。
- 风险：逐文件版权、来源链条与拓扑质量须逐一核验；禁止把位置示意图当边界多边形使用。
- 证据：https://www.wikidata.org/wiki/Wikidata:Map_data

### 5.6 geoBoundaries —— 【分层开放】，当代边界，无历史政区

- `gbOpen`：CC BY 4.0 / ODbL 兼容；商用、学术均可，须署名 geoBoundaries，逐图层遵守 `meta.txt` 来源许可。
- `gbHumanitarian`（UN OCHA 镜像）：可能附加条件；`gbAuthoritative`（UN SALB 镜像）：**不可商用**。
- 性质：当代 ADM0–ADM5 行政边界；`boundaryYear` 为参考年份，不是历史朝代序列；**无古代郡州府**。
- 证据：https://www.geoboundaries.org/ ；https://wmgeolab.github.io/gbDocs/ ；PLOS ONE 论文：https://journals.plos.org/plosone/article/file?id=10.1371%2Fjournal.pone.0231866&type=printable

### 5.7 Who's On First（WOF）—— 【开放 CC-BY 等效】，当代地名与多边形

- 许可：CC-BY 等效；商用允许，含衍生权利；须署名项目及来源；聚合 360+ 来源，各来源许可已由项目审核。
- 性质：当代行政单元、居民地、街区多边形；覆盖期 2015 年起；**不含历代中国郡州府**；其 “prefecture” 类型对应现代地级 / 外国省县类单元，与中国古代府州不可混同。
- 证据：https://www.whosonfirst.org/blog/2023/06/07/state-of-the-gazetteer/

### 5.8 aourednik / historical-basemaps（GitHub）—— 【明确开放 GPL-3.0】，政权级轮廓

- 许可：GPL-3.0（仓库 LICENSE；Zenodo 论文与下游项目转述一致）；GeoJSON，WGS84 / EPSG:4326；年代跨度约 123,000 BCE–2010。
- 粒度：国家 / 王国 / 帝国级多边形；属性 NAME、SUBJECTO、PARTOF、BORDERPRECISION；**无郡州府层级**；README 自述为制图综合、世界尺度精度，学术使用前需对照其他来源核验。
- 衍生义务：基于几何构建的衍生数据库须 GPL-3.0 同许可开放；署名作者与仓库。
- 仓库：https://github.com/aourednik/historical-basemaps
- README：https://raw.githubusercontent.com/aourednik/historical-basemaps/master/README.md

### 5.9 Virtual Shanghai · Prefectures in 1909 Qing China —— 【CC0 1.0】，单断面府级边界（有限可用）

- 许可：页面标注 **CC0 1.0 Universal**；版权方 ENP-China（ERC grant 788476）。
- 覆盖：清宣统元年（1909）府级边界；底图为 1909 年商务印书馆《大清帝国全图》；另含民国省级边界系列（同站，CC0 / 个别图层 CC BY 4.0，须逐文件核对）。
- 限制：仅清末一个年代断面；不覆盖秦汉唐宋元明；多边形完整度、几何精度与坐标基准未在本报告独立复核（未下载大文件，遵守调研约束）。
- 证据：https://www.virtualshanghai.net/Data/Tables?ID=199 ；https://www.virtualshanghai.net/maps/base?ID=2211
- 同站民国省界：https://www.virtualshanghai.net/%E6%95%B0%E6%8D%AE/%E8%A1%A8%E6%A0%BC?ID=198

### 5.10 CCTS · 中研院中华文明之时空基础架构 —— 【受限协议】，不可自由再分发

- 性质：以谭其骧《中国历史地图集》等为基础的中国历史时空 GIS；上古至清代行政疆域与聚落地物。
- 授权：最终用户授权合约限制使用范围；所有权归中研院；未经事先同意不得转让、出售、再授权、分发、赠与或向他人披露；非营利前提下以不可修改格式分发加值成果（PDF / 图片等）或纳入研究报告出版。
- 关键风险：底层参照《中国历史地图集》版权体系；即便在线浏览，也不应将其矢量几何抽包进入公开仓库。
- 证据：https://ccts.sinica.edu.tw/download/CCTS_user_agreement.pdf ；https://gis.rchss.sinica.edu.tw/ccts/

### 5.11 DGSD · Digital Gazetteer of Song Dynasty —— 【CC BY-NC-SA 4.0】，地名录为主，非完整边界多边形

- 许可：个人与教育用途；CC BY-NC-SA（署名 + 非商用 + 相同方式共享）；北宋地名 / 治所定位参考；地理定位混合 CHGIS V4、CCTS、Hartwell、Hope Wright 等来源。
- 用途：宋代地名与治所交叉核对；不能替代府级边界几何；再分发受 NC 约束。
- 证据：DGSD Release Notes（§5.11 搜索结果链接，未抓取全文；许可条目以发布说明为准）。

### 5.12 GitHub / Gitee 上的中国行政区划 GeoJSON 项目 —— 【多数许可不明或现代区划】

- 常见类型：爬取高德 / 官方区划的省市区县 GeoJSON（如 `china-geoJson`，Gitee 标注 MulanPSL-1.0，但数据来源许可链条未说明）；R 包 `mapchina`（GPL-3 标注）等。
- 判断要点：① 是否为现代区划（是 → 不可作历史边界）；② LICENSE 是否覆盖几何数据而非仅代码；③ 坐标是否 GCJ-02 火星坐标、与 WGS84 叠加有偏移；④ 是否二次打包了受限上游数据。
- **本报告未对上述仓库逐一下载核验 LICENSE 与数据来源；在未完成逐仓许可审查前，归类为【许可不明】，不得纳入公开再分发产物。**

### 5.13 商业付费历史地图数据包（如 geojsoncn.com 历代疆域 SHP/GeoJSON）—— 【付费商业产品，许可条款需向卖方确认】

- 页面宣称秦至清 14 时期、32 图层、政区面 / 治所点 / 河湖水系 / 海岸线；售价与授权范围（是否含再分发、衍生、商用、署名、朝代版本）须以购买合同为准；**上游数据来源与版权继承情况未在公开页面完整披露，存在权利链条风险**；本报告不推荐作为仓库默认上游。
- 证据：https://geojsoncn.com/articles/history-empire-shp-geojson.html

---

## 6. 候选数据源对照表（摘要，完整字段见 CSV）

| 来源 | 类型 | 许可 | 商用 | 再分发 | 衍生 | 署名 | 年代覆盖 | 中国覆盖 | 郡州府 | 精度 | 合规风险 | 最小用途 | 信心 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OHM | 协作历史地图 | 要素级 CC0 / ODbL / CC BY-SA 混编 | 分要素 | 分要素 | 分要素 | ODbL/CC BY-SA 需署名 | 史前至今（要素带年代） | 零星众包，完整性未核实 | 未核实 | 众包参差 | 测绘 / 审图 / 混编许可 | 内部原型检索 | 中（许可）/ 低（覆盖） |
| Natural Earth | 当代基准地图集 | Public Domain | 是 | 是 | 是 | 无法定要求（建议引注） | 制作版本时点，无历史序列 | 当代国界 / 省州 | **无** | 制图综合比例尺级 | de facto 边界与国内规范差异 | 现代底图轮廓 | 高 |
| OSM / Overpass | 当代协作地图 | ODbL 1.0 | 是（同享） | 数据库须同许可 | 同享 | 必须，附 ODbL | 现行；关系历史非政区序列 | 现行行政区划 | **无** | 众包现行要素 | 测绘 / 出境 / 边界画法 | 现代参考检索 | 高 |
| 天地图 / NGIS | 官方当代地理信息 | 平台协议（未核实全文） | 待协议确认 | 受限 | 受限 | 平台要求 | 现行区划 | 现行 | **无** | 官方基准 | 须遵守地图审核与平台条款 | 合规底图 / 查询 | 中 |
| 标准地图服务 | 官方标准地图 | 免费浏览下载；改动需重审 | 出版 / 展示受审核约束 | 附审图号 | 改动须重审 | 标注审图号 | 当代 + 官方历史疆界表达 | 中国 + 世界 | **无开放矢量郡州府** | 标准制图 | 审核制度强制 | 合规对外底图 | 高 |
| 民政部地名库 / 省界数据 | 官方地名 / 勘界成果 | 申请 + 使用协议；不得擅自转第三方 | 合作 / 协议 | 禁止擅自再分发 | 协议约束 | 来源标注 | 当代界线 | 当代省界 | **无** | 法定勘界 | 协议与用途约束 | 官方参考核对 | 高 |
| CHGIS V6 | 历史政区 GIS | 学术研究免费；禁止商用 / 转售 / 再分发 | 否（除非商业协议） | 否 | 否 | 必须引注 | 221 BCE–1911 CE | 核心省份体系化 | **有（府 / 县）** | 学术 GIS 几何 | 学术用途限定；仓库现用即此 | 本地非商业展示 | 高 |
| Hartwell GIS | 历史断面 GIS | 比照 CHGIS；独立商业条款未核实 | 待授权确认 | 否（比照处理） | 否 | 引注 | 741 / 1080 / 1200 / 1290 / 1391 | 唐至明五断面 | 有（县级拼合近似） | co-location 近似，方法有已知局限 | 上游权利链条待书面确认 | 本地非商业展示 | 中 |
| GADM | 当代全球区划 | 学术 / 非商用；商用再分发须许可 | 否（除非许可） | 否（除非许可） | 受限 | 来源标注 | 当代 | 当代各级区划 | **无** | 当代 GIS 几何 | 非商用约束 | 学术参考 | 高 |
| GeoNames | 地名录 | CC BY 4.0 | 是 | 是 | 是 | 署名 GeoNames | 现代地名为主 | 全球地名点位 | **基本无边界多边形** | 点位 / 简化国界 | 低（非边界产品） | 地名坐标参考 | 高 |
| Wikidata / Commons | 混合地图数据 | 逐文件 CC BY / CC BY-SA / ODbL / CC0 / PD | 分文件 | 分文件 | 分文件 | 分文件 | 零散历史 + 当代 | 零散府位示意 SVG | 成套边界多边形 **无** | 示意 / 矢量不等 | 逐文件版权核验 | 点位 / 示意补充 | 中 |
| geoBoundaries | 当代全球边界 | gbOpen CC BY / ODbL；其余分层 | gbOpen 是 | gbOpen 是 | gbOpen 是 | 署名 | 参考年份，非历史序列 | 当代 | **无** | 当代区划 | 低—中（来源许可分层） | 当代边界参考 | 高 |
| WOF | 当代地名 / 多边形 | CC-BY 等效 | 是 | 是 | 是 | 署名 | 2015 起当代 | 当代单元 | **无古代府州** | 当代 GIS | 低 | 现代地名多边形参考 | 高 |
| historical-basemaps | 历史政权轮廓 | GPL-3.0 | 是（同享开源） | 是（同许可） | 是（同许可） | 署名项目 | ~123k BCE–2010 | 中国政权级条目 | **无郡州府** | 世界尺度近似 | 历史边界争议；须与规范底图区分 | 政权轮廓底图 | 高 |
| Virtual Shanghai 1909 府界 | 历史单断面 | CC0 1.0 | 是 | 是 | 是 | 无法定要求 | 1909 一年 | 清代府级（范围待复核） | **有（清末府级）** | 旧图转绘，精度未独立复核 | 历史地图合规仍须审核 | 清末单断面样例 | 中 |
| CCTS 中研院 | 历史时空 GIS | 用户合约限制；禁止擅自分发 | 否 | 否 | 受限 | 版权声明 | 上古—清 | 中国历史政区 | 有（底层受版权体系约束） | 学术 GIS | 版权 + 合同双重限制 | 研究浏览，不可抽包 | 高 |
| DGSD 宋代地名录 | 历史地名数据库 | CC BY-NC-SA 4.0 | 否 | NC 禁止 | 同享 | 署名 | 北宋 | 宋代地名 / 治所 | 非完整边界多边形 | 点位定位为主 | NC 约束 | 宋代地名核对 | 中 |
| GitHub/Gitee 区划 GeoJSON | 混合，多为现代 | 多数不明 / 代码许可≠数据许可 | 待审查 | 待审查 | 待审查 | 待审查 | 当代为主 | 当代省县区县 | **无古代** | 抓取 / 简化几何 | 来源链条 + GCJ-02 坐标风险 | 暂不纳入发布产物 | 低 |

---

## 7. 授权路径与操作建议

### 7.1 恢复 / 合法使用 CHGIS（必要时含 Hartwell）

1. **联系对象（公开版权声明列明）**：
   - 哈佛：CHGIS - Harvard Yenching Institute, Van Serg Hall Suite 20, 25 Francis Ave, Cambridge, MA 02138；电话 617-384-7380；邮箱 `chgis@fas.harvard.edu`
   - 复旦：复旦大学历史地理研究中心，上海邯郸路 220 号 200433；电话 86-21-65642714；传真 86-21-65648870；邮箱 `ichg@fudan.edu.cn`
2. **需要取得的授权文件**：
   - 明确用途：网站 / App / 商业产品 / 学术项目；是否公开再分发几何文件；衍生（简化、编辑、属性剥离）是否允许；署名格式；是否允许打包进开源仓库。
   - 商业使用：CHGIS 管理委员会单独出具的 **CHGIS 商业数据协议**；Hartwell 部分需在协议中明确是否覆盖 Hartwell 典藏数据集及其衍生几何。
   - 居住 / 主要使用地在中国大陆的使用，另需复旦中心许可（版权声明第 4 条）。
3. **引用格式（学术 / 非商业场景现有仓库已采用）**：
   > CHGIS, Version: 6. © Fairbank Center for Chinese Studies of Harvard University and the Center for Historical Geographical Studies at Fudan University, 2016.
4. **底线**：未取得书面授权前，不得在公开仓库 / 公开下载包中附带郡州府几何；截图、派生多边形、简化坐标版本同样受原条款约束（“由 CHGIS 数据制作的电子地图”亦须注明来源并遵守用途限定）。

### 7.2 若使用 OHM / OSM（ODbL 体系）

- **署名**：地图页角注 “© OpenStreetMap contributors” / “© OpenHistoricalMap contributors”，链接版权页与 ODbL；数据库导出包内附署名与许可文本。
- **相同方式共享**：抽取大量 / 实质性要素形成衍生数据库时，衍生数据库以 ODbL 开放；不得将 ODbL 要素混入仅 GPL 或闭源的几何包而不披露许可。
- **要素许可筛查**：OHM 混编 CC0 / ODbL / CC BY-SA；发布前逐要素读取许可标签，剥离非目标许可要素；保留来源对象 ID 以便溯源。
- **合规前置**：中国国界、历史疆界、地名表达与测绘资质问题在产品上线前由法务 / 资质单位确认；不将众包历史边界作为权威边界引用。

### 7.3 若使用 Natural Earth / 政府标准数据

- **Natural Earth**：公版无需许可；建议引注 “Made with Natural Earth.”；对外涉及中国疆域的地图，将 NE 国界 / 争议边界替换为国内标准地图边界，不直接采用 de facto 画法。
- **标准地图 / 天地图**：直接使用标准地图须标注审图号；任何编辑改动（裁剪、填色、叠加历史层）后须重新送审；API 与矢量数据按平台服务协议使用，不擅自二次打包分发；坐标基准（WGS84 / GCJ-02 / CGCS2000）须在产品中说明并做必要转换。

### 7.4 不建议的做法（明确禁止包装）

- 用 NE admin_1、GADM、geoBoundaries、WOF、DataV/高德现代边界标注为某朝郡 / 州 / 府。
- 将 OSM 关系历史版本包装为历代政区时间序列。
- 从第三方 GitHub / Gitee 镜像直接打包来源不明的“历代疆域 GeoJSON”。
- 把 CCTS、DGSD、CHGIS/Hartwell 派生几何纳入 GPL-3.0 公开仓库或公开下载包。

---

## 8. 调研方法与可信度说明

- 本次调研**未下载任何大型矢量数据包**，未修改业务代码，未执行 git 提交 / 推送。
- 许可结论以项目官方 Terms / LICENSE / README / 版权声明页面为准；二级转述（镜像、论文、博客）仅作交叉参考。
- 标注“未核实”的条目：OHM 中国要素许可标签分布与入库多边形完整度；Hartwell 独立许可文本；天地图服务协议全文；GitHub/Gitee 各仓库数据许可链条；Virtual Shanghai 多边形精度与坐标基准；DGSD 全文条款。
- 法律合规内容为资料梳理，不构成法律意见；正式上线前应委托具备测绘 / 地图编制资质的单位与法务复核。

## 9. 附：CSV 字段说明

`source, data_type, license, commercial_use, redistribution, derivatives, attribution, era_coverage, china_coverage, prefecture_coverage, precision, compliance_risk, best_use, evidence_urls, last_checked, confidence`

- `prefecture_coverage`：明确区分“有府/郡/州多边形”“仅点位/地名”“无”。
- `evidence_urls`：分号分隔；无法访问或未抓取全文的来源在 README 对应小节注明。
- `last_checked`：2026-12-14。
- `confidence`：高 = 官方许可 / 条款页直接核实；中 = 官方信息部分缺失或依赖二级转述；低 = 许可链条 / 覆盖度未完成独立核验。

## 10. 已实现的最小原型（2026-12-14）

已下载并转换 Virtual Shanghai `Prefectures_1909_V1.zip`（822.1 KB）：

- 来源页：https://www.virtualshanghai.net/Data/Tables?ID=199
- 下载地址：https://www.virtualshanghai.net/Asset/Source/dbData_ID-199_No-01.zip
- 许可：CC0 1.0 Universal；版权方标注为 ENP-China - ERC grant 788476。
- 原始坐标：Xian 1980 / Gauss-Kruger zone 19（中央经线 111°，False Easting 19,500,000 m）。
- 转换目标：WGS84 / EPSG:4326。
- 要素数：273 个。
- 重要限制：V1 shapefile 的 DBF 仅含长度/面积字段，**没有 `NAME_CH`、`NAME_PY` 等府名字段**；页面所列 V2 附件在本次核验时返回 404。因此原型只能显示几何与来源，不能标注府名，也不能把它当作完整清代府级地名库。
- 覆盖限制：仅 1909 年一个断面；时间轴只有到达 1909 年时开关才可用，离开该年份会自动禁用并隐藏。

生成文件：

- 可复现脚本：`scripts/build_virtual_shanghai_1909.py`
- 运行时数据：`js/historical-alt-1909-data.js`
- 原始 GeoJSON：`data/historical-alternatives/geojson/prefectures-1909-v1.geojson`
- 机器可读许可与校验信息：`data/historical-alternatives/1909-license.json`
- 图层逻辑：`js/historical-alt-layer.js`

界面行为：

- 图层开关位于“历史舆图要素”中，名称为“1909 府界样例（CC0）”。
- 开关旁始终显示来源、CC0 许可、单断面限制和“不得外推到其他朝代”的提示。
- 英文/中文状态随时间轴年份变化；非 1909 年禁用并说明当前年份。
- 公开构建会包含该 CC0 运行时数据，但仍不包含 CHGIS/Hartwell 受限几何。

这只是“许可干净的单断面原型”，**不是 CHGIS/Hartwell 多朝代郡州府图层的等价替代**。若产品要求秦至清连续政区序列，仍需取得 CHGIS/Hartwell 商业/再分发授权，或委托有资质单位依据历史文献重新编绘并完成地图审核。
