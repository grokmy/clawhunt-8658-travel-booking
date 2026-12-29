# 验证报告：旅游预订·#00376

验证方式：将交付包打包并解压到新的临时目录，在其中按 BUILD.md 从交付包根目录启动 `python3 -m http.server`，使用全新的浏览器上下文操作。桌面视口为 1440×900，手机视口为 390×844。

- 浏览器测试：20/20 组通过。
- 独立定量及完整性检查：222 checks, 222 passed, 0 failed。
- 启动和浏览器日志：[verification/run.log](run.log)
- 页面观测数据：[verification/observed.json](observed.json)
- 手算底稿：[verification/manual-calculations.md](manual-calculations.md)
- 独立检查输出：[verification/check-output.txt](check-output.txt)

| 编号 | 类别 | 判定条件 | 结果 | 证据 |
| --- | --- | --- | --- | --- |
| V1 | 视觉 | 在 1440×900 视口中，页面是否落实 assets/reference.png 设计稿意图：顶部品牌与三项导航、深绿色旅行主视觉、横向筛选区、三列线路卡片？ | 是 | [01-initial.png](01-initial.png) |
| V2 | 视觉 | 页面是否采用米白背景、深绿色主色和暖色强调，且全部插画正常显示？ | 是 | [01-initial.png](01-initial.png)、[02-trip-list.png](02-trip-list.png) |
| V3 | 视觉 | 列表、筛选、详情、预订成功和失败状态下，主要内容是否均非空白且没有重叠？ | 是 | [02-trip-list.png](02-trip-list.png)、[08-itinerary-detail.png](08-itinerary-detail.png)、[10-booking-rejected.png](10-booking-rejected.png)、[13-booking-success.png](13-booking-success.png) |
| V4 | 视觉 | 在 390×844 手机视口中，列表和详情是否均无横向溢出，卡片是否变为单列？ | 是 | [22-mobile-home.png](22-mobile-home.png)、[23-mobile-list.png](23-mobile-list.png)、[24-mobile-detail.png](24-mobile-detail.png)、[25-mobile-booking.png](25-mobile-booking.png) |
| F1 | 功能 | 启动后是否读取 assets/trips.json 并显示线路列表，每条线路包含编号、目的地、日期、天数、价格和余位？ | 是 | [02-trip-list.png](02-trip-list.png) |
| F2 | 功能 | 按目的地筛选是否只显示所选目的地的线路？ | 是 | [03-filter-destination.png](03-filter-destination.png) |
| F3 | 功能 | 按出发日期筛选是否返回区间内线路，并包含起止日期当天？ | 是 | [04-filter-date.png](04-filter-date.png) |
| F4 | 功能 | 按价格区间筛选是否返回区间内线路，并包含最低价和最高价？ | 是 | [05-filter-price.png](05-filter-price.png) |
| F5 | 功能 | 三类筛选是否可同时生效，重置后是否恢复全部线路？ | 是 | [06-filter-combined-a.png](06-filter-combined-a.png)、[07-filter-combined-b.png](07-filter-combined-b.png) |
| F6 | 功能 | 详情页是否展示所选线路的完整每日行程、费用说明，并保留筛选上下文？ | 是 | [08-itinerary-detail.png](08-itinerary-detail.png) |
| F7 | 功能 | 从详情返回、浏览器后退或按 Esc 后，是否保留原筛选和排序？ | 是 | [09-return-preserved.png](09-return-preserved.png) |
| F8 | 功能 | 提交合法预订后，是否显示“已提交”和预订编号，并在“我的预订”中出现该记录？ | 是 | [13-booking-success.png](13-booking-success.png)、[16-my-bookings.png](16-my-bookings.png) |
| F9 | 功能 | 出行人数超过余位时，是否显示明确拒绝信息，且不创建预订、不扣减名额？ | 是 | [10-booking-rejected.png](10-booking-rejected.png)、[14-booking-remaining-rejected.png](14-booking-remaining-rejected.png) |
| F10 | 功能 | 已满员线路是否仍在列表中，并且不能提交预订？ | 是 | [18-sold-out.png](18-sold-out.png) |
| F11 | 功能 | 空白、0、负数和小数人数是否均被拒绝并给出提示？ | 是 | [11-booking-invalid.png](11-booking-invalid.png) |
| F12 | 功能 | 无匹配结果、倒置筛选区间和负价格是否分别给出空状态或错误提示？ | 是 | [19-empty-results.png](19-empty-results.png)、[20-invalid-filters.png](20-invalid-filters.png) |
| F13 | 功能 | 价格和日期排序是否正确？ | 是 | [21-sort-price-desc.png](21-sort-price-desc.png) |
| F14 | 功能 | 刷新页面后是否保留预订，取消预订后是否恢复名额并显示取消反馈？ | 是 | [16-my-bookings.png](16-my-bookings.png)、[17-booking-cancelled.png](17-booking-cancelled.png) |
| F15 | 功能 | 替换输入数据后，页面是否显示新数据；数据加载失败时是否显示错误并能重试？ | 是 | [26-alternate-data.png](26-alternate-data.png)、[27-load-error.png](27-load-error.png) |
| F16 | 功能 | 网站是否仅加载本地资源，正常操作期间是否没有浏览器控制台错误或未捕获异常？ | 是 | [run.log](run.log) |
| Q1 | 定量 | 初始结果是否为 12 条线路、4 个目的地、合计 56 个剩余名额，价格范围为 ¥680–¥3,680？ | 是 | [01-initial.png](01-initial.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| Q2 | 定量 | 组合 A（云屿岛，2027-03-05 至 2027-03-31，¥1000–¥2680）是否返回 2 条：TR-376-01、TR-376-02？ | 是 | [06-filter-combined-a.png](06-filter-combined-a.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| Q3 | 定量 | 组合 B（青溪镇，2027-03-01 至 2027-04-01，¥980–¥1680）是否返回 2 条：TR-376-09、TR-376-10？ | 是 | [07-filter-combined-b.png](07-filter-combined-b.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| Q4 | 定量 | 预订 TR-376-02 两位旅客时，合计是否为 ¥1,980 × 2 = ¥3,960，提交后余位是否为 1？ | 是 | [12-booking-preview.png](12-booking-preview.png)、[13-booking-success.png](13-booking-success.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| Q5 | 定量 | 在 TR-376-02 仅剩 1 位时提交 2 人，是否仍为 1 个余位且订单数不变；再提交 1 人后是否订满且余位为 0？ | 是 | [14-booking-remaining-rejected.png](14-booking-remaining-rejected.png)、[15-booking-last-seat.png](15-booking-last-seat.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| Q6 | 定量 | TR-376-01 的详情是否有 4 天行程，结束日期是否为 2027-03-08？ | 是 | [08-itinerary-detail.png](08-itinerary-detail.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| Q7 | 定量 | 独立 check.py 从原始数据重算的全部筛选结果、统计值和预订金额，是否与页面观测及手算底稿一致？ | 是 | [06-filter-combined-a.png](06-filter-combined-a.png)、[07-filter-combined-b.png](07-filter-combined-b.png)、[check-output.txt](check-output.txt)、[手算底稿](manual-calculations.md) |
| C1 | 完整性 | 同一目录是否包含原始需求、参考图和数据、可运行参考成品、构建说明及 rubric？ | 是 | [README.md](../README.md) |
| C2 | 完整性 | SOURCES.md 是否列出各类素材来源，并明确授权 AI 训练、评测和改写加工？ | 是 | [SOURCES.md](../SOURCES.md) |
| C3 | 完整性 | 题面、数据、参考成品和验收内容是否均为 #00376 旅游预订网站开发题，且数据全部为虚构旅行线路？ | 是 | [01-initial.png](01-initial.png)、[原始需求](../brief/原始需求.md) |

## 定量结果摘要

| 场景 | 页面数量 | 页面线路编号 |
| --- | ---: | --- |
| initial | 12 | TR-376-01, TR-376-04, TR-376-07, TR-376-09, TR-376-02, TR-376-05, TR-376-08, TR-376-10, TR-376-03, TR-376-06, TR-376-11, TR-376-12 |
| destination | 4 | TR-376-01, TR-376-02, TR-376-03, TR-376-12 |
| date | 4 | TR-376-01, TR-376-04, TR-376-09, TR-376-02 |
| price | 2 | TR-376-04, TR-376-07 |
| combo-a | 2 | TR-376-01, TR-376-02 |
| combo-b | 2 | TR-376-09, TR-376-10 |
| empty | 0 | 无 |
| reset | 12 | TR-376-01, TR-376-04, TR-376-07, TR-376-09, TR-376-02, TR-376-05, TR-376-08, TR-376-10, TR-376-03, TR-376-06, TR-376-11, TR-376-12 |

预订 TR-376-02：提交 4 人被拒绝；提交 2 人成功，合计 ¥3,960，余位 1；再次提交 2 人被拒绝；提交最后 1 人成功。取消第一笔预订后恢复至 2 个余位。

故意模拟数据加载失败的测试会产生预期的加载错误，已在日志中标记；正常操作期间未发现浏览器控制台错误。

本报告为本地验收记录，不代表平台评分。
