# 作业提交总览 · AI 宠物社交 Demo

---

## 📦 提交清单

| 要求 | 位置 |
|---|---|
| **Demo 访问方式** | 见下方 "▶ 访问方式" 一节（本地 `npm start` + 代码目录 `e:\wind\ai-pet-social\`） |
| **README（运行说明）** | [`README.md`](./README.md) |
| **技术说明文档（Part 2）** | [`TECH.md`](./TECH.md) |
| **产品思考（Part 3）** | [`PRODUCT_THINKING.md`](./PRODUCT_THINKING.md) |
| **宠物对话示例** | [`SAMPLE_DIALOGUE.md`](./SAMPLE_DIALOGUE.md) |

---

## ▶ 访问方式

### 本地运行（推荐）
```bash
cd ai-pet-social
npm install
copy .env.example .env        # 或手动创建 .env（见 README）
npm start
# → http://localhost:3100
```

### 本次 Demo 实际跑通的配置
- **LLM**：本地 Ollama · `glm4:latest`（9B，Q4_0）
- **端点**：`http://localhost:11434/v1`（OpenAI 兼容）
- **切换到任意云厂商**：只需改 `.env` 三行（`LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`），代码无需改动

### 代码
整个项目目录：`e:\wind\ai-pet-social\`（Node.js + Express + 原生 HTML，零构建步骤）

---

## ✅ Part 1 能力覆盖矩阵

| 作业要求 | 实现位置 | 说明 |
|---|---|---|
| 基本对话（文本） | `POST /api/chat` @ `server.js` | 已跑通 |
| 性格设定 | `src/pets.js` 的 `PETS` map | 旺财（外向热情） / 喵喵（傲娇毒舌），通过"性格 + 说话风格 bullet + 口头禅"三段式 Prompt 注入 |
| 对话风格体现个性 | `buildSystemPrompt` + 硬约束 | 见 [`SAMPLE_DIALOGUE.md`](./SAMPLE_DIALOGUE.md) 真实输出对比 |
| 记住用户信息 | `src/llm.js` 的 `extractFacts` + `src/memory.js` | 每轮用户消息单独一次低温 JSON 调用抽事实 → 去重 → 落盘 `data/memory.json` |
| 后续对话体现记忆 | 下一轮 System Prompt 中注入 `userFacts` | 两只宠物**记忆互相独立** |
| 两个宠物自动对话 | `POST /api/pet-interact` @ `server.js:60-99` | 共享 transcript，轮到谁发言时**从其视角重写**消息角色，避免同质化续写 |
| 简单界面 | `public/index.html` | 三栏布局：聊旺财 / 聊喵喵 / 宠物互动；事实列表实时可视化 |

---

## 📑 Part 2 · 技术说明（摘要，详见 [`TECH.md`](./TECH.md)）

- **技术栈**：Node.js 18+ / Express 4 / dotenv / 原生 HTML + fetch / 本地 JSON 持久化 / OpenAI 兼容 LLM
- **AI 调用方式**：
  - **Prompt 分层**：`System`(人设+风格+记忆+行为规则) + `History`(滚动 20 条) + `User`
  - **记忆机制**：短期 = 消息滚动窗口；长期 = 独立低温（0.2）`response_format: json_object` 事实抽取调用 → 去重入库 → 下轮注入
  - **宠物互动**：每只宠物的 system prompt 互相知道对方；发言时按说话者视角重写 `assistant`/`user`；`temperature=0.95` + `max_tokens=180` 防独白
- **系统结构**：前端（单页）↔ Express（`server.js`）↔ 三个职能模块（`pets.js` 人设 / `memory.js` 记忆 / `llm.js` 调用）↔ 外部 LLM
- **AI 工具辅助**：
  - 项目分析（~15 min）
  - 三大模块骨架一次性生成，prompt 约束与参数调优
  - 文档初稿
  - **净效果**：架构取舍 + Prompt 调优是人脑决策，样板代码与文档由 AI 压缩
- **总耗时**：约 **2.5 小时**
  - 项目分析 ~15 min / 后端+人设+记忆 ~45 min / 互动逻辑 ~30 min / 前端 ~30 min / Prompt 调优+文档 ~30 min

---

## 🧠 Part 3 · 产品思考（摘要，详见 [`PRODUCT_THINKING.md`](./PRODUCT_THINKING.md)）

> 优先优化 **"用户 → 宠物 → 宠物社交 → 用户回流"** 主循环中的 **"宠物社交激发用户回流"** 段。理由：① 留存天花板在此（单人×单宠 novelty 衰减快，"宠物背后发生的事"才是 Tamagotchi/旅行青蛙式成瘾钩子）；② 网络效应起点（互动产出的八卦片段天然可分享可进 feed，边际成本极低）；③ 正向飞轮（社交越精彩 → 用户越愿意投喂信息 → 记忆越丰富 → 宠物越独特 → 社交更精彩）。落地优先级：异步宠物互动推送 > 长期记忆向量化+遗忘曲线 > 事件投喂到 feed。

---

## 💬 一段宠物对话示例（节选自真实运行）

**话题：主人今天加班到很晚（6 轮自动对话，本地 glm4:latest）**

> **旺财**：*旺财 走过来* 诶，喵喵，我们来聊聊「主人今天加班到很晚」吧？
>
> **喵喵**：哼，才不是因为我主人加班呢，他太忙了，不知道照顾我。*尾巴悄悄缠上来*
>
> **旺财**：*摇尾巴* 哎呀，喵喵，你这么漂亮，主人当然忙啦！不过他怎么不让你也去公司一起玩玩？ *扑过去*
>
> **喵喵**：才不是，我看他是怕我被那些电脑闹得头疼。*坐在一旁神气地翘起尾巴*，我才不想和他一起上班呢。
>
> **旺财**：汪汪汪！哈哈，那咱们俩在家好好陪主人，晚上给他个热乎的拥抱如何？ *摇尾巴*
>
> **喵喵**：哼，这个主意倒是不错，不过你得先问问我同不同意哦。*眼睛斜视，一副傲娇模样*
>
> **旺财**：*活泼地跳起来* 好呀好呀，喵喵你一同意，我就去给主人拿小零食来！ *摇尾巴不停* 😊

性格张力（狗的热烈 vs 猫的傲娇）贯穿全篇；完整三个场景（含事实抽取 JSON）见 [`SAMPLE_DIALOGUE.md`](./SAMPLE_DIALOGUE.md)。

---

## 📁 仓库结构速览

```
ai-pet-social/
├── server.js                  # Express 入口，5 个 API
├── src/
│   ├── pets.js                # 宠物人设 + 两种 System Prompt 构造器
│   ├── memory.js              # 事实 + 滚动历史 → data/memory.json
│   └── llm.js                 # OpenAI 兼容 chat + 独立事实抽取
├── public/index.html          # 三栏单页前端（原生 JS）
├── data/memory.json           # 运行后自动生成
├── .env.example               # 5 种 provider 示例
├── package.json
├── README.md                  # 运行说明
├── TECH.md                    # Part 2 技术说明
├── PRODUCT_THINKING.md        # Part 3 产品思考
├── SAMPLE_DIALOGUE.md         # 真实对话示例
└── SUBMISSION.md              # （本文件）提交总览
```
