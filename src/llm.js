// 统一 LLM 调用层：OpenAI 兼容 /chat/completions
require('dotenv').config();

const BASE_URL = (process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/$/, '');
const API_KEY = process.env.LLM_API_KEY || '';
const MODEL = process.env.LLM_MODEL || 'deepseek-chat';

async function chat(messages, { temperature = 0.8, maxTokens = 400, json = false } = {}) {
  if (!API_KEY) {
    throw new Error('未配置 LLM_API_KEY，请复制 .env.example 为 .env 并填写');
  }
  const body = {
    model: MODEL,
    messages,
    temperature,
    max_tokens: maxTokens,
  };
  if (json) body.response_format = { type: 'json_object' };

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LLM ${res.status}: ${text.slice(0, 300)}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || '';
  return content.trim();
}

// 从一段用户输入里抽取事实（独立小调用，返回 string[]）
async function extractFacts(userText) {
  const sys = `你是事实抽取器。从用户对宠物说的这段话里提取关于**用户本人**的、值得长期记住的事实。
规则：
- 只输出 JSON：{"facts": ["...", "..."]}
- 每条事实是**陈述句**，主语用「主人」，例如 "主人叫小明"、"主人喜欢吃草莓蛋糕"、"主人是程序员"
- 没有任何可记忆信息就返回 {"facts": []}
- 不要编造，不要把一次性情绪/天气记成事实`;
  try {
    const raw = await chat(
      [
        { role: 'system', content: sys },
        { role: 'user', content: userText },
      ],
      { temperature: 0.2, maxTokens: 200, json: true }
    );
    const obj = JSON.parse(raw);
    return Array.isArray(obj.facts) ? obj.facts.filter(x => typeof x === 'string') : [];
  } catch (e) {
    console.warn('[extractFacts] 失败，跳过：', e.message);
    return [];
  }
}

module.exports = { chat, extractFacts, MODEL, BASE_URL };
