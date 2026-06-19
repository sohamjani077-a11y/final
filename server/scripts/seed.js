const dotenv = require('dotenv');
dotenv.config();

const { connectDb, disconnectDb } = require('../src/config/db');
const { seedDemoData } = require('../src/services/demoSeed');
const { readStore } = require('../src/services/fileStore');

async function seed() {
  await connectDb();
  const store = readStore();
  const hasData = store.users.length || store.visitors.length || store.appointments.length || store.passes.length || store.checkLogs.length;

  if (!hasData) {
    await seedDemoData();
  }

  console.log('Seed complete. Demo accounts:');
  console.log('admin@acme.com / Password123!');
  console.log('security@acme.com / Password123!');
  console.log('employee@acme.com / Password123!');
  console.log('jordan@example.com / Password123!');

  await disconnectDb();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
