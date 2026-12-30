# 来源、许可与复现

地理数据的许可独立于应用程序。保留本页及各数据集署名。地形、古坐标为模型输出，科学不确定性大于浮点误差或屏幕分辨率。

| 文件 | 原始作品与许可 | 本项目的处理 |
| --- | --- | --- |
| `data/maps` | Christopher R. Scotese & Nicky M. Wright (2018), [PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the Phanerozoic](https://doi.org/10.5281/zenodo.5460860)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 选用 6 角分全球网格，按文件末尾年龄排序，四角平均、分层设色、坡度晕渲、重采样为 2048 × 1024 WebP。球面光照为显示效果，颜色表达相对高程和深度，绿色不代表植被。 |
| `data/cities.json` | C. R. Scotese (2016), [PALEOMAP PaleoAtlas for GPlates v3](https://www.earthbyte.org/paleomap-paleoatlas-for-gplates/)，[数据包](https://doi.org/10.5281/zenodo.5460860)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；[Natural Earth 1:10m Populated Places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/)，[公有领域](https://www.naturalearthdata.com/about/terms-of-use/) | 保留地名、代表点、地名 ID 和区域，按目录人口排序。pyGPlates 以现代静态多边形分配板块，取首个匹配，保留要素有效期与板块号。相对锚定板块 0，每 5 Ma 计算一次有限旋转，按 [x,y,z,w] 存储单位四元数。 |
| `tests/gws-reference.json` | Natural Earth 1:10m Populated Places Simple（公有领域）与上述 PALEOMAP 模型（CC BY 4.0）。[GPlates Web Service](https://gwsdoc.gplates.org/reconstruction/reconstruct-points/)，EarthByte, University of Sydney | 选取 50 个城市代表点向 GWS v1.0.0 查询 12 个年龄，整理次序、剔除无效值，以 null 占位。产品运行时不向服务发送地点。 |
| `data/events.json` | 每条事件的 source 链接指向文献或原始材料，详见[事件调研](docs/events.md)。地层数值参考 [ICS 2024/12](https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf) | 选编事实，中文概述，按叙事需要选取代表年代，不复制原图或论文。 |
| `data/catalog` | The Paleobiology Database，公开数据 CC0，板块分配使用上列 PALEOMAP v3 | 采集号、出现记录、地层、检索索引和位置，见[核对与构建](docs/timeline.md) |
| `data/lab` | Tierney 等、Westerhold、Cao 等的 CC BY 4.0 数据，PmagPy 的 BSD-3 极性表，以及 PBDB CC0 记录 | 见[来源、署名与转换说明](docs/labs.md) |

上述两项 PALEOMAP 衍生数据继续以 CC BY 4.0 提供。本项目与原作者、机构之间无背书关系。第三方链接中的图片、软件和服务遵循各自条款。

## 从原始文件重建

只运行网站无需下载数据或安装科学计算依赖。基础地形和地名重建推荐使用 Python 3.12，联网下载的压缩包约 270 MB，脚本在处理前验证 SHA-256。若上游更新，先核对许可、字段、版本并复核样例，避免直接覆盖校验值。

```sh
python -m venv .venv
# Linux 或 macOS 执行 source .venv/bin/activate
# Windows PowerShell 执行 .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python scripts/build_maps.py
python scripts/build_cities.py
node --test tests/geo.test.mjs
```

地图脚本支持 `--archive 路径` 和 `--only 200`。单帧模式只用于试色，不更新完整 manifest。城市脚本支持 `--atlas 路径 --places 路径`。底层 WebP 编码库差异可能影响成品字节，应连同新清单一起复核。未处理过的经纬度、椭球与球面近似、重叠多边形以及模型间参考系差异，均可能影响解释。

## 怎样核验

[地点回溯示例](docs/plates.md)给出能手工复查的查询。测试夹具的 12 个时间是 0、20、50、65、100、150、200、250、300、400、500 和 540 Ma。对各点按板块有效期过滤后，有限值误差阈值为 0.0001°。空点也要对齐。此项检查的是两种计算路径是否一致，无法证明真实古位置的精度。

## 全球目录和专题

完成基础地形和地名步骤后，运行 `python scripts/build_catalog.py`，然后运行 `python scripts/build_taxa.py`。专题使用 `python scripts/build_labs.py`。这些扩展需要额外下载数据。手工编写的事件和化石讲解随仓库提供，更新时复核每条出处。

## 三个类群的快速导览

[The Paleobiology Database](https://paleobiodb.org/) 的 occurrence 接口在本次响应中标明 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)。`data/fossils.json` 保留请求 URL、响应时间、原始 SHA-256 和行数。每条示例保存分类名、出现记录号、采集号、原始参考文献号和作者。板块归属和有限旋转沿用上述 PALEOMAP 许可和署名。2026-12-13 的快照如下。

| 查询 | 取得的出现记录 | 保留的采集点示例 |
| --- | ---: | ---: |
| [Dinosauria](https://paleobiodb.org/data1.2/occs/list.json?base_name=Dinosauria&show=coords,refattr&limit=15000&datainfo) | 15,000 | 5,906 |
| [Trilobita](https://paleobiodb.org/data1.2/occs/list.json?base_name=Trilobita&show=coords,refattr&limit=15000&datainfo) | 15,000 | 3,823 |
| [Mammuthus](https://paleobiodb.org/data1.2/occs/list.json?base_name=Mammuthus&show=coords,refattr&limit=15000&datainfo) | 693 | 659 |

每个类群最多取接口前 15,000 条。排除年代跨距大于 30 Ma 的记录、缺字段、坐标无效和缺少对应板块旋转的样本。恐龙类取完全落在 250–66 Ma 的记录，包括部分鸟类。每个类群的每个采集号选一条合格记录作为示例。先以原坐标确定板块，再将现代坐标舍入至 0.5° 网格后旋转。点位只适合全球尺度阅读。

地图显示定年范围与游标前后各 2.5 Ma 相交的点，第四纪内收窄为前后各 1,000 年。所有地点按实际底图年龄回推，第四纪用 0 Ma 代表位置时，图上保留底图年龄提示。相交仅表示可能相关。界面聚合屏幕上靠近的点，隐藏背面。接口顺序、露头分布和采集强度均会影响结果。不能据点数推导丰度、物种多样性或灭绝强度。

完成城市构建后运行 `python scripts/build_fossils.py`。上游为动态数据库，重新下载会产生新的访问时刻及散列，记录和分类也可能发生变化。对照 sources 与上表检查变化，保留原版本以便重现。

## 主球面上的时间与地点

使用与城市相同的 PALEOMAP 2016 v3 模型。构建城市和采集目录后运行 `python scripts/build_sites.py` 生成 `data/sites.json`。20 条生命专题以 PBDB occurrence ID 关联采集表，其他手工选定的区域参考点对应 events.json 说明及其来源，用现代坐标分配板块。坐标用于区域示意，不表示精确化石产地、灾害范围或全球过程的唯一中心。52 条事件有代表地点，43 条可回推到事件年代，另 9 条仅标示现代证据地点。其余事件不强行赋予坐标。

主地图的红点采用邻近事件窗口。距今 258 万年内取 ±4 万年，258 万至 1000 万年取 ±50 万年，更早取 ±250 万年。红点坐标按当前地形帧回推，详情单列事件时间。金点的数量按采集号计，要求定年包含游标时刻且游标帧存在板块解。相邻点以屏幕网格合并，背面隐藏。列表按整个选区统计，与球面计数口径不同。

板块示例选取巴西纳塔尔和加蓬海岸，按平均地球半径 6371 km 计算两点大圆距离。虚线从游标帧到现代每 5 Ma 取点。地磁层采用地磁专题的 GTS 2020 极性表，使用理想地心轴向偶极模型将局地磁场方向投影到屏幕。箭头长度固定，不推断强度、磁极路径或反转过程。播放按极性区间取样，无等时间尺度含义。

## 化石图册与类群参照

图册随应用分发 Wikimedia Commons 的 48 张参考图。原文件名、作者、许可、许可链接和原图页面见 `data/photos/credits.json` 的逐图署名表。图片取自 Commons 提供的缩略图，保留各自许可。包括化石、博物馆装架、铸模和历史图版。不能将图中标本当作 PBDB 所列采集标本。

用 [PBDB 属级分类表](https://paleobiodb.org/data1.2/taxa/list.csv?base_name=Life&rank=genus&show=class&limit=all) 的接受名匹配学名首词。先取图册同名分类单元，再在已选类群内按目、纲、门依次匹配。跳过有歧义的上级归类。类群参照只说明亲缘分类，不保证同物种、年代、地点或外形。采集表未匹配时仍保留来源链接。截图示例 [PBDB 42187](https://paleobiodb.org/data1.2/colls/single.json?id=42187&show=full) 的两条记录属于石珊瑚目，参考图片来自英格兰韦茅斯的另一属 Thecosmilia。

电影视角使用 540 至 0 Ma 间 109 个 PALEOMAP 地形帧。章节的文字描述一个阶段，不能充当精确定年依据。模拟光照与云层独立于观测图层。
