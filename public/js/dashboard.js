document.addEventListener('DOMContentLoaded', () => {
    // Sync User Profile Data
    const patientName = localStorage.getItem('patientName') || 'Patient';

    const headerName = document.getElementById('header-name');
    const headerAvatar = document.getElementById('header-avatar');
    const welcomeGreeting = document.getElementById('welcome-greeting');
    const apptCountSpan = document.getElementById('appt-count');

    if (headerName) headerName.innerText = patientName;
    if (headerAvatar) {
        let initials = patientName.split(' ').map(n => n[0]).join('').substring(0, 2);
        if (!initials) initials = 'U';
        headerAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=4F46E5&color=fff`;
    }
    if (welcomeGreeting) welcomeGreeting.innerText = `Hello, ${patientName.split(' ')[0]}! 👋`;

    // Nav Items Interaction (Visual highlighting logic only)
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            // No preventDefault here anymore so MPA links work properly.
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Sign Out Simulation
    const signOutBtn = document.querySelector('.sidebar-footer .btn');
    if (signOutBtn) {
        signOutBtn.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
    }

    // Dynamic queue simulation for visual proof
    const queueStrong = document.querySelectorAll('.live-queue strong');
    if (queueStrong.length > 0) {
        setInterval(() => {
            // Flashing effect to indicate live socket.io updates
            queueStrong.forEach(el => {
                el.style.opacity = '0.5';
                setTimeout(() => el.style.opacity = '1', 500);
            });
        }, 3000);
    }
    // Fetch Patient Details for Dashboard Vitals
    const loadMedicalDetails = async () => {
        const patientId = localStorage.getItem('mongoPatientId') || '69a32877fa2acfa21a5401bc';
        try {
            const res = await fetch(`/api/patients/${patientId}`);
            if (res.ok) {
                const data = await res.json();

                // Map elements
                const elBloodGroup = document.getElementById('val-bloodGroup');
                const elBP = document.getElementById('val-bp');
                const elHW = document.getElementById('val-hw');
                const elSugar = document.getElementById('val-sugar');
                const elAllergies = document.getElementById('val-allergies');
                const elChronic = document.getElementById('val-chronic');
                const elMeds = document.getElementById('val-meds');

                if (elBloodGroup) elBloodGroup.innerText = data.bloodGroup || '--';
                if (elBP) elBP.innerText = data.bloodPressure || '--';
                if (elHW) elHW.innerText = (data.height && data.weight) ? `${data.height}cm / ${data.weight}kg` : '--';
                if (elSugar) elSugar.innerText = data.sugarLevel || '--';

                if (elAllergies) {
                    elAllergies.innerText = (data.allergies && data.allergies.length > 0) ? data.allergies.join(', ') : 'None reported';
                }

                if (elChronic) {
                    const chronicArr = [
                        ...(data.chronicConditions || []),
                        ...(data.geneticIssues || [])
                    ].filter(Boolean);
                    elChronic.innerText = chronicArr.length > 0 ? chronicArr.join(', ') : 'None reported';
                }

                if (elMeds) {
                    elMeds.innerText = (data.currentMedications && data.currentMedications.length > 0) ? data.currentMedications.join(', ') : 'None';
                }
            }
        } catch (e) {
            console.error("Failed fetching medical details", e);
        }
    };

    // Fetch Live Patient Queries from DB
    const loadPatientQueries = async () => {
        const patientId = localStorage.getItem('mongoPatientId') || '69a32877fa2acfa21a5401bc'; // Fallback for demo
        const queryList = document.querySelector('.query-list');

        if (queryList) {
            try {
                const res = await fetch(`/api/queries/patient/${patientId}`);
                if (res.ok) {
                    const queries = await res.json();
                    if (queries.length > 0) {
                        queryList.innerHTML = '';
                        queries.forEach(q => {
                            const isHigh = q.priorityLevel === 'Critical' || q.priorityLevel === 'High';
                            const badge = isHigh ? '<div class="query-status indicator-high">🔴 High Priority</div>' :
                                (q.status === 'Resolved' ? '<div class="query-status indicator-responded">🟢 Resolved</div>' : '<div class="query-status indicator-pending">🟡 Pending</div>');

                            const created = new Date(q.createdAt);
                            const mins = Math.round((new Date() - created) / 60000);
                            const timeStr = mins < 60 ? `${mins} mins ago` : `${Math.round(mins / 60)} hours ago`;

                            let gamificationHint = '';
                            if (q.status === 'Resolved' && !localStorage.getItem(`confetti_${q._id}`)) {
                                // Trigger confetti just once per resolved query
                                setTimeout(() => {
                                    triggerFlowerShower();
                                    localStorage.setItem(`confetti_${q._id}`, 'true');
                                }, 1000);
                            } else if (q.status !== 'Resolved' && mins > 120) {
                                gamificationHint = '<div style="margin-top:0.5rem; font-size:0.8rem; color:var(--warning);">😔 The doctor didnt respond you. We are expediting this for you.</div>';
                            }

                            const div = document.createElement('div');
                            div.className = 'query-item';
                            div.innerHTML = `
                                ${badge}
                                <div class="query-content">
                                    <h4 style="text-transform: capitalize;">Symptoms Reported</h4>
                                    <p>Submitted ${timeStr} • ${q.predictedSeverity}/10 Severity</p>
                                    ${gamificationHint}
                                </div>
                                <button class="btn btn-outline btn-sm" onclick="alert('Query Status: ${q.status}. Estimated Response: < 2 Hours')">View Status</button>
                            `;
                            queryList.appendChild(div);
                        });
                    }
                }
            } catch (e) {
                console.error("Failed fetching patient queries", e);
            }
        }
    };

    // Fetch Live Patient Appointments from DB
    const loadPatientAppointments = async () => {
        const patientId = localStorage.getItem('mongoPatientId') || '69a32877fa2acfa21a5401bc';
        const dashboardGrid = document.querySelector('.dashboard-grid');

        // Find the appointments container
        const apptContainer = Array.from(document.querySelectorAll('.card')).find(c => c.querySelector('h3') && c.querySelector('h3').innerText.includes('Upcoming Appointments'));

        if (apptContainer) {
            try {
                const res = await fetch(`/api/appointments/patient/${patientId}`);
                const appts = await res.json();

                if (apptCountSpan) apptCountSpan.innerText = appts ? appts.length : 0;

                if (appts && appts.length > 0) {
                    // Start fresh
                    apptContainer.innerHTML = '<h3>Upcoming Appointments</h3>';

                    appts.forEach(appt => {
                        const doctorName = appt.doctorId ? appt.doctorId.name : 'Unassigned Doctor';
                        const spec = appt.doctorId ? appt.doctorId.specialization : 'Specialist';
                        const isTelehealth = appt.consultationType === 'telehealth';

                        const div = document.createElement('div');
                        div.className = 'appointment-card';
                        div.style.marginBottom = '1rem';
                        div.innerHTML = `
                            <div class="appt-header">
                                <span class="appt-type ${isTelehealth ? 'telehealth' : ''}">${isTelehealth ? 'Telehealth' : 'In-Person'}</span>
                                <span class="appt-time">${appt.appointmentDate} at ${appt.startTime}</span>
                            </div>
                            <div class="appt-doctor">
                                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(doctorName)}&background=10B981&color=fff" alt="Doctor" class="avatar-sm">
                                <div>
                                    <h4>${doctorName}</h4>
                                    <p>${spec}</p>
                                </div>
                            </div>
                            <div class="live-queue">
                                <div class="queue-info">
                                    <span>Your position:</span>
                                    <strong>#${appt.queuePosition || 1}</strong>
                                </div>
                                <div class="queue-info">
                                    <span>Est. Wait:</span>
                                    <strong>~${appt.estimatedWaitTime || 5} mins</strong>
                                </div>
                            </div>
                            <div class="appt-actions">
                                <button class="btn btn-primary full-width" ${!isTelehealth ? 'disabled' : ''} onclick="${isTelehealth ? `window.location.href='ringing.html?dr=${encodeURIComponent(doctorName)}'` : ''}">${isTelehealth ? 'Join Call' : 'Get Directions'}</button>
                                <button class="btn btn-outline full-width mt-2">Reschedule</button>
                            </div>
                        `;
                        apptContainer.appendChild(div);
                    });
                }
            } catch (e) {
                console.error("Failed fetching patient appointments", e);
            }
        }
    };

    loadMedicalDetails();
    loadPatientQueries();
    loadPatientAppointments();
});

// Gamification: Flower Shower Confetti
window.triggerFlowerShower = function () {
    const overlay = document.getElementById('gamification-overlay');
    const card = document.getElementById('gamification-card');

    if (overlay) {
        overlay.style.display = 'flex';
        // Small delay to allow display:flex to apply before transition
        setTimeout(() => {
            overlay.style.opacity = '1';
            if (card) card.style.transform = 'scale(1)';
        }, 50);
    }

    if (window.confetti) {
        var duration = 3 * 1000;
        var end = Date.now() + duration;

        (function frame() {
            // launch a few confetti from the left edge
            confetti({
                particleCount: 7,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#4F46E5', '#10B981', '#F59E0B']
            });
            // and launch a few from the right edge
            confetti({
                particleCount: 7,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#4F46E5', '#10B981', '#F59E0B']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }
};
