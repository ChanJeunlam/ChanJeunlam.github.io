# 从历史地图到古地球，九个公开实现的取舍

核查日期为 2026-12-12。下文依据固定提交中的代码、数据清单和授权文本。示例网站方便体验，线上版本可能与所引提交不同。本页是设计建议，不代表仓库已实现全部功能。

**最有用的组合**是用 Chronas 的方式选择时间，用 PBDB Navigator 的方式组织地质年代和证据，用 Ancient Earth 的方式分享一幅球面场景。家乡回溯交给可复算的板块模型。无需从历史政区地图项目整仓派生。

| 想解决的问题 | 直接看这里 | 建议采用的做法 |
| --- | --- | --- |
| 怎样让人一眼看懂玩法 | [Ancient Earth](https://dinosaurpictures.org/ancient-earth/#200) | 以读者关心的问题开场，分享链接恢复到同一时片 |
| 如何把 46 亿年放在一屏 | [Earth Through Deep Time](https://huangyingting.github.io/deeptime/) | 分段比例尺或可缩放时间窗，标注当前分辨率 |
| 怎样标明早期地球的证据边界 | [Tectonic 桌面项目](https://github.com/motsognirr/tectonic) | 把模型重建与示意区分开，查看数据覆盖终点 |
| 怎样兼顾拖动、播放和精确跳转 | [Chronas](https://chronas.org/) | 预览年龄和已选年龄分别管理 |
| 怎样按需装载许多时片 | [Historical Basemaps](https://github.com/aourednik/historical-basemaps) | 构建阶段生成可用时片索引 |
| 怎样在地图上讲化石和演化 | [PBDB Navigator](https://paleobiodb.org/navigator/) | 地质年代树与化石筛选联动，原始记录可追溯 |
| 现代地点如何返回古坐标 | [GPlates Web Service](https://gws.gplates.org/) | 明确模型、板块、有效年龄和缺值 |
| 怎样做轻量球面 | [three-globe](https://github.com/vasturiano/three-globe) | 复用球体，切换材质和图层 |
| 怎样支持大范围缩放与地理图层 | [CesiumJS](https://cesium.com/cesiumjs/) | 从一幅全球经纬度图起步，有更高分辨率再切分瓦片 |

## 一、先看三个相似的古地球项目

### 1. Ancient Earth 的旧开源版

[旧版说明](https://github.com/typpo/ancient-earth/blob/0918a57c9bd3231688b41f40a50e7c1d022f1841/README.md)覆盖约 600 Ma 至现代。[切换时片的代码](https://github.com/typpo/ancient-earth/blob/0918a57c9bd3231688b41f40a50e7c1d022f1841/js/main.js#L98-L158)把下拉框、左右键、事件跳转和 URL 片段统一到同一个年龄。相机方向在换图时保留。由此可设计一个首屏问题“我的家乡在盘古大陆的哪一侧？”，把选中的年代、城市 ID、模型版本与图层编码进可分享链接。分享私人精确坐标应由用户主动选择。

旧版会预加载多张图并重建球体。移动端建议保留同一个球体，优先下载当前帧，再预取相邻两帧。[旧版代码的许可](https://github.com/typpo/ancient-earth/blob/0918a57c9bd3231688b41f40a50e7c1d022f1841/LICENSE)为 MIT 式文本。README 另列北亚利桑那大学贴图来源，不能由此推定允许重新分发图像。该仓库也不足以证明在线版的城市查询算法。

### 2. Earth Through Deep Time 的数据拆分

- [脚本](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/scripts/prepare-data.py#L44-L85)把经度、纬度、高程网格转换为 360 × 181 的彩色全球图，输出[时片清单](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/public/data/maps/manifest.json)。清单从 0 至 540 Ma，每 5 Ma 一张，共 109 张。地图依据 [Scotese 与 Wright 的 PaleoDEMs](https://doi.org/10.5281/zenodo.5460860)，地表配色含按纬度设置的示意色，不能当作古植被分布。
- [年龄与屏幕位置的双向换算](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/src/lib/earth.ts#L38-L75)支持非线性时间轴。[板块查找和旋转链](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/src/lib/earth.ts#L255-L357)处理父板块变更、环路以及缺失旋转。该项目的点位回溯上限与地图上限不同，值得为每层设置独立的有效范围。
- [MIT 代码许可](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/LICENSE)明确排除第三方资源。地图目录有[独立 CC BY 4.0 声明](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/public/data/maps/LICENSE.txt)。[来源清单](https://github.com/huangyingting/deeptime/blob/a07ddfb05f0318add50416506bad8eb43787506c/ATTRIBUTION.md)还注明部分板块和曲线来自第三方转换。正式生产宜从原始发布方重建数据链，保留模型名称、版本、输入哈希、处理脚本和修改说明。

### 3. Tectonic 的性能思路与科学风险

[项目技术说明](https://github.com/motsognirr/tectonic/blob/39d0da53e8b658a2890f22639201c7b9b922d6f0/README.md)介绍了按板块、按百万年预先生成四元数和板块边界的方法。对许多地点同时播放有用，同一板块同一时点只算一次旋转。[采样函数](https://github.com/motsognirr/tectonic/blob/39d0da53e8b658a2890f22639201c7b9b922d6f0/src/geodata.cpp#L206-L235)在样本之间做球面线性插值，超过最老时片后切换为程序化摆动。这个细节解释了为什么视觉连续不能证明有连续地质证据。

本项目建议保留前半段的加速方法。超限后关闭家乡追踪和定量测量，改用注明依据的事件、岩石记录或“概念示意”场景。若只提供地形快照，画面淡入淡出只能表达切换。不能据此量取漂移速度。该项目[代码 MIT，数据单列条款](https://github.com/motsognirr/tectonic/blob/39d0da53e8b658a2890f22639201c7b9b922d6f0/LICENSE)。

## 二、历史地图有哪些办法值得移植

### 4. Chronas 的时间状态

使用[当前前端](https://github.com/Chronasorg/chronas-frontend)，旧仓库 [Chronasorg/chronas](https://github.com/Chronasorg/chronas) 已标为退役。[时间状态](https://github.com/Chronasorg/chronas-frontend/blob/5a56387a43b28d09f579e54b3d9b4d42d6d3c16d/src/stores/timelineStore.ts#L634-L765)分别保存悬停位置、选定年份、缩放状态、播放区间和方向。[年代带](https://github.com/Chronasorg/chronas-frontend/blob/5a56387a43b28d09f579e54b3d9b4d42d6d3c16d/src/components/timeline/EraBands/EraBands.tsx#L5-L39)将历史区间映射为画面宽度。

移植到地质年代要反转数字方向。正向播放时年龄从大变小，现代为 0 Ma。拖动过程中更新文字与缓存缩略图，松手后提交请求。用户连续快拖时，仅最后一次有效请求可以换图。年代带边界、事件标记和指针必须共用一组坐标换算。[前端 MIT](https://github.com/Chronasorg/chronas-frontend/blob/5a56387a43b28d09f579e54b3d9b4d42d6d3c16d/LICENSE)，[历史数据 CC BY-SA 4.0](https://github.com/Chronasorg/chronas-frontend/blob/5a56387a43b28d09f579e54b3d9b4d42d6d3c16d/DATA-LICENSE.md)，项目不需要导入政区数据。

### 5. Historical Basemaps 的离线索引

[索引生成器](https://github.com/aourednik/historical-basemaps/blob/2bc211ee968eef5706857a171e68c199ae47c80f/scripts/generateIndex.js)逐个读取 GeoJSON，提取年份、文件名与国家列表，排序后生成清单。地质项目可独立实现类似索引，每条记录保存年龄、图层、版本、文件、校验和、空间分辨率、出处和许可。原实现用年份真值过滤，移植会误删年龄为 0 的现代帧，应显式验证有限数值。

例如用户点中 66 Ma 的白垩纪末事件，若只有每 5 Ma 的地图，应同时标出“事件约 66 Ma”和“底图 65 Ma”。两者相差约一百万年，不足以展示撞击瞬间的环境变化。仓库根目录采用 [GPL v3 文本](https://github.com/aourednik/historical-basemaps/blob/2bc211ee968eef5706857a171e68c199ae47c80f/LICENSE)，这里只借鉴索引设计。

### 6. PBDB Navigator 的证据浏览

[年代树代码](https://github.com/paleobiodb/navigator/blob/f8f1511dd4ebf45cf5f428d0d5ea4b98788d4154/assets/js/timescale.js#L69-L139)把宙、代、纪、世、期按父子 ID 组织起来。[重建界面](https://github.com/paleobiodb/navigator/blob/f8f1511dd4ebf45cf5f428d0d5ea4b98788d4154/assets/js/reconstruct.js#L129-L146)显示所选区间、中点年龄和相应文献。可以让用户先选侏罗纪，再缩放到具体地层期和化石产地。

保留每条化石的最老与最年轻年龄、采集点、文献及记录 ID。选中区间后按年龄范围重叠筛选，显示“可能落在这个时段的记录”。以区间中点作图时显示假设。点多也可能反映采样密集，不能直接当作当时的种群密度。Navigator [仓库 CC0](https://github.com/paleobiodb/navigator/blob/f8f1511dd4ebf45cf5f428d0d5ea4b98788d4154/LICENSE)，另核对 [PBDB 数据服务](https://paleobiodb.org/data1.2/) 对所取记录的使用和引用要求。

## 三、家乡定位和地球渲染

### 7. GPlates Web Service 的失败路径

[重建接口](https://github.com/GPlates/gplates-web-service/blob/6b50643209b111843875b6d8b6c2adea22d6836a/django/GWS/reconstruct/reconstruct_points.py#L47-L137)支持多年龄、板块编号和参考板块。通常在今天的静态多边形上给点分配板块，再按选定模型重建。查看[空值输出](https://github.com/GPlates/gplates-web-service/blob/6b50643209b111843875b6d8b6c2adea22d6836a/django/GWS/reconstruct/reconstruct_points.py#L365-L399)可知部分响应使用 `[999.99, 999.99]` 占位。要在经度归一化之前过滤空值和越界数，不能将其画到球上。

查询时保留输入 ID，防止缺失点导致城市错位。选择 200 Ma 时显示“今天此地所对应地块的估算位置”，给出模型名称和可用年龄。城址本身、当时是否露出海面是另两个问题。接口[仓库附 GPL v2 文本](https://github.com/GPlates/gplates-web-service/blob/6b50643209b111843875b6d8b6c2adea22d6836a/LICENSE)，模型授权和在线服务约束分别核对。

### 8–9. three-globe 与 CesiumJS

[three-globe 的球层实现](https://github.com/vasturiano/three-globe/blob/fe672d0d5cd1c501966e64eeb8014c3e1374ed76/src/layers/globe.js#L115-L151)展示了球面细分、异步载图与旧纹理的释放。[代码 MIT](https://github.com/vasturiano/three-globe/blob/fe672d0d5cd1c501966e64eeb8014c3e1374ed76/LICENSE)。若目标为电影式远景和少量标记，一套轻量球面渲染即可。移动端尤其应限制纹理缓存并测试连续拖动。

[CesiumJS 的单图提供器](https://github.com/CesiumGS/cesium/blob/a7db27e6fac2d01d5881727b31d9f08c0c1f6e32/packages/engine/Source/Scene/SingleTileImageryProvider.js#L29-L47)要求经纬度投影，[ImageryLayer](https://github.com/CesiumGS/cesium/blob/a7db27e6fac2d01d5881727b31d9f08c0c1f6e32/packages/engine/Source/Scene/ImageryLayer.js#L151-L194)可设置各层透明度。它适合后续加入瓦片、多层矢量拾取和已有 Cesium 工程复用。若采用此方案，关闭现代影像与地形底图，防止穿透显示今天的城市或山脉。引擎为 [Apache 2.0，附依赖说明](https://github.com/CesiumGS/cesium/blob/a7db27e6fac2d01d5881727b31d9f08c0c1f6e32/LICENSE.md)，外部底图与托管服务另有条款。

## 建议首个可验收的场景

1. **定点**。输入一座受支持的城市，先显示今天的位置，保留地点 ID。
2. **回放**。跳到 200 Ma，同时显示所选年龄、底图年龄、古坐标模型和来源。没有有效旋转时隐藏定位点并解释原因。
3. **比较**。锁定相机，往返切换现代和 200 Ma。底图已经是古地理坐标，不再对它做第二次板块旋转。
4. **检验**。快速拖动跨过多个年代再回到 0 Ma，验证旧请求不会覆盖新帧、现代点位回到原处、跨日期变更线不绕行全球、超出模型范围时不遗留上一个点。
5. **分享**。在新窗口打开场景链接，恢复同一地点、时间、模型与视角。对于超出数据范围的早期地球，链接应恢复到明确标识的示意或证据页。

