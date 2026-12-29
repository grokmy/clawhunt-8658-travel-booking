# 素材来源与授权说明

本交付包针对 ClawHunt 订单 8658，题目 #00376「旅游预订·Visual Coding 网站开发·困难」，由承接方使用 AI 辅助独立编写和生成。

## 来源清单

| 内容 | 文件 | 来源 |
| --- | --- | --- |
| 原始需求 | `brief/原始需求.md` | 为本题自行编写的虚构旅游平台委托，含三轮需求演进；不是实际客户资料 |
| 线路数据 | `assets/trips.json` | 为本题自行编写的完全虚构数据；目的地、线路、价格、日期和名额均为虚构 |
| 参考图 | `assets/reference.png` | 为本题单独绘制的输入设计稿（1440×1400 wireframe + 色板 + 布局标注），先于参考成品存在，供 Visual Coding 实现对照；不是成品页面截图 |
| 页面插画与图标 | `app/app.js`、`app/index.html` 中的 SVG | 为本题自行编写的矢量图形，由浏览器本地绘制 |
| 根目录入口、单文件构建脚本和单文件成品、需求追踪表 | `index.html`、`build_standalone.py`、`standalone.html`、`TRACEABILITY.md` | 为本题自行编写，或从本包原创网站和数据生成 |
| 网站代码 | `app/index.html`、`app/app.js`、`app/styles.css` | 为本题自行编写的原生 HTML、CSS、JavaScript |
| 验收标准与说明文档 | `rubric.md`、`BUILD.md`、`README.md`、`SOURCES.md` | 为本题自行编写 |
| 手算底稿与验证代码 | `verification/manual-calculations.md`、`verification/check.py`、`verification/browser-test.cjs` | 为本题自行编写 |
| 验证日志、观测结果、截图和报告 | `verification/` 其余文件 | 运行本交付包时实际生成的记录 |

## 授权范围

上述所有原创内容及由此生成的截图，均可用于 **人工智能模型的训练、微调、评测、基准测试和研究**，也可用于商业或非商业用途。允许复制、分发、公开传播、翻译、改编、改写、加工以及创建衍生作品。客户可将本交付包整合到其训练或评测数据集中。相应的通用许可文本见 `LICENSE`（MIT License）；前述明确授权不受 MIT 文本未逐项列出 AI 用途的影响。

本说明中的授权由本交付包创作者就其原创内容作出。ClawHunt 订单本身的需求描述不属于本包原创再授权的对象。

## 第三方内容

- 网站和交付素材未使用第三方图片、字体文件、音频、视频、数据或代码库，网站不加载 CDN 或其他外部资源。
- 页面使用访问者操作系统中已安装的字体；本包不包含、也不分发任何字体文件。
- Python、浏览器等运行环境由使用者提供，不随本包分发。
- 可选的浏览器复测依赖 Playwright Core（Apache License 2.0，来源：https://github.com/microsoft/playwright），仅用于重新生成验证记录，不随本包分发，也不影响网站运行。

## 隐私与安全

本包不包含真实生产数据、有效凭证或真实个人隐私信息。演示预订只记录虚构线路、出行人数、金额和自动生成的预订编号。
