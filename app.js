// Main Application Logic

let currentUser = null;
let currentRole = null;

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme
    initializeTheme();

    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    const savedRole = localStorage.getItem('currentRole');

    if (savedUser && savedRole) {
        currentUser = JSON.parse(savedUser);
        currentRole = savedRole;
        showDashboard(currentRole);
    } else {
        showLoginPage();
    }

    // Setup login form
    setupLoginForm();

    // Setup modal close handlers
    setupModals();

    // Setup theme toggle
    setupThemeToggle();
});

// Show login page
function showLoginPage() {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById('login-page').classList.add('active');
}

// Setup login form
function setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const resetPasswordLink = document.getElementById('reset-password-link');

    // Handle reset password link
    if (resetPasswordLink) {
        resetPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('reset-password-modal');
        });
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const role = document.getElementById('role-select').value;
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        // Validate inputs
        if (!role) {
            showLoginError('Please select a role');
            return;
        }

        if (!username || !password) {
            showLoginError('Please enter username and password');
            return;
        }

        // Authenticate user
        const authenticated = authenticateUser(role, username, password);

        if (authenticated.success) {
            currentUser = authenticated.user;
            currentRole = role;

            // Save to localStorage
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            localStorage.setItem('currentRole', currentRole);

            // Clear form
            loginForm.reset();
            loginError.classList.remove('show');

            // Show dashboard
            showDashboard(role);
            showToast(`Welcome, ${currentUser.name}!`, 'success');
        } else {
            showLoginError(authenticated.message);
        }
    });
}

// Authenticate user
function authenticateUser(role, username, password) {
    if (role === 'driver') {
        // Check in drivers
        const drivers = JSON.parse(localStorage.getItem('drivers') || '[]');
        const driver = drivers.find(d => d.licenseNumber === username);

        if (driver) {
            // Check if driver has a custom password, otherwise use DOB
            const correctPassword = driver.password || driver.dob;
            if (correctPassword === password) {
                return {
                    success: true,
                    user: {
                        id: driver.id,
                        name: driver.name,
                        licenseNumber: driver.licenseNumber
                    }
                };
            }
        }
    } else {
        // Check in officers
        const officers = JSON.parse(localStorage.getItem('officers') || '[]');
        const officer = officers.find(o =>
            o.role === role &&
            o.licenseNumber === username &&
            o.password === password
        );

        if (officer) {
            return {
                success: true,
                user: {
                    id: officer.id,
                    name: officer.name,
                    licenseNumber: officer.licenseNumber,
                    role: officer.role
                }
            };
        }
    }

    return { success: false, message: 'Invalid credentials' };
}

// Show login error
function showLoginError(message) {
    const loginError = document.getElementById('login-error');
    loginError.textContent = message;
    loginError.classList.add('show');
}

// Show dashboard based on role
function showDashboard(role) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));

    // Show appropriate dashboard
    const dashboardId = `${role}-dashboard`;
    const dashboard = document.getElementById(dashboardId);

    if (dashboard) {
        dashboard.classList.add('active');

        // Update user name in navbar
        const userNameElement = document.getElementById(`${role}-user-name`);
        if (userNameElement) {
            userNameElement.textContent = currentUser.name;
        }

        // Initialize dashboard based on role
        switch (role) {
            case 'clerk':
                initializeClerkDashboard();
                break;
            case 'inspector':
                initializeInspectorDashboard();
                break;
            case 'driver':
                initializeDriverDashboard();
                break;
            case 'superintendent':
                initializeSuperintendentDashboard();
                break;
        }
    }
}

// Setup logout handlers
function setupLogoutHandler(role) {
    const logoutBtn = document.getElementById(`${role}-logout`);
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            logout();
        });
    }
}

// Logout
function logout() {
    currentUser = null;
    currentRole = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentRole');
    showLoginPage();
    showToast('Logged out successfully', 'success');
}

// Setup all logout handlers
['clerk', 'inspector', 'driver', 'superintendent'].forEach(role => {
    setupLogoutHandler(role);
});

// Modal Management
function setupModals() {
    // Get all modals
    const modals = document.querySelectorAll('.modal');

    modals.forEach(modal => {
        // Close button
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                closeModal(modal.id);
            });
        }

        // Cancel buttons
        const cancelBtns = modal.querySelectorAll('.cancel-btn');
        cancelBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                closeModal(modal.id);
            });
        });

        // Click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// Open modal
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');

        // Reset form if exists
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
        }

        // Clear content divs
        const contentDivs = modal.querySelectorAll('[id$="-content"]');
        contentDivs.forEach(div => {
            div.innerHTML = '';
        });
    }
}

// Get all data functions
function getAllDrivers() {
    return JSON.parse(localStorage.getItem('drivers') || '[]');
}

function getAllVehicles() {
    return JSON.parse(localStorage.getItem('vehicles') || '[]');
}

function getAllViolations() {
    return JSON.parse(localStorage.getItem('violations') || '[]');
}

function getAllViolationTypes() {
    return JSON.parse(localStorage.getItem('violationTypes') || '[]');
}

function getAllOfficers() {
    return JSON.parse(localStorage.getItem('officers') || '[]');
}

// Save data functions
function saveDrivers(drivers) {
    localStorage.setItem('drivers', JSON.stringify(drivers));
}

function saveVehicles(vehicles) {
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
}

function saveViolations(violations) {
    localStorage.setItem('violations', JSON.stringify(violations));
}

function getAllNotifications() {
    return JSON.parse(localStorage.getItem('notifications') || '[]');
}

function saveNotifications(notifications) {
    localStorage.setItem('notifications', JSON.stringify(notifications));
}

function sendNotification(notification) {
    const notifications = getAllNotifications();
    notifications.push({
        id: generateId(),
        date: getCurrentDate(),
        read: false,
        ...notification
    });
    saveNotifications(notifications);
}

// Get driver by license
function getDriverByLicense(licenseNumber) {
    const drivers = getAllDrivers();
    return drivers.find(d => d.licenseNumber === licenseNumber);
}

// Get vehicle by registration
function getVehicleByReg(regNumber) {
    const vehicles = getAllVehicles();
    return vehicles.find(v => v.regNumber === regNumber);
}

// Get driver's vehicles
function getDriverVehicles(licenseNumber) {
    const vehicles = getAllVehicles();
    return vehicles.filter(v => v.ownerLicense === licenseNumber);
}

// Get driver's violations
function getDriverViolations(licenseNumber) {
    const violations = getAllViolations();
    return violations.filter(v => v.driverLicense === licenseNumber);
}

// Get vehicle's violations
function getVehicleViolations(regNumber) {
    const violations = getAllViolations();
    return violations.filter(v => v.vehicleReg === regNumber);
}

// Update driver
function updateDriver(driverId, updates) {
    const drivers = getAllDrivers();
    const index = drivers.findIndex(d => d.id === driverId);

    if (index !== -1) {
        drivers[index] = { ...drivers[index], ...updates };
        saveDrivers(drivers);
        return true;
    }

    return false;
}

// Update vehicle
function updateVehicle(vehicleId, updates) {
    const vehicles = getAllVehicles();
    const index = vehicles.findIndex(v => v.id === vehicleId);

    if (index !== -1) {
        vehicles[index] = { ...vehicles[index], ...updates };
        saveVehicles(vehicles);
        return true;
    }

    return false;
}

// Update violation
function updateViolation(violationId, updates) {
    const violations = getAllViolations();
    const index = violations.findIndex(v => v.id === violationId);

    if (index !== -1) {
        violations[index] = { ...violations[index], ...updates };
        saveViolations(violations);
        return true;
    }

    return false;
}

// Setup password reset form
document.addEventListener('DOMContentLoaded', () => {
    const resetPasswordForm = document.getElementById('reset-password-form');
    const resetError = document.getElementById('reset-error');

    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const role = document.getElementById('reset-role-select').value;
            const license = document.getElementById('reset-license').value.trim();
            const dob = document.getElementById('reset-dob').value;
            const newPassword = document.getElementById('reset-new-password').value;
            const confirmPassword = document.getElementById('reset-confirm-password').value;

            // Clear previous error
            resetError.classList.remove('show');

            // Validate inputs
            if (!role || !license || !dob || !newPassword || !confirmPassword) {
                showResetError('Please fill in all fields');
                return;
            }

            if (newPassword !== confirmPassword) {
                showResetError('Passwords do not match');
                return;
            }

            // Validate password complexity
            const passwordValidation = validatePassword(newPassword);
            if (!passwordValidation.valid) {
                showResetError(passwordValidation.message);
                return;
            }

            // Verify user and reset password
            let resetSuccess = false;

            if (role === 'driver') {
                const drivers = JSON.parse(localStorage.getItem('drivers') || '[]');
                const driverIndex = drivers.findIndex(d =>
                    d.licenseNumber === license && d.dob === dob
                );

                if (driverIndex !== -1) {
                    drivers[driverIndex].password = newPassword;
                    localStorage.setItem('drivers', JSON.stringify(drivers));
                    resetSuccess = true;
                }
            } else {
                const officers = JSON.parse(localStorage.getItem('officers') || '[]');
                const officerIndex = officers.findIndex(o =>
                    o.role === role &&
                    o.licenseNumber === license &&
                    o.password === dob
                );

                if (officerIndex !== -1) {
                    officers[officerIndex].password = newPassword;
                    localStorage.setItem('officers', JSON.stringify(officers));
                    resetSuccess = true;
                }
            }

            if (resetSuccess) {
                showToast('Password reset successfully! Please login with your new password.', 'success');
                closeModal('reset-password-modal');
                resetPasswordForm.reset();
            } else {
                showResetError('Invalid credentials. Please verify your license number and date of birth.');
            }
        });
    }
});

// Show reset error
function showResetError(message) {
    const resetError = document.getElementById('reset-error');
    if (resetError) {
        resetError.textContent = message;
        resetError.classList.add('show');
    }
}

// Theme Management Functions

// Initialize theme on page load
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }
    updateThemeIcon();
}

// Setup theme toggle button
function setupThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// Toggle between dark and light theme
function toggleTheme() {
    const isLight = document.body.classList.toggle('light-theme');
    const theme = isLight ? 'light' : 'dark';

    // Save preference to localStorage
    localStorage.setItem('theme', theme);

    // Update icon
    updateThemeIcon();

    // Show toast notification
    showToast(`Switched to ${theme} mode`, 'success');
}

// Update theme icon based on current theme
function updateThemeIcon() {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        const isLight = document.body.classList.contains('light-theme');
        themeIcon.textContent = isLight ? '☀️' : '🌙';
    }
}
