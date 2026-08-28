const mongoose = require('mongoose');
const User = require('../src/models/User');
require('dotenv').config();

// Default users for each role
const defaultUsers = [
  {
    name: 'Super Admin',
    email: 'admin@company.com',
    password: 'admin123',
    role: 'super_admin',
    organization: null,
    department: null
  },
  {
    name: 'HR Manager',
    email: 'hr@company.com',
    password: 'hr123',
    role: 'hr_manager',
    organization: null,
    department: null
  },
  {
    name: 'Department Manager',
    email: 'dept@company.com',
    password: 'dept123',
    role: 'dept_manager',
    organization: null,
    department: null
  },
  {
    name: 'Payroll Finance Manager',
    email: 'payroll@company.com',
    password: 'payroll123',
    role: 'payroll_finance',
    organization: null,
    department: null
  },
  {
    name: 'Employee',
    email: 'employee@company.com',
    password: 'employee123',
    role: 'employee',
    organization: null,
    department: null
  },
  {
    name: 'CEO Analytics',
    email: 'ceo@company.com',
    password: 'ceo123',
    role: 'ceo_analytics',
    organization: null,
    department: null
  }
];

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hrms', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing users (optional - remove if you want to keep existing users)
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Insert default users
    const insertedUsers = await User.insertMany(defaultUsers);
    console.log('✅ Default users created successfully:');
    insertedUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.role}): ${user.email}`);
    });

    console.log('\n📝 Login Credentials:');
    console.log('   Super Admin: admin@company.com / admin123');
    console.log('   HR Manager: hr@company.com / hr123');
    console.log('   Dept Manager: dept@company.com / dept123');
    console.log('   Payroll: payroll@company.com / payroll123');
    console.log('   Employee: employee@company.com / employee123');
    console.log('   CEO: ceo@company.com / ceo123');

  } catch (error) {
    console.error('❌ Error seeding users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
};

seedUsers();