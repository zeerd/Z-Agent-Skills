---
name: zclaw-web-content-fetcher
description: >
  网页正文内容提取。支持四级降级策略（微博 ID API / Scrapling+html2text / playwright / web_fetch），
  自动返回干净的 Markdown 格式正文，保留标题、链接、图片 URL、列表结构。
  能读取微信公众号文章、微博博文（通过微博 ID 或 URL，绕过登录墙）。
  触发条件：用户要抓取某个 URL 的正文内容、读取某篇文章、提取网页内容等。
---

# Web Content Fetcher — 网页正文提取

## 🚨 执行前必读

- ✅ **venv**: 使用`~/.openclaw/workspace/.venv/bin/activate`环境执行脚本

## 能力说明

给一个 URL，返回干净的 Markdown 格式正文，保留：
- 标题层级（# ## ###）
- 超链接（[文字](url)）
- 图片（![alt](url)）
- 列表、代码块、引用块

## 提取策略（四级策略）

```
1️⃣ 微博 ID 获取（优先尝试）
   检测 URL 模式：weibo.cn/status/<ID> 或 weibo.com/show/<ID>
   exec: node ~/.openclaw/extensions/weibo-openclaw-plugin/skills/weibo-crowd/scripts/weibo-crowd.js comments --id=<ID> | jq ".data.status.longText.longTextContent"
   优点：绕过登录墙，直接通过 API 获取内容
   适合：微博 ID 格式 (如 5287223583838014)
   ↓
2️⃣ Playwright（动态页面）
   exec: python3 scripts/fetch.py https://weibo.com/xxx/yyy 30000
   优点：能处理动态加载内容，适合微博等需要 JS 渲染的页面
   缺点：可能被反爬机制针对，且不适合大量请求
   适合：m.weibo.cn/status/<ID>
   ↓
3️⃣ Scrapling + html2text（公众号/静态内容）
   exec: python3 scripts/fetch.py <url> 30000
   优点：无限制，效果和 Jina 相当，能读微信公众号
   适合：mp.weixin.qq.com、Substack、Medium 等反爬平台
   ↓
4️⃣ web_fetch（静态页面兜底）
   web_fetch(url, maxChars=30000)
   适合：GitHub README、普通静态博客、技术文档
```

## 使用方式

### 自动模式（推荐）

直接告诉我要读取的 URL，我会自动选择合适的方案：

> 帮我读取这篇文章：https://example.com/article

> 分析这篇微博：https://m.weibo.cn/status/5287223583838014

> 读取这条微博 ID：5287223583838014

**支持微博 ID 获取**：会优先通过 `weibo-crowd` API 获取内容，无需登录！

### 手动指定方案

> 用 Scrapling 读取：https://mp.weixin.qq.com/s/xxx

## 脚本路径

`scripts/fetch.py` — Scrapling + html2text 提取脚本

调用方式：
```bash
export PLAYWRIGHT_BROWSERS_PATH="/app/ms-playwright"
python3 ~/.openclaw/workspace/skills/zclaw-web-content-fetcher/scripts/fetch.py <url> [max_chars]
```

- 当触发此技能时，请直接执行 `scripts/fetch.py` 脚本，并将用户的请求作为参数传递给脚本。不要尝试自己编写新脚本。

## 微博 ID 提取逻辑

### 识别模式
- URL 中包含 `/status/<数字>` 或 `/show/<数字>`
- 纯数字且 16-19 位（微博 ID 特征）
- 微博短链中的数字 ID

### 提取步骤
1. 从 URL 或输入中提取微博 ID
2. 尝试 `weibo-crowd` API 获取长文本内容（`weibo-crowd.js comments --id=$ID`）
3. 失败时降级为 Playwright 方案
4. 再次失败则标记为无法获取

###
刷新微博 token，如果已过期：
```bash
node /home/node/.openclaw/extensions/weibo-openclaw-plugin/skills/weibo-crowd/scripts/weibo-crowd.js refresh
```

## 防死循环规则

- 同一个 URL 累计失败 2 次就放弃，记录为"无法提取"，不重复重试。
- **微博 ID 特殊情况**：微博 ID 失败 2 次后，可尝试 Playwright 方案作为降级（因为可能是临时限流）。
