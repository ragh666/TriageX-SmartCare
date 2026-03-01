const mongoose = require('mongoose');

const querySchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    symptomsDescription: { type: String, required: true },
    attachments: [{ type: String }], // URLs to reports/images
    predictedSeverity: { type: Number, min: 0, max: 10 },
    priorityLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'] },
    aiSummary: { type: String },
    chatbotLog: [{
        sender: { type: String, enum: ['user', 'bot'] },
        message: { type: String },
        timestamp: { type: Date, default: Date.now }
    }],
    status: {
        type: String,
        enum: ['Pending', 'Responded', 'Resolved', 'ConvertedToAppointment'],
        default: 'Pending'
    },
    doctorResponse: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Query', querySchema);
