// Driver Role Functionalities
// US04: Pay Violation Fine
// US05: Renew Road Tax

function initializeDriverDashboard() {
    updateDriverStats();
    loadDriverViolations();
    loadDriverNotifications();
    loadDriverVehicles();
}

function updateDriverStats() {
    const vehicles = getDriverVehicles(currentUser.licenseNumber);
    const violations = getDriverViolations(currentUser.licenseNumber);
    const activeViolations = violations.filter(v => v.status !== 'paid');

    // Total vehicles
    document.getElementById('driver-total-vehicles').textContent = vehicles.length;

    // Active violations
    document.getElementById('driver-active-violations').textContent = activeViolations.length;

    // Unpaid fines
    const totalUnpaid = activeViolations.reduce((sum, v) =>
        sum + calculateFineWithPenalty(v.fine, v.dueDate), 0
    );
    document.getElementById('driver-unpaid-fines').textContent = formatCurrency(totalUnpaid);
}

// Load and display driver's violations
function loadDriverViolations() {
    const listDiv = document.getElementById('driver-violations-list');
    const violations = getDriverViolations(currentUser.licenseNumber);

    if (violations.length === 0) {
        listDiv.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✅</div><p>No violations recorded</p></div>';
        return;
    }

    // Sort by date (most recent first)
    violations.sort((a, b) => new Date(b.date) - new Date(a.date));

    let html = '';

    violations.forEach(violation => {
        const isPaid = violation.status === 'paid';
        const penaltyInfo = applyLatePenalty(violation);
        const currentFine = isPaid ? violation.fine : penaltyInfo.totalFine;
        const isOverdue = !isPaid && isPastDate(violation.dueDate);

        html += `<div class="violation-item ${isPaid ? 'paid' : 'unpaid'}">
            <div class="violation-header">
                <div class="violation-type">${violation.typeName}</div>
                <span class="badge badge-${isPaid ? 'success' : 'danger'}">${violation.status.toUpperCase()}</span>
            </div>
            <div class="violation-details">
                <div class="violation-detail">
                    <label>Date</label>
                    <div class="value">${formatDate(violation.date)}</div>
                </div>
                <div class="violation-detail">
                    <label>Vehicle</label>
                    <div class="value">${violation.vehicleReg}</div>
                </div>
                <div class="violation-detail">
                    <label>Location</label>
                    <div class="value">${violation.location}</div>
                </div>
                <div class="violation-detail">
                    <label>Original Fine</label>
                    <div class="value">${formatCurrency(violation.fine)}</div>
                </div>`;

        if (!isPaid && isOverdue) {
            html += `<div class="violation-detail">
                    <label>Penalty (${penaltyInfo.penaltyRate}%)</label>
                    <div class="value" style="color: var(--danger-color);">${formatCurrency(penaltyInfo.totalFine - penaltyInfo.originalFine)}</div>
                </div>
                <div class="violation-detail">
                    <label>Total Amount</label>
                    <div class="value" style="color: var(--danger-color); font-weight: 700;">${formatCurrency(currentFine)}</div>
                </div>`;
        }

        html += `<div class="violation-detail">
                    <label>Due Date</label>
                    <div class="value">${formatDate(violation.dueDate)}</div>
                </div>
            </div>`;

        if (violation.notes) {
            html += `<div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--border-color);">
                <label style="font-size: 0.8rem; color: var(--text-secondary);">Notes</label>
                <div style="color: var(--text-primary); font-size: 0.9rem;">${violation.notes}</div>
            </div>`;
        }

        if (!isPaid) {
            if (penaltyInfo.escalateToCourtFlag) {
                html += `<div class="alert alert-danger" style="margin-top: 1rem;">⚠️ Case escalated to court (90+ days overdue)</div>`;
            }
            html += `<button class="btn btn-success" style="width: 100%; margin-top: 1rem;" onclick="payViolationFine('${violation.id}')">Pay ${formatCurrency(currentFine)}</button>`;
        } else {
            html += `<div style="margin-top: 1rem; color: var(--success-color); font-size: 0.9rem;">✅ Paid on ${formatDate(violation.paidDate)}</div>`;
        }

        html += '</div>';
    });

    listDiv.innerHTML = html;
}

// US04: Pay Violation Fine
window.payViolationFine = function (violationId) {
    const violations = getAllViolations();
    const violation = violations.find(v => v.id === violationId);

    if (!violation) {
        showToast('Violation not found', 'error');
        return;
    }

    if (violation.status === 'paid') {
        showToast('Violation already paid', 'error');
        return;
    }

    // Calculate total amount with penalty
    const penaltyInfo = applyLatePenalty(violation);
    const totalAmount = penaltyInfo.totalFine;

    // Confirm payment
    if (!confirm(`Pay ${formatCurrency(totalAmount)} for this violation?`)) {
        return;
    }

    // Process payment
    violation.status = 'paid';
    violation.paidDate = getCurrentDate();
    violation.paidAmount = totalAmount;

    saveViolations(violations);

    showToast('Payment successful!', 'success');
    updateDriverStats();
    loadDriverViolations();
};

// Load and display driver's vehicles
function loadDriverVehicles() {
    const listDiv = document.getElementById('driver-vehicles-list');
    const vehicles = getDriverVehicles(currentUser.licenseNumber);

    if (vehicles.length === 0) {
        listDiv.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🚗</div><p>No vehicles registered</p></div>';
        return;
    }

    let html = '';

    vehicles.forEach(vehicle => {
        const taxCompliance = checkTaxCompliance(vehicle);
        const isCompliant = taxCompliance.compliant;
        const canRenew = isWithinDays(vehicle.taxExpiry, 30);
        const violations = getVehicleViolations(vehicle.regNumber);
        const unpaidViolations = violations.filter(v => v.status !== 'paid');

        html += `<div class="vehicle-item ${isCompliant ? 'compliant' : 'non-compliant'}">
            <div class="vehicle-header">
                <div class="vehicle-reg">${vehicle.regNumber}</div>
                <span class="badge badge-${isCompliant ? 'success' : 'danger'}">${isCompliant ? 'Compliant' : 'Non-Compliant'}</span>
            </div>
            <div class="vehicle-details">
                <div class="vehicle-detail">
                    <label>Make & Model</label>
                    <div class="value">${vehicle.make} ${vehicle.model}</div>
                </div>
                <div class="vehicle-detail">
                    <label>Year</label>
                    <div class="value">${vehicle.year}</div>
                </div>
                <div class="vehicle-detail">
                    <label>Type</label>
                    <div class="value">${vehicle.type}</div>
                </div>
                <div class="vehicle-detail">
                    <label>Tax Expiry</label>
                    <div class="value">${formatDate(vehicle.taxExpiry)}</div>
                </div>
                <div class="vehicle-detail">
                    <label>Violations</label>
                    <div class="value">${violations.length} (${unpaidViolations.length} unpaid)</div>
                </div>
            </div>`;

        if (!isCompliant) {
            const lateFee = calculateLateFee(vehicle.taxPaid, vehicle.taxExpiry);
            const totalDue = vehicle.taxPaid + lateFee;

            html += `<div class="alert alert-danger" style="margin-top: 1rem;">
                Tax Overdue: ${formatCurrency(vehicle.taxPaid)} + Late Fee: ${formatCurrency(lateFee)} = Total: ${formatCurrency(totalDue)}
            </div>`;
        }

        // Check if can renew (within 30 days of expiry and all violations cleared)
        if (canRenew && unpaidViolations.length === 0) {
            html += `<button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick="renewRoadTax('${vehicle.id}')">Renew Road Tax</button>`;
        } else if (unpaidViolations.length > 0) {
            html += `<div class="alert alert-warning" style="margin-top: 1rem;">⚠️ Clear all violations before renewing tax</div>`;
        } else if (!canRenew && isCompliant) {
            html += `<div style="margin-top: 1rem; color: var(--text-secondary); font-size: 0.9rem;">Tax renewal available 30 days before expiry</div>`;
        }

        html += '</div>';
    });

    listDiv.innerHTML = html;
}

// US05: Renew Road Tax
window.renewRoadTax = function (vehicleId) {
    const vehicles = getAllVehicles();
    const vehicle = vehicles.find(v => v.id === vehicleId);

    if (!vehicle) {
        showToast('Vehicle not found', 'error');
        return;
    }

    // Check if vehicle belongs to current driver
    if (vehicle.ownerLicense !== currentUser.licenseNumber) {
        showToast('Unauthorized: Vehicle does not belong to you', 'error');
        return;
    }

    // Check if can renew (within 30 days of expiry)
    if (!isWithinDays(vehicle.taxExpiry, 30)) {
        showToast('Tax can only be renewed within 30 days of expiry', 'error');
        return;
    }

    // Check if vehicle is active
    if (vehicle.status !== 'active') {
        showToast('Vehicle must be active to renew tax', 'error');
        return;
    }

    // Check if all violations are cleared
    if (!areAllViolationsCleared(vehicle.regNumber)) {
        showToast('All violations must be cleared before renewing tax', 'error');
        return;
    }

    // Calculate new tax amount (same as original)
    const taxAmount = vehicle.taxPaid;

    // Confirm renewal
    if (!confirm(`Renew road tax for ${vehicle.regNumber}?\nAmount: ${formatCurrency(taxAmount)}`)) {
        return;
    }

    // Process renewal - tax duration is exactly 1 year from payment date
    const newExpiry = addYears(getCurrentDate(), 1);

    vehicle.taxExpiry = newExpiry;
    vehicle.lastTaxRenewal = getCurrentDate();

    saveVehicles(vehicles);

    showToast('Road tax renewed successfully!', 'success');
    loadDriverVehicles();
};

// Load and display driver's notifications
function loadDriverNotifications() {
    const listDiv = document.getElementById('driver-notifications-list');
    const allNotifications = getAllNotifications();

    // Filter for current driver
    const notifications = allNotifications.filter(n => n.recipientLicense === currentUser.licenseNumber);

    if (notifications.length === 0) {
        listDiv.innerHTML = '<div class="empty-state"><div class="empty-state-icon">✅</div><p>No new notifications</p></div>';
        return;
    }

    // Sort by date (most recent first)
    notifications.sort((a, b) => new Date(b.date) - new Date(a.date));

    let html = '';

    notifications.forEach(notification => {
        const isRead = notification.read;
        const typeClass = notification.type === 'alert' ? 'danger' : 'warning';
        const icon = notification.type === 'alert' ? '⚠️' : '📝';

        html += `<div class="notification-item ${isRead ? 'read' : 'unread'}" style="padding: 1rem; border: 1px solid var(--border-color); border-radius: 8px; margin-bottom: 0.75rem; background: ${isRead ? 'var(--bg-card)' : 'var(--bg-secondary)'}; border-left: 4px solid var(--${typeClass}-color);">
            <div class="notification-header" style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                <div style="font-weight: 600; font-size: 1rem; color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
                    <span>${icon}</span>
                    <span>${notification.title}</span>
                </div>
                <span style="font-size: 0.8rem; color: var(--text-secondary);">${formatDate(notification.date)}</span>
            </div>
            <div class="notification-body" style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.75rem;">
                ${notification.message}
            </div>
            ${!isRead ? `<div style="text-align: right;">
                <button class="btn btn-sm" onclick="markNotificationRead('${notification.id}')" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;">Mark as Read</button>
            </div>` : ''}
        </div>`;
    });

    listDiv.innerHTML = html;
}

// Mark notification as read
window.markNotificationRead = function (notificationId) {
    const notifications = getAllNotifications();
    const index = notifications.findIndex(n => n.id === notificationId);

    if (index !== -1) {
        notifications[index].read = true;
        saveNotifications(notifications);
        loadDriverNotifications();
        showToast('Notification marked as read', 'success');
    }
};
