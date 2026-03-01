require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const connectDB = require('./server/config/db');

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io); // Exclude to req.app.get('io')

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Define Routes
const patientRoutes = require('./server/routes/patientRoutes');
const appointmentRoutes = require('./server/routes/appointmentRoutes');
const queryRoutes = require('./server/routes/queryRoutes');
const doctorRoutes = require('./server/routes/doctorRoutes');

app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/doctors', doctorRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'TriageX API is running successfully with DB.' });
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
