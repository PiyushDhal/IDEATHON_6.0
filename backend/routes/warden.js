const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const AmbulanceRequest = require('../models/AmbulanceRequest');
const Student = require('../models/Student');
const AuditLog = require('../models/AuditLog');

// Create ambulance request
router.post('/ambulance-request', authenticate, authorize('warden'), async (req, res) => {
  try {
    const { studentRegNo, hostelName, symptoms, emergencyLevel, additionalNotes } = req.body;

    const student = await Student.findOne({ registrationNumber: studentRegNo });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const requestId = `REQ-${Date.now()}`;
    
    const ambulanceRequest = await AmbulanceRequest.create({
      requestId,
      requestType: 'warden',
      requestedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: 'warden'
      },
      student: {
        registrationNumber: student.registrationNumber,
        name: student.name
      },
      location: {
        type: 'hostel',
        description: hostelName
      },
      emergency: {
        type: symptoms,
        symptoms: additionalNotes,
        severity: emergencyLevel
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

// Get warden's requests
router.get('/requests', authenticate, authorize('warden'), async (req, res) => {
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
router.get('/request/:requestId', authenticate, authorize('warden'), async (req, res) => {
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
