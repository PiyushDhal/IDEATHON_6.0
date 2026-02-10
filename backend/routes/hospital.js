const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const AmbulanceRequest = require('../models/AmbulanceRequest');
const Student = require('../models/Student');
const AuditLog = require('../models/AuditLog');

// Get all pending/active requests
router.get('/queue', authenticate, authorize('hospital'), async (req, res) => {
  try {
    const requests = await AmbulanceRequest.find({
      status: { $nin: ['Discharged', 'Cancelled'] }
    }).sort({ createdAt: -1 });

    const enrichedRequests = await Promise.all(requests.map(async (req) => {
      const student = await Student.findOne({ 
        registrationNumber: req.student.registrationNumber 
      });
      return {
        ...req.toObject(),
        studentDetails: student ? {
          phoneNumber: student.phoneNumber,
          emergencyContact: student.emergencyContact,
          bloodGroup: student.bloodGroup,
          medicalHistory: student.medicalHistory
        } : null
      };
    }));

    res.json(enrichedRequests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch queue' });
  }
});

// Get all requests (including discharged)
router.get('/all-requests', authenticate, authorize('hospital'), async (req, res) => {
  try {
    const requests = await AmbulanceRequest.find().sort({ createdAt: -1 }).limit(100);
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// Update request status
router.patch('/request/:requestId/status', authenticate, authorize('hospital'), async (req, res) => {
  try {
    const { status, diagnosis, treatmentDetails, hospitalNotes } = req.body;
    
    const updateData = { status };
    if (diagnosis) updateData.diagnosis = diagnosis;
    if (treatmentDetails) updateData.treatmentDetails = treatmentDetails;
    if (hospitalNotes) updateData.hospitalNotes = hospitalNotes;
    if (status === 'Discharged') updateData.dischargeTime = new Date();

    const request = await AmbulanceRequest.findOneAndUpdate(
      { requestId: req.params.requestId },
      updateData,
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    await AuditLog.create({
      action: 'REQUEST_STATUS_UPDATED',
      performedBy: {
        userId: req.user.userId,
        name: req.user.name,
        role: req.user.role
      },
      details: { requestId: req.params.requestId, status }
    });

    res.json({ success: true, message: 'Status updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Get single request details
router.get('/request/:requestId', authenticate, authorize('hospital'), async (req, res) => {
  try {
    const request = await AmbulanceRequest.findOne({ requestId: req.params.requestId });
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const student = await Student.findOne({ 
      registrationNumber: request.student.registrationNumber 
    });

    res.json({
      ...request.toObject(),
      studentDetails: student
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch request' });
  }
});

module.exports = router;
