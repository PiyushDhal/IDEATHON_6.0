const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// Get student by registration number (no auth for quick lookup)
router.get('/:regNo', async (req, res) => {
  try {
    const student = await Student.findOne({ 
      registrationNumber: req.params.regNo 
    });
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({
      registrationNumber: student.registrationNumber,
      name: student.name,
      department: student.department,
      hostel: student.hostel
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

module.exports = router;
