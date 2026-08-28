require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
const User = require('./src/models/User');

// Force DNS servers to resolve SRV records
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const testUsers = [
  {
    name: 'Super Admin',
    email: 'super_admin@hrms.com',
    password: 'Admin@123',
    role: 'super_admin'
  },
  {
    name: 'HR Manager',
    email: 'hr_manager@hrms.com',
    password: 'Admin@123',
    role: 'hr_manager'
  },
  {
    name: 'Department Manager',
    email: 'dept_manager@hrms.com',
    password: 'Admin@123',
    role: 'dept_manager'
  },
  {
    name: 'Payroll Finance',
    email: 'payroll_finance@hrms.com',
    password: 'Admin@123',
    role: 'payroll_finance'
  },
  {
    name: 'Employee',
    email: 'employee@hrms.com',
    password: 'Admin@123',
    role: 'employee'
  },
  {
    name: 'CEO Analytics',
    email: 'ceo_analytics@hrms.com',
    password: 'Admin@123',
    role: 'ceo_analytics'
  }
];

const seedUsers = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 2,
      retryWrites: true,
      w: 'majority',
      family: 4,
      ssl: true
    });
    console.log('✅ MongoDB Connected Successfully');

    // Clear existing users
    console.log('🗑️  Clearing existing users...');
    await User.deleteMany({});
    console.log('✅ Existing users cleared');

    // Insert test users
    console.log('📝 Creating test users...');
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
    }

    console.log('🎉 Test users created successfully!');
    console.log('\n📋 Test Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    testUsers.forEach(user => {
      console.log(`📧 ${user.email}`);
      console.log(`🔑 Password: Admin@123`);
      console.log(`👤 Role: ${user.role}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
    process.exit(1);
  }
};

seedUsers();