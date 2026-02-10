const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;

// Define schemas
const userSchema = new mongoose.Schema({
  userId: String,
  name: String,
  email: String,
  password: String,
  role: String,
  department: String,
  hostel: String,
  createdAt: Date
});

const studentSchema = new mongoose.Schema({
  registrationNumber: String,
  name: String,
  department: String,
  year: String,
  hostel: String,
  roomNumber: String,
  phoneNumber: String,
  emergencyContact: String,
  bloodGroup: String,
  medicalHistory: String,
  createdAt: Date
});

const User = mongoose.model('User', userSchema);
const Student = mongoose.model('Student', studentSchema);

async function seed() {
  try {
    await mongoose.connect(MONGO_URL, { dbName: DB_NAME });
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const users = [
      {
        userId: 'ADMIN001',
        name: 'Admin User',
        email: 'admin@campus.edu',
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date()
      },
      {
        userId: 'TEACHER001',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.j@campus.edu',
        password: hashedPassword,
        role: 'teacher',
        department: 'Computer Science',
        createdAt: new Date()
      },
      {
        userId: 'WARDEN001',
        name: 'Mr. Robert Smith',
        email: 'robert.s@campus.edu',
        password: hashedPassword,
        role: 'warden',
        hostel: 'Hostel A',
        createdAt: new Date()
      },
      {
        userId: 'HOSPITAL001',
        name: 'Dr. Emily White',
        email: 'emily.w@campus.edu',
        password: hashedPassword,
        role: 'hospital',
        createdAt: new Date()
      }
    ];

    await User.insertMany(users);
    console.log('✅ Created users:');
    console.log('   Admin: admin@campus.edu / password123');
    console.log('   Teacher: sarah.j@campus.edu / password123');
    console.log('   Warden: robert.s@campus.edu / password123');
    console.log('   Hospital: emily.w@campus.edu / password123');

    // Create students
    const students = [
      {
        registrationNumber: 'CS2021001',
        name: 'John Doe',
        department: 'Computer Science',
        year: '3rd Year',
        hostel: 'Hostel A',
        roomNumber: 'A-201',
        phoneNumber: '+1234567890',
        emergencyContact: '+1234567891',
        bloodGroup: 'O+',
        medicalHistory: 'None',
        createdAt: new Date()
      },
      {
        registrationNumber: 'CS2021002',
        name: 'Jane Smith',
        department: 'Computer Science',
        year: '3rd Year',
        hostel: 'Hostel B',
        roomNumber: 'B-105',
        phoneNumber: '+1234567892',
        emergencyContact: '+1234567893',
        bloodGroup: 'A+',
        medicalHistory: 'Asthma',
        createdAt: new Date()
      },
      {
        registrationNumber: 'EE2021003',
        name: 'Mike Johnson',
        department: 'Electrical Engineering',
        year: '2nd Year',
        hostel: 'Hostel A',
        roomNumber: 'A-305',
        phoneNumber: '+1234567894',
        emergencyContact: '+1234567895',
        bloodGroup: 'B+',
        medicalHistory: 'None',
        createdAt: new Date()
      }
    ];

    await Student.insertMany(students);
    console.log('✅ Created 3 students');

    console.log('\n🎉 Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

seed();
