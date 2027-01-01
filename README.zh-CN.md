<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/logo-dark.svg">
    <img src="docs/pictures/logo-light.svg" height="76" alt="Chartwick">
  </picture>
</h1>

<p align="center">
  <b>装在自己服务器上的看盘网站。</b><br>
  图表、指标、提醒、选股和投资组合都在浏览器里，电脑和手机都能用。
</p>

<p align="center">
  <a href="#安装">安装</a> ·
  <a href="#看一看">看一看</a> ·
  <a href="#数据">数据</a> ·
  <a href="docs/FEATURES.md">全部功能</a> ·
  <a href="#文档">文档</a> ·
  <a href="README.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/mjykxz17/chartwick/actions/workflows/ci.yml"><img src="https://github.com/mjykxz17/chartwick/actions/workflows/ci.yml/badge.svg?branch=main" alt="编译和测试"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2962ff" alt="MIT 许可证"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/desktop-dark.png">
    <img src="docs/pictures/desktop-light.png" alt="日线图，带均线、趋势线和 RSI，旁边是自选列表">
  </picture>
</p>

- **都在自己手里。** 一个程序，一个数据文件夹，一个密码。不用注册账号，也不用 API 密钥。网页只和你的服务器通信。
- **网页关着，提醒照样工作。** 服务器盯着价格、画线、脚本、公司数据和新闻，用推送、邮件或 webhook 通知你。
- **自带 200 多个指标和 21 个策略**，每个都用 Python 另算一遍核对过（[方法和误差](docs/INDICATORS.md)）。它们都用 Pine Script 写成，可以打开看，也可以改。
- **手机有单独的布局。** 加到主屏幕，打开就像一个 App。

## 安装

用 Docker：

```bash
git clone https://github.com/mjykxz17/chartwick.git && cd chartwick
docker compose up -d --build
docker compose exec chartwick cat /data/setup-code   # 第一次打开网页时要用
```

打开 <http://127.0.0.1:8787>。从别的设备访问（HTTPS）、更新、备份、忘记密码，见 [docs/DOCKER.md](docs/DOCKER.md)。

不用 Docker 的话，需要 Go 1.27.3、Node.js 22.12 或更新的版本，以及 make：运行 `make run`，再在另一个终端运行 `cat data/setup-code`。

> [!IMPORTANT]
> **Chartwick 不包含行情数据。** 数据由你的服务器向公开网址取，其中大多数不是官方接口。价格可能延迟、出错或缺失。使用前请先看[数据](#数据)一节。这里的内容都不构成投资建议。

## 看一看

### 图表

21 种图表类型，从 K 线到 Renko、足迹图和成交量分布。一个布局最多 16 张图，品种、周期、十字线可以联动。还有画线、K 线回放和品种对比。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/charts-dark.png">
  <img src="docs/pictures/charts-light.png" alt="一个布局里的四张图，十字线联动">
</picture>

### 自己的脚本

图表旁边是 [Pine Script](docs/PINE-SUPPORT.md) 编辑器，[策略测试](docs/STRATEGY.md)带订单、手续费和报告。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/script-dark.png">
  <img src="docs/pictures/script-light.png" alt="编辑器里的策略，图上的买卖点，下方是回测报告">
</picture>

### 投资组合

录入交易，可以用多种货币。有时间加权和资金加权收益率、分红、拆股和对比基准（[全部公式](docs/PORTFOLIO.md)）。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/portfolio-dark.png">
  <img src="docs/pictures/portfolio-light.png" alt="投资组合的表现和对比基准">
</picture>

### 世界经济

各国的 37 项数据，有地图、表格和曲线，来自世界银行、OECD、Eurostat 和 12 家央行。每一项都可以放到图表上。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/economy-dark.png">
  <img src="docs/pictures/economy-light.png" alt="按人均 GDP 着色的世界地图">
</picture>

### 手机上

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/phone-dark.png">
    <img src="docs/pictures/phone-light.png" width="78%" alt="两部手机上的 Chartwick：图表和下方的自选列表，以及投资组合的表现">
  </picture>
</p>

### 还有

- **市场**：美股、基金和加密货币的选股器和热力图，市场宽度、公司财务数据、新闻、日历和国债收益率。
- **模拟交易**，在 K 线回放里也能用。
- **中文和英文，深色和浅色。**

[完整清单](docs/FEATURES.md)（英文）

## 数据

你的服务器会向雅虎财经、新浪、东方财富、腾讯、Naver、加密货币交易所、CoinGecko、SEC、世界银行等取数据，不需要账号和密钥。每个来源提供什么、提供方怎么说，都列在 [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md)（英文）。

**其中大多数不是官方接口**：没有文档，随时可能变化或拒绝，提供方也可能不允许这样使用，或者只允许某些用途。MIT 许可只管这个程序，不管数据。**谁运行 Chartwick，谁就要自己遵守各家的条款**，并确认自己所在国家对数据权利的规定。不要转发数据，也不要替别人运行。

需要多留意的内容默认关闭，要自己打开：新闻网站的标题、加密货币的链上数据、美国公司的分部收入、存在硬盘上的 1 分钟 K 线（[设置](docs/DOCKER.md#settings)），以及期权链（在网页里打开）。

## 它不做什么

- 只给**一个人**用：没有第二个用户，也不是公开服务。
- **不连接券商，不下真实订单**，也没有股票的 Level 2。期权链只有比特币和以太币。
- **没有测试过：** Safari 和 iPhone，以及经过真实服务发出的推送和邮件。测试在 Linux 上用 Chromium 进行，这些服务用模拟的代替。

## 文档

除本页外，文档都是英文的。

| 运行 | 使用 | 了解内部 |
|---|---|---|
| [Docker](docs/DOCKER.md)<br>[用 Caddy 放到服务器上](deploy/README.md)<br>[加入自己的内容](docs/EXTRAS.md)<br>[更新记录](CHANGELOG.md)<br>[安全](SECURITY.md) | [全部功能](docs/FEATURES.md)<br>[指标](docs/INDICATORS.md)<br>[Pine Script](docs/PINE-SUPPORT.md)<br>[策略](docs/STRATEGY.md)<br>[投资组合](docs/PORTFOLIO.md) | [架构](docs/ARCHITECTURE.md)<br>[API](docs/API.md)<br>[数据来源](docs/DATA-SOURCES.md)<br>[第三方内容](docs/THIRD-PARTY.md)<br>[参与](CONTRIBUTING.md) |

## 致谢和许可证

Pine 引擎和行情模块来自 margbug01 的桌面程序 **[OpenBar](https://github.com/margbug01/OpenBar)**（MIT 许可），改动见 [docs/UPSTREAM.md](docs/UPSTREAM.md)。服务器、网页和指标库是新写的。

**与 TradingView 没有关系。** 图表用的是 TradingView 开源的 [Lightweight Charts](https://github.com/tradingview/lightweight-charts)，图上的署名要保留。Pine Script 是 TradingView, Inc. 的商标，这里的引擎是独立实现，用来运行用这种语言写的脚本。

MIT，见 [LICENSE](LICENSE)。例外见 [NOTICE](NOTICE)，主要是 `server/internal/markets` 里来自维基百科的 `sectors.txt`、`countries.txt` 和 `nasdaq100.txt`（CC BY-SA 4.0）。

<sub>图片里的行情、公司标志、投资组合和各项结果都是编造的。地图上的数据来自世界银行（World Development Indicators，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。</sub>
