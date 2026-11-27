const mongoose = require('mongoose');
require('dotenv').config();

async function cleanData() {
  console.log('Connecting to database:', process.env.MONGO_URI ? 'MONGO_URI defined' : 'MONGO_URI missing');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB database:', mongoose.connection.name);

  const collectionsToWipe = [
    'students',
    'parents',
    'studenthealthrecords',
    'hpcprogresscards',
    'issuedcertificates',
    'attendances',
    'qrscanlogs',
    'homeworkassignments',
    'classworklogs',
    'onlineexams',
    'bookissues',
    'bookrequests',
    'complaints',
    'appointments',
    'visitors',
    'staffs',
    'staffattendances',
    'staffhealthrecords',
    'staffloans',
    'payrolls',
    'leaves',
    'incomes',
    'expenses',
    'feecollections',
    'assignfees',
    'feechallans',
    'duesliphistories',
    'feediscounts',
    'feegroups',
    'feetypes',
    'incomeheads',
    'expenseheads',
    'bankaccounts',
    'drivers',
    'vehicles',
    'routes',
    'transportincidents'
  ];

  const results = {};
  for (const col of collectionsToWipe) {
    try {
      const res = await mongoose.connection.db.collection(col).deleteMany({});
      results[col] = res.deletedCount;
    } catch (err) {
      results[col] = 'Error: ' + err.message;
    }
  }

  // Clear demo users in users collection except platform owner ryadavy498@gmail.com and allcore@gmail.com
  const userDeleteRes = await mongoose.connection.db.collection('users').deleteMany({
    email: { $nin: ['ryadavy498@gmail.com', 'allcore@gmail.com'] }
  });
  results['users_deleted'] = userDeleteRes.deletedCount;

  // Reset student and db counts on Tenant
  await mongoose.connection.db.collection('tenants').updateMany(
    {},
    { $set: { studentsCount: 0, dbRows: 0 } }
  );

  console.log('CLEANUP RESULTS:');
  console.log(JSON.stringify(results, null, 2));

  process.exit(0);
}

cleanData().catch(e => {
  console.error(e);
  process.exit(1);
});
