const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');

// @route   POST /api/patients
// @desc    Register a new patient
router.post('/', async (req, res) => {
    try {
        const newPatient = new Patient(req.body);
        const savedPatient = await newPatient.save();
        res.status(201).json(savedPatient);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/patients/:id
// @desc    Get patient profile
router.get('/:id', async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });
        res.json(patient);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   GET /api/patients/firebase/:uid
// @desc    Get patient profile by Firebase UID
router.get('/firebase/:uid', async (req, res) => {
    try {
        const patient = await Patient.findOne({ firebaseUid: req.params.uid });
        if (!patient) return res.status(404).json({ message: 'Patient not found' });
        res.json(patient);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   PUT /api/patients/:id
// @desc    Update patient profile
router.put('/:id', async (req, res) => {
    try {
        const updatedPatient = await Patient.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!updatedPatient) return res.status(404).json({ message: 'Patient not found' });
        res.json(updatedPatient);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
