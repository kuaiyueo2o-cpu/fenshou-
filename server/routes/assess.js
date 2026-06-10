const express = require('express');
const router = express.Router();

// 自测结果 → 推荐 sub_type
const ASSESSMENT_MAP = {
  emotion: { sub: "悲伤与丧失", type: "情绪风暴" },
  cognition: { sub: "自我归因", type: "认知扭曲" },
  behavior: { sub: "纠缠挽回", type: "行为困局" },
  self: { sub: "身份迷失", type: "自我重建" },
  relation: { sub: "依恋识别", type: "关系反思" },
};

// POST /api/assess
router.post('/', (req, res) => {
  const { answers } = req.body; // [{ type, sub }]

  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'answers array is required' });
  }

  // 统计 type 出现次数
  const typeCounts = {};
  answers.forEach(a => {
    typeCounts[a.type] = (typeCounts[a.type] || 0) + 1;
  });

  // 取最多的 type
  const mainType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'emotion';
  const result = ASSESSMENT_MAP[mainType];

  res.json({
    mainType: result.type,
    mainSubType: result.sub,
    typeCounts,
  });
});

module.exports = router;
