// Seed Data - Hardcoded demo data and credentials

// Initialize seed data on first load
function initializeSeedData() {
    // Check if data already exists
    if (localStorage.getItem('dataInitialized')) {
        return;
    }

    // Violation types with predefined fines
    const violationTypes = [
        { id: 'overspeed', name: 'Over Speeding', fine: 1000 },
        { id: 'no_helmet', name: 'Not Wearing Helmet', fine: 500 },
        { id: 'no_seatbelt', name: 'Not Wearing Seatbelt', fine: 500 },
        { id: 'red_light', name: 'Jumping Red Light', fine: 1500 },
        { id: 'drunk_driving', name: 'Drunk Driving', fine: 10000 },
        { id: 'no_license', name: 'Driving Without License', fine: 5000 },
        { id: 'no_insurance', name: 'No Valid Insurance', fine: 2000 },
        { id: 'wrong_side', name: 'Wrong Side Driving', fine: 1500 },
        { id: 'mobile_use', name: 'Using Mobile While Driving', fine: 1000 },
        { id: 'overload', name: 'Vehicle Overloading', fine: 2000 }
    ];

    // Officers (Clerk, Inspector, Superintendent)
    const officers = [
        {
            id: 'off001',
            name: 'Rajesh Kumar',
            licenseNumber: 'CLERK001',
            password: '1985-03-15',
            role: 'clerk',
            status: 'active'
        },
        {
            id: 'off002',
            name: 'Priya Sharma',
            licenseNumber: 'CLERK002',
            password: '1988-07-22',
            role: 'clerk',
            status: 'active'
        },
        {
            id: 'off003',
            name: 'Amit Patel',
            licenseNumber: 'INSP001',
            password: '1982-11-10',
            role: 'inspector',
            status: 'active'
        },
        {
            id: 'off004',
            name: 'Sunita Reddy',
            licenseNumber: 'INSP002',
            password: '1980-05-28',
            role: 'inspector',
            status: 'active'
        },
        {
            id: 'off005',
            name: 'Vikram Singh',
            licenseNumber: 'SUPER001',
            password: '1975-09-18',
            role: 'superintendent',
            status: 'active'
        }
    ];

    // Sample Drivers
    const drivers = [
        {
            id: 'drv001',
            name: 'Arjun Mehta',
            dob: '1995-06-12',
            licenseNumber: 'DL1234567890',
            licenseIssue: '2020-01-15',
            licenseExpiry: '2030-01-14',
            address: '123 MG Road, Bangalore, Karnataka',
            phone: '9876543210',
            status: 'active',
            registeredDate: '2020-01-15'
        },
        {
            id: 'drv002',
            name: 'Sneha Kapoor',
            dob: '1992-03-25',
            licenseNumber: 'DL2345678901',
            licenseIssue: '2018-05-20',
            licenseExpiry: '2028-05-19',
            address: '456 Brigade Road, Bangalore, Karnataka',
            phone: '9876543211',
            status: 'active',
            registeredDate: '2018-05-20'
        },
        {
            id: 'drv003',
            name: 'Rahul Verma',
            dob: '1988-11-08',
            licenseNumber: 'DL3456789012',
            licenseIssue: '2015-03-10',
            licenseExpiry: '2025-03-09',
            address: '789 Indiranagar, Bangalore, Karnataka',
            phone: '9876543212',
            status: 'active',
            registeredDate: '2015-03-10'
        },
        {
            id: 'drv004',
            name: 'Kavita Nair',
            dob: '1990-08-17',
            licenseNumber: 'DL4567890123',
            licenseIssue: '2012-07-15',
            licenseExpiry: '2023-07-14', // Expired
            address: '321 Koramangala, Bangalore, Karnataka',
            phone: '9876543213',
            status: 'active',
            registeredDate: '2012-07-15'
        },
        {
            id: 'drv005',
            name: 'Manoj Gupta',
            dob: '1985-02-28',
            licenseNumber: 'DL5678901234',
            licenseIssue: '2010-09-22',
            licenseExpiry: '2024-01-10', // Expired recently
            address: '654 Whitefield, Bangalore, Karnataka',
            phone: '9876543214',
            status: 'active',
            registeredDate: '2010-09-22'
        }
    ];

    // Sample Vehicles
    const vehicles = [
        {
            id: 'veh001',
            ownerLicense: 'DL1234567890',
            regNumber: 'KA-01-AB-1234',
            make: 'Maruti Suzuki',
            model: 'Swift',
            year: 2020,
            type: 'private',
            status: 'active',
            registeredDate: '2020-02-01',
            taxPaid: 5000,
            taxExpiry: '2026-02-01',
            lastInspection: '2024-08-01'
        },
        {
            id: 'veh002',
            ownerLicense: 'DL2345678901',
            regNumber: 'KA-02-CD-5678',
            make: 'Honda',
            model: 'City',
            year: 2019,
            type: 'private',
            status: 'active',
            registeredDate: '2019-06-15',
            taxPaid: 6000,
            taxExpiry: '2025-06-15',
            lastInspection: '2024-09-10'
        },
        {
            id: 'veh003',
            ownerLicense: 'DL3456789012',
            regNumber: 'KA-03-EF-9012',
            make: 'Tata',
            model: 'Nexon',
            year: 2021,
            type: 'private',
            status: 'active',
            registeredDate: '2021-03-20',
            taxPaid: 7000,
            taxExpiry: '2023-12-01', // Expired tax
            lastInspection: '2024-06-15'
        },
        {
            id: 'veh004',
            ownerLicense: 'DL1234567890',
            regNumber: 'KA-04-GH-3456',
            make: 'Hyundai',
            model: 'Creta',
            year: 2022,
            type: 'private',
            status: 'active',
            registeredDate: '2022-01-10',
            taxPaid: 8000,
            taxExpiry: '2026-01-10',
            lastInspection: '2024-07-20'
        },
        {
            id: 'veh005',
            ownerLicense: 'DL4567890123',
            regNumber: 'KA-05-IJ-7890',
            make: 'Mahindra',
            model: 'Scorpio',
            year: 2018,
            type: 'commercial',
            status: 'active',
            registeredDate: '2018-11-05',
            taxPaid: 10000,
            taxExpiry: '2024-01-05', // Expired tax
            lastInspection: '2024-05-10'
        }
    ];

    // Sample Violations
    const violations = [
        {
            id: 'vio001',
            driverLicense: 'DL1234567890',
            vehicleReg: 'KA-01-AB-1234',
            type: 'overspeed',
            typeName: 'Over Speeding',
            fine: 1000,
            date: '2024-10-15',
            location: 'MG Road, Bangalore',
            notes: 'Speed: 85 km/h in 60 km/h zone',
            status: 'paid',
            dueDate: '2024-11-15',
            paidDate: '2024-10-20',
            recordedBy: 'INSP001'
        },
        {
            id: 'vio002',
            driverLicense: 'DL2345678901',
            vehicleReg: 'KA-02-CD-5678',
            type: 'red_light',
            typeName: 'Jumping Red Light',
            fine: 1500,
            date: '2024-11-01',
            location: 'Silk Board Junction, Bangalore',
            notes: 'Crossed red light at 3:45 PM',
            status: 'unpaid',
            dueDate: '2024-12-01',
            recordedBy: 'INSP002'
        },
        {
            id: 'vio003',
            driverLicense: 'DL3456789012',
            vehicleReg: 'KA-03-EF-9012',
            type: 'mobile_use',
            typeName: 'Using Mobile While Driving',
            fine: 1000,
            date: '2024-09-20',
            location: 'Outer Ring Road, Bangalore',
            notes: 'Using mobile phone without hands-free',
            status: 'unpaid',
            dueDate: '2024-10-20', // Overdue
            recordedBy: 'INSP001'
        },
        {
            id: 'vio004',
            driverLicense: 'DL1234567890',
            vehicleReg: 'KA-04-GH-3456',
            type: 'no_seatbelt',
            typeName: 'Not Wearing Seatbelt',
            fine: 500,
            date: '2024-11-10',
            location: 'Hosur Road, Bangalore',
            notes: 'Driver not wearing seatbelt',
            status: 'unpaid',
            dueDate: '2024-12-10',
            recordedBy: 'INSP002'
        },
        {
            id: 'vio005',
            driverLicense: 'DL3456789012',
            vehicleReg: 'KA-03-EF-9012',
            type: 'overspeed',
            typeName: 'Over Speeding',
            fine: 1000,
            date: '2024-08-15',
            location: 'Bellary Road, Bangalore',
            notes: 'Speed: 95 km/h in 70 km/h zone',
            status: 'unpaid',
            dueDate: '2024-09-15', // Overdue
            recordedBy: 'INSP001'
        },
        {
            id: 'vio006',
            driverLicense: 'DL3456789012',
            vehicleReg: 'KA-03-EF-9012',
            type: 'wrong_side',
            typeName: 'Wrong Side Driving',
            fine: 1500,
            date: '2024-07-10',
            location: 'Tumkur Road, Bangalore',
            notes: 'Driving on wrong side of road',
            status: 'unpaid',
            dueDate: '2024-08-10', // Overdue
            recordedBy: 'INSP002'
        }
    ];

    // Save to localStorage
    localStorage.setItem('violationTypes', JSON.stringify(violationTypes));
    localStorage.setItem('officers', JSON.stringify(officers));
    localStorage.setItem('drivers', JSON.stringify(drivers));
    localStorage.setItem('vehicles', JSON.stringify(vehicles));
    localStorage.setItem('violations', JSON.stringify(violations));
    localStorage.setItem('notifications', JSON.stringify([]));
    localStorage.setItem('archivedLicenses', JSON.stringify([]));
    localStorage.setItem('dataInitialized', 'true');

    console.log('Seed data initialized successfully');
}

// Call initialization
initializeSeedData();
