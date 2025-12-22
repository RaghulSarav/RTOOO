// Inspector Role Functionalities
// US03: Record Traffic Violation
// US06: View Driver Details
// US07: View Vehicle Details
// US08: List Expired Licenses
// US09: List Vehicles with Unpaid Tax

function initializeInspectorDashboard() {
    updateInspectorStats();
    setupInspectorActions();
}

function updateInspectorStats() {
    const violations = getAllViolations();
    const drivers = getAllDrivers();
    const vehicles = getAllVehicles();

    // Total violations
    document.getElementById('inspector-total-violations').textContent = violations.length;

    // Expired licenses
    const expiredLicenses = drivers.filter(d => isPastDate(d.licenseExpiry));
    document.getElementById('inspector-expired-licenses').textContent = expiredLicenses.length;

    // Unpaid tax vehicles
    const unpaidTaxVehicles = vehicles.filter(v => {
        const compliance = checkTaxCompliance(v);
        return !compliance.compliant;
    });
    document.getElementById('inspector-unpaid-tax').textContent = unpaidTaxVehicles.length;

    // Compliance rate
    const compliantVehicles = vehicles.filter(v => {
        const compliance = checkTaxCompliance(v);
        const hasUnpaidViolations = getVehicleViolations(v.regNumber).some(vio => vio.status !== 'paid');
        return compliance.compliant && !hasUnpaidViolations;
    });
    const complianceRate = vehicles.length > 0 ? Math.round((compliantVehicles.length / vehicles.length) * 100) : 0;
    document.getElementById('inspector-compliance-rate').textContent = complianceRate + '%';
}

function setupInspectorActions() {
    // Record Violation
    const recordViolationCard = document.getElementById('record-violation-card');
    if (recordViolationCard) {
        const btn = recordViolationCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('record-violation-modal');
            populateViolationTypes();
        });
    }

    // View Driver
    const viewDriverCard = document.getElementById('view-driver-card');
    if (viewDriverCard) {
        const btn = viewDriverCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('view-driver-modal');
        });
    }

    // View Vehicle
    const viewVehicleCard = document.getElementById('view-vehicle-card');
    if (viewVehicleCard) {
        const btn = viewVehicleCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('view-vehicle-modal');
        });
    }

    // Expired Licenses
    const expiredLicensesCard = document.getElementById('expired-licenses-card');
    if (expiredLicensesCard) {
        const btn = expiredLicensesCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('expired-licenses-modal');
            showExpiredLicenses();
        });
    }

    // Unpaid Tax
    const unpaidTaxCard = document.getElementById('unpaid-tax-card');
    if (unpaidTaxCard) {
        const btn = unpaidTaxCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('unpaid-tax-modal');
            showUnpaidTaxVehicles();
        });
    }

    // Setup forms
    setupRecordViolationForm();
    setupViewDriverSearch();
    setupViewVehicleSearch();
}

// Populate violation types dropdown
function populateViolationTypes() {
    const select = document.getElementById('violation-type');
    const types = getAllViolationTypes();

    select.innerHTML = '<option value="">Select violation type...</option>';

    types.forEach(type => {
        const option = document.createElement('option');
        option.value = type.id;
        option.textContent = `${type.name} - ${formatCurrency(type.fine)}`;
        option.dataset.fine = type.fine;
        option.dataset.name = type.name;
        select.appendChild(option);
    });
}

// US03: Record Traffic Violation
function setupRecordViolationForm() {
    const form = document.getElementById('record-violation-form');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const driverLicense = document.getElementById('violation-driver-license').value.trim();
        const vehicleReg = document.getElementById('violation-vehicle-reg').value.trim().toUpperCase();
        const violationType = document.getElementById('violation-type');
        const selectedOption = violationType.options[violationType.selectedIndex];

        const formData = {
            driverLicense,
            vehicleReg,
            type: violationType.value,
            typeName: selectedOption.dataset.name,
            fine: parseFloat(selectedOption.dataset.fine),
            date: document.getElementById('violation-date').value,
            location: document.getElementById('violation-location').value.trim(),
            notes: document.getElementById('violation-notes').value.trim()
        };

        // US14: Validate driver license
        const licenseValidation = validateLicenseForViolation(formData.driverLicense);
        if (!licenseValidation.valid) {
            showToast(licenseValidation.message, 'error');
            return;
        }

        // US16: Validate vehicle ownership
        const ownershipValidation = validateVehicleOwnership(formData.driverLicense, formData.vehicleReg);
        if (!ownershipValidation.valid) {
            showToast(ownershipValidation.message, 'error');
            return;
        }

        // Create violation object
        const newViolation = {
            id: generateId(),
            ...formData,
            status: 'unpaid',
            dueDate: addMonths(formData.date, 1),
            recordedBy: currentUser.licenseNumber,
            recordedDate: getCurrentDate()
        };

        // Save violation
        const violations = getAllViolations();
        violations.push(newViolation);
        saveViolations(violations);

        showToast('Violation recorded successfully!', 'success');
        closeModal('record-violation-modal');
        updateInspectorStats();
    });
}

// US06: View Driver Details
function setupViewDriverSearch() {
    const searchBtn = document.getElementById('search-driver-btn');
    const searchInput = document.getElementById('search-driver-license');

    searchBtn.addEventListener('click', () => {
        const licenseNumber = searchInput.value.trim();

        if (!licenseNumber) {
            showToast('Please enter a license number', 'error');
            return;
        }

        const driver = getDriverByLicense(licenseNumber);

        if (!driver) {
            showToast('Driver not found', 'error');
            return;
        }

        displayDriverDetails(driver);
    });

    // Allow Enter key
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });
}

function displayDriverDetails(driver) {
    const contentDiv = document.getElementById('driver-details-content');

    // Check if high risk
    const isHighRisk = isHighRiskDriver(driver.licenseNumber);

    // Check if license expires soon
    const expiresSoon = licenseExpiresWithinDays(driver.licenseExpiry, 30);

    // Get violations
    const violations = getDriverViolations(driver.licenseNumber);
    const unpaidViolations = violations.filter(v => v.status !== 'paid');

    // Get vehicles
    const vehicles = getDriverVehicles(driver.licenseNumber);

    let html = '';

    // Alerts
    if (isHighRisk) {
        html += '<div class="alert alert-danger">⚠️ HIGH RISK DRIVER - 3+ violations recorded</div>';
    }

    if (expiresSoon) {
        html += '<div class="alert alert-warning">⚠️ License expires within 30 days</div>';
    }

    // Driver Info
    html += '<div class="details-grid">';
    html += `<div class="detail-item"><label>Name</label><div class="value">${driver.name}</div></div>`;
    html += `<div class="detail-item"><label>License Number</label><div class="value">${maskLicenseNumber(driver.licenseNumber)}</div></div>`;
    html += `<div class="detail-item"><label>Date of Birth</label><div class="value">${formatDate(driver.dob)}</div></div>`;
    html += `<div class="detail-item"><label>Age</label><div class="value">${calculateAge(driver.dob)} years</div></div>`;
    html += `<div class="detail-item"><label>License Issue</label><div class="value">${formatDate(driver.licenseIssue)}</div></div>`;

    const expiryClass = isPastDate(driver.licenseExpiry) ? 'danger' : expiresSoon ? 'warning' : '';
    html += `<div class="detail-item ${expiryClass}"><label>License Expiry</label><div class="value">${formatDate(driver.licenseExpiry)}</div></div>`;

    html += `<div class="detail-item"><label>Status</label><div class="value"><span class="badge badge-${driver.status === 'active' ? 'success' : 'danger'}">${driver.status}</span></div></div>`;
    html += `<div class="detail-item"><label>Phone</label><div class="value">${driver.phone}</div></div>`;
    html += '</div>';

    html += `<div class="detail-item" style="margin-top: 1rem;"><label>Address</label><div class="value">${driver.address}</div></div>`;

    // Vehicles
    html += '<h3 style="margin-top: 2rem; margin-bottom: 1rem;">Registered Vehicles </h3>';

    if (vehicles.length > 0) {
        html += '<table class="data-table"><thead><tr><th>Reg Number</th><th>Make & Model</th><th>Type</th><th>Tax Status</th></tr></thead><tbody>';

        vehicles.forEach(vehicle => {
            const compliance = checkTaxCompliance(vehicle);
            const taxStatus = compliance.compliant ?
                '<span class="badge badge-success">Paid</span>' :
                '<span class="badge badge-danger">Overdue</span>';

            html += `<tr>
                <td>${vehicle.regNumber}</td>
                <td>${vehicle.make} ${vehicle.model}</td>
                <td>${vehicle.type}</td>
                <td>${taxStatus}</td>
            </tr>`;
        });

        html += '</tbody></table>';
    } else {
        html += '<div class="empty-state"><p>No vehicles registered</p></div>';
    }

    // Violations
    html += `<h3 style="margin-top: 2rem; margin-bottom: 1rem;">Violation History (${violations.length})</h3>`;

    if (violations.length > 0) {
        html += '<table class="data-table"><thead><tr><th>Date</th><th>Type</th><th>Vehicle</th><th>Fine</th><th>Status</th></tr></thead><tbody>';

        violations.forEach(violation => {
            const statusClass = violation.status === 'paid' ? 'success' : 'danger';
            const fineAmount = violation.status === 'paid' ?
                violation.fine :
                calculateFineWithPenalty(violation.fine, violation.dueDate);

            const rowClass = violation.status !== 'paid' ? 'style="color: var(--danger-color);"' : '';

            html += `<tr ${rowClass}>
                <td>${formatDate(violation.date)}</td>
                <td>${violation.typeName}</td>
                <td>${violation.vehicleReg}</td>
                <td>${formatCurrency(fineAmount)}</td>
                <td><span class="badge badge-${statusClass}">${violation.status}</span></td>
            </tr>`;
        });

        html += '</tbody></table>';

        if (unpaidViolations.length > 0) {
            const totalUnpaid = unpaidViolations.reduce((sum, v) =>
                sum + calculateFineWithPenalty(v.fine, v.dueDate), 0
            );
            html += `<div class="alert alert-danger" style="margin-top: 1rem;">Total Unpaid Fines: ${formatCurrency(totalUnpaid)}</div>`;
        }
    } else {
        html += '<div class="empty-state"><p>No violations recorded</p></div>';
    }

    contentDiv.innerHTML = html;
}

// US07: View Vehicle Details
function setupViewVehicleSearch() {
    const searchBtn = document.getElementById('search-vehicle-btn');
    const searchInput = document.getElementById('search-vehicle-reg');

    searchBtn.addEventListener('click', () => {
        const regNumber = searchInput.value.trim().toUpperCase();

        if (!regNumber) {
            showToast('Please enter a registration number', 'error');
            return;
        }

        const vehicle = getVehicleByReg(regNumber);

        if (!vehicle) {
            showToast('Vehicle not found', 'error');
            return;
        }

        displayVehicleDetails(vehicle);
    });

    // Allow Enter key
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });
}

function displayVehicleDetails(vehicle) {
    const contentDiv = document.getElementById('vehicle-details-content');

    // Get owner
    const owner = getDriverByLicense(vehicle.ownerLicense);

    // Check compliance
    const taxCompliance = checkTaxCompliance(vehicle);

    // Check violations
    const violations = getVehicleViolations(vehicle.regNumber);
    const excessiveViolations = hasExcessiveViolations(vehicle.regNumber);

    // Calculate inspection due date (6 months from last inspection)
    const inspectionDue = addMonths(vehicle.lastInspection, 6);
    const inspectionOverdue = isPastDate(inspectionDue);

    let html = '';

    // Alerts
    if (!taxCompliance.compliant) {
        html += '<div class="alert alert-danger">⚠️ TAX COMPLIANCE OVERDUE</div>';
    }

    if (excessiveViolations) {
        html += '<div class="alert alert-warning">⚠️ Vehicle involved in 3+ violations in past year</div>';
    }

    if (inspectionOverdue) {
        html += '<div class="alert alert-warning">⚠️ Vehicle inspection overdue</div>';
    }

    // Vehicle Info
    html += '<div class="details-grid">';
    html += `<div class="detail-item"><label>Registration Number</label><div class="value">${vehicle.regNumber}</div></div>`;
    html += `<div class="detail-item"><label>Make & Model</label><div class="value">${vehicle.make} ${vehicle.model}</div></div>`;
    html += `<div class="detail-item"><label>Year</label><div class="value">${vehicle.year}</div></div>`;
    html += `<div class="detail-item"><label>Type</label><div class="value">${vehicle.type}</div></div>`;
    html += `<div class="detail-item"><label>Owner</label><div class="value">${owner ? owner.name : 'Unknown'}</div></div>`;
    html += `<div class="detail-item"><label>Owner License</label><div class="value">${maskLicenseNumber(vehicle.ownerLicense)}</div></div>`;
    html += `<div class="detail-item"><label>Registered Date</label><div class="value">${formatDate(vehicle.registeredDate)}</div></div>`;
    html += `<div class="detail-item"><label>Status</label><div class="value"><span class="badge badge-${vehicle.status === 'active' ? 'success' : 'danger'}">${vehicle.status}</span></div></div>`;
    html += '</div>';

    // Tax Info
    html += '<h3 style="margin-top: 2rem; margin-bottom: 1rem;">Tax Compliance</h3>';
    html += '<div class="details-grid">';
    html += `<div class="detail-item"><label>Tax Amount</label><div class="value">${formatCurrency(vehicle.taxPaid)}</div></div>`;

    const taxClass = taxCompliance.compliant ? 'success' : 'danger';
    html += `<div class="detail-item ${taxClass}"><label>Tax Expiry</label><div class="value">${formatDate(vehicle.taxExpiry)}</div></div>`;

    if (!taxCompliance.compliant) {
        const lateFee = calculateLateFee(vehicle.taxPaid, vehicle.taxExpiry);
        html += `<div class="detail-item danger"><label>Late Fee</label><div class="value">${formatCurrency(lateFee)}</div></div>`;
        html += `<div class="detail-item danger"><label>Total Due</label><div class="value">${formatCurrency(vehicle.taxPaid + lateFee)}</div></div>`;
    }

    html += `<div class="detail-item ${inspectionOverdue ? 'warning' : ''}"><label>Last Inspection</label><div class="value">${formatDate(vehicle.lastInspection)}</div></div>`;
    html += `<div class="detail-item ${inspectionOverdue ? 'warning' : ''}"><label>Next Inspection Due</label><div class="value">${formatDate(inspectionDue)}</div></div>`;
    html += '</div>';

    // Violations
    html += `<h3 style="margin-top: 2rem; margin-bottom: 1rem;">Violation History (${violations.length})</h3>`;

    if (violations.length > 0) {
        html += '<table class="data-table"><thead><tr><th>Date</th><th>Type</th><th>Driver</th><th>Fine</th><th>Status</th></tr></thead><tbody>';

        violations.forEach(violation => {
            const statusClass = violation.status === 'paid' ? 'success' : 'danger';
            const fineAmount = violation.status === 'paid' ?
                violation.fine :
                calculateFineWithPenalty(violation.fine, violation.dueDate);

            html += `<tr>
                <td>${formatDate(violation.date)}</td>
                <td>${violation.typeName}</td>
                <td>${maskLicenseNumber(violation.driverLicense)}</td>
                <td>${formatCurrency(fineAmount)}</td>
                <td><span class="badge badge-${statusClass}">${violation.status}</span></td>
            </tr>`;
        });

        html += '</tbody></table>';
    } else {
        html += '<div class="empty-state"><p>No violations recorded</p></div>';
    }

    contentDiv.innerHTML = html;
}

// US08: List Expired Licenses
function showExpiredLicenses() {
    const contentDiv = document.getElementById('expired-licenses-content');
    const drivers = getAllDrivers();

    // Get expired licenses
    let expiredDrivers = drivers.filter(d => isPastDate(d.licenseExpiry));

    // Sort by days expired (most recent first)
    expiredDrivers.sort((a, b) => {
        const daysA = daysBetween(new Date(a.licenseExpiry), new Date());
        const daysB = daysBetween(new Date(b.licenseExpiry), new Date());
        return daysA - daysB;
    });

    let html = `<p style="margin-bottom: 1rem;">Total Expired Licenses: <strong>${expiredDrivers.length}</strong></p>`;

    if (expiredDrivers.length > 0) {
        html += '<table class="data-table"><thead><tr><th>Name</th><th>License</th><th>Expiry Date</th><th>Days Expired</th><th>Vehicles</th><th>Action</th></tr></thead><tbody>';

        expiredDrivers.forEach(driver => {
            const daysExpired = daysBetween(new Date(driver.licenseExpiry), new Date());
            const vehicles = getDriverVehicles(driver.licenseNumber);
            const requiresLegalAction = daysExpired > 90;

            const rowClass = requiresLegalAction ? 'style="background: rgba(239, 68, 68, 0.1);"' : '';

            html += `<tr ${rowClass}>
                <td>${driver.name}</td>
                <td>${maskLicenseNumber(driver.licenseNumber)}</td>
                <td>${formatDate(driver.licenseExpiry)}</td>
                <td>${daysExpired} days ${requiresLegalAction ? '<span class="badge badge-danger">Legal Action Required</span>' : ''}</td>
                <td>${vehicles.length}</td>
                <td><button class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.85rem;" ${daysExpired > 365 ? 'disabled' : ''} onclick="sendNotice('${driver.licenseNumber}', '${driver.name}')">Send Notice</button></td>
            </tr>`;
        });

        html += '</tbody></table>';
    } else {
        html += '<div class="empty-state"><div class="empty-state-icon">✅</div><p>No expired licenses found</p></div>';
    }

    contentDiv.innerHTML = html;
}

// US09: List Vehicles with Unpaid Tax
function showUnpaidTaxVehicles() {
    const contentDiv = document.getElementById('unpaid-tax-content');
    const vehicles = getAllVehicles();

    // Get vehicles with unpaid tax
    let unpaidVehicles = vehicles.filter(v => {
        const compliance = checkTaxCompliance(v);
        return !compliance.compliant;
    });

    // Group by overdue period
    const grouped = groupByOverduePeriod(unpaidVehicles);

    let html = `<p style="margin-bottom: 1rem;">Total Non-Compliant Vehicles: <strong>${unpaidVehicles.length}</strong></p>`;

    // Display each group
    ['1-3 months', '3-6 months', '6+ months'].forEach(period => {
        const groupVehicles = grouped[period];

        if (groupVehicles.length > 0) {
            html += `<h3 style="margin-top: 2rem; margin-bottom: 1rem;">${period} Overdue (${groupVehicles.length})</h3>`;
            html += '<table class="data-table"><thead><tr><th>Reg Number</th><th>Owner</th><th>Contact</th><th>Tax Expiry</th><th>Original Tax</th><th>Late Fee</th><th>Total Due</th><th>Action</th></tr></thead><tbody>';

            groupVehicles.forEach(vehicle => {
                const owner = getDriverByLicense(vehicle.ownerLicense);
                const lateFee = calculateLateFee(vehicle.taxPaid, vehicle.taxExpiry);
                const totalDue = vehicle.taxPaid + lateFee;
                const hasViolations = getVehicleViolations(vehicle.regNumber).some(v => v.status !== 'paid');

                const rowClass = hasViolations ? 'style="background: rgba(245, 158, 11, 0.1);"' : '';

                html += `<tr ${rowClass}>
                    <td>${vehicle.regNumber} ${hasViolations ? '<span class="badge badge-warning">Has Violations</span>' : ''}</td>
                    <td>${owner ? owner.name : 'Unknown'}</td>
                    <td>${owner ? owner.phone : 'N/A'}</td>
                    <td>${formatDate(vehicle.taxExpiry)}</td>
                    <td>${formatCurrency(vehicle.taxPaid)}</td>
                    <td>${formatCurrency(lateFee)}</td>
                    <td>${formatCurrency(totalDue)}</td>
                    <td><button class="btn btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.85rem;" onclick="sendAlert('${vehicle.regNumber}', '${vehicle.ownerLicense}')">Send Alert</button></td>
                </tr>`;
            });

            html += '</tbody></table>';
        }
    });

    if (unpaidVehicles.length === 0) {
        html += '<div class="empty-state"><div class="empty-state-icon">✅</div><p>All vehicles have paid tax</p></div>';
    }

    contentDiv.innerHTML = html;
}

// Send Notice to Driver (Expired License)
window.sendNotice = function (driverLicense, driverName) {
    if (!confirm(`Send renewal notice to ${driverName}?`)) return;

    sendNotification({
        type: 'notice',
        category: 'license_expiry',
        recipientLicense: driverLicense,
        title: 'License Renewal Notice',
        message: 'Your driving license has expired or is expiring soon. Please renew it immediately to avoid penalties.',
        actionRequired: true
    });

    showToast(`Notice sent to ${driverName}`, 'success');
};

// Send Alert to Driver (Unpaid Tax)
window.sendAlert = function (vehicleReg, ownerLicense) {
    if (!confirm(`Send tax alert for vehicle ${vehicleReg}?`)) return;

    if (!ownerLicense) {
        showToast('Cannot send alert: Owner unknown', 'error');
        return;
    }

    sendNotification({
        type: 'alert',
        category: 'unpaid_tax',
        recipientLicense: ownerLicense,
        relatedVehicle: vehicleReg,
        title: 'Unpaid Road Tax Alert',
        message: `Road tax for your vehicle ${vehicleReg} is overdue. Please pay immediately to avoid vehicle seizure.`,
        actionRequired: true
    });

    showToast(`Alert sent for vehicle ${vehicleReg}`, 'success');
};
