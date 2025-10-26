# cf-earnings-dashboard

Cloudflare Worker 项目：美股财报查询网页（公司名、财报日期、EPS、最近 4 季 EPS 折线图、CSV 导出、主题切换、缓存）

## 快速开始

1. 安装 Wrangler（Cloudflare CLI）
```bash
npm install -g wrangler
```
2. 编辑 `wrangler.toml`：把 `account_id` 改为你的 Cloudflare 账户 ID。
3. 本地开发：
```bash
wrangler dev src/index.js --local
```
4. 部署：
```bash
wrangler publish
```

打开：
```
https://<你的 worker 子域名>.workers.dev/?symbols=AAPL,MSFT,NVDA
```
