// 极简记忆层：事实列表 + 最近对话滚动窗口，落盘 data/memory.json
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'memory.json');
const MAX_HISTORY = 20;   // 每只宠物保留的最近消息数
const MAX_FACTS = 30;     // 事实条数上限

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ pets: {} }, null, 2));
}

function load() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf-8'));
  } catch {
    return { pets: {} };
  }
}

function save(db) {
  ensure();
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
}

function getPetMemory(petId) {
  const db = load();
  if (!db.pets[petId]) db.pets[petId] = { userFacts: [], history: [] };
  return db.pets[petId];
}

function appendHistory(petId, role, content) {
  const db = load();
  if (!db.pets[petId]) db.pets[petId] = { userFacts: [], history: [] };
  db.pets[petId].history.push({ role, content, ts: Date.now() });
  if (db.pets[petId].history.length > MAX_HISTORY) {
    db.pets[petId].history = db.pets[petId].history.slice(-MAX_HISTORY);
  }
  save(db);
}

function addFacts(petId, facts) {
  if (!Array.isArray(facts) || facts.length === 0) return;
  const db = load();
  if (!db.pets[petId]) db.pets[petId] = { userFacts: [], history: [] };
  const existing = new Set(db.pets[petId].userFacts.map(s => s.trim()));
  for (const f of facts) {
    const t = String(f).trim();
    if (t && !existing.has(t)) {
      db.pets[petId].userFacts.push(t);
      existing.add(t);
    }
  }
  if (db.pets[petId].userFacts.length > MAX_FACTS) {
    db.pets[petId].userFacts = db.pets[petId].userFacts.slice(-MAX_FACTS);
  }
  save(db);
}

function reset(petId) {
  const db = load();
  if (petId) {
    db.pets[petId] = { userFacts: [], history: [] };
  } else {
    db.pets = {};
  }
  save(db);
}

module.exports = { getPetMemory, appendHistory, addFacts, reset };
