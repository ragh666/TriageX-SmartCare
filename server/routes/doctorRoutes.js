const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');

// @route   GET /api/doctors
// @desc    Get all active doctors
router.get('/', async (req, res) => {
    try {
        const doctors = await Doctor.find();
        res.json(doctors);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   POST /api/doctors
// @desc    Create a doctor (admin setup)
router.post('/', async (req, res) => {
    try {
        const newDoc = new Doctor(req.body);
        const savedDoc = await newDoc.save();
        res.status(201).json(savedDoc);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/doctors/:id
// @desc    Get a specific doctor
router.get('/:id', async (req, res) => {
    try {
        const doc = await Doctor.findById(req.params.id);
        if (!doc) return res.status(404).json({ message: "Doctor not found" });
        res.json(doc);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   PUT /api/doctors/:id
// @desc    Update a specific doctor details
router.put('/:id', async (req, res) => {
    try {
        const updatedDoc = await Doctor.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        if (!updatedDoc) return res.status(404).json({ message: "Doctor not found" });
        res.json(updatedDoc);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
