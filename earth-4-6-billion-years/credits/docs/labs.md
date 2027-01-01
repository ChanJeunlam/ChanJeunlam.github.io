# 深时专题 · 方法与数据许可

所有地理坐标按经度在前、纬度在后处理。年龄单位 Ma 表示距今百万年。各专题有自己的取样间隔与参考系。下面的三种科学数据产品均依据原作者发布的 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可转换并署名，项目无原作者背书。

## 两种古气候证据

- Tierney、Zhu、King、Malevich、Hakim 和 Poulsen（2020），[Last Glacial Maximum SST proxy collection and data assimilation](https://doi.org/10.1594/PANGAEA.920596)，[论文](https://doi.org/10.1038/s41586-020-2617-x)。选择一度重网格海洋数据同化产品。读取海表温度 SSTLGM（23–19 ka）、SSTLH（4–0 ka）以及原产品 deltaSST（冰盛期减晚全新世），单位 °C。这里 ka 表示千年前。结果以地球化学代用指标约束气候模型，不能当作逐格直接观测。重网格后的差值场与两张绝对温度图直接相减有小差异，因此读数直接用作者的 deltaSST。三张图独立屏蔽缺值，深灰区无读数。换为北到南、西到东的行列序，数值按 0.01 °C 存为整数，缺值编码 −32768。显示到 0.1 °C 仅为阅读方便。PNG 为最近邻缩放，海岸附近以原始网格读数为准。
- T. Westerhold（2020），[CENOGRID S34](https://doi.org/10.1594/PANGAEA.917717)，[论文](https://doi.org/10.1126/science.aba6853)。选第九列 ISOBENd18oLOESSsmooth，在 0–66 Ma 每 0.05 Ma 取最接近的有效样本并保留其真实年龄。底栖有孔虫氧同位素 δ¹⁸O 单位为 ‰ PDB。较高值常与深海降温或陆地冰量增加有关，两个因素会共同影响记录。曲线无法单独给出地表平均温度。稀疏采样和源数据平滑会压低短时峰值。

## 大陆块和变质岩

X. Cao、A. S. Collins、S. Pisarevsky、N. Flament、S. Li、D. Hasterok 和 R. D. Müller（2024），[1.8 Ga model v2.4](https://doi.org/10.5281/zenodo.13628813)，[论文](https://doi.org/10.1016/j.gsf.2024.101922)。用两份旋转文件和 shapes_continents.gpmlz 每 20 Ma 重建一次，剔除无效板块，在日期变更线裁切，生成 91 张等经纬度图。按板块编号循环设色，仅用于分辨相邻块体。相同颜色可能用于不同地块。深蓝表示未绘出大陆块的区域，包括未约束的区域。地块边界并非当时海岸，缺少的古地块不能解释为海洋。越早的重建对假设越敏感。此模式不叠加 PALEOMAP 地名与化石。

同一数据包 point_data 下三份 global_metamorphic_gradient 数据提供 603 条记录。保留 GPlates 要素编号、meta_grd（表观热梯度，°C/GPa）、现代经纬度、模型起止时间和原数据中的参考资料。模型有效窗口不等于放射性定年的置信区间。表观热梯度是温度与压力之比，同一条记录无法还原完整埋藏、加热与抬升路径，不能直接换算为地壳每公里的温度变化。分类实验的地质原理参考美国国家公园管理局的[火成岩](https://www.nps.gov/subjects/geology/igneous.htm)、[沉积岩](https://www.nps.gov/subjects/geology/sedimentary.htm)和[变质岩](https://www.nps.gov/subjects/geology/metamorphic.htm)。

## 地磁倒转

取自 [PmagPy 的固定版本](https://github.com/PmagPy/PmagPy/blob/7baa449ea12b57f116e4003e32d7ffbcaa0b3e86/pmagpy/pmag.py#L11382-L11408) 中 GTS2020 年代表边界序列，保留 [PmagPy BSD-3 声明](licenses/LICENSE-PmagPy.txt)。从现代正极性起，189 个时间端点定义 188 个区间，覆盖 0–82.875 Ma。相邻区间切换极性。82.875 Ma 作为范围端点，0 Ma 是今天，端点总数不代表倒转次数。正反表示主场相对今天的方向，与地理南北极互换无关。条带实验假设海底沿洋脊两侧恒速对称扩张，距离为单侧速率（厘米/年）× 年龄（Ma）× 10 千米。忽略挤压、速率变化、短期漂移和保存偏差。无法用倒转间隔预报下次倒转。

## 复现

在项目根目录安装 requirements.txt 后执行 `python scripts/build_labs.py`。源文件按 SHA-256 固定，缓存在 .cache/lab。若下载响应内容更改，先核查发布版本与授权。脚本只解析所需数值列表，不执行第三方 Python 文件。

## 生命样本与新增事件

[PBDB 出现记录](https://paleobiodb.org/data1.2/occs/list_doc.html) 标明 CC0。以 life.json 的 genus 逐一查询 occs/list.json，参数为 base_name、show=coords,refattr、limit=25 和 datainfo。对返回的前 25 条中接受属名相符的记录选择定年区间最窄的一例，平局按返回顺序。26 个例子的原始记录号、文献号、年龄范围和直达链接随数据保存。相同区间中点只取一个代表加入主事件表。中点不代表演化起源，地层范围不代表物种存续期。形态特征为科普概述，未据此判定标本个体属性或祖先关系。

区域地质事件取自美国国家公园管理局的[大峡谷](https://www.nps.gov/grca/learn/nature/geologicformations.htm)、[黄石](https://www.nps.gov/yell/learn/nature/volcano.htm)和[拱门](https://www.nps.gov/arch/learn/nature/geologicformations.htm)资料。超大陆历史参考[综述](https://www.britannica.com/science/supercontinent)和 Cao 等模型。气候事件中列出的 δ¹⁸O 数值按本页 S34 取样方案给出。

## 电影视角

使用 [PALEOMAP 古地形](../DATA.md)的真实时间片在球面计算昼夜分界、散射外观、海面高光和随经纬度移动的程序云层。太阳方位、云量和环绕均为展示参数。关闭专题时停止环绕，偏好减少动态效果时手动开始。没有 WebGL 时使用 Canvas 2D 简化光照，不绘制云层。

## 现代卫星对照与超出重建范围的标本

电影视角内的「对照 NASA 现代云量观测」调用 NASA EOSDIS [GIBS](https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api) 的 Terra MODIS 白天云量。感谢 NASA EOSDIS GIBS 与 MODIS 科学团队。[原图请求](https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=MODIS_Terra_Cloud_Fraction_Day&STYLES=&CRS=EPSG:4326&BBOX=-90,-180,90,180&WIDTH=1440&HEIGHT=720&FORMAT=image/png&TRANSPARENT=TRUE&TIME=2024-03-20) 取 2024-03-20 全球日产品，1440 × 720，保留原始 PNG 和[色标](https://gibs.earthdata.nasa.gov/legends/MODIS_Cloud_Fraction_H.png)。[颜色表](https://gibs.earthdata.nasa.gov/colormaps/v1.3/MODIS_Cloud_Fraction.xml)中的无数据像元透明，球面显示为黑色。色阶表示判云比例，不能按颜色反推云高或古天气。GIBS 可能再处理数据，仓内测试固定下载版本的散列。

在本次 PBDB 快照中，完全落入 4600–1800 Ma 的 44 个采集号有 160 条出现记录。完全落入 4600–2500 Ma 的只有 10 个采集号、26 条记录。其中包括 [occ:1355741](https://paleobiodb.org/data1.2/occs/single.json?id=occ:1355741&show=refattr) 等已归为 Pseudofossil 的记录，不能把条数直接解读成生命证据的数量。程序保留原始记录号，标出假化石，提供现代采集区定位。超过 540 Ma 后不以大陆块代替运动轨迹推算标本经纬度。地层定年、现代地点和古地理重建各有独立证据范围。
