<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/logo-dark.svg">
    <img src="docs/pictures/logo-light.svg" height="76" alt="Chartwick">
  </picture>
</h1>

<p align="center">
  <b>Your own charting site, on your own server.</b><br>
  Charts, indicators, alerts, screener and portfolio, in any browser, on a desktop or a phone.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#a-look-around">A look around</a> ·
  <a href="#data">Data</a> ·
  <a href="docs/FEATURES.md">All features</a> ·
  <a href="#documents">Documents</a> ·
  <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/mjykxz17/chartwick/actions/workflows/ci.yml"><img src="https://github.com/mjykxz17/chartwick/actions/workflows/ci.yml/badge.svg?branch=main" alt="Build and test"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2962ff" alt="MIT License"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/desktop-dark.png">
    <img src="docs/pictures/desktop-light.png" alt="A daily chart with an average, a trend line and the RSI, and the watchlist beside it">
  </picture>
</p>

- **It is yours.** One program, one folder with your data, one password. No account and no API key. The page talks to your server and to nothing else.
- **Alerts go on when the page is closed.** The server watches prices, drawings, scripts, company figures and news, and tells you by push message, e-mail or webhook.
- **A library of over 200 indicators and 21 strategies**, each checked against a separate calculation in Python ([how, and how closely](docs/INDICATORS.md)). They are written in Pine Script: open one, read it, change it.
- **The phone has a layout of its own.** Put it on the home screen and it opens like an app.

## Install

With Docker:

```bash
git clone https://github.com/mjykxz17/chartwick.git && cd chartwick
docker compose up -d --build
docker compose exec chartwick cat /data/setup-code   # asked for once, to set a password
```

Open <http://127.0.0.1:8787>. For other devices (HTTPS), updates, backup and a forgotten password, see [docs/DOCKER.md](docs/DOCKER.md).

Without Docker you need Go 1.27.3, Node.js 22.12 or newer, and make: `make run`, then `cat data/setup-code` in another shell.

> [!IMPORTANT]
> **Market data are not part of Chartwick.** Your server fetches them from public web addresses, and most of these are not official interfaces.
> Prices can be late, wrong or missing. Read [Data](#data) before you use it. Nothing here is financial advice.

## A look around

### Charts

21 chart types, from candles to Renko, footprint and volume profile. Up to 16 charts side by side, linked by symbol, interval or crosshair. Drawings, bar replay, and comparison of symbols.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/charts-dark.png">
  <img src="docs/pictures/charts-light.png" alt="Four charts in one layout, with one crosshair in all of them">
</picture>

### Scripts of your own

An editor for [Pine Script](docs/PINE-SUPPORT.md) beside the chart, and a [strategy tester](docs/STRATEGY.md) with orders, commissions and a report.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/script-dark.png">
  <img src="docs/pictures/script-light.png" alt="A strategy in the editor, its trades on the chart and its report below">
</picture>

### Portfolios

Enter your transactions, in several currencies if you like. You get time-weighted and money-weighted return, dividends, splits and a benchmark ([every formula](docs/PORTFOLIO.md)).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/portfolio-dark.png">
  <img src="docs/pictures/portfolio-light.png" alt="The performance of a portfolio beside its benchmark">
</picture>

### The world economy

37 figures by country, as a map, a table or lines, from the World Bank, the OECD, Eurostat and 12 central banks. Each can go on a chart too.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/economy-dark.png">
  <img src="docs/pictures/economy-light.png" alt="A map of the world coloured by GDP per head">
</picture>

### On the phone

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pictures/phone-dark.png">
    <img src="docs/pictures/phone-light.png" width="78%" alt="Chartwick on two phones: a chart with the watchlist below it, and the performance of a portfolio">
  </picture>
</p>

### And also

- **Markets**: screener and heat map of US shares, funds and coins, market breadth, company figures, news, calendars and yields.
- **Paper trading**, also in the replay of past bars.
- **English and Chinese, light and dark.**

[The whole list](docs/FEATURES.md)

## Data

Your server asks Yahoo Finance, Sina, Eastmoney, Tencent, Naver, crypto exchanges, CoinGecko, the SEC, the World Bank and others, without an account or a key. [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md) lists each one, what it gives and what its operator says.

**Most of these addresses are not official interfaces.** They are not documented, may change or refuse at any time, and their operators may not allow such use, or not for every purpose. The MIT License covers this program, not the data. **Whoever runs Chartwick is responsible for keeping to the terms of each provider**, and for the rights to the data in their country. Do not pass the data on, and do not run it for others.

What asks for more care is off until you turn it on: headlines of news sites, on-chain figures of coins, revenue by segment and minute bars kept on your disk ([settings](docs/DOCKER.md#settings)), and option chains (in the page).

## What it does not do

- It is made for **one person**: no second user, no public service.
- **No broker and no real orders**, and no level 2 of shares. Option chains are there for bitcoin and ether only.
- **Not tested:** Safari and the iPhone, and push messages and mail through real services. The tests run in Chromium on Linux, with stand-ins for those services.

## Documents

| Run it | Use it | Look inside |
|---|---|---|
| [Docker](docs/DOCKER.md)<br>[A server with Caddy](deploy/README.md)<br>[Things of your own](docs/EXTRAS.md)<br>[Changes](CHANGELOG.md)<br>[Security](SECURITY.md) | [All features](docs/FEATURES.md)<br>[Indicators](docs/INDICATORS.md)<br>[Pine Script](docs/PINE-SUPPORT.md)<br>[Strategies](docs/STRATEGY.md)<br>[Portfolios](docs/PORTFOLIO.md) | [Architecture](docs/ARCHITECTURE.md)<br>[API](docs/API.md)<br>[Data sources](docs/DATA-SOURCES.md)<br>[Third-party work](docs/THIRD-PARTY.md)<br>[Contributing](CONTRIBUTING.md) |

## Thanks, and license

The Pine engine and the market data package come from **[OpenBar](https://github.com/margbug01/OpenBar) by margbug01** (MIT), a desktop program; [docs/UPSTREAM.md](docs/UPSTREAM.md) says what was changed. The server, the page and the library are new.

**Not affiliated with TradingView.** The chart is drawn with TradingView's open-source [Lightweight Charts](https://github.com/tradingview/lightweight-charts), whose attribution stays on the chart. Pine Script is a trademark of TradingView, Inc.; the engine here is an independent one that runs scripts written in that language.

MIT, see [LICENSE](LICENSE): Copyright (c) 2026 margbug01, Copyright (c) 2026 Aiden Ma. Exceptions, above all `sectors.txt`, `countries.txt` and `nasdaq100.txt` in `server/internal/markets` (from Wikipedia, CC BY-SA 4.0), are in [NOTICE](NOTICE).

<sub>The markets, the marks of the companies, the portfolio and the results in the pictures are made up. The map shows figures of the World Bank (World Development Indicators, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).</sub>
