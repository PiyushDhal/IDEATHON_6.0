const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Student = require('../models/Student');
const AmbulanceRequest = require('../models/AmbulanceRequest');
const AuditLog = require('../models/AuditLog');

// Create User
router.post('/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { userId, name, email, password, role, department, hostel } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { userId }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = await User.create({
      userId,
      name,
      email,
      password,
      role,
      department,
      hostel
    });

    await AuditLog.create({
      action: 'USER_CREATED',
      performedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: req.user.role
      },
      details: { createdUserId: userId, role }
    });

    res.json({ success: true, message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Get all users
router.get('/users', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Delete user
router.delete('/users/:userId', authenticate, authorize('admin'), async (req, res) => {
  try {
    await User.findOneAndDelete({ userId: req.params.userId });
    
    await AuditLog.create({
      action: 'USER_DELETED',
      performedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: req.user.role
      },
      details: { deletedUserId: req.params.userId }
    });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get all students
router.get('/students', authenticate, authorize('admin'), async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// Create student
router.post('/students', authenticate, authorize('admin'), async (req, res) => {
  try {
    const studentData = req.body;
    
    const existingStudent = await Student.findOne({ 
      registrationNumber: studentData.registrationNumber 
    });
    
    if (existingStudent) {
      return res.status(400).json({ error: 'Student already exists' });
    }

    await Student.create(studentData);

    await AuditLog.create({
      action: 'STUDENT_CREATED',
      performedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: req.user.role
      },
      details: { registrationNumber: studentData.registrationNumber }
    });

    res.json({ success: true, message: 'Student created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create student' });
  }
});

// Delete student
router.delete('/students/:regNo', authenticate, authorize('admin'), async (req, res) => {
  try {
    await Student.findOneAndDelete({ registrationNumber: req.params.regNo });
    
    await AuditLog.create({
      action: 'STUDENT_DELETED',
      performedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: req.user.role
      },
      details: { registrationNumber: req.params.regNo }
    });

    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete student' });
  }
});

// Get all requests (admin view)
router.get('/requests', authenticate, authorize('admin'), async (req, res) => {
  try {
    const requests = await AmbulanceRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// Get audit logs
router.get('/logs', authenticate, authorize('admin'), async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

// Get dashboard stats
router.get('/stats', authenticate, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await Student.countDocuments();
    const totalRequests = await AmbulanceRequest.countDocuments();
    const activeRequests = await AmbulanceRequest.countDocuments({
      status: { $nin: ['Discharged', 'Cancelled'] }
    });

    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    res.json({
      totalUsers,
      totalStudents,
      totalRequests,
      activeRequests,
      usersByRole
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;
