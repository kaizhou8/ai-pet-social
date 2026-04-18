// AI 宠物社交 Demo —— Express 后端
require('dotenv').config();
const path = require('path');
const express = require('express');

const { listPets, getPet, buildSystemPrompt, buildInteractionPrompt } = require('./src/pets');
const memory = require('./src/memory');
const { chat, extractFacts, MODEL, BASE_URL } = require('./src/llm');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- 基础信息 ----------
app.get('/api/pets', (req, res) => {
  res.json({ pets: listPets(), model: MODEL, baseUrl: BASE_URL });
});

app.get('/api/memory/:petId', (req, res) => {
  res.json(memory.getPetMemory(req.params.petId));
});

app.post('/api/memory/:petId/reset', (req, res) => {
  memory.reset(req.params.petId);
  res.json({ ok: true });
});

// ---------- 用户与宠物对话 ----------
app.post('/api/chat', async (req, res) => {
  const { petId, message } = req.body || {};
  if (!petId || !message) return res.status(400).json({ error: 'petId 和 message 必填' });
  try {
    const pet = getPet(petId);
    const mem = memory.getPetMemory(petId);

    const systemPrompt = buildSystemPrompt(pet, mem);
    const history = (mem.history || []).map(h => ({ role: h.role, content: h.content }));
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: message },
    ];

    const reply = await chat(messages, { temperature: 0.9, maxTokens: 300 });

    // 并行抽取用户事实（失败不影响回复）
    const facts = await extractFacts(message);
    if (facts.length) memory.addFacts(petId, facts);

    memory.appendHistory(petId, 'user', message);
    memory.appendHistory(petId, 'assistant', reply);

    res.json({ reply, newFacts: facts, petName: pet.name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// ---------- 两只宠物互相聊天 ----------
// body: { petA, petB, topic?, turns? }
app.post('/api/pet-interact', async (req, res) => {
  const { petA: aId, petB: bId, topic, turns = 6 } = req.body || {};
  if (!aId || !bId || aId === bId) {
    return res.status(400).json({ error: '需要两个不同的宠物 id' });
  }
  try {
    const a = getPet(aId);
    const b = getPet(bId);
    const memA = memory.getPetMemory(aId);
    const memB = memory.getPetMemory(bId);

    const sysA = buildInteractionPrompt(a, b, memA);
    const sysB = buildInteractionPrompt(b, a, memB);

    const seed = topic
      ? `*${a.name} 走过来* 诶，${b.name}，我们来聊聊「${topic}」吧？`
      : `*${a.name} 溜达过来* 嘿，${b.name}，最近你家主人咋样啊？`;

    const transcript = [{ speaker: a.name, petId: a.id, text: seed }];

    // 交替发言：下一个该 B 说
    let nextIsB = true;
    const maxTurns = Math.min(Math.max(Number(turns) || 6, 2), 12);

    for (let i = 0; i < maxTurns; i++) {
      const speaker = nextIsB ? b : a;
      const sys = nextIsB ? sysB : sysA;

      // 把 transcript 转成该说话者视角的 messages
      // 自己说过的 -> assistant，对方说过的 -> user（前缀对方名字以示区分）
      const msgs = [{ role: 'system', content: sys }];
      for (const turn of transcript) {
        if (turn.petId === speaker.id) {
          msgs.push({ role: 'assistant', content: turn.text });
        } else {
          msgs.push({ role: 'user', content: `[${turn.speaker}]：${turn.text}` });
        }
      }

      const reply = await chat(msgs, { temperature: 0.95, maxTokens: 180 });
      transcript.push({ speaker: speaker.name, petId: speaker.id, text: reply });
      nextIsB = !nextIsB;
    }

    res.json({ transcript, a: a.name, b: b.name, topic: topic || '(自由聊天)' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// ---------- 启动 ----------
const PORT = process.env.PORT || 3100;
app.listen(PORT, () => {
  console.log(`🐾 AI 宠物社交 Demo 已启动: http://localhost:${PORT}`);
  console.log(`   模型: ${MODEL}  |  Base: ${BASE_URL}`);
  if (!process.env.LLM_API_KEY) {
    console.log('⚠️  未检测到 LLM_API_KEY，请复制 .env.example 为 .env 并填写');
  }
});
