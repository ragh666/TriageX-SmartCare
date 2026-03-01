const mongoose = require('mongoose');
const Doctor = require('./server/models/Doctor');
const Patient = require('./server/models/Patient');
const Query = require('./server/models/Query');

async function seedQueries() {
    await mongoose.connect('mongodb://localhost:27017/triagex');
    console.log("Connected to DB.");

    try {
        const doc = await Doctor.findOne();
        const pt = await Patient.findOne();

        if (pt) {
            // Give patient a Responded query to trigger confetti gamification later
            await Query.create({
                patientId: pt._id,
                symptomsDescription: "I have had a mild headache for 2 days.",
                aiSummary: "Predicted severity: 2/10. Probable tension headache.",
                predictedSeverity: 2,
                priorityLevel: "Low",
                status: "Resolved",
                doctorId: doc ? doc._id : null
            });

            // Create some pending ones for the doctor dashboard
            await Query.create({
                patientId: pt._id,
                symptomsDescription: "Severe crushing chest pain radiating to the jaw.",
                aiSummary: "Predicted high probability of critical cardiac event.",
                predictedSeverity: 9,
                priorityLevel: "Critical",
                status: "Pending"
            });

            await Query.create({
                patientId: pt._id,
                symptomsDescription: "Fever of 103F that won't go down with Tylenol.",
                aiSummary: "High fever unresponsive to OTC meds.",
                predictedSeverity: 7,
                priorityLevel: "High",
                status: "Pending"
            });

            console.log("Mock queries seeded successfully.");
        } else {
            console.log("No patient found to seed queries against. Please login as a patient first.");
        }
    } catch (err) {
        console.error("Seeding Error:", err);
    }

    process.exit();
}

seedQueries();
