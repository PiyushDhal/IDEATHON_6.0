const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  registrationNumber: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  department: String,
  year: String,
  hostel: String,
  roomNumber: String,
  phoneNumber: String,
  emergencyContact: String,
  bloodGroup: String,
  medicalHistory: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Student', studentSchema);
