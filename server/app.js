const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const chatRoute = require('./routes/chat');
const assessRoute = require('./routes/assess');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'breakup-master' });
});

// API 路由
app.use('/api/chat', chatRoute);
app.use('/api/assess', assessRoute);

// 静态文件服务（前端页面）
app.use(express.static(path.join(__dirname, '..', 'dist')));

// SPA fallback（兼容 Express v4/v5）
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🕊 分手大师服务已启动: http://localhost:${PORT}`);
  console.log(`   前端页面: http://localhost:${PORT}`);
  console.log(`   API接口: http://localhost:${PORT}/api/chat`);
});
