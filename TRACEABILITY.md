# 需求、实现与验收追踪表

题目 #00376「山海拾光」旅游预订。需求编号对应 brief/原始需求.md，验收编号对应 rubric.md。

| 需求 | 内容 | 实现（app/app.js，另有说明除外） | 验收项 |
| --- | --- | --- | --- |
| 1 | 视觉结构与手机适配 | app/index.html、app/styles.css、landscape() | V1–V4 |
| 2 | 数据驱动的线路列表 | load()、validateTrips()、renderList() | F1、Q1 |
| 3 | 行程详情 | addDays()、renderDetail() | F6、Q6 |
| 4 | 目的地筛选 | filters()、filteredTrips() | F2 |
| 5 | 出发日期筛选 | filters()、filteredTrips() | F3 |
| 6 | 价格区间筛选 | filters()、filteredTrips() | F4 |
| 7 | 组合筛选、统计与重置 | filteredTrips()、renderList()、resetFilters() | F5、Q2、Q3、Q7 |
| 8 | 详情与列表状态保持 | route()、navigate()、back()、bindEvents() | F6 |
| 9 | 提交预订 | submitBooking()、updateTotal()、saveBookings()、renderBookings() | Q4 |
| 10 | 超额拦截 | remaining()、travelerError()、withBookingLock()、submitBooking() | Q5 |
| 11 | 错误输入 | validDate()、filterError()、travelerError() | F12 |
| 12 | 排序、持久化与取消 | filteredTrips()、readStoredBookings()、cancelBooking() | F13、F14 |
| 13 | 数据加载失败与重试 | load() | F15 |
| 14 | 离线运行与隐私 | BUILD.md、SOURCES.md | F16、C1–C3 |
