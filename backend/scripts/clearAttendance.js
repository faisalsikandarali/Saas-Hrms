const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

async function run() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hrms';
  console.log('Connecting to:', uri);
  await mongoose.connect(uri);
  console.log('MongoDB connected successfully');
  
  const Shift = mongoose.model('Shift', new mongoose.Schema({}, { strict: false }));
  const Employee = mongoose.model('Employee', new mongoose.Schema({}, { strict: false }));
  const Attendance = mongoose.model('Attendance', new mongoose.Schema({}, { strict: false }));

  const shifts = await Shift.find({});
  console.log('Total shifts in DB:', shifts.length);
  shifts.forEach(s => console.log('Shift:', s._id.toString(), s.name, 'isDefault:', s.isDefault));

  const employees = await Employee.find({}, 'firstName lastName employeeId workSchedule organization');
  console.log('Total employees in DB:', employees.length);
  employees.forEach(e => console.log('Employee:', e._id.toString(), e.employeeId, e.firstName, e.lastName, 'shift:', e.workSchedule?.shift));

  const countBefore = await Attendance.countDocuments();
  console.log('Total Attendance records before wipe:', countBefore);
  const deleteResult = await Attendance.deleteMany({});
  console.log('Deleted Attendance records:', deleteResult.deletedCount);

  // If no shifts exist, create a default General Shift
  let activeShift = null;
  if (shifts.length === 0) {
    const orgId = employees[0]?.organization || null;
    activeShift = await Shift.create({
      name: 'General Shift',
      code: 'GEN',
      type: 'regular',
      startTime: '09:00',
      endTime: '18:00',
      workingHours: 9,
      gracePeriod: 15,
      isDefault: true,
      organization: orgId,
      attendanceRules: { lateArrivalThreshold: 15, earlyDepartureThreshold: 15 },
      overtimeRules: { rate: 1.5, doubleOvertimeRate: 2.0, doubleOvertimeAfter: 2 },
      status: 'active'
    });
    console.log('Created default General Shift:', activeShift._id.toString(), activeShift.name);
  } else {
    // Ensure at least one shift has isDefault: true
    activeShift = shifts.find(s => s.isDefault);
    if (!activeShift && shifts.length > 0) {
      await Shift.updateOne({ _id: shifts[0]._id }, { $set: { isDefault: true } });
      activeShift = shifts[0];
      console.log('Marked shift as default:', shifts[0].name);
    }
  }

  // Also ensure employees have a workSchedule.shift assigned if they don't have one
  if (activeShift) {
    for (const emp of employees) {
      if (!emp.workSchedule?.shift) {
        await Employee.updateOne(
          { _id: emp._id },
          { 
            $set: { 
              'workSchedule.shift': activeShift.name,
              'workSchedule.workingDays': ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
            } 
          }
        );
        console.log(`Assigned shift "${activeShift.name}" to employee ${emp.firstName} ${emp.lastName}`);
      }
    }
  }

  const remaining = await Attendance.countDocuments();
  console.log('Remaining Attendance records:', remaining);

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch(err => {
  console.error('Script Error:', err);
  process.exit(1);
});
