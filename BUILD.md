# 构建与运行

参考成品是原生 HTML、CSS 和 JavaScript，无需编译或安装依赖。只需要 Python 3 标准库和一个支持 JavaScript、localStorage 的现代浏览器。不需要 GPU、外部账号、数据库或互联网连接。

## 启动

将交付包解压到一个新目录，在包含 `app/` 和 `assets/` 的目录下执行：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

然后在浏览器打开：

```text
http://127.0.0.1:8000/app/index.html
```

必须在交付包根目录启动服务器，因为 `app/app.js` 通过相对路径 `../assets/trips.json` 读取数据。直接双击 HTML 文件无法通过 fetch 读取数据。端口被占用时，将 8000 换成其他端口。按 Ctrl+C 停止服务器。

## 数据与重置

预订记录保存在当前浏览器的 localStorage 中，键名为 `shanhai-travel-00376-bookings-v1`。每个浏览器的独立配置互不影响。可以在“我的预订”中逐条取消；要完全恢复初始状态，请清除该站点的浏览器存储，或使用新的浏览器隐私窗口。

修改 `assets/trips.json` 后刷新页面即可读取新数据。如果修改了已有预订的线路，请先清除旧预订记录，以免数据不一致。

## 重新运行验证（可选）

独立定量检查 `verification/check.py` 只使用 Python 3 标准库，在交付包根目录运行：

```sh
python3 verification/check.py
```

它读取原始数据和浏览器验证时保存的页面观测结果 `verification/observed.json`，并与手算底稿 `verification/manual-calculations.md` 对照。

如需重新操作浏览器并生成截图和观测结果，需要额外安装仅用于测试的 Node.js、Playwright Core 和 Chrome 或 Chromium（这些不是运行网站的依赖）：

```sh
npm install --prefix /tmp/travel-test-tools playwright-core
PLAYWRIGHT_CORE=/tmp/travel-test-tools/node_modules/playwright-core CHROME_PATH=/usr/bin/google-chrome node verification/browser-test.cjs
python3 verification/check.py
```

浏览器测试会自行启动本地服务器，使用全新的浏览器上下文，并更新 `verification/` 中的记录和截图。

## 单文件离线版本

仓库中的 `standalone.html` 内嵌了 HTML、CSS、JavaScript 和 `assets/trips.json` 的数据，可直接双击打开。它使用独立的浏览器存储键，预订记录与标准版本分开。标准版本 `app/index.html` 仍在启动时读取 `assets/trips.json`。

修改 `app/` 或 `assets/trips.json` 后重新生成：

```sh
python3 build_standalone.py
python3 build_standalone.py --check
```

复测单文件版本或在线演示（依赖可选的 Playwright Core）：

```sh
PLAYWRIGHT_CORE=/tmp/travel-test-tools/node_modules/playwright-core CHROME_PATH=/usr/bin/google-chrome node verification/smoke-test.cjs
PLAYWRIGHT_CORE=/tmp/travel-test-tools/node_modules/playwright-core CHROME_PATH=/usr/bin/google-chrome node verification/smoke-test.cjs https://grokmy.github.io/clawhunt-8658-travel-booking/app/index.html
```

单文件版本的实际测试记录见 `verification/standalone-smoke.log`。
