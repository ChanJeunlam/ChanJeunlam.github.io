# IEA 15 MW 原始资料库

[网站原件查看器](https://chanjeunlam.github.io/3d-wind-turbine/originals.html) · [源仓库快照](https://github.com/IEAWindSystems/IEA-15-240-RWT/tree/28ae083f6e4d2e2e4ea35ac9100fcab104940484/CAD) · [上游限制](IEA-CAD.md) · [Apache 2.0](IEA-LICENSE.txt)

|本目录文件|上游 CAD 目录内路径与用途|
|---|---|
|Generator_detail.STEP|Generator_detail.zip 原样解压，直驱发电机，供 D02、D06 对照。W15 的铜包和端部是项目推算。|
|IEA_15MW_CFD.stp|CFD CAD，修整后的叶片气动外形，见 [CFD 说明](CFD-readme.md)。|
|blade_section_*.pdf|SONATA 的 26 张原始截面，编号为归一化位置。材料图例和页边裁切保留原样。|
|BLADE_SHELL.STEP|deprecated/IEA-15-240-RWT_blade-STEP.zip 原样解压。历史壳体不能等同于当前铺层。|
|bedplate、rotor_half、stator_half、torsion_spring、yaw_spring 的 STEP|deprecated/IEA-15-240-RWT_Solidworks.zip 的 15MW_4_1_20/Generator 目录。传动链几何和材料存在已知疑问。仅 yaw_spring 对应 D05 和 L15。|
|UMaineSemi_Model_Description.pdf|同名原文件，浮式基础方案，独立于网页单桩。|
|NREL-75698.pdf|Gaertner 等，2020，[NREL/TP-5000-75698](https://www.osti.gov/servlets/purl/1603478)，完整报告，保留原声明，独立于 CAD 的许可证。|

[清单](manifest.json) 记录每个原件的字节数和 SHA-256。IEA 文件已按上游 Git blob 校验，压缩包内文件解压后未作编辑。preview 目录为派生文件，PDF 页通过 Poppler 渲染，CAD 由 node scripts/originals.js 调用 OCCT 三角化，保留全部返回网格，坐标为 mm。预览着色、显示方向和离散精度仅供浏览，以下载原件为准。

这些是公开参考设计文件。未包含厂家审签的加工图、完整公差链、绕组接线图或 5 MW 实机 CAD。

## 其他机型的原始报告

- [NREL/TP-500-38060](NREL-38060.pdf) · [OSTI](https://www.osti.gov/servlets/purl/947422) · 5 MW 参考机组，仅作为参数依据。
- [NREL/TP-5000-54530](NREL-54530.pdf) · [OSTI](https://www.osti.gov/servlets/purl/1048981) · 750 kW GRC 齿轮箱试验，PDF 第 23 页给出加速度计布置。

两份报告均保留原声明。与 IEA CAD 的许可证分开。
