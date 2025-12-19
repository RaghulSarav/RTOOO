// Clerk Role Functionalities
// US01: Register New Driver
// US02: Register New Vehicle

function initializeClerkDashboard() {
    updateClerkStats();
    setupClerkActions();
}

function updateClerkStats() {
    const drivers = getAllDrivers();
    const vehicles = getAllVehicles();

    // Update stats
    document.getElementById('clerk-total-drivers').textContent = drivers.length;
    document.getElementById('clerk-total-vehicles').textContent = vehicles.length;

    // Pending registrations (vehicles registered in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentVehicles = vehicles.filter(v => {
        const regDate = new Date(v.registeredDate);
        return regDate >= sevenDaysAgo;
    });

    document.getElementById('clerk-pending-registrations').textContent = recentVehicles.length;
}

function setupClerkActions() {
    // Register Driver
    const registerDriverCard = document.getElementById('register-driver-card');
    if (registerDriverCard) {
        const btn = registerDriverCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('register-driver-modal');
        });
    }

    // Register Vehicle
    const registerVehicleCard = document.getElementById('register-vehicle-card');
    if (registerVehicleCard) {
        const btn = registerVehicleCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('register-vehicle-modal');
        });
    }

    // Setup forms
    setupRegisterDriverForm();
    setupRegisterVehicleForm();
}

// US01: Register New Driver
function setupRegisterDriverForm() {
    const form = document.getElementById('register-driver-form');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            name: document.getElementById('driver-name').value.trim(),
            dob: document.getElementById('driver-dob').value,
            licenseNumber: document.getElementById('driver-license').value.trim(),
            licenseIssue: document.getElementById('driver-license-issue').value,
            licenseExpiry: document.getElementById('driver-license-expiry').value,
            address: document.getElementById('driver-address').value.trim(),
            phone: document.getElementById('driver-phone').value.trim()
        };

        // Validate age (must be 18+)
        const ageValidation = validateDriverAge(formData.dob);
        if (!ageValidation.valid) {
            showToast(ageValidation.message, 'error');
            return;
        }

        // Validate unique license number
        const uniqueValidation = validateUniqueLicense(formData.licenseNumber);
        if (!uniqueValidation.valid) {
            showToast(uniqueValidation.message, 'error');
            return;
        }

        // Validate license expiry (must be at least 1 year from issue)
        const expiryValidation = validateLicenseExpiry(formData.licenseIssue, formData.licenseExpiry);
        if (!expiryValidation.valid) {
            showToast(expiryValidation.message, 'error');
            return;
        }

        // Validate phone number
        const phoneValidation = validatePhoneNumber(formData.phone);
        if (!phoneValidation.valid) {
            showToast(phoneValidation.message, 'error');
            return;
        }

        // Create driver object
        const newDriver = {
            id: generateId(),
            ...formData,
            status: 'active',
            registeredDate: getCurrentDate()
        };

        // Save driver
        const drivers = getAllDrivers();
        drivers.push(newDriver);
        saveDrivers(drivers);

        // IMPORTANT: Create login credentials for the driver
        // Username: License Number, Password: DOB
        // This is already handled by the authentication system
        // The driver can now log in with their license number and DOB

        showToast(`Driver registered successfully! Login credentials created.`, 'success');
        closeModal('register-driver-modal');
        updateClerkStats();

        // Show credentials info
        setTimeout(() => {
            showToast(`Driver can login with License: ${formData.licenseNumber}, Password: ${formData.dob}`, 'info');
        }, 1500);
    });
}

// US02: Register New Vehicle
function setupRegisterVehicleForm() {
    const form = document.getElementById('register-vehicle-form');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = {
            ownerLicense: document.getElementById('vehicle-owner-license').value.trim(),
            regNumber: document.getElementById('vehicle-reg-number').value.trim().toUpperCase(),
            make: document.getElementById('vehicle-make').value.trim(),
            model: document.getElementById('vehicle-model').value.trim(),
            year: parseInt(document.getElementById('vehicle-year').value),
            type: document.getElementById('vehicle-type').value
        };

        // US11: Validate driver before registration
        const driverValidation = validateDriverForVehicleRegistration(formData.ownerLicense);
        if (!driverValidation.valid) {
            showToast(driverValidation.message, 'error');
            return;
        }

        // Validate registration number format
        if (!validateRegistrationFormat(formData.regNumber)) {
            showToast('Invalid registration format. Use format: KA-01-AB-1234', 'error');
            return;
        }

        // Validate unique registration number
        const uniqueValidation = validateUniqueRegistration(formData.regNumber);
        if (!uniqueValidation.valid) {
            showToast(uniqueValidation.message, 'error');
            return;
        }

        // Calculate initial tax (based on vehicle type)
        const taxAmount = formData.type === 'commercial' ? 10000 : 5000;

        // Create vehicle object
        const newVehicle = {
            id: generateId(),
            ...formData,
            status: 'active',
            registeredDate: getCurrentDate(),
            taxPaid: taxAmount,
            taxExpiry: addYears(getCurrentDate(), 1),
            lastInspection: getCurrentDate(),
            lastOwnershipChange: getCurrentDate()
        };

        // Save vehicle
        const vehicles = getAllVehicles();
        vehicles.push(newVehicle);
        saveVehicles(vehicles);

        showToast('Vehicle registered successfully!', 'success');
        closeModal('register-vehicle-modal');
        updateClerkStats();
    });
}
