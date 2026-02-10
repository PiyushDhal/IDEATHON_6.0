const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const AmbulanceRequest = require('../models/AmbulanceRequest');
const Student = require('../models/Student');
const AuditLog = require('../models/AuditLog');

// Create ambulance request
router.post('/ambulance-request', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const { studentRegNo, classRoom, emergencyType, severity, additionalNotes } = req.body;

    const student = await Student.findOne({ registrationNumber: studentRegNo });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const requestId = `REQ-${Date.now()}`;
    
    const ambulanceRequest = await AmbulanceRequest.create({
      requestId,
      requestType: 'teacher',
      requestedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: 'teacher'
      },
      student: {
        registrationNumber: student.registrationNumber,
        name: student.name
      },
      location: {
        type: 'classroom',
        description: classRoom
      },
      emergency: {
        type: emergencyType,
        symptoms: additionalNotes,
        severity: severity
      },
      status: 'Pending'
    });

    await AuditLog.create({
      action: 'AMBULANCE_REQUEST_CREATED',
      performedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: req.user.role
      },
      details: { requestId, studentRegNo }
    });

    res.json({ success: true, requestId, message: 'Ambulance request created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create request' });
  }
});

// Get teacher's requests
router.get('/requests', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const requests = await AmbulanceRequest.find({
      'requestedBy.userId': req.user.userId
    }).select('-diagnosis -treatmentDetails -hospitalNotes').sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// Get request status
router.get('/request/:requestId', authenticate, authorize('teacher'), async (req, res) => {
  try {
    const request = await AmbulanceRequest.findOne({
      requestId: req.params.requestId,
      'requestedBy.userId': req.user.userId
    }).select('-diagnosis -treatmentDetails -hospitalNotes');

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch request' });
  }
});

module.exports = router;
