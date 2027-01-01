# 从今天的家乡到两亿年前的地球

**结论**　地形和位置要分别计算。用 Scotese 与 Wright 的 PALEOMAP PaleoDEM 绘制 0–540 Ma 的地表，用同系列 PALEOMAP 旋转模型回推现代地点。把球面上的点称为“今天某地所在岩块的模型位置”。用户可以据此看大陆怎样移动，但无法从单个像素判断某条街道当时是否在海底。1 Ma 代表距今一百万年。

## 证据能支持多远

| 距今 | 可以展示 | 交互边界 |
| --- | --- | --- |
| 0–540 Ma | PaleoDEM 分时重建的陆地、浅海、深海和高地。现代地名可以作为定位入口。 | 显示地形帧年龄、地点计算年龄、模型名。地点逐个检查有效期。 |
| 540–1000 Ma | 可另开板块模式，对比 Merdith 2021 与 Müller 2022 的大陆块位置和板块边界。 | 切换时整组更换参考系和几何图层，关闭 PaleoDEM 与原有轨迹。 |
| 1000–1800 Ma | 可用 Cao 2024 展示一种古大陆与边界演化假说。 | 大陆块轮廓只表达构造解释，避免描绘未经重建的海岸和现代街区。 |
| 早于 1800 Ma 至地球形成 | 优先讲岩石、矿物、同位素、生命证据与重大事件。 | 本次核验的模型无法支持这一段连续全球地貌。对概念图明确标示“科学示意”，关闭地点追踪。 |

1800 Ma 是这套候选数据的覆盖边界，未来可以随研究更新。“46 亿年”可作为叙事跨度，模型的有效年代单独列出。多段时间轴可以共享游标，地图、解说文字和城市卡片各有独立的可见条件。

## 文件核验与引用

本次实际下载了 [EarthByte 数据页](https://www.earthbyte.org/paleodem-resource-scotese-and-wright-2018/) 的两个压缩包。均与 [Zenodo 记录 5460860](https://doi.org/10.5281/zenodo.5460860) 的 [文件清单及 MD5](https://zenodo.org/api/records/5460860) 一致，两个包根目录的 `License.txt` 都写明 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。随后从同一 Zenodo 记录下载了下表的 6 角分（0.1°）版，校验 MD5 为 `89eb50d8645707ab221b023078535bda`，源记录许可为 CC BY 4.0。原型采用这个版本。它的格网更密，地质解释的误差仍然存在。

| 原始文件 | 核验结果 |
| --- | --- |
| [6 角分 NetCDF](https://zenodo.org/records/5460860/files/Scotese_Wright_2018_Maps_1-88_6minX6min_PaleoDEMS_nc.zip) | 207,273,848 字节。SHA-256 为 `ab360184d8260a815ef5ed6b8b4e0abdbf99ef5ee8aa87dfd070af323ceb42da` |
| [1° NetCDF](https://www.earthbyte.org/webdav/ftp/Data_Collections/Scotese_Wright_2018_PaleoDEM/Scotese_Wright_2018_Maps_1-88_1degX1deg_PaleoDEMS_nc.zip) | 9,302,291 字节。SHA-256 为 `7014767a168c28d3762f55117ebafcd0f6b6b90029a495e2d14fd23f94abc16d` |
| [Scotese PaleoAtlas v3](https://www.earthbyte.org/webdav/ftp/earthbyte/Scotese_PaleoAtlas_v3.zip) | 58,089,990 字节。SHA-256 为 `7bf15709970645465df17542e20f9e2e9ed01d20797f38513ed83621e4ace2a0` |

**实际帧数有差异。** 资料页描述了 117 个 PaleoDEM。本次下载的 1° 包中仅有 **109 个** `.nc`，包括 385.2 和 390.5 Ma。实际采用的 6 角分包是 109 帧，完整覆盖 0、5、10、…、540 Ma，包含整数 385 和 390。6 角分的纬度从北到南，1° 的纬度方向相反。应从文件名末尾提取年龄并排序，如 `r'_(\d+(?:\.\d+)?)Ma\.nc$'`。文件还包含 GPlates 缓存，不能用 ZIP 项目总数估算可用时刻。时间轴上的事件应独立采用[国际地层委员会地层表](https://stratigraphy.org/chart/)，避免从旧版文件名取地层界线。例如恐龙大灭绝时间可显示为约 66 Ma，旁注“地形采用 65 Ma 帧”。

**如何署名。** 在数据页列出 Christopher R. Scotese 与 Nicky M. Wright、作品名 PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the Phanerozoic、[原始记录](https://doi.org/10.5281/zenodo.5460860)、[许可](https://creativecommons.org/licenses/by/4.0/) 和实际做过的转换，如裁剪、重采样、渲染、重新设色。使用 [Scotese 2016 PaleoAtlas](https://www.earthbyte.org/paleomap-paleoatlas-for-gplates/) 或 GPlates Web Service 时另列模型与服务。项目代码许可应与数据许可分开说明。

## 地图上三种容易混淆的线

1. **板块边界**描述板块的分离、会聚和转换关系，可以横穿大洋。要使用能解析拓扑的模型。[GWS 模型清单](https://gwsdoc.gplates.org/models/) 中的 PALEOMAP 只列出 Coastlines 和 StaticPolygons。
2. **随板块运动回推的现代轮廓**方便观众认出南美洲、非洲等熟悉形状。[重建轮廓接口](https://gwsdoc.gplates.org/reconstruction/reconstruct-coastlines/) 对模型提供的海岸几何做重建。直接旋转现代海岸没有引入当时的海平面和地形信息。
3. **古海岸线**可从同时代 PaleoDEM 的海陆分界近似提取。保留原始网格及单位，先核查无数据值与海平面基准，再从标量场求零米等值线。1° 在赤道约 111 km，平滑或放大不增加地质证据。另一条研究路线是用化石及沉积相交叉检验，如 [Cao 等，2017](https://bg.copernicus.org/articles/14/5425/2017/) 用海洋化石约束最大海侵范围。海侵极值代表一段时期的解释，不能直接替代瞬时海岸。

## 地点回溯实测

选北京、上海附近两个取整坐标，使用相同的 0 号锚定板块和 200 Ma 时间，直接请求 [GPlates Web Service](https://gwsdoc.gplates.org/reconstruction/reconstruct-points/)。表中精度仅供程序复核。面向用户显示大致经纬度即可。

| 测试点（经度，纬度） | [PALEOMAP，0 Ma](https://gws.gplates.org/reconstruct/reconstruct_points/?lons=116.4,121.4&lats=39.9,31.2&time=0&model=PALEOMAP&anchor_plate_id=0&fc) | [PALEOMAP，200 Ma](https://gws.gplates.org/reconstruct/reconstruct_points/?lons=116.4,121.4&lats=39.9,31.2&time=200&model=PALEOMAP&anchor_plate_id=0&fc) | [MERDITH2021，200 Ma](https://gws.gplates.org/reconstruct/reconstruct_points/?lons=116.4,121.4&lats=39.9,31.2&time=200&model=MERDITH2021&anchor_plate_id=0&return_null_points) |
| --- | --- | --- | --- |
| 北京附近 (116.4, 39.9) | 原位，板块 604 | (122.9197, 50.6654) | (172.1729, 61.0476) |
| 上海附近 (121.4, 31.2) | 原位，板块 611 | (125.5650, 41.8498) | (171.4464, 51.4562) |

同一坐标换模型后，古经度相差数十度。古地磁可约束古纬度，对绝对古经度缺少直接约束。不同重建还会采用不同的运动历史和参考系。两组坐标不能平均，也不能把差值当作统计误差。PALEOMAP 服务中的 Scotese 2016 旋转模型与 2018 地形属于同一系列，版本仍有差别，应对照地质参照点做配准验证。

### 复核命令

```sh
curl --fail --silent --show-error 'https://gws.gplates.org/reconstruct/reconstruct_points/?lons=116.4,121.4&lats=39.9,31.2&time=200&model=PALEOMAP&anchor_plate_id=0&fc'
curl --fail --silent --show-error 'https://gws.gplates.org/reconstruct/reconstruct_points/?lats=50,10,50&lons=-100,160,100&time=100&model=PALEOMAP&return_null_points'
```

第二条实测返回 `[[-56.8425,47.1337],null,[89.3752,52.5832]]`。保留中间的空位才能维持地名与坐标一一对应。默认形式还可能含有 `999.99` 哨兵值。禁止将无效点裁剪到极区或海岸，也不要设 `ignore_valid_time` 补齐轨迹。含空值的响应需要解析为普通 JSON。

[版本文档](https://gwsdoc.gplates.org/versioning/) 建议固定 `/v1/`。本次实测 [版本端点](https://gws.gplates.org/version/) 返回 `v1.0.0`，加前缀的同类请求返回 HTTP 404，上述无前缀命令可用。应保留查询参数、返回内容、版本、时间戳及哈希。若服务改变，差异需审查再发布。

## 从试验到可复现的构建

- **查地名**　可以离线导入 [GeoNames](https://www.geonames.org/export/) 免费地名数据，按其 CC BY 条款署名并链接。保留稳定 ID、行政区、中文名、别名与明确坐标系。重名让用户二次选择，允许直接输入经纬度。使用城市代表点即可，无需获取精确住址。
- **分配板块**　从 v3 包加载 `PALEOMAP_PlatePolygons.gpml` 与 `PALEOMAP_PlateModel.rot`，在现代坐标上执行 [partition_into_plates](https://gplates.github.io/GPlates/pygplates/stable/generated/pygplates.partition_into_plates.html)。同时复制有效期，单独处理无归属、边界与重叠区域。板块编号只在所属模型中解释。
- **计算位置**　按时间使用 [pyGPlates.reconstruct](https://gplates.github.io/GPlates/pygplates/stable/generated/pygplates.reconstruct.html) 求球面有限旋转，检查旋转链覆盖、要素有效期和模型时期。北京示例的要素有效期字段起点为 4500 Ma，但 GWS 列出的 PALEOMAP 模型上限是 1100 Ma，地形上限只有 540 Ma。三者必须同时满足。新生洋壳、强变形带及后期拼贴的地块尤其需要保守判断。
- **打包与渲染**　把城市编号、现代坐标、板块号、模型、锚定板块、时间和重建坐标写入版本化文件。常用城市离线计算，拖动时读取本地结果。沿球面插值仅用于视觉过渡，遇到空值或模型切换立即断开轨迹。不能对相邻两帧经纬度直接线性插值穿过日期变更线。地形保持原始帧，叠化时需标注过渡状态。
- **验收**　验证 0 Ma 回到原位，原始文件哈希与帧数一致，两个 200 Ma 样例可复现，三点空值示例不串位，超出范围关闭地点与地图，±180° 附近没有横跨球面的连线。若开放模型切换，底图、点位和轨迹应原子更新，任何缓存键都必须包含模型和版本。

## 延伸至元古宙的候选数据

以下版本号和许可来自各自的 Zenodo 具体记录。三套数据的记录均标为 CC BY 4.0，采用时应分别署名。这里只核查了元数据和文献说明，尚未完成三套数据的完整渲染与互校。

| 研究和数据 | 建议用途与限制 |
| --- | --- |
| [Merdith 等 2021](https://doi.org/10.1016/j.earscirev.2020.103477) · [v1.2.4](https://doi.org/10.5281/zenodo.13635864) | 0–1000 Ma，古地磁参考系，包含拓扑、大陆块、克拉通。发布者说明其中海岸文件主要适用于最近 400 Ma。 |
| [Müller 等 2022](https://doi.org/10.5194/se-13-1127-2022) · [v1.2.4](https://doi.org/10.5281/zenodo.13636799) | 0–1000 Ma，优化地幔参考系，可演示不同绝对运动假设的影响。洋壳年龄网格不能直接换算同期海陆。 |
| [Cao 等 2024](https://doi.org/10.1016/j.gsf.2024.101922) · [v2.4](https://doi.org/10.5281/zenodo.13628813) | 0–1800 Ma，适合独立的超大陆和板块边界专题。v2.4 修复了 410 Ma 拓扑问题，展示了为什么需要固定具体发布版本。 |
