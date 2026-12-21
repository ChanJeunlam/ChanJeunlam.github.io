# 5 MW 参考几何 · 来源及复核边界

[原始报告 NREL-38060](../originals/NREL-38060.pdf) · [WISDEM 原始输入](../originals/nrel5mw.yaml) · [上游版本](https://github.com/WISDEM/WISDEM/blob/552bb4acc3e6af393231a4526df5d47ebd722d83/examples/02_reference_turbines/nrel5mw.yaml) · [Apache 2.0](../originals/WISDEM-LICENSE.txt)

以下 STEP 是本项目按公开数据生成的几何重建，未取得 NREL 整机原生 STEP。尺寸单位 mm。NREL 原报告表 1-1 使用名义风轮直径 126 m。WISDEM 输入含预锥，给出 125.88009368 m。不得用某个版本的外形替换另一个版本后沿用材料表。

- [叶片](NREL5-Blade.step) 沿轴线长 61500。对上下表面分别用余弦分布重采样，按位置插值并应用厚度比、偏移和扭角。19 个站位之间直纹放样。为封闭实体，重合尾缘处理为 0.1 mm。实体表示外包络，不能据体积计算叶片质量。
- [塔架](NREL5-Tower.step) 高 87600，合并直径和厚度的站位后旋转闭合剖面。
- [A3 复核图册](NREL5-review.pdf) 与 [DXF 空间截线](NREL5-sections.dxf) 使用相同的输入。DXF 按站位分层，截线为折线近似。
- 运行 python scripts/five.py，使用 CadQuery 2.7、ezdxf、NumPy、PyYAML、ReportLab。重新读入 STEP 检查实体有效性及体积一致性。网页预览由 node scripts/originals.js 生成。

## 独立的 Sandia 版本

[Sandia 源库](https://github.com/sandialabs/NuMAD/tree/dc64ea5992b4c547339d925b7cd2d7b1f88da2d8/examples/referenceModels/SNL61p5m) · [原始 NuMAD 模型、材料库与报告](../originals/Sandia) · [BSD 许可](../originals/Sandia/LICENSE)

SNL 61.5 m 是针对 5 MW 基准机开发的叶片结构方案，叶根弦长 3.386 m。WISDEM 版本是 3.542 m。scripts/sandia.py 从原始 NMD 取 38 个截面，腹板按 58 组角点索引连接。采用零基分界点、分面线性插值和直线连接，供辨识，不是有限元网格。铺层查原报告第 21 至 25 页。

## 排除的文件

[第三方 NREL-5MW.STEP](https://github.com/DYB2363021436/NREL_5MW/blob/main/NREL-5MW.STEP) 下载核查时 Git blob 为 5eb5da2821a971141b2e6a212cb8571e6b2fd0fe。CadQuery 导入得到 0 个实体，包围盒约 600 × 1800 × 600 mm。未确认缩尺、装配范围和再分发许可，不作为基准机底图。
