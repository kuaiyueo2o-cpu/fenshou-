# 分手大师

基于心理学循证方法的分手议题陪伴 Agent

## 快速开始

### 前端（已部署）
访问：https://bc20b2e057f74aab9880afb1b0721158.tc-nanjing.share.codebuddy.woa.com

### 后端启动

```bash
cd server

# 1. 配置环境变量
cp .env.example .env
# 编辑 .env 填入你的 LLM API Key

# 2. 启动服务
npm start
# 或开发模式（自动重启）
npm run dev
```

## 项目结构

```
├── index.html              # 前端单页应用（含 fallback 本地回复）
├── dist/                   # 部署用静态文件
├── 分手议题样本库.xlsx      # 样本数据（25条来信-回信-分类-拆解）
└── server/                 # 后端服务
    ├── app.js              # Express 入口
    ├── package.json
    ├── .env.example        # 环境变量模板
    ├── routes/
    │   ├── chat.js         # POST /api/chat - AI对话接口
    │   └── assess.js       # POST /api/assess - 自测结果接口
    ├── templates/
    │   └── pe-templates.js # 20个sub_type的PE模板（system prompt + few-shot）
    └── utils/
        └── classifier.js   # 关键词分类器（前端没传subType时自动分类）
```

## API 接口

### POST /api/chat

```json
{
  "message": "我还是无法接受分手",
  "subType": "否认与震惊",          // 可选，前端自测结果
  "conversationHistory": []         // 可选，最近对话历史
}
```

响应：
```json
{
  "reply": "你现在经历的...",
  "subType": "否认与震惊",
  "type": "情绪风暴",
  "mode": "llm"                     // "llm" 或 "fallback"
}
```

### POST /api/assess

```json
{
  "answers": [
    { "type": "emotion", "sub": "否认与震惊" },
    { "type": "cognition", "sub": "自我归因" }
  ]
}
```

## 支持的 LLM

修改 `.env` 中的 `LLM_BASE_URL` 和 `LLM_MODEL`：

| 模型 | LLM_BASE_URL | LLM_MODEL |
|------|-------------|-----------|
| OpenAI | https://api.openai.com/v1 | gpt-4o-mini |
| DeepSeek | https://api.deepseek.com/v1 | deepseek-chat |
| 智谱 | https://open.bigmodel.cn/api/paas/v4 | glm-4-flash |
| 月之暗面 | https://api.moonshot.cn/v1 | moonshot-v1-8k |

## 前端配置

在前端 HTML 中设置后端地址：
```html
<script>
window.BREAKUP_API_BASE = 'https://your-backend-url/api';
</script>
```

未设置时默认连接 `http://localhost:3001/api`，后端不可用时自动回退到本地硬编码回复。
