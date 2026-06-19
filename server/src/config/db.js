const mongoose = require('mongoose');
const { ensureStore } = require('../services/fileStore');

async function connectDb() {
  ensureStore();
  console.log('File-backed demo datastore ready');
  return { mode: 'file', uri: 'file-store' };
}

async function disconnectDb() {
  await mongoose.disconnect().catch(() => {});
}

module.exports = { connectDb, disconnectDb };
