# 🐾 AI 宠物社交 Demo

一个极简但可运行的 AI 宠物社交原型：
- 两只有独立性格的 AI 宠物（**旺财 🐕 外向热情** / **喵喵 🐈 傲娇毒舌**）
- 用户可分别和它们对话，它们会**记住**你的名字 / 喜好等事实并在后续体现
- 一键让两只宠物**自动互相聊天**（6–10 轮）

---

## 📸 界面截图

> 实际运行截图（本地 Ollama · `glm4:latest`）。三栏从左到右：**与旺财对话** / **与喵喵对话** / **宠物互动自动对话**。可看到两只宠物 *性格分明*、各自的 "我记得" 事实列表已建立、右栏跑出了一段完整的 6 轮宠物互动 transcript。

![AI 宠物社交 Demo · 三栏整体界面](./docs/screenshots/1.png)

---

## � 快速开始

### 环境
- Node.js **18+**（需要内置 `fetch`）
- 任意 OpenAI 兼容的 LLM API，三选一即可：
  - **本地 Ollama**（本次 Demo 实际使用，零花费）
  - 云端 DeepSeek / OpenAI / Groq / 月之暗面 / 硅基流动 等
  - 任意自建 OpenAI 兼容端点

### 三步运行

```bash
# 1. 安装依赖
npm install

# 2. 配置 API（复制示例并填入你的 key）
copy .env.example .env          # Windows
# cp .env.example .env          # macOS / Linux
# 然后编辑 .env，填 LLM_API_KEY（默认用 DeepSeek）

# 3. 启动
npm start
```

打开浏览器访问 **http://localhost:3100** 。

### `.env` 说明

**A) 本地 Ollama（本次 Demo 的实际配置）**
```env
LLM_BASE_URL=http://localhost:11434/v1
LLM_API_KEY=ollama
LLM_MODEL=glm4:latest
PORT=3100
```
前置：`ollama pull glm4`（或任何你喜欢的中文模型，如 `qwen2.5:7b`、`qwen3.5:27b`）。

**B) 云端（示例：DeepSeek）**
```env
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_API_KEY=sk-xxx
LLM_MODEL=deepseek-chat
PORT=3100
```
其他 provider 参见 `.env.example`。

---

## 🧪 功能一览

| 区域 | 说明 |
|---|---|
| **左列 · 旺财** | 和柴犬对话，右下方 "我记得" 会实时显示它抽取到的用户事实 |
| **中列 · 喵喵** | 和傲娇猫对话，同上，但两只宠物记忆**相互独立** |
| **右列 · 宠物互动** | 填可选话题 → 选择轮数 → "开始聊"，后端自动让两只宠物轮流对话 |
| **🧹 清记忆** | 每只宠物可单独清空事实与历史 |

---

## 📁 项目结构

```
ai-pet-social/
├── server.js           # Express 后端，3 个核心 API
├── src/
│   ├── pets.js         # 宠物人设 + 系统提示词构造
│   ├── memory.js       # 事实 + 滚动历史，落盘 data/memory.json
│   └── llm.js          # OpenAI 兼容调用 + 事实抽取
├── public/
│   └── index.html      # 单文件前端（原生 JS）
├── data/memory.json    # 运行后自动生成
├── .env.example
└── package.json
```

---

## 🔌 核心 API

- `GET  /api/pets` – 列出所有宠物 + 当前模型信息
- `POST /api/chat` – `{petId, message}` → 宠物回复 + 新抽取的事实
- `POST /api/pet-interact` – `{petA, petB, topic?, turns?}` → 一整段互动 transcript
- `GET  /api/memory/:petId` – 查看某宠物的事实与最近历史
- `POST /api/memory/:petId/reset` – 清空记忆

---

## 📄 相关文档

- **[SUBMISSION.md](./SUBMISSION.md)** – 作业提交总览（含访问方式、文档索引、对话示例摘要）
- **[TECH.md](./TECH.md)** – Part 2 · 技术说明（技术栈 / AI 调用 / 架构 / AI 辅助 / 耗时）
- **[PRODUCT_THINKING.md](./PRODUCT_THINKING.md)** – Part 3 · 产品思考（≤ 300 字）
- **[SAMPLE_DIALOGUE.md](./SAMPLE_DIALOGUE.md)** – 实际运行产出的宠物对话示例（含真实 transcript）

