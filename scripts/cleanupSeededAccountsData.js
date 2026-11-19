const mongoose = require('mongoose');

(async () => {
  try {
    await mongoose.connect('mongodb+srv://acsofficedatabase_db_user:SCefcDxANmhXwy2x@cluster0.ssnu4nt.mongodb.net/school_erp');
    console.log('Connected to MongoDB');
    const db = mongoose.connection.db;

    const tenant = await db.collection('tenants').findOne({ schoolName: 'All core' });
    const tenantId = tenant ? tenant._id : new mongoose.Types.ObjectId('6ad9bbe1c6514fd4a43099c6');
    console.log('Using tenantId:', tenantId);

    // 1. Update accountant user
    const uRes = await db.collection('users').updateMany(
      { email: /accountant@allcoresolution.com/i },
      { $set: { tenant: tenantId, schoolName: 'All core' } }
    );
    console.log('Updated accountant user:', uRes.modifiedCount);

    // 2. Update compliance profile to All core
    const cRes = await db.collection('complianceprofiles').updateMany(
      {},
      { $set: { schoolName: 'All core', tenantId: tenantId } }
    );
    console.log('Updated compliance profiles:', cRes.modifiedCount);

    // 3. Find dummy students
    const dummyNames = ['Aarav', 'Ananya', 'Rohan', 'Priya', 'Kabir', 'Sneha', 'Rudra', 'Diya', 'Ishaan', 'Tanvi', 'Vihaan', 'Kavya', 'Advait', 'Zoya', 'Arjun'];
    const dummyStudents = await db.collection('students').find({ firstName: { $in: dummyNames } }).toArray();
    const dummyStudentIds = dummyStudents.map(s => s._id);
    console.log('Found dummy students count:', dummyStudentIds.length);

    // 4. Delete dummy fee collections
    const delFees = await db.collection('feecollections').deleteMany({
      $or: [
        { student: { $in: dummyStudentIds } },
        { receiptNo: /^REC-2024-/ },
        { tenant: { $exists: false } },
        { tenant: null }
      ]
    });
    console.log('Deleted dummy fee collections:', delFees.deletedCount);

    // 5. Delete dummy students
    const delStudents = await db.collection('students').deleteMany({
      _id: { $in: dummyStudentIds }
    });
    console.log('Deleted dummy students:', delStudents.deletedCount);

    // 6. Delete dummy incomes
    const delIncomes = await db.collection('incomes').deleteMany({
      $or: [
        { tenant: { $exists: false } },
        { tenant: null }
      ]
    });
    console.log('Deleted dummy incomes:', delIncomes.deletedCount);

    // 7. Delete dummy expenses
    const delExpenses = await db.collection('expenses').deleteMany({
      $or: [
        { tenant: { $exists: false } },
        { tenant: null }
      ]
    });
    console.log('Deleted dummy expenses:', delExpenses.deletedCount);

    // 8. Delete dummy bank accounts
    const delBank = await db.collection('bankaccounts').deleteMany({
      $or: [
        { tenant: { $exists: false } },
        { tenant: null }
      ]
    });
    console.log('Deleted dummy bank accounts:', delBank.deletedCount);

    console.log('All dummy data successfully purged from MongoDB Atlas!');
  } catch (err) {
    console.error('Error during cleanup:', err);
  } finally {
    await mongoose.disconnect();
  }
})();
