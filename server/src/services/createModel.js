const bcrypt = require('bcryptjs');
const { readStore, writeStore, createId, matchesFilter } = require('./fileStore');

const registry = {};

function registerModel(modelName, model) {
  registry[modelName] = model;
}

function resolveModel(modelName) {
  const model = registry[modelName];
  if (!model) {
    throw new Error(`Model not registered: ${modelName}`);
  }
  return model;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeDate(value) {
  if (!value) return value;
  if (value instanceof Date) return value.toISOString();
  return value;
}

function applySelect(document, select) {
  if (!select) {
    return clone(document);
  }

  const fields = select.split(/\s+/).filter(Boolean);
  const hasPositive = fields.some((field) => !field.startsWith('-'));
  const hasNegative = fields.some((field) => field.startsWith('-'));

  if (hasPositive && !hasNegative) {
    if (fields.some((field) => field.startsWith('+'))) {
      return clone(document);
    }

    const projected = { _id: document._id };
    for (const field of fields) {
      const key = field.replace(/^\+/, '');
      if (document[key] !== undefined) {
        projected[key] = clone(document[key]);
      }
    }
    return projected;
  }

  const projected = clone(document);
  for (const field of fields) {
    const key = field.replace(/^[-+]/, '');
    delete projected[key];
  }
  return projected;
}

class BaseDocument {
  constructor(model, data, isNew = false) {
    this._model = model;
    this._data = clone(data);
    this._isNew = isNew;
    Object.assign(this, clone(data));
  }

  async save() {
    const { collectionName, options } = this._model;
    const store = readStore();
    const collection = store[collectionName];
    const index = collection.findIndex((entry) => String(entry._id) === String(this._id));

    let plain = this._model.serialize(this);
    const previous = index >= 0 ? collection[index] : null;
    plain = await this._model.beforeSave(plain, { isNew: index < 0, previous });
    plain.updatedAt = new Date().toISOString();

    if (index >= 0) {
      collection[index] = plain;
    } else {
      if (!plain._id) {
        plain._id = createId();
      }
      plain.createdAt = plain.createdAt || new Date().toISOString();
      collection.push(plain);
    }

    writeStore(store);
    Object.assign(this, clone(plain));
    this._data = clone(plain);
    this._isNew = false;
    return this;
  }

  toObject() {
    return this._model.serialize(this);
  }
}

class Query {
  constructor(model, filter, single = false) {
    this.model = model;
    this.filter = filter;
    this.single = single;
    this._select = null;
    this._populates = [];
    this._sort = null;
    this._limit = null;
  }

  select(select) {
    this._select = select;
    return this;
  }

  populate(path, select) {
    this._populates.push({ path, select });
    return this;
  }

  sort(sortSpec) {
    this._sort = sortSpec;
    return this;
  }

  limit(limit) {
    this._limit = limit;
    return this;
  }

  async exec() {
    const store = readStore();
    const collection = store[this.model.collectionName];
    let results = collection.filter((entry) => matchesFilter(entry, this.filter));

    if (this._sort) {
      const [[key, direction]] = Object.entries(this._sort);
      results = results.sort((left, right) => {
        const leftValue = new Date(left[key] ?? left.createdAt ?? 0).getTime();
        const rightValue = new Date(right[key] ?? right.createdAt ?? 0).getTime();
        return direction < 0 ? rightValue - leftValue : leftValue - rightValue;
      });
    }

    if (this._limit !== null && this._limit !== undefined) {
      results = results.slice(0, this._limit);
    }

    const hydrated = await Promise.all(results.map((entry) => this.model.hydrate(entry, this._select)));

    for (const populateSpec of this._populates) {
      await Promise.all(hydrated.map((doc) => this.model.populateDocument(doc, populateSpec)));
    }

    return this.single ? hydrated[0] || null : hydrated;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }

  catch(reject) {
    return this.exec().catch(reject);
  }
}

function createModel(collectionName, modelName, options = {}) {
  class Model {
    constructor(data) {
      return new BaseDocument(Model, data, true);
    }

    static async create(data) {
      const plain = clone(data);
      if (!plain._id) {
        plain._id = createId();
      }
      plain.createdAt = plain.createdAt || new Date().toISOString();
      plain.updatedAt = new Date().toISOString();
      const prepared = await this.beforeSave(plain, { isNew: true, previous: null });
      const store = readStore();
      store[collectionName].push(prepared);
      writeStore(store);
      return this.hydrate(prepared);
    }

    static find(filter = {}) {
      return new Query(this, filter, false);
    }

    static findOne(filter = {}) {
      return new Query(this, filter, true);
    }

    static findById(id) {
      return new Query(this, { _id: id }, true);
    }

    static async countDocuments(filter = {}) {
      const store = readStore();
      return store[collectionName].filter((entry) => matchesFilter(entry, filter)).length;
    }

    static async deleteMany(filter = {}) {
      const store = readStore();
      store[collectionName] = store[collectionName].filter((entry) => !matchesFilter(entry, filter));
      writeStore(store);
      return { acknowledged: true };
    }

    static serialize(document) {
      const plain = {};
      for (const [key, value] of Object.entries(document)) {
        if (typeof value === 'function') continue;
        if (key === '_model' || key === '_data' || key === '_isNew') continue;
        plain[key] = clone(value);
      }

      for (const [field, relation] of Object.entries(options.relations || {})) {
        const value = plain[field];
        if (value && typeof value === 'object' && value._id) {
          plain[field] = value._id;
        }
        if (relation.type === 'array' && Array.isArray(value)) {
          plain[field] = value.map((entry) => (entry && typeof entry === 'object' && entry._id ? entry._id : entry));
        }
      }

      if (plain.createdAt) plain.createdAt = normalizeDate(plain.createdAt);
      if (plain.updatedAt) plain.updatedAt = normalizeDate(plain.updatedAt);
      if (plain.validUntil) plain.validUntil = normalizeDate(plain.validUntil);
      if (plain.checkInAt) plain.checkInAt = normalizeDate(plain.checkInAt);
      if (plain.checkOutAt) plain.checkOutAt = normalizeDate(plain.checkOutAt);
      if (plain.scheduledAt) plain.scheduledAt = normalizeDate(plain.scheduledAt);

      return plain;
    }

    static async beforeSave(document, context) {
      if (typeof options.beforeSave === 'function') {
        return options.beforeSave(document, context);
      }
      return document;
    }

    static async hydrate(raw, select = null) {
      const projected = applySelect(raw, select);
      const doc = new BaseDocument(this, projected, false);
      Object.assign(doc, projected);
      return doc;
    }

    static async populateDocument(document, populateSpec) {
      const relation = (options.relations || {})[populateSpec.path];
      if (!relation) return document;

      const relatedModel = resolveModel(relation.model);
      const value = document[populateSpec.path];
      if (value === undefined || value === null) return document;

      if (relation.type === 'array') {
        const populated = [];
        for (const item of value) {
          const relatedDoc = await relatedModel.findById(item).select(populateSpec.select || relation.select || null);
          populated.push(relatedDoc ? relatedDoc.toObject() : null);
        }
        document[populateSpec.path] = populated.filter(Boolean);
        return document;
      }

      const relatedDoc = await relatedModel.findById(value).select(populateSpec.select || relation.select || null);
      document[populateSpec.path] = relatedDoc ? relatedDoc.toObject() : null;
      return document;
    }
  }

  if (typeof options.methods === 'object') {
    Object.assign(BaseDocument.prototype, options.methods);
  }

  Model.collectionName = collectionName;
  Model.options = options;
  Model.hydrate = Model.hydrate.bind(Model);
  Model.populateDocument = Model.populateDocument.bind(Model);
  Model.beforeSave = Model.beforeSave.bind(Model);

  registerModel(modelName, Model);
  return Model;
}

module.exports = { createModel, registerModel, resolveModel };
