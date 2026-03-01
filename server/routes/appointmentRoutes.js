const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

// @route   POST /api/appointments
// @desc    Book a new appointment
router.post('/', async (req, res) => {
    try {
        // Enforce that only valid patients can book appointments
        const patientExists = await Patient.findById(req.body.patientId);
        if (!patientExists) {
            return res.status(403).json({ error: 'Forbidden: Only registered patients can book appointments.' });
        }

        const newAppt = new Appointment({
            ...req.body,
            status: 'scheduled',
            queuePosition: Math.floor(Math.random() * 10) + 1, // Mock queue position
            estimatedWaitTime: Math.floor(Math.random() * 30) + 10 // Mock wait time
        });
        const savedAppt = await newAppt.save();

        const populatedAppt = await Appointment.findById(savedAppt._id)
            .populate('patientId', 'name age gender profilePhotoUrl')
            .populate('doctorId', 'name specialization');

        // Emit Real-time Event
        const io = req.app.get('io');
        if (io) {
            io.emit('new_appointment', populatedAppt);
        }

        res.status(201).json(savedAppt);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/appointments/patient/:patientId
// @desc    Get all appointments for a patient
router.get('/patient/:patientId', async (req, res) => {
    try {
        const appts = await Appointment.find({ patientId: req.params.patientId })
            .populate('doctorId', 'name specialization department profilePhotoUrl');
        res.json(appts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   GET /api/appointments/doctor/:doctorId
// @desc    Get all appointments for a doctor
router.get('/doctor/:doctorId', async (req, res) => {
    try {
        let appts;
        if (req.params.doctorId === 'all') {
            appts = await Appointment.find().populate('patientId', 'name age gender');
        } else {
            appts = await Appointment.find({ doctorId: req.params.doctorId }).populate('patientId', 'name age gender');
        }
        res.json(appts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
