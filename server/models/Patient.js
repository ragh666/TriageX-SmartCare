const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
    firebaseUid: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    age: { type: Number },
    dob: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    phoneNumber: { type: String },
    address: { type: String },
    bloodGroup: { type: String },
    allergies: [{ type: String }],
    chronicConditions: [{ type: String }],
    geneticIssues: [{ type: String }],
    height: { type: Number }, // in cm
    weight: { type: Number }, // in kg
    sugarLevel: { type: String },
    bloodPressure: { type: String },
    currentMedications: [{ type: String }],
    profilePhotoUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
