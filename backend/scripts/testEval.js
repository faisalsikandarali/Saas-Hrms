const jwt = require('jsonwebtoken');
const axios = require('axios');
require('dotenv').config({ path: './.env' });

const employees = [];
const shifts = [];

const getEmployeeName = (emp) => {
  if (!emp) return 'Unknown';
  if (typeof emp === 'object') {
    const full = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.name;
    if (full) return full;
    if (emp._id) {
      const found = employees.find(e => (e._id === emp._id || e.id === emp._id));
      if (found) return found.fullName || `${found.firstName} ${found.lastName}`.trim();
    }
    return 'Unknown';
  }
  const found = employees.find(e => (e._id === emp || e.id === emp));
  return found ? (found.fullName || `${found.firstName} ${found.lastName}`.trim()) : (typeof emp === 'string' && emp.length < 24 ? emp : 'Unknown');
};

const getShiftName = (shift) => {
  if (!shift) return 'General Shift';
  if (typeof shift === 'object') {
    if (shift.name) return shift.name;
    if (shift._id) {
      const found = shifts.find(s => (s._id === shift._id || s.id === shift._id));
      if (found) return found.name;
    }
    return 'General Shift';
  }
  const found = shifts.find(s => (s._id === shift || s.id === shift));
  return found ? found.name : (typeof shift === 'string' && shift.length < 24 ? shift : 'General Shift');
};

async function testAllRoles() {
  const users = [
    { name: 'Super Admin', userId: '6ac626c918a8a8d4042e6811', role: 'super_admin' },
    { name: 'HR Manager', userId: '6ac626c918a8a8d4042e6815', role: 'hr_manager', org: '6ac626c818a8a8d4042e6803' },
    { name: 'Employee', userId: '6ac626cb18a8a8d4042e6821', role: 'employee', org: '6ac626c818a8a8d4042e6803' },
    { name: 'Company Admin', userId: '6afd8983b73d57c8bad39577', role: 'company_admin', org: '6ac626c818a8a8d4042e6803' }
  ];

  for (const u of users) {
    const token = jwt.sign(
      { userId: u.userId, role: u.role, organization: u.org },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '1h' }
    );
    try {
      const res = await axios.get('http://localhost:5000/api/attendance', {
        headers: { Authorization: 'Bearer ' + token }
      });
      const list = res.data.data.attendance || [];
      console.log('=== Role:', u.name, 'Records:', list.length);
      if (list.length > 0) {
        const rec = list[0];
        console.log('  raw rec.employee:', typeof rec.employee, rec.employee?._id || rec.employee);
        console.log('  raw rec.shift:', typeof rec.shift, rec.shift?._id || rec.shift);
        console.log('  getEmployeeName(rec.employee):', getEmployeeName(rec.employee));
        console.log('  getShiftName(rec.shift):', getShiftName(rec.shift));
      }
    } catch (e) {
      console.log('=== Role:', u.name, 'Error:', e.response?.data || e.message);
    }
  }
}
testAllRoles();
