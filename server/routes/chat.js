const express = require('express');
const router = express.Router();
const OpenAI = require('openai');
const { PE_TEMPLATES, DEFAULT_SYSTEM_PROMPT } = require('../templates/pe-templates');
const { classifySubType } = require('../utils/classifier');

// 初始化 LLM 客户端
function getLLMClient() {
  return new OpenAI({
    apiKey: process.env.LLM_API_KEY,
    baseURL: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
  });
}

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message, subType, conversationHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    // 自动分类（如果前端没传 subType）
    const detectedSubType = subType || classifySubType(message);

    // 获取对应的 PE 模板
    const template = PE_TEMPLATES[detectedSubType];
    const systemPrompt = template ? template.systemPrompt : DEFAULT_SYSTEM_PROMPT;

    // 构建消息
    const messages = [
      { role: 'system', content: systemPrompt },
    ];

    // 加入 few-shot 示例
    if (template && template.examples && template.examples.length > 0) {
      template.examples.forEach(ex => {
        messages.push({ role: 'user', content: ex.user });
        messages.push({ role: 'assistant', content: ex.ai });
      });
    }

    // 加入历史对话
    if (conversationHistory && conversationHistory.length > 0) {
      messages.push(...conversationHistory);
    }

    // 加入当前消息
    messages.push({ role: 'user', content: message });

    // 检查是否有 API Key
    if (!process.env.LLM_API_KEY || process.env.LLM_API_KEY === 'your_api_key_here') {
      // 无 API Key 时返回 fallback
      return res.json({
        reply: getFallbackReply(detectedSubType),
        subType: detectedSubType,
        type: template?.type || '情绪风暴',
        mode: 'fallback',
      });
    }

    // 调用 LLM
    const client = getLLMClient();
    const model = process.env.LLM_MODEL || 'gpt-4o-mini';

    const completion = await client.chat.completions.create({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 600,
    });

    const reply = completion.choices[0]?.message?.content || '我在听，能再多说说吗？';

    res.json({
      reply,
      subType: detectedSubType,
      type: template?.type || '情绪风暴',
      mode: 'llm',
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: '服务暂时不可用，请稍后再试' });
  }
});

// Fallback 回复（无 API Key 时使用）
function getFallbackReply(subType) {
  const fallbacks = {
    "否认与震惊": "你现在经历的'他不可能是认真的'的感受，是人在面对突然丧失时非常典型的否认反应。否认不是'不够理性'，而是大脑保护你免受一次性巨大冲击的缓冲机制。你可以暂时不完全相信，同时做一个最小实验：观察72小时，看看他的行为在告诉你什么。",
    "愤怒与怨恨": "你的愤怒是完全正当的。被伤害还要被反咬一口，没有人能心平气和。愤怒在这里有一个重要功能：它在保护你的自我边界。但帮你区分两件事：让愤怒帮你划清责任边界，和让愤怒支配你的行为，是不同的。",
    "悲伤与丧失": "你现在感受到的悲伤，和丧亲的反应非常接近。你失去的不只是一段关系，还有日常生活的锚点。现在不是'振作'的时候，而是'安全地崩溃'的时候。请设置最低生存底线：每天至少一顿正餐，每天出门走15分钟。",
    "焦虑与恐惧": "你的焦虑有两条线索：对未来的不确定，和年龄带来的紧迫感。31岁不是'来不及'的年龄。你感受到的紧迫感来自一个文化叙事，不是事实。试试4-7-8呼吸法：吸气4秒→屏息7秒→呼气8秒，帮助神经系统切换模式。",
    "自我归因": "你正在用一把过于锋利的刀解剖自己——把一段关系的结束全部归因于自己的'问题'。'黏人'这个标签背后，可能是你对情感联结的合理需求。'我不配被爱'不是从这段关系里得出的结论，而是你带着它进来的——这是循环论证，不是事实。",
  };
  return fallbacks[subType] || "我在听。你愿意多说说现在的感受吗？不需要整理，想到什么说什么就好。";
}

module.exports = router;
