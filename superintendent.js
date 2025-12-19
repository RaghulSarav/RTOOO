// Superintendent Role Functionalities
// US06: View Driver Details (Full Access)
// US07: View Vehicle Details (Full Access)
// US10: Dashboard with Revenue Metrics
// US20: Generate Monthly Violation Reports

function initializeSuperintendentDashboard() {
    updateSuperintendentStats();
    setupSuperintendentActions();
    loadSystemAnalytics();
}

function updateSuperintendentStats() {
    const violations = getAllViolations();
    const vehicles = getAllVehicles();
    const drivers = getAllDrivers();

    // Calculate total revenue (all paid violations + all tax payments)
    const violationRevenue = violations
        .filter(v => v.status === 'paid')
        .reduce((sum, v) => sum + (v.paidAmount || v.fine), 0);

    const taxRevenue = vehicles.reduce((sum, v) => sum + v.taxPaid, 0);
    const totalRevenue = violationRevenue + taxRevenue;

    // Remove decimals for large numbers to prevent overflow
    document.getElementById('super-total-revenue').textContent = '₹' + Math.round(totalRevenue).toLocaleString('en-IN');

    // Calculate monthly revenue (current month)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyViolations = violations.filter(v => {
        if (v.status !== 'paid' || !v.paidDate) return false;
        const paidDate = new Date(v.paidDate);
        return paidDate.getMonth() === currentMonth && paidDate.getFullYear() === currentYear;
    });

    const monthlyRevenue = monthlyViolations.reduce((sum, v) => sum + (v.paidAmount || v.fine), 0);
    document.getElementById('super-monthly-revenue').textContent = '₹' + Math.round(monthlyRevenue).toLocaleString('en-IN');

    // Total violations
    document.getElementById('super-total-violations').textContent = violations.length;

    // System compliance rate
    const compliantVehicles = vehicles.filter(v => {
        const taxCompliance = checkTaxCompliance(v);
        const hasUnpaidViolations = getVehicleViolations(v.regNumber).some(vio => vio.status !== 'paid');
        return taxCompliance.compliant && !hasUnpaidViolations;
    });

    const complianceRate = vehicles.length > 0 ? Math.round((compliantVehicles.length / vehicles.length) * 100) : 0;
    document.getElementById('super-compliance-rate').textContent = complianceRate + '%';
}

function setupSuperintendentActions() {
    // View Driver (Full Access)
    const viewDriverCard = document.getElementById('super-view-driver-card');
    if (viewDriverCard) {
        const btn = viewDriverCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('view-driver-modal');
        });
    }

    // View Vehicle (Full Access)
    const viewVehicleCard = document.getElementById('super-view-vehicle-card');
    if (viewVehicleCard) {
        const btn = viewVehicleCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            openModal('view-vehicle-modal');
        });
    }

    // Generate Report
    const generateReportCard = document.getElementById('generate-report-card');
    if (generateReportCard) {
        const btn = generateReportCard.querySelector('.btn');
        btn.addEventListener('click', () => {
            generateMonthlyReport();
        });
    }

    // Superintendent has access to same search functions as inspector
    setupViewDriverSearch();
    setupViewVehicleSearch();
}

// Load system analytics
function loadSystemAnalytics() {
    const analyticsDiv = document.getElementById('super-analytics');
    const violations = getAllViolations();
    const vehicles = getAllVehicles();
    const drivers = getAllDrivers();

    // Violation statistics
    const paidViolations = violations.filter(v => v.status === 'paid').length;
    const unpaidViolations = violations.filter(v => v.status !== 'paid').length;
    const overdueViolations = violations.filter(v => {
        return v.status !== 'paid' && isPastDate(v.dueDate);
    }).length;

    // Driver statistics
    const activeDrivers = drivers.filter(d => d.status === 'active').length;
    const expiredLicenses = drivers.filter(d => isPastDate(d.licenseExpiry)).length;
    const highRiskDrivers = drivers.filter(d => isHighRiskDriver(d.licenseNumber)).length;

    // Vehicle statistics
    const activeVehicles = vehicles.filter(v => v.status === 'active').length;
    const taxCompliantVehicles = vehicles.filter(v => checkTaxCompliance(v).compliant).length;
    const taxNonCompliantVehicles = vehicles.length - taxCompliantVehicles;

    // Revenue breakdown
    const violationRevenue = violations
        .filter(v => v.status === 'paid')
        .reduce((sum, v) => sum + (v.paidAmount || v.fine), 0);
    const taxRevenue = vehicles.reduce((sum, v) => sum + v.taxPaid, 0);

    // Top violation types
    const violationTypeCounts = {};
    violations.forEach(v => {
        violationTypeCounts[v.typeName] = (violationTypeCounts[v.typeName] || 0) + 1;
    });

    const topViolations = Object.entries(violationTypeCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    let html = '<div class="details-grid">';

    // Violation Stats
    html += '<div class="detail-item"><label>Total Violations</label><div class="value">' + violations.length + '</div></div>';
    html += '<div class="detail-item success"><label>Paid Violations</label><div class="value">' + paidViolations + '</div></div>';
    html += '<div class="detail-item warning"><label>Unpaid Violations</label><div class="value">' + unpaidViolations + '</div></div>';
    html += '<div class="detail-item danger"><label>Overdue Violations</label><div class="value">' + overdueViolations + '</div></div>';

    // Driver Stats
    html += '<div class="detail-item"><label>Total Drivers</label><div class="value">' + drivers.length + '</div></div>';
    html += '<div class="detail-item success"><label>Active Drivers</label><div class="value">' + activeDrivers + '</div></div>';
    html += '<div class="detail-item warning"><label>Expired Licenses</label><div class="value">' + expiredLicenses + '</div></div>';
    html += '<div class="detail-item danger"><label>High Risk Drivers</label><div class="value">' + highRiskDrivers + '</div></div>';

    // Vehicle Stats
    html += '<div class="detail-item"><label>Total Vehicles</label><div class="value">' + vehicles.length + '</div></div>';
    html += '<div class="detail-item success"><label>Active Vehicles</label><div class="value">' + activeVehicles + '</div></div>';
    html += '<div class="detail-item success"><label>Tax Compliant</label><div class="value">' + taxCompliantVehicles + '</div></div>';
    html += '<div class="detail-item danger"><label>Tax Non-Compliant</label><div class="value">' + taxNonCompliantVehicles + '</div></div>';

    // Revenue Stats
    html += '<div class="detail-item"><label>Violation Revenue</label><div class="value">' + formatCurrency(violationRevenue) + '</div></div>';
    html += '<div class="detail-item"><label>Tax Revenue</label><div class="value">' + formatCurrency(taxRevenue) + '</div></div>';
    html += '<div class="detail-item"><label>Total Revenue</label><div class="value">' + formatCurrency(violationRevenue + taxRevenue) + '</div></div>';

    html += '</div>';

    // Top Violation Types
    if (topViolations.length > 0) {
        html += '<h4 style="margin-top: 2rem; margin-bottom: 1rem;">Top 5 Violation Types</h4>';
        html += '<table class="data-table"><thead><tr><th>Violation Type</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';

        topViolations.forEach(([type, count]) => {
            const percentage = ((count / violations.length) * 100).toFixed(1);
            html += `<tr>
                <td>${type}</td>
                <td>${count}</td>
                <td>${percentage}%</td>
            </tr>`;
        });

        html += '</tbody></table>';
    }

    analyticsDiv.innerHTML = html;
}

// US20: Generate Monthly Violation Report
function generateMonthlyReport() {
    const violations = getAllViolations();

    if (violations.length === 0) {
        showToast('No violations to report', 'error');
        return;
    }

    // Get current month and year
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthName = now.toLocaleString('en-US', { month: 'long' });

    // Filter violations for current month
    const monthlyViolations = violations.filter(v => {
        const violationDate = new Date(v.date);
        return violationDate.getMonth() === currentMonth && violationDate.getFullYear() === currentYear;
    });

    if (monthlyViolations.length === 0) {
        showToast('No violations recorded this month', 'error');
        return;
    }

    // Prepare report data
    const reportData = monthlyViolations.map(v => {
        const driver = getDriverByLicense(v.driverLicense);
        const vehicle = getVehicleByReg(v.vehicleReg);
        const penaltyInfo = v.status === 'paid' ? null : applyLatePenalty(v);

        return {
            'Date': formatDate(v.date),
            'Driver Name': driver ? driver.name : 'Unknown',
            'License Number': v.driverLicense,
            'Vehicle Reg': v.vehicleReg,
            'Vehicle Type': vehicle ? vehicle.type : 'Unknown',
            'Violation Type': v.typeName,
            'Location': v.location,
            'Original Fine': v.fine,
            'Current Fine': v.status === 'paid' ? v.fine : penaltyInfo.totalFine,
            'Status': v.status,
            'Due Date': formatDate(v.dueDate),
            'Paid Date': v.paidDate ? formatDate(v.paidDate) : 'N/A',
            'Recorded By': v.recordedBy
        };
    });

    // Calculate summary statistics
    const totalFines = monthlyViolations.reduce((sum, v) => sum + v.fine, 0);
    const paidViolations = monthlyViolations.filter(v => v.status === 'paid');
    const unpaidViolations = monthlyViolations.filter(v => v.status !== 'paid');
    const collectedRevenue = paidViolations.reduce((sum, v) => sum + (v.paidAmount || v.fine), 0);
    const pendingRevenue = unpaidViolations.reduce((sum, v) => {
        const penaltyInfo = applyLatePenalty(v);
        return sum + penaltyInfo.totalFine;
    }, 0);

    // Create summary report
    const summary = {
        'Report Month': `${monthName} ${currentYear}`,
        'Generated On': formatDate(getCurrentDate()),
        'Generated By': currentUser.name,
        'Total Violations': monthlyViolations.length,
        'Paid Violations': paidViolations.length,
        'Unpaid Violations': unpaidViolations.length,
        'Total Fines Issued': formatCurrency(totalFines),
        'Revenue Collected': formatCurrency(collectedRevenue),
        'Pending Revenue': formatCurrency(pendingRevenue),
        'Collection Rate': `${((paidViolations.length / monthlyViolations.length) * 100).toFixed(1)}%`
    };

    // Export to CSV
    const filename = `RTO_Violation_Report_${monthName}_${currentYear}.csv`;

    // Combine summary and detailed data
    const summaryData = Object.entries(summary).map(([key, value]) => ({
        'Field': key,
        'Value': value
    }));

    // Create two separate CSV files or combine them
    // For simplicity, we'll create one file with the detailed violations
    exportToCSV(reportData, filename);

    // Show summary in toast
    showToast(`Report generated: ${monthlyViolations.length} violations, Revenue: ${formatCurrency(collectedRevenue)}`, 'success');

    // Also display summary in console for reference
    console.log('Monthly Violation Report Summary:', summary);
    console.log('Detailed Violations:', reportData);
}
