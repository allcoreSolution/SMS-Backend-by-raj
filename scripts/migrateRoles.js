require('dotenv').config();
const mongoose = require('mongoose');

async function migrate() {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
  console.log('Connected to DB');

  const db = mongoose.connection.db;
  const indexes = await db.collection('roles').indexes();
  console.log('Current indexes:', indexes.map(i => i.name));

  try {
    await db.collection('roles').dropIndex('name_1');
    console.log('Successfully dropped name_1 index');
  } catch (e) {
    console.log('Drop index note:', e.message);
  }

  const Role = require('../models/Role');
  await Role.updateMany(
    { name: { $in: ['SuperAdmin', 'super_admin', 'Super Admin'] } },
    { $set: { scope: 'superadmin', isSystem: true } }
  );

  await Role.updateMany(
    { name: { $in: ['Admin', 'Teacher', 'Accountant', 'BranchAdmin', 'Staff', 'Student'] } },
    { $set: { scope: 'school', isSystem: true } }
  );

  console.log('Updated existing roles scope');
  process.exit(0);
}

migrate().catch(e => {
  console.error(e);
  process.exit(1);
});
