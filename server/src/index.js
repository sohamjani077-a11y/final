const dotenv = require('dotenv');
dotenv.config();

const { connectDb } = require('./config/db');
const { createApp } = require('./app');
const { seedDemoData } = require('./services/demoSeed');
const { readStore } = require('./services/fileStore');

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  const connection = await connectDb();
  const store = readStore();
  const hasData = store.users.length || store.visitors.length || store.appointments.length || store.passes.length || store.checkLogs.length;

  if (!hasData) {
    await seedDemoData();
    console.log('Seeded demo data');
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error('Server failed to start:', error);
  process.exit(1);
});
