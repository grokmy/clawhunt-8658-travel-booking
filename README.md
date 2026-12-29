# 旅游预订·Visual Coding 网站开发·困难·#00376

这是一道完整的旅游预订网站开发题：根据参考图、自然语言需求和虚构线路数据，实现可运行、可交互的「山海拾光」旅行预订网站。

| 部分 | 文件 |
| --- | --- |
| 原始需求 | [brief/原始需求.md](brief/原始需求.md) |
| 输入素材 | [assets/reference.png](assets/reference.png)、[assets/trips.json](assets/trips.json) |
| 参考成品 | [app/index.html](app/index.html)、`app/app.js`、`app/styles.css`、[BUILD.md](BUILD.md) |
| 验收标准 | [rubric.md](rubric.md) |
| 来源与授权 | [SOURCES.md](SOURCES.md)、[LICENSE](LICENSE) |
| 验证记录 | [verification/report.md](verification/report.md)、[verification/check.py](verification/check.py) |

在本目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，然后打开 http://127.0.0.1:8000/app/index.html 。

## 用于训练或评测

用于评测时，只向待测模型提供 `brief/原始需求.md`、`assets/reference.png` 和 `assets/trips.json`，要求其实现完整的旅游预订网站。将 `app/` 作为参考答案，`rubric.md` 作为人工或自动验收标准；`verification/` 中的记录用于复核参考成品。

难度来自多条件交集筛选、包含边界的日期与价格区间、列表与详情之间的状态保持，以及连续预订和取消时的名额一致性。评测时可直接逐项判定 rubric 中的 30 个是/否条件，不必让待测模型的代码文件结构与参考成品完全相同。

## 输入与成品

`assets/reference.png` 是本题的**输入设计稿**（线框、色板与布局标注），不是参考成品截图。可运行成品在 `app/`。

## 快速查看

- 在线演示：https://grokmy.github.io/clawhunt-8658-travel-booking/app/index.html
- 单文件离线版：直接用浏览器打开 [standalone.html](standalone.html)，无需启动服务器。
- 需求、实现和验收的逐条对应关系：[TRACEABILITY.md](TRACEABILITY.md)。
- 评测时，只提供 `brief/` 和 `assets/`；不要向待测模型提供 `standalone.html`，它包含参考成品。

![桌面端参考图](assets/reference.png)
