# 念经打卡 · 部署说明（Vercel + Cloudflare）

## 一、架构说明

- **前端（本仓库根目录）**：部署到 **Vercel**，走 **Cloudflare** 代理加速。
- **后端（`server/`）**：NestJS + MySQL 为常驻进程，Vercel 只适合 Serverless，因此**后端需单独部署**到支持 Node 的平台（如 Railway、Render、Fly.io 或国内云 ECS），数据库用云 MySQL（如 PlanetScale、Neon、或阿里云 RDS）。

当前仓库里的 `vercel.json` 已按「仅部署前端」配置好，构建产物为 `dist/`，SPA 路由会回落到 `index.html`。

---

## 二、前端部署到 Vercel

### 1. 用 Vercel 部署前端

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录。
2. **Import** 你的仓库（若未推送，先 `git push` 到 GitHub）。
3. 在 Vercel 里：
   - **Root Directory**：保持默认（仓库根目录）。
   - **Framework Preset**：选 **Vite**（或留空，由 `vercel.json` 决定）。
   - **Build Command**：`npm run build`（或由 `vercel.json` 继承）。
   - **Output Directory**：`dist`。
4. 若前端要请求自己的后端 API，在 **Environment Variables** 里加：
   - `VITE_API_URL` = 你的后端地址（如 `https://api.你的域名.com`）。
5. 点 **Deploy**，等构建完成即可得到 `xxx.vercel.app` 的地址。

### 2. 自定义域名（可选）

- 在 Vercel 项目 **Settings → Domains** 里添加你的域名（如 `daka.你的域名.com`）。
- 按提示在域名服务商处添加 **CNAME** 记录（见下一节 Cloudflare）。

---

## 三、用 Cloudflare 做反向代理与加速

思路：把域名 DNS 放到 Cloudflare，由 Cloudflare 把「网站流量」转发到 Vercel，实现 SSL、缓存和一层加速。

### 1. 把域名接入 Cloudflare

1. 登录 [Cloudflare](https://dash.cloudflare.com)，**添加站点**，输入你的主域名。
2. 按向导选择 **Free** 计划，并让 Cloudflare 扫描并导入现有 DNS 记录（或先不导入，后面手动画 CNAME）。
3. 到域名注册商处，把该域名的 **NS（ nameserver ）** 改成 Cloudflare 提供的两个 NS 地址，等待生效（几分钟到几小时）。

### 2. 为「念经打卡」子域名做 CNAME

1. 在 Cloudflare 该站点的 **DNS → Records** 里新增一条：
   - **Type**：CNAME  
   - **Name**：你希望的前缀（如 `daka` 表示 `daka.你的域名.com`）  
   - **Target**：Vercel 给的 CNAME，形如 `cname.vercel-dns.com`（以 Vercel 控制台里「Domains」页显示的为准）  
   - **Proxy status**：打开（小云朵橙色），流量经 Cloudflare 再转发到 Vercel，便于缓存和加速。

2. 保存后，等 DNS 生效。之后访问 `https://daka.你的域名.com` 就会经 Cloudflare 到 Vercel，展示前端。

### 3. Cloudflare 侧可选优化

- **SSL/TLS**：建议用 **Full (strict)**，并确保 Vercel 已为该域名签发证书。
- **Caching → Configuration**：可适当提高 **Browser Cache TTL**，静态资源会更快。
- 若后端也走同一主域（如 `api.你的域名.com`），可在 Cloudflare 再加一条 CNAME 指向后端服务，并同样开启代理（注意后端接口不要强缓存）。

---

## 四、后端与数据库（不与 Vercel 同机）

- **后端**：部署到 **Railway / Render / Fly.io** 或国内云 **ECS**，运行 `server/` 的 NestJS，监听 `PORT`。
- **数据库**：使用云 MySQL（如 **PlanetScale、Neon、阿里云 RDS**），在对应平台配置 `DB_*` 与 `JWT_SECRET` 等环境变量。

前端通过环境变量 `VITE_API_URL` 请求该后端地址；若后端用 `api.你的域名.com`，在 Cloudflare 为该子域名添加 CNAME 指向后端即可实现「前端 + API 都经 Cloudflare」的加速与统一域名。

---

## 五、小结

| 步骤 | 操作 |
|-----|------|
| 1 | 前端推送到 GitHub，用 Vercel 导入并部署（根目录，Vite 构建到 `dist`） |
| 2 | 域名在 Cloudflare 管理 DNS，为前端子域名添加 CNAME → Vercel，并开启代理（橙色云朵） |
| 3 | 后端与 MySQL 部署到其他平台，前端用 `VITE_API_URL` 访问后端 |
| 4 | 需要时在 Cloudflare 为 API 子域名也加 CNAME 指向后端，实现全站经 Cloudflare 加速 |

当前仓库已包含 `vercel.json`，直接按上述步骤即可完成 **Vercel 部署 + Cloudflare 反向代理加速**。
