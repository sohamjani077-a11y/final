const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const storePath = path.join(process.cwd(), 'server', 'data', 'store.json');

const defaultStore = () => ({
  users: [],
  visitors: [],
  appointments: [],
  passes: [],
  checkLogs: []
});

function ensureStore() {
  const dir = path.dirname(storePath);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify(defaultStore(), null, 2), 'utf8');
  }
}

function readStore() {
  ensureStore();
  const raw = fs.readFileSync(storePath, 'utf8');
  const parsed = raw ? JSON.parse(raw) : defaultStore();
  return {
    users: parsed.users || [],
    visitors: parsed.visitors || [],
    appointments: parsed.appointments || [],
    passes: parsed.passes || [],
    checkLogs: parsed.checkLogs || []
  };
}

function writeStore(store) {
  ensureStore();
  fs.writeFileSync(storePath, JSON.stringify(store, null, 2), 'utf8');
}

function createId() {
  return crypto.randomUUID();
}

function getValueByPath(object, key) {
  return key.split('.').reduce((accumulator, part) => (accumulator ? accumulator[part] : undefined), object);
}

function valueMatches(actual, condition) {
  if (condition && typeof condition === 'object' && !Array.isArray(condition)) {
    if (condition.$regex !== undefined) {
      const regex = new RegExp(condition.$regex, condition.$options || '');
      return regex.test(String(actual ?? ''));
    }

    if (condition.$in) {
      return condition.$in.includes(actual);
    }

    if (condition.$ne !== undefined) {
      return actual !== condition.$ne;
    }

    return Object.entries(condition).every(([nestedKey, nestedValue]) => valueMatches(actual?.[nestedKey], nestedValue));
  }

  return String(actual ?? '') === String(condition ?? '');
}

function matchesFilter(document, filter = {}) {
  if (!filter || Object.keys(filter).length === 0) {
    return true;
  }

  if (Array.isArray(filter.$or)) {
    return filter.$or.some((entry) => matchesFilter(document, entry));
  }

  return Object.entries(filter).every(([key, condition]) => {
    if (key === '$or') return true;
    const actual = getValueByPath(document, key);
    return valueMatches(actual, condition);
  });
}

module.exports = {
  storePath,
  ensureStore,
  readStore,
  writeStore,
  createId,
  matchesFilter
};
