const express = require('express');
const router = express.Router();
const Query = require('../models/Query');

// @route   POST /api/queries
// @desc    Submit a new patient query & perform basic AI Triage
router.post('/', async (req, res) => {
    try {
        const { patientId, symptomsDescription, attachments, overrideSeverity, overridePriority } = req.body;

        // --- Simulated AI Triage Logic ---
        const text = symptomsDescription.toLowerCase();
        let severity = overrideSeverity || 5;
        let priority = overridePriority || 'Medium';

        if (!overrideSeverity) {
            severity = 9;
            priority = 'Critical';
        } else if (text.includes('fever') || text.includes('pain')) {
            severity = 6;
            priority = 'High';
        } else {
            severity = 3;
            priority = 'Low';
        }
        // ----------------------------------

        const newQuery = new Query({
            patientId,
            symptomsDescription,
            attachments,
            predictedSeverity: severity,
            priorityLevel: priority,
            aiSummary: `Patient reporting ${text.substring(0, 50)}... Predicted severity: ${severity}/10`,
            chatbotLog: [
                { sender: 'user', message: symptomsDescription }
            ]
        });

        const savedQuery = await newQuery.save();

        // Populate the query with patient details for the doctor dashboard
        const populatedQuery = await Query.findById(savedQuery._id)
            .populate('patientId', 'name age gender profilePhotoUrl');

        // Emit Real-time Event to Doctor Dashboards
        const io = req.app.get('io');
        if (io) {
            io.emit('new_query', populatedQuery);
        }

        res.status(201).json(savedQuery);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// @route   GET /api/queries/doctor/:doctorId
// @desc    Get pending queries for a specific doctor or all pending if admin
router.get('/doctor/:doctorId', async (req, res) => {
    try {
        // Mocking: finding queries related to this doctor or unassigned high priority
        const queries = await Query.find({ status: { $ne: 'Resolved' } })
            .populate('patientId', 'name age gender profilePhotoUrl')
            .sort({ predictedSeverity: -1, createdAt: -1 }); // Highest severity first

        res.json(queries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   GET /api/queries/patient/:patientId
// @desc    Get queries for a specific patient
router.get('/patient/:patientId', async (req, res) => {
    try {
        const queries = await Query.find({ patientId: req.params.patientId })
            .sort({ createdAt: -1 }); // Newest first

        res.json(queries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// @route   PUT /api/queries/:id
// @desc    Update query status (e.g. resolve it)
router.put('/:id', async (req, res) => {
    try {
        const query = await Query.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status, doctorNotes: req.body.doctorNotes || '' },
            { new: true }
        );
        res.json(query);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
