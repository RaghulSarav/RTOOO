// Utility Functions

// Format date to readable string
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Calculate age from date of birth
function calculateAge(dob) {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
}

// Mask license number (show only last 4 digits)
function maskLicenseNumber(licenseNumber) {
    if (!licenseNumber || licenseNumber.length < 4) return licenseNumber;
    const lastFour = licenseNumber.slice(-4);
    const masked = '*'.repeat(licenseNumber.length - 4);
    return masked + lastFour;
}

// Validate registration number format (e.g., KA-01-AB-1234)
function validateRegistrationFormat(regNumber) {
    const pattern = /^[A-Z]{2}-\d{2}-[A-Z]{2}-\d{4}$/;
    return pattern.test(regNumber);
}

// Calculate days between two dates
function daysBetween(date1, date2) {
    const oneDay = 24 * 60 * 60 * 1000;
    const firstDate = new Date(date1);
    const secondDate = new Date(date2);
    return Math.round((secondDate - firstDate) / oneDay);
}

// Check if date is within days from today
function isWithinDays(dateString, days) {
    const targetDate = new Date(dateString);
    const today = new Date();
    const diffDays = daysBetween(today, targetDate);
    return diffDays >= 0 && diffDays <= days;
}

// Check if date has passed
function isPastDate(dateString) {
    const targetDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    targetDate.setHours(0, 0, 0, 0);
    return targetDate < today;
}

// Calculate fine with penalty
function calculateFineWithPenalty(baseFine, dueDate) {
    const fine = parseFloat(baseFine);
    const today = new Date();
    const due = new Date(dueDate);
    
    if (today <= due) {
        return fine;
    }
    
    // Calculate days overdue
    const daysOverdue = daysBetween(due, today);
    
    // Apply 10% penalty for each 30-day period, max 30%
    const penaltyPeriods = Math.min(Math.floor(daysOverdue / 30) + 1, 3);
    const penaltyRate = penaltyPeriods * 0.10;
    
    return fine * (1 + penaltyRate);
}

// Calculate late fee for road tax
function calculateLateFee(originalTax, expiryDate) {
    const tax = parseFloat(originalTax);
    const today = new Date();
    const expiry = new Date(expiryDate);
    
    if (today <= expiry) {
        return 0;
    }
    
    // Calculate months overdue
    const monthsOverdue = Math.ceil(daysBetween(expiry, today) / 30);
    
    // 5% per month, max 25%
    const lateFeeRate = Math.min(monthsOverdue * 0.05, 0.25);
    
    return tax * lateFeeRate;
}

// Format currency
function formatCurrency(amount) {
    return '₹' + parseFloat(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--gradient-success)' : 
                     type === 'error' ? 'var(--gradient-accent)' : 
                     'var(--gradient-primary)'};
        color: white;
        border-radius: 12px;
        box-shadow: var(--shadow-lg);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;
    
    document.body.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add CSS animations for toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Export data to CSV
function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        showToast('No data to export', 'error');
        return;
    }
    
    // Get headers from first object
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    let csv = headers.join(',') + '\n';
    
    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            // Escape commas and quotes
            return typeof value === 'string' && value.includes(',') 
                ? `"${value.replace(/"/g, '""')}"` 
                : value;
        });
        csv += values.join(',') + '\n';
    });
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showToast('Report exported successfully', 'success');
}

// Get current date in YYYY-MM-DD format
function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

// Add months to a date
function addMonths(dateString, months) {
    const date = new Date(dateString);
    date.setMonth(date.getMonth() + months);
    return date.toISOString().split('T')[0];
}

// Add years to a date
function addYears(dateString, years) {
    const date = new Date(dateString);
    date.setFullYear(date.getFullYear() + years);
    return date.toISOString().split('T')[0];
}

// Check if license expires within days
function licenseExpiresWithinDays(expiryDate, days = 30) {
    return isWithinDays(expiryDate, days);
}

// Get months overdue for tax
function getMonthsOverdue(expiryDate) {
    const today = new Date();
    const expiry = new Date(expiryDate);
    
    if (today <= expiry) return 0;
    
    return Math.ceil(daysBetween(expiry, today) / 30);
}

// Group vehicles by overdue period
function groupByOverduePeriod(vehicles) {
    const groups = {
        '1-3 months': [],
        '3-6 months': [],
        '6+ months': []
    };
    
    vehicles.forEach(vehicle => {
        const months = getMonthsOverdue(vehicle.taxExpiry);
        
        if (months >= 1 && months <= 3) {
            groups['1-3 months'].push(vehicle);
        } else if (months > 3 && months <= 6) {
            groups['3-6 months'].push(vehicle);
        } else if (months > 6) {
            groups['6+ months'].push(vehicle);
        }
    });
    
    return groups;
}
