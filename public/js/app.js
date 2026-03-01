// TriageX Application Logic

document.addEventListener('DOMContentLoaded', () => {
    // Basic elements
    const patientLoginBtn = document.getElementById('btn-login-patient');
    const doctorPortalBtn = document.getElementById('btn-login-doctor');
    const bookApptBtns = document.querySelectorAll('.btn-primary');
    const submitQueryBtns = document.querySelectorAll('.btn-secondary');

    // Button interactions
    if (patientLoginBtn) {
        patientLoginBtn.addEventListener('click', () => {
            // Updated to route to auth screen instead of dashboard directly
            window.location.href = 'patient-login.html';
        });
    }

    if (doctorPortalBtn) {
        doctorPortalBtn.addEventListener('click', () => {
            // Mocking successful face-scan/login for demonstration
            window.location.href = 'doctor-login.html';
        });
    }

    // Convert Nodelist to array and bind
    Array.from(bookApptBtns).forEach(btn => {
        if (btn.id !== 'btn-login-doctor') {
            btn.addEventListener('click', () => {
                alert('Opening Appointment Booking Modal...');
            });
        }
    });

    Array.from(submitQueryBtns).forEach(btn => {
        btn.addEventListener('click', () => {
            alert('Opening AI Triage Chat Interface...');
        });
    });

    // Mock functionality to show responsiveness
    console.log("TriageX loaded successfully.");
});
