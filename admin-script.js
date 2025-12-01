// Simple Admin Login (Demo - not secure for production)
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const adminDashboard = document.getElementById('adminDashboard');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');
const adminUsername = document.getElementById('adminUsername');

// Check if already logged in
if (localStorage.getItem('adminLoggedIn') === 'true') {
    showDashboard();
}

// Login Form Handler
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        localStorage.setItem('adminLoggedIn', 'true');
        localStorage.setItem('adminUser', username);
        showDashboard();
    } else {
        loginError.textContent = 'שם משתמש או סיסמה שגויים';
    }
});

// Logout Handler
logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminUser');
    loginScreen.style.display = 'flex';
    adminDashboard.style.display = 'none';
});

// Show Dashboard
function showDashboard() {
    const username = localStorage.getItem('adminUser') || 'Admin';
    adminUsername.textContent = `שלום, ${username}`;
    loginScreen.style.display = 'none';
    adminDashboard.style.display = 'grid';
    loadDashboardData();
}

// Navigation
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.getAttribute('data-section');

        // Update active nav
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Show section
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');

        // Load section data
        loadSectionData(section);
    });
});

// Load Dashboard Data
function loadDashboardData() {
    loadStats();
    loadRecentAppointments();
}

// Load Stats
function loadStats() {
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const today = new Date().toISOString().split('T')[0];

    const pendingAppointments = appointments.filter(apt => new Date(apt.date) >= new Date(today)).length;
    const todayAppointments = appointments.filter(apt => apt.date === today).length;

    // Get unique customers
    const uniquePhones = [...new Set(appointments.map(apt => apt.phone))];
    const totalCustomers = uniquePhones.length;

    document.getElementById('statPendingAppointments').textContent = pendingAppointments;
    document.getElementById('statTodayAppointments').textContent = todayAppointments;
    document.getElementById('statTotalCustomers').textContent = totalCustomers;
    document.getElementById('statPendingReviews').textContent = 0;
}

// Load Recent Appointments
function loadRecentAppointments() {
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const recentList = document.getElementById('recentAppointments');

    if (appointments.length === 0) {
        recentList.innerHTML = '<div class="empty-state">אין תורים</div>';
        return;
    }

    // Sort by timestamp (newest first)
    const sortedAppointments = appointments.sort((a, b) =>
        new Date(b.timestamp) - new Date(a.timestamp)
    );

    recentList.innerHTML = sortedAppointments.slice(0, 5).map((apt, index) => `
        <div class="recent-item">
            <div class="recent-item-title">${apt.name}</div>
            <div class="recent-item-subtitle">
                ${apt.service} - ${apt.date} ${apt.time}
            </div>
        </div>
    `).join('');
}

// Load Section Data
function loadSectionData(section) {
    switch(section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'appointments':
            loadAppointments();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'vip-members':
            loadVipMembers();
            break;
        case 'reviews':
            loadReviews();
            break;
        case 'services':
            loadServices();
            break;
    }
}

// Load Appointments
function loadAppointments(filters = {}) {
    let appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const container = document.getElementById('appointmentsList');

    // Apply filters
    if (filters.date) {
        appointments = appointments.filter(apt => apt.date === filters.date);
    }

    if (appointments.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📅</div><p>אין תורים להצגה</p></div>';
        return;
    }

    // Sort by date and time
    appointments.sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB - dateA;
    });

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>תאריך</th>
                    <th>שעה</th>
                    <th>לקוח</th>
                    <th>טלפון</th>
                    <th>אימייל</th>
                    <th>שירות</th>
                    <th>פעולות</th>
                </tr>
            </thead>
            <tbody>
                ${appointments.map((apt, index) => `
                    <tr>
                        <td>${apt.date}</td>
                        <td>${apt.time}</td>
                        <td>${apt.name}</td>
                        <td><a href="tel:${apt.phone}">${apt.phone}</a></td>
                        <td>${apt.email || '-'}</td>
                        <td>${apt.service}</td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-action btn-danger" onclick="deleteAppointment(${index})">מחק</button>
                                <a href="https://wa.me/972${apt.phone.replace(/^0/, '')}?text=שלום ${apt.name}, זאת הודעת תזכורת, התור שלך בתאריך-${apt.date} בשעה ${apt.time}"
                                   target="_blank" class="btn-action btn-success">WhatsApp</a>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Delete Appointment
function deleteAppointment(index) {
    if (confirm('האם אתה בטוח שברצונך למחוק את התור?')) {
        const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        appointments.splice(index, 1);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        loadAppointments();
        loadStats();
    }
}

// Load Customers
function loadCustomers() {
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const container = document.getElementById('customersList');

    // Group appointments by phone number
    const customerMap = {};
    appointments.forEach(apt => {
        if (!customerMap[apt.phone]) {
            customerMap[apt.phone] = {
                name: apt.name,
                phone: apt.phone,
                email: apt.email || '-',
                visits: 0,
                firstVisit: apt.timestamp
            };
        }
        customerMap[apt.phone].visits++;
    });

    const customers = Object.values(customerMap);

    if (customers.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👥</div><p>אין לקוחות רשומים</p></div>';
        return;
    }

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>שם</th>
                    <th>טלפון</th>
                    <th>אימייל</th>
                    <th>מספר ביקורים</th>
                    <th>תאריך הצטרפות</th>
                </tr>
            </thead>
            <tbody>
                ${customers.map(customer => `
                    <tr>
                        <td>${customer.name}</td>
                        <td><a href="tel:${customer.phone}">${customer.phone}</a></td>
                        <td>${customer.email}</td>
                        <td>${customer.visits}</td>
                        <td>${new Date(customer.firstVisit).toLocaleDateString('he-IL')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Load Reviews
function loadReviews() {
    const container = document.getElementById('reviewsList');
    container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">⭐</div><p>מערכת ביקורות תהיה זמינה בקרוב</p></div>';
}

// Load Services
function loadServices() {
    const container = document.getElementById('servicesList');

    const services = [
        { name: 'תספורת גברים', price: 50, description: 'תספורת מקצועית עם התייעצות אישית' },
        { name: 'תספורת ילדים', price: 130, description: 'תספורת מותאמת לילדים' },
        { name: 'עיצוב זקן', price: 35, description: 'עיצוב וגילוח זקן מקצועי' },
        { name: 'תספורת + זקן', price: 75, description: 'חבילה משולבת' },
        { name: 'גילוח חם', price: 120, description: 'גילוח מסורתי עם מגבת חמה' },
        { name: 'צבע שורש', price: 450, description: 'צביעת שורשים מקצועית' },
        { name: 'גוונים', price: 650, description: 'גוונים מלאים' },
        { name: 'אומברה', price: 870, description: 'טכניקת אומברה מקצועית' },
        { name: 'תספורת ישרה', price: 120, description: 'תספורת ישרה נשים' },
        { name: 'תספורת שכבות', price: 170, description: 'תספורת שכבות' },
        { name: 'החלקת קרטין', price: 380, description: 'החלקת קרטין' },
        { name: 'פן רגיל', price: 250, description: 'פן רגיל' },
        { name: 'עיצוב מיוחד', price: 600, description: 'עיצוב מיוחד לאירועים' }
    ];

    container.innerHTML = services.map(service => `
        <div class="service-card-admin">
            <div class="service-header">
                <div class="service-name">${service.name}</div>
                <div class="service-price">₪${service.price}</div>
            </div>
            <div class="service-details">
                <p>${service.description}</p>
            </div>
        </div>
    `).join('');
}

// Filters
document.getElementById('applyFilters')?.addEventListener('click', () => {
    const date = document.getElementById('filterDate').value;
    const filters = {};

    if (date) filters.date = date;

    loadAppointments(filters);
});

document.getElementById('clearFilters')?.addEventListener('click', () => {
    document.getElementById('filterDate').value = '';
    loadAppointments();
});

// Load VIP Members
function loadVipMembers(filters = {}) {
    let vipMembers = JSON.parse(localStorage.getItem('vipMembers') || '[]');
    const container = document.getElementById('vipMembersList');

    // Apply filters
    if (filters.paymentStatus) {
        vipMembers = vipMembers.filter(member => member.paymentStatus === filters.paymentStatus);
    }

    if (vipMembers.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">⭐</div><p>אין חברי VIP להצגה</p></div>';
        return;
    }

    // Sort by join date (newest first)
    vipMembers.sort((a, b) => new Date(b.joinDate) - new Date(a.joinDate));

    container.innerHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>שם מלא</th>
                    <th>טלפון</th>
                    <th>אימייל</th>
                    <th>תאריך הצטרפות</th>
                    <th>דמי הצטרפות</th>
                    <th>סטטוס תשלום</th>
                    <th>פעולות</th>
                </tr>
            </thead>
            <tbody>
                ${vipMembers.map((member, index) => `
                    <tr>
                        <td>${member.firstName} ${member.lastName}</td>
                        <td><a href="tel:${member.phone}">${member.phone}</a></td>
                        <td>${member.email}</td>
                        <td>${new Date(member.joinDate).toLocaleDateString('he-IL')}</td>
                        <td>₪${member.membershipFee}</td>
                        <td>
                            <span class="status-badge ${member.paymentStatus === 'paid' ? 'status-confirmed' : 'status-pending'}">
                                ${member.paymentStatus === 'paid' ? 'שולם' : 'ממתין לתשלום'}
                            </span>
                        </td>
                        <td>
                            <div class="action-buttons">
                                ${member.paymentStatus === 'pending' ?
                                    `<button class="btn-action btn-success" onclick="markAsPaid(${index})">סמן כשולם</button>` :
                                    `<button class="btn-action btn-info" onclick="markAsPending(${index})">סמן כממתין</button>`
                                }
                                <a href="https://wa.me/972${member.phone.replace(/^0/, '')}?text=שלום ${member.firstName}, תודה על הצטרפותך למועדון VIP! נשמח לראותך בקרוב 🎉"
                                   target="_blank" class="btn-action btn-success">WhatsApp</a>
                                <button class="btn-action btn-danger" onclick="deleteVipMember(${index})">מחק</button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Mark VIP member as paid
function markAsPaid(index) {
    const vipMembers = JSON.parse(localStorage.getItem('vipMembers') || '[]');
    vipMembers[index].paymentStatus = 'paid';
    localStorage.setItem('vipMembers', JSON.stringify(vipMembers));
    loadVipMembers();
}

// Mark VIP member as pending
function markAsPending(index) {
    const vipMembers = JSON.parse(localStorage.getItem('vipMembers') || '[]');
    vipMembers[index].paymentStatus = 'pending';
    localStorage.setItem('vipMembers', JSON.stringify(vipMembers));
    loadVipMembers();
}

// Delete VIP member
function deleteVipMember(index) {
    if (confirm('האם אתה בטוח שברצונך למחוק חבר VIP זה?')) {
        const vipMembers = JSON.parse(localStorage.getItem('vipMembers') || '[]');
        vipMembers.splice(index, 1);
        localStorage.setItem('vipMembers', JSON.stringify(vipMembers));
        loadVipMembers();
    }
}

// VIP Filters
document.getElementById('applyVipFilters')?.addEventListener('click', () => {
    const paymentStatus = document.getElementById('filterPaymentStatus').value;
    const filters = {};

    if (paymentStatus) filters.paymentStatus = paymentStatus;

    loadVipMembers(filters);
});

document.getElementById('clearVipFilters')?.addEventListener('click', () => {
    document.getElementById('filterPaymentStatus').value = '';
    loadVipMembers();
});

// Make functions global for onclick handlers
window.deleteAppointment = deleteAppointment;
window.markAsPaid = markAsPaid;
window.markAsPending = markAsPending;
window.deleteVipMember = deleteVipMember;
