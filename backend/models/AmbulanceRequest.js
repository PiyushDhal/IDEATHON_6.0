const mongoose = require('mongoose');

const ambulanceRequestSchema = new mongoose.Schema({
  requestId: {
    type: String,
    required: true,
    unique: true
  },
  requestType: {
    type: String,
    required: true,
    enum: ['teacher', 'warden']
  },
  requestedBy: {
    userId: String,
    name: String,
    role: String
  },
  student: {
    registrationNumber: String,
    name: String
  },
  location: {
    type: String,
    description: String
  },
  emergency: {
    type: String,
    symptoms: String,
    severity: {
      type: String,
      enum: ['Normal', 'Critical']
    }
  },
  status: {
    type: String,
    default: 'Pending',
    enum: ['Pending', 'Ambulance Dispatched', 'Patient Picked Up', 'Reached Hospital', 'Admitted', 'Under Treatment', 'Discharged', 'Cancelled']
  },
  hospitalNotes: String,
  diagnosis: String,
  treatmentDetails: String,
  dischargeTime: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

ambulanceRequestSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('AmbulanceRequest', ambulanceRequestSchema);
