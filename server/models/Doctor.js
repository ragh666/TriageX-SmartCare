const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    firebaseUid: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    specialization: { type: String, required: true },
    qualification: [{ type: String }],
    experienceYears: { type: Number },
    consultationFees: { type: Number, required: true },
    profilePhotoUrl: { type: String },
    clinicAddress: { type: String },
    phoneNumber: { type: String },
    timing: { type: String }, // e.g. "09:00 AM - 05:00 PM"
    rating: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: false },
    availability: [{
        dayOfWeek: { type: Number, min: 0, max: 6 }, // 0 = Sunday
        startTime: { type: String }, // 'HH:mm'
        endTime: { type: String }    // 'HH:mm'
    }],
    blockedDates: [{ type: Date }]
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
