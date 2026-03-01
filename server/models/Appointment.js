const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    department: { type: String },
    consultationType: { type: String, enum: ['telehealth', 'offline'], required: true },
    purpose: { type: String },
    date: { type: Date, required: true },
    startTime: { type: String, required: true }, // e.g., '14:30'
    endTime: { type: String, required: true },   // e.g., '15:00'
    slotDuration: { type: Number, default: 30 }, // in minutes
    queuePosition: { type: Number },
    estimatedWaitTime: { type: Number }, // in minutes
    dailySlotNumber: { type: Number },
    status: {
        type: String,
        enum: ['scheduled', 'in-progress', 'completed', 'cancelled', 'rescheduled'],
        default: 'scheduled'
    },
    linkedQueryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Query' },
    doctorNotes: { type: String },
    prescriptionUrl: { type: String },
    cancellationReason: { type: String },
    rescheduledFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
