const mongoose = require('mongoose');

(async () => {
  try {
    await mongoose.connect('mongodb+srv://acsofficedatabase_db_user:SCefcDxANmhXwy2x@cluster0.ssnu4nt.mongodb.net/school_erp');
    const db = mongoose.connection.db;

    const student = await db.collection('students').findOne({ admissionNo: 'ADM-2026-3588' });
    if (student) {
      const pRes = await db.collection('parents').updateMany(
        {},
        { 
          $set: { 
            children: [student._id],
            schoolName: 'All core',
            status: 'Active'
          } 
        }
      );
      console.log('Linked parent to student RAJ YADAV:', pRes.modifiedCount);

      const sRes = await db.collection('students').updateOne(
        { _id: student._id },
        { $set: { status: 'Active' } }
      );
      console.log('Updated student status to Active:', sRes.modifiedCount);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
})();
