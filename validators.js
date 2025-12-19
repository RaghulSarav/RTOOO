// Business Rule Validators

// US11: Validate driver before vehicle registration
function validateDriverForVehicleRegistration(licenseNumber) {
    const drivers = JSON.parse(localStorage.getItem('drivers') || '[]');
    const vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');

    // Check if driver exists
    const driver = drivers.find(d => d.licenseNumber === licenseNumber);
    if (!driver) {
        return { valid: false, message: 'Driver not found in system' };
    }

    // Check if license is active
    if (driver.status !== 'active') {
        return { valid: false, message: 'Driver license is not active' };
    }

    // Check if license is expired
    if (isPastDate(driver.licenseExpiry)) {
        return { valid: false, message: 'Driver license has expired' };
    }

    // Check vehicle count (max 5)
    const driverVehicles = vehicles.filter(v => v.ownerLicense === licenseNumber);
    if (driverVehicles.length >= 5) {
        return { valid: false, message: 'Driver cannot have more than 5 registered vehicles' };
    }

    return { valid: true, driver };
}

// US12: Check if vehicle tax has expired (with grace period)
function checkTaxCompliance(vehicle) {
    if (!vehicle.taxExpiry) return { compliant: true };

    const today = new Date();
    const expiry = new Date(vehicle.taxExpiry);
    const gracePeriodEnd = new Date(expiry);
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 15);

    if (today > gracePeriodEnd) {
        return {
            compliant: false,
            daysOverdue: daysBetween(expiry, today),
            shouldMarkNonCompliant: true
        };
    }

    if (today > expiry) {
        return {
            compliant: false,
            daysOverdue: daysBetween(expiry, today),
            inGracePeriod: true
        };
    }

    return { compliant: true };
}

// US13: Apply late penalty for unpaid violations
function applyLatePenalty(violation) {
    const today = new Date();
    const dueDate = new Date(violation.dueDate);

    if (today <= dueDate) {
        return {
            originalFine: violation.fine,
            penaltyRate: 0,
            totalFine: violation.fine,
            daysOverdue: 0,
            escalateToCourtFlag: false
        };
    }

    // Calculate days overdue
    const daysOverdue = daysBetween(dueDate, today);

    // Apply 10% penalty for each 30-day period, max 3 penalties (30%)
    const penaltyPeriods = Math.min(Math.floor(daysOverdue / 30) + 1, 3);
    const penaltyRate = penaltyPeriods * 0.10;

    const totalFine = violation.fine * (1 + penaltyRate);

    // Check if case should escalate to court (90+ days)
    const escalateToCourtFlag = daysOverdue >= 90;

    return {
        originalFine: violation.fine,
        penaltyRate: penaltyRate * 100,
        totalFine,
        daysOverdue,
        escalateToCourtFlag
    };
}

// US14: Validate driver license before recording violation
function validateLicenseForViolation(licenseNumber) {
    const drivers = JSON.parse(localStorage.getItem('drivers') || '[]');
    const driver = drivers.find(d => d.licenseNumber === licenseNumber);

    if (!driver) {
        return { valid: false, message: 'Driver not found in system' };
    }

    // Check if license is expired
    if (isPastDate(driver.licenseExpiry)) {
        return { valid: false, message: 'Cannot record violation for expired license' };
    }

    // Check if license is suspended
    if (driver.status === 'suspended') {
        return { valid: false, message: 'Cannot record violation for suspended license' };
    }

    return { valid: true, driver };
}

// US16: Validate vehicle ownership before violation entry
function validateVehicleOwnership(licenseNumber, regNumber) {
    const vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');
    const vehicle = vehicles.find(v => v.regNumber === regNumber);

    if (!vehicle) {
        return { valid: false, message: 'Vehicle not found in system' };
    }

    if (vehicle.ownerLicense !== licenseNumber) {
        return { valid: false, message: 'Vehicle is not registered under this driver' };
    }

    // Check if ownership changed recently (within 24 hours)
    if (vehicle.lastOwnershipChange) {
        const changeDate = new Date(vehicle.lastOwnershipChange);
        const now = new Date();
        const hoursSinceChange = (now - changeDate) / (1000 * 60 * 60);

        if (hoursSinceChange < 24) {
            return {
                valid: false,
                message: 'Cannot record violation within 24 hours of ownership change'
            };
        }
    }

    return { valid: true, vehicle };
}

// US17: Check if license should be deactivated
function checkLicenseDeactivation(driver) {
    if (!isPastDate(driver.licenseExpiry)) {
        return { shouldDeactivate: false };
    }

    const expiry = new Date(driver.licenseExpiry);
    const gracePeriodEnd = new Date(expiry);
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + 15);

    const today = new Date();

    if (today > gracePeriodEnd) {
        return {
            shouldDeactivate: true,
            daysExpired: daysBetween(expiry, today)
        };
    }

    return {
        shouldDeactivate: false,
        inGracePeriod: true,
        daysExpired: daysBetween(expiry, today)
    };
}

// US18: Archive expired/deactivated license
function archiveLicense(driver) {
    const archives = JSON.parse(localStorage.getItem('archivedLicenses') || '[]');

    const archiveEntry = {
        ...driver,
        archivedDate: getCurrentDate(),
        archivedReason: isPastDate(driver.licenseExpiry) ? 'Expired' : 'Deactivated',
        originalStatus: driver.status
    };

    archives.push(archiveEntry);
    localStorage.setItem('archivedLicenses', JSON.stringify(archives));

    return archiveEntry;
}

// US19: Check officer authorization for action
function checkOfficerAuthorization(officerRole, action, amount = 0) {
    const permissions = {
        clerk: {
            dataEntry: true,
            approvals: false,
            maxApprovalAmount: 0
        },
        inspector: {
            dataEntry: true,
            approvals: true,
            maxApprovalAmount: 10000
        },
        superintendent: {
            dataEntry: true,
            approvals: true,
            maxApprovalAmount: Infinity
        }
    };

    const role = permissions[officerRole];
    if (!role) {
        return { authorized: false, message: 'Invalid officer role' };
    }

    if (action === 'dataEntry' && role.dataEntry) {
        return { authorized: true };
    }

    if (action === 'approval') {
        if (!role.approvals) {
            return { authorized: false, message: 'Role not authorized for approvals' };
        }

        if (amount > role.maxApprovalAmount) {
            return {
                authorized: false,
                message: `Amount exceeds authorization limit of ₹${role.maxApprovalAmount}`
            };
        }

        return { authorized: true };
    }

    return { authorized: false, message: 'Unknown action' };
}

// Validate driver age (must be 18+)
function validateDriverAge(dob) {
    const age = calculateAge(dob);
    if (age < 18) {
        return { valid: false, message: 'Driver must be at least 18 years old' };
    }
    return { valid: true, age };
}

// Validate license expiry (must be at least 1 year from issue)
function validateLicenseExpiry(issueDate, expiryDate) {
    const issue = new Date(issueDate);
    const expiry = new Date(expiryDate);

    const daysDiff = daysBetween(issue, expiry);

    if (daysDiff < 365) {
        return {
            valid: false,
            message: 'License expiry must be at least 1 year from issue date'
        };
    }

    return { valid: true };
}

// Validate unique license number
function validateUniqueLicense(licenseNumber, excludeId = null) {
    const drivers = JSON.parse(localStorage.getItem('drivers') || '[]');
    const existing = drivers.find(d =>
        d.licenseNumber === licenseNumber && d.id !== excludeId
    );

    if (existing) {
        return { valid: false, message: 'License number already exists in system' };
    }

    return { valid: true };
}

// Validate unique registration number
function validateUniqueRegistration(regNumber, excludeId = null) {
    const vehicles = JSON.parse(localStorage.getItem('vehicles') || '[]');
    const existing = vehicles.find(v =>
        v.regNumber === regNumber && v.id !== excludeId
    );

    if (existing) {
        return { valid: false, message: 'Registration number already exists in system' };
    }

    return { valid: true };
}

// Check if driver is high risk (3+ violations)
function isHighRiskDriver(licenseNumber) {
    const violations = JSON.parse(localStorage.getItem('violations') || '[]');
    const driverViolations = violations.filter(v => v.driverLicense === licenseNumber);

    return driverViolations.length >= 3;
}

// Validate phone number (must be 10 digits)
function validatePhoneNumber(phone) {
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
        return { valid: false, message: 'Phone number must be exactly 10 digits' };
    }
    return { valid: true };
}

// Validate password (alphanumeric and min length)
function validatePassword(password) {
    if (password.length < 4) {
        return { valid: false, message: 'Password must be at least 4 characters' };
    }

    // Check for alphanumeric
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);

    if (!hasLetter || !hasNumber) {
        return { valid: false, message: 'Password must contain both letters and numbers' };
    }

    return { valid: true };
}

// Check if vehicle has too many violations (>3 in past year)
function hasExcessiveViolations(regNumber) {
    const violations = JSON.parse(localStorage.getItem('violations') || '[]');
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const recentViolations = violations.filter(v => {
        if (v.vehicleReg !== regNumber) return false;
        const violationDate = new Date(v.date);
        return violationDate >= oneYearAgo;
    });

    return recentViolations.length > 3;
}

// Check if all violations are cleared for vehicle
function areAllViolationsCleared(regNumber) {
    const violations = JSON.parse(localStorage.getItem('violations') || '[]');
    const vehicleViolations = violations.filter(v => v.vehicleReg === regNumber);
    const unpaidViolations = vehicleViolations.filter(v => v.status !== 'paid');

    return unpaidViolations.length === 0;
}
