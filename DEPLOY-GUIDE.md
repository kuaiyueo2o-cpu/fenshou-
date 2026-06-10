# 三项目 Render 部署操作手册

> 每个项目都是：**GitHub 仓库 → Render 自动部署**
> 所有部署包已修复，可直接使用。

---

## 📦 部署包清单

| 项目 | 文件名 | 大小 | 技术栈 |
|------|--------|------|--------|
| 分手大师 | breakup-master-deploy.zip | 13M | Node.js + Express v4 |
| 新传写作喵 | xinchuan-cat-deploy.zip | 307K | Node.js + Express v5 + Vite + React |
| Memory Companion | memory-companion-deploy.zip | 12M | Python + FastAPI + uvicorn |

---

## 🔑 前置准备

### 1. GitHub 账号
- 登录 https://github.com
- 创建 3 个仓库（先不初始化 README）：
  - `breakup-master`
  - `xinchuan-cat`
  - `memory-companion`

### 2. Render 账号
- 登录 https://render.com
- 用 GitHub 账号关联注册最方便

---

## 🚀 项目一：分手大师

### Step 1: 解压 & 推送到 GitHub

```bash
# 在你自己的电脑终端执行
mkdir -p ~/deploy && cd ~/deploy

# 解压部署包
unzip breakup-master-deploy.zip -d breakup-master
cd breakup-master

# 初始化 Git 并推送
git init
git add .
git commit -m "Initial commit: breakup master agent"
git branch -M main
git remote add origin https://github.com/你的用户名/breakup-master.git
git push -u origin main
```

### Step 2: Render 配置

在 Render Dashboard → New → Web Service → 连接 GitHub 仓库 `breakup-master`

| 配置项 | 值 |
|--------|-----|
| Name | breakup-master |
| Runtime | Node |
| Build Command | npm install |
| Start Command | npm start |
| Plan | Free |

**环境变量：**

| Key | Value | 说明 |
|-----|-------|------|
| LLM_API_KEY | sk-你的DeepSeek密钥 | 需手动填入 |
| LLM_BASE_URL | https://api.deepseek.com/v1 | |
| LLM_MODEL | deepseek-chat | |

> ⚠️ render.yaml 中有 `NODE_OPTIONS: ""` ，在 Render 上无害可忽略。

### Step 3: 验证

部署成功后访问 `https://breakup-master-xxxx.onrender.com`
- 首页应显示分手大师界面
- 点击"倾诉"可以与 AI 对话

---

## 🚀 项目二：新传写作喵

### ⚡ 本次修复要点
- ✅ `render.yaml` 的 buildCommand 改为 `npm install --include=dev && npm run build`（vite 在 devDependencies，必须安装）
- ✅ Express v5 通配符路由从 `*` 改为 `{*path}`
- ✅ 移除前端残留的 Gemini 引用（api.js / TopicIdeation.jsx / PaperGrader.jsx）
- ✅ package.json 移除不需要的 `@google/generative-ai` 依赖
- ✅ .gitignore 补充 `.env` 和 `dist/`

### Step 1: 解压 & 推送到 GitHub

```bash
cd ~/deploy

# 解压部署包
unzip xinchuan-cat-deploy.zip -d xinchuan-cat-unzip
cd xinchuan-cat-unzip/xinchuan-cat

# 初始化 Git 并推送
git init
git add .
git commit -m "Initial commit: xinchuan writing cat"
git branch -M main
git remote add origin https://github.com/你的用户名/xinchuan-cat.git
git push -u origin main
```

### Step 2: Render 配置

在 Render Dashboard → New → Web Service → 连接 GitHub 仓库 `xinchuan-cat`

| 配置项 | 值 |
|--------|-----|
| Name | xinchuan-cat |
| Runtime | Node |
| Build Command | npm install --include=dev && npm run build |
| Start Command | NODE_ENV=production node server/index.mjs |
| Plan | Free |

**环境变量：**

| Key | Value | 说明 |
|-----|-------|------|
| NODE_ENV | production | |
| DEEPSEEK_API_KEY | sk-你的DeepSeek密钥 | 需手动填入 |
| DEEPSEEK_BASE_URL | https://api.deepseek.com/v1 | |
| DEEPSEEK_MODEL | deepseek-chat | |

### Step 3: 验证

部署成功后访问 `https://xinchuan-cat-xxxx.onrender.com`
- 首页应显示新传写作喵界面（猫图标+三个功能Tab）
- 选题建议/热点检索/论文批改功能可用

---

## 🚀 项目三：Memory Companion

### ⚡ 上次部署失败原因
- ❌ 用户推送了 **zip文件** 到 GitHub，而非解压后的源代码
- ❌ Render 把 zip 文件误判为 Elixir 项目

### 正确做法
```bash
cd ~/deploy

# 解压部署包（重要：解压后进入源码目录再推送！）
unzip memory-companion-deploy.zip -d memory-companion-unzip
cd memory-companion-unzip/memory-companion

# 确认这是源码目录，不是zip文件
ls -la
# 应该看到 app/ requirements.txt run.py render.yaml 等

# 初始化 Git 并推送
git init
git add .
git commit -m "Initial commit: memory companion"
git branch -M main
git remote add origin https://github.com/你的用户名/memory-companion.git
git push -u origin main
```

### Step 2: Render 配置

在 Render Dashboard → New → Web Service → 连接 GitHub 仓库 `memory-companion`

| 配置项 | 值 |
|--------|-----|
| Name | memory-companion |
| Runtime | Python 3 |
| Build Command | pip install -r requirements.txt |
| Start Command | uvicorn app.main:app --host 0.0.0.0 --port $PORT |
| Plan | Free |

**环境变量：**

| Key | Value | 说明 |
|-----|-------|------|
| TTS_PROVIDER | minimax | |
| MINIMAX_BASE_URL | https://api.minimax.io | 国际版 |
| MINIMAX_TTS_MODEL | speech-2.8-hd | |
| MINIMAX_API_KEY | sk-你的MiniMax密钥 | 需手动填入 |
| DEEPSEEK_API_KEY | sk-你的DeepSeek密钥 | 需手动填入 |
| DEEPSEEK_BASE_URL | https://api.deepseek.com | 注意：不含 /v1 |
| DEEPSEEK_MODEL | deepseek-chat | |
| PYTHON_VERSION | 3.11.0 | |

### Step 3: 验证

部署成功后访问 `https://memory-companion-xxxx.onrender.com`
- 首页应显示播放页面
- `/config` 路径可进入家属配置页

---

## 🔧 常见问题

### Q: Build 失败怎么办？
1. 查看 Render 的 Build Logs
2. 常见原因：环境变量缺失、Python/Node 版本不兼容、依赖安装失败
3. 确认 `render.yaml` 中的 buildCommand 和 startCommand 正确

### Q: 部署成功但页面空白？
1. 确认 Build Command 是否生成了 `dist/` 目录（Node+Vite 项目）
2. 确认 Start Command 中 `NODE_ENV=production`
3. 查看浏览器控制台是否有 JS 报错

### Q: API 调用返回 500？
1. 确认 DEEPSEEK_API_KEY 环境变量已正确设置
2. 在 Render Shell 中测试：`echo $DEEPSEEK_API_KEY`
3. 检查 DeepSeek 账户余额

### Q: Render 免费套餐限制
- 每月 750 小时免费运行时间
- 15 分钟无流量会休眠，首次访问需等 30-60 秒唤醒
- 不支持 WebSocket 长连接（Memory Companion 的实时推送功能受限）

---

## 📁 文件位置

所有部署包在当前工作区：
- `breakup-master-deploy.zip`
- `xinchuan-cat-deploy.zip`
- `memory-companion-deploy.zip`
