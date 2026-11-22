require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
const User = require('./src/models/User');
const Employee = require('./src/models/Employee');
const Organization = require('./src/models/Organization');
const Department = require('./src/models/Department');
const Branch = require('./src/models/Branch');

// Force DNS servers to resolve SRV records
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const seedFullData = async () => {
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

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Employee.deleteMany({});
    await Organization.deleteMany({});
    await Department.deleteMany({});
    await Branch.deleteMany({});
    console.log('✅ Existing data cleared');

    // Create Organization
    console.log('🏢 Creating organization...');
    const organization = new Organization({
      name: 'Tech Corp',
      code: 'TECHCORP',
      legalName: 'Tech Corporation',
      industry: 'Technology',
      size: 'medium',
      website: 'https://techcorp.com',
      address: {
        street: '123 Tech Street',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94105'
      },
      contact: {
        email: 'info@techcorp.com',
        phone: '+1-555-0123'
      }
    });
    await organization.save();
    console.log('✅ Organization created');

    // Create Branch
    console.log('🏗️  Creating branch...');
    const branch = new Branch({
      name: 'Headquarters',
      code: 'HQ',
      organization: organization._id,
      address: {
        street: '123 Tech Street',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94105'
      },
      location: {
        type: 'Point',
        coordinates: [-122.4194, 37.7749]
      },
      contact: {
        email: 'hq@techcorp.com',
        phone: '+1-555-9999'
      },
      manager: null,
      status: 'active'
    });
    await branch.save();
    console.log('✅ Branch created');

    // Create Departments
    console.log('📋 Creating departments...');
    const departments = [];
    const deptNames = ['IT', 'HR', 'Finance', 'Sales', 'Marketing'];
    
    for (const deptName of deptNames) {
      const department = new Department({
        name: `${deptName} Department`,
        code: deptName.toUpperCase(),
        organization: organization._id,
        branch: branch._id,
        manager: null,
        description: `${deptName} department`,
        contact: {
          email: `${deptName.toLowerCase()}@techcorp.com`,
          phone: '+1-555-8888'
        },
        status: 'active'
      });
      await department.save();
      departments.push(department);
      console.log(`✅ Created department: ${deptName}`);
    }

    // Create Users and Employees
    console.log('👥 Creating users and employees...');
    const testUsers = [
      {
        name: 'Super Admin',
        email: 'super_admin@hrms.com',
        password: 'Admin@123',
        role: 'super_admin',
        employeeData: {
          employeeId: 'SA001',
          firstName: 'Super',
          lastName: 'Admin',
          gender: 'prefer_not_to_say',
          dateOfBirth: new Date('1990-01-01'),
          email: 'super_admin@hrms.com',
          phone: '+1-555-0001',
          address: {
            street: '123 Admin St',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA',
            zipCode: '94105'
          },
          emergencyContact: {
            name: 'Emergency Contact',
            relationship: 'Spouse',
            phone: '+1-555-9999',
            email: 'emergency@hrms.com'
          },
          documents: {
            cnic: {
              number: '12345-6789012-3',
              issueDate: new Date('2010-01-01'),
              expiryDate: new Date('2030-01-01')
            },
            contract: {
              documentNumber: 'CONTRACT-001',
              startDate: new Date('2020-01-01')
            },
            degree: {
              degreeName: 'Bachelor of Science',
              institution: 'University of Tech',
              year: 2010
            }
          },
          organization: organization._id,
          branch: branch._id,
          department: departments[0]._id,
          designation: null,
          joiningDate: new Date('2020-01-01'),
          employmentType: 'full_time',
          employmentStatus: 'active'
        }
      },
      {
        name: 'HR Manager',
        email: 'hr_manager@hrms.com',
        password: 'Admin@123',
        role: 'hr_manager',
        employeeData: {
          employeeId: 'HR001',
          firstName: 'HR',
          lastName: 'Manager',
          gender: 'prefer_not_to_say',
          dateOfBirth: new Date('1985-05-15'),
          email: 'hr_manager@hrms.com',
          phone: '+1-555-0002',
          address: {
            street: '456 HR St',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA',
            zipCode: '94105'
          },
          emergencyContact: {
            name: 'Emergency Contact',
            relationship: 'Spouse',
            phone: '+1-555-9999',
            email: 'emergency@hrms.com'
          },
          documents: {
            cnic: {
              number: '12345-6789012-4',
              issueDate: new Date('2010-01-01'),
              expiryDate: new Date('2030-01-01')
            },
            contract: {
              documentNumber: 'CONTRACT-002',
              startDate: new Date('2019-03-01')
            },
            degree: {
              degreeName: 'Bachelor of Business',
              institution: 'University of HR',
              year: 2008
            }
          },
          organization: organization._id,
          branch: branch._id,
          department: departments[1]._id,
          designation: null,
          joiningDate: new Date('2019-03-01'),
          employmentType: 'full_time',
          employmentStatus: 'active'
        }
      },
      {
        name: 'Department Manager',
        email: 'dept_manager@hrms.com',
        password: 'Admin@123',
        role: 'dept_manager',
        employeeData: {
          employeeId: 'DM001',
          firstName: 'Dept',
          lastName: 'Manager',
          gender: 'prefer_not_to_say',
          dateOfBirth: new Date('1988-08-20'),
          email: 'dept_manager@hrms.com',
          phone: '+1-555-0003',
          address: {
            street: '789 Dept St',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA',
            zipCode: '94105'
          },
          emergencyContact: {
            name: 'Emergency Contact',
            relationship: 'Spouse',
            phone: '+1-555-9999',
            email: 'emergency@hrms.com'
          },
          documents: {
            cnic: {
              number: '12345-6789012-5',
              issueDate: new Date('2010-01-01'),
              expiryDate: new Date('2030-01-01')
            },
            contract: {
              documentNumber: 'CONTRACT-003',
              startDate: new Date('2018-06-01')
            },
            degree: {
              degreeName: 'Master of Science',
              institution: 'University of Tech',
              year: 2010
            }
          },
          organization: organization._id,
          branch: branch._id,
          department: departments[0]._id,
          designation: null,
          joiningDate: new Date('2018-06-01'),
          employmentType: 'full_time',
          employmentStatus: 'active'
        }
      },
      {
        name: 'Payroll Finance',
        email: 'payroll_finance@hrms.com',
        password: 'Admin@123',
        role: 'payroll_finance',
        employeeData: {
          employeeId: 'PF001',
          firstName: 'Payroll',
          lastName: 'Finance',
          gender: 'prefer_not_to_say',
          dateOfBirth: new Date('1987-11-10'),
          email: 'payroll_finance@hrms.com',
          phone: '+1-555-0004',
          address: {
            street: '321 Finance St',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA',
            zipCode: '94105'
          },
          emergencyContact: {
            name: 'Emergency Contact',
            relationship: 'Spouse',
            phone: '+1-555-9999',
            email: 'emergency@hrms.com'
          },
          documents: {
            cnic: {
              number: '12345-6789012-6',
              issueDate: new Date('2010-01-01'),
              expiryDate: new Date('2030-01-01')
            },
            contract: {
              documentNumber: 'CONTRACT-004',
              startDate: new Date('2017-09-01')
            },
            degree: {
              degreeName: 'Bachelor of Finance',
              institution: 'University of Finance',
              year: 2009
            }
          },
          organization: organization._id,
          branch: branch._id,
          department: departments[2]._id,
          designation: null,
          joiningDate: new Date('2017-09-01'),
          employmentType: 'full_time',
          employmentStatus: 'active'
        }
      },
      {
        name: 'Employee',
        email: 'employee@hrms.com',
        password: 'Admin@123',
        role: 'employee',
        employeeData: {
          employeeId: 'EMP001',
          firstName: 'John',
          lastName: 'Doe',
          gender: 'male',
          dateOfBirth: new Date('1995-03-25'),
          email: 'employee@hrms.com',
          phone: '+1-555-0005',
          address: {
            street: '555 Employee St',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA',
            zipCode: '94105'
          },
          emergencyContact: {
            name: 'Emergency Contact',
            relationship: 'Spouse',
            phone: '+1-555-9999',
            email: 'emergency@hrms.com'
          },
          documents: {
            cnic: {
              number: '12345-6789012-7',
              issueDate: new Date('2015-01-01'),
              expiryDate: new Date('2025-01-01')
            },
            contract: {
              documentNumber: 'CONTRACT-005',
              startDate: new Date('2021-01-15')
            },
            degree: {
              degreeName: 'Bachelor of Computer Science',
              institution: 'University of Tech',
              year: 2017
            }
          },
          organization: organization._id,
          branch: branch._id,
          department: departments[0]._id,
          designation: null,
          joiningDate: new Date('2021-01-15'),
          employmentType: 'full_time',
          employmentStatus: 'active'
        }
      },
      {
        name: 'CEO Analytics',
        email: 'ceo_analytics@hrms.com',
        password: 'Admin@123',
        role: 'ceo_analytics',
        employeeData: {
          employeeId: 'CEO001',
          firstName: 'CEO',
          lastName: 'Analytics',
          gender: 'prefer_not_to_say',
          dateOfBirth: new Date('1980-01-01'),
          email: 'ceo_analytics@hrms.com',
          phone: '+1-555-0006',
          address: {
            street: '999 CEO St',
            city: 'San Francisco',
            state: 'CA',
            country: 'USA',
            zipCode: '94105'
          },
          emergencyContact: {
            name: 'Emergency Contact',
            relationship: 'Spouse',
            phone: '+1-555-9999',
            email: 'emergency@hrms.com'
          },
          documents: {
            cnic: {
              number: '12345-6789012-8',
              issueDate: new Date('2000-01-01'),
              expiryDate: new Date('2025-01-01')
            },
            contract: {
              documentNumber: 'CONTRACT-006',
              startDate: new Date('2015-01-01')
            },
            degree: {
              degreeName: 'MBA',
              institution: 'University of Business',
              year: 2002
            }
          },
          organization: organization._id,
          branch: branch._id,
          department: departments[0]._id,
          designation: null,
          joiningDate: new Date('2015-01-01'),
          employmentType: 'full_time',
          employmentStatus: 'active'
        }
      }
    ];

    for (const userData of testUsers) {
      // Create User
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role
      });
      await user.save();
      console.log(`✅ Created user: ${userData.email} (${userData.role})`);

      // Create Employee linked to User
      const employee = new Employee({
        ...userData.employeeData,
        user: user._id
      });
      await employee.save();
      console.log(`✅ Created employee: ${userData.employeeData.employeeId} linked to user ${userData.email}`);
    }

    console.log('🎉 Full data seeded successfully!');
    console.log('\n📋 Test Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    testUsers.forEach(user => {
      console.log(`📧 ${user.email}`);
      console.log(`🔑 Password: Admin@123`);
      console.log(`👤 Role: ${user.role}`);
      console.log(`🆔 Employee ID: ${user.employeeData.employeeId}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

seedFullData();
