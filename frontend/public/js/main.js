// API Base URL
const API_BASE = '/api';

// Global state
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// DOM Elements
const loginContainer = document.getElementById('login-container');
const registerContainer = document.getElementById('register-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const logoutBtn = document.getElementById('logout-btn');
const welcomeUser = document.getElementById('welcome-user');
const userRole = document.getElementById('user-role');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    if (authToken) {
        // Verify token and load dashboard
        verifyTokenAndLoadDashboard();
    } else {
        showLogin();
    }
}

function setupEventListeners() {
    // Auth forms
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    showRegisterBtn.addEventListener('click', showRegister);
    showLoginBtn.addEventListener('click', showLogin);
    logoutBtn.addEventListener('click', handleLogout);
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            loadSection(section);
        });
    });
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            authToken = data.data.token;
            localStorage.setItem('authToken', authToken);
            currentUser = data.data.user;
            showDashboard();
        } else {
            showAlert(data.message, 'danger');
        }
    } catch (error) {
        showAlert('Login failed. Please try again.', 'danger');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('reg-firstName').value,
        lastName: document.getElementById('reg-lastName').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value,
        phone: document.getElementById('reg-phone').value,
        address: document.getElementById('reg-address').value,
        role: 'client' // Default role for registration
    };
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Registration successful! Please login.', 'success');
            showLogin();
            registerForm.reset();
        } else {
            showAlert(data.message, 'danger');
        }
    } catch (error) {
        showAlert('Registration failed. Please try again.', 'danger');
    }
}

async function verifyTokenAndLoadDashboard() {
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.data.user;
            showDashboard();
        } else {
            localStorage.removeItem('authToken');
            authToken = null;
            showLogin();
        }
    } catch (error) {
        localStorage.removeItem('authToken');
        authToken = null;
        showLogin();
    }
}

function handleLogout() {
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    showLogin();
}

// UI functions
function showLogin() {
    loginContainer.classList.remove('d-none');
    registerContainer.classList.add('d-none');
    dashboardContainer.classList.add('d-none');
}

function showRegister() {
    loginContainer.classList.add('d-none');
    registerContainer.classList.remove('d-none');
    dashboardContainer.classList.add('d-none');
}

function showDashboard() {
    loginContainer.classList.add('d-none');
    registerContainer.classList.add('d-none');
    dashboardContainer.classList.remove('d-none');
    
    // Update UI with user info
    welcomeUser.textContent = `Welcome, ${currentUser.firstName} ${currentUser.lastName}`;
    userRole.textContent = `${currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)} Dashboard`;
    
    // Show/hide role-specific menu items
    document.querySelectorAll('.client-only').forEach(el => {
        el.style.display = currentUser.role === 'client' ? 'block' : 'none';
    });
    
    document.querySelectorAll('.lawyer-only').forEach(el => {
        el.style.display = currentUser.role === 'lawyer' ? 'block' : 'none';
    });
    
    // Load dashboard data
    loadDashboardData();
}

function showAlert(message, type) {
    // Remove any existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.querySelector('main').prepend(alert);
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}

// Section loading functions
function loadSection(section) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(el => {
        el.classList.add('d-none');
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to current nav link
    document.querySelector(`.nav-link[data-section="${section}"]`).classList.add('active');
    
    // Show selected section
    const sectionElement = document.getElementById(`${section}-section`);
    if (sectionElement) {
        sectionElement.classList.remove('d-none');
        loadSectionContent(section);
    }
}

async function loadSectionContent(section) {
    switch(section) {
        case 'dashboard':
            await loadDashboardData();
            break;
        case 'my-cases':
            await loadMyCases();
            break;
        case 'assigned-cases':
            await loadAssignedCases();
            break;
        case 'all-cases':
            await loadAllCases();
            break;
        case 'hearings':
            await loadHearings();
            break;
        case 'documents':
            await loadDocuments();
            break;
        case 'new-case':
            await loadNewCaseForm();
            break;
        case 'notifications':
            await loadNotifications();
            break;
        case 'profile':
            await loadProfile();
            break;
    }
}

async function loadDashboardData() {
    try {
        // Load stats
        const statsResponse = await fetch(`${API_BASE}/dashboard/stats`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (statsResponse.ok) {
            const statsData = await statsResponse.json();
            if (statsData.success) {
                document.getElementById('total-cases').textContent = statsData.data.totalCases || 0;
                document.getElementById('upcoming-hearings').textContent = statsData.data.upcomingHearings || 0;
                document.getElementById('pending-tasks').textContent = statsData.data.pendingTasks || 0;
                document.getElementById('new-documents').textContent = statsData.data.newDocuments || 0;
            }
        }
        
        // Load recent hearings
        const hearingsResponse = await fetch(`${API_BASE}/hearings?limit=5`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (hearingsResponse.ok) {
            const hearingsData = await hearingsResponse.json();
            const hearingsList = document.getElementById('recent-hearings-list');
            
            if (hearingsData.success && hearingsData.data.length > 0) {
                hearingsList.innerHTML = hearingsData.data.map(hearing => `
                    <div class="list-group-item">
                        <div class="d-flex w-100 justify-content-between">
                            <h6 class="mb-1">${hearing.title}</h6>
                            <small>${new Date(hearing.hearingDate).toLocaleDateString()}</small>
                        </div>
                        <p class="mb-1">${hearing.case.title} - ${hearing.location}</p>
                    </div>
                `).join('');
            } else {
                hearingsList.innerHTML = '<p class="text-center text-muted">No upcoming hearings</p>';
            }
        }
        
        // Load recent cases
        const casesEndpoint = currentUser.role === 'client' ? '/cases/my-cases' : '/cases';
        const casesResponse = await fetch(`${API_BASE}${casesEndpoint}?limit=5`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (casesResponse.ok) {
            const casesData = await casesResponse.json();
            const casesList = document.getElementById('recent-cases-list');
            
            if (casesData.success && casesData.data.length > 0) {
                casesList.innerHTML = casesData.data.map(caseItem => `
                    <div class="list-group-item">
                        <div class="d-flex w-100 justify-content-between">
                            <h6 class="mb-1">${caseItem.title}</h6>
                            <span class="badge bg-${getStatusBadgeColor(caseItem.status)}">${caseItem.status.replace('_', ' ')}</span>
                        </div>
                        <p class="mb-1">${caseItem.caseNumber} - ${caseItem.caseType}</p>
                    </div>
                `).join('');
            } else {
                casesList.innerHTML = '<p class="text-center text-muted">No recent cases</p>';
            }
        }
        
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function getStatusBadgeColor(status) {
    switch(status) {
        case 'open': return 'primary';
        case 'in_progress': return 'info';
        case 'closed': return 'success';
        case 'dismissed': return 'secondary';
        default: return 'light';
    }
}

// Placeholder functions for other sections
async function loadMyCases() {
    document.getElementById('my-cases-section').innerHTML = `
        <h2 class="mb-4">My Cases</h2>
        <div class="text-center">
            <p>Loading cases...</p>
        </div>
    `;
    
    // Implementation for loading client cases
}

async function loadAssignedCases() {
    document.getElementById('assigned-cases-section').innerHTML = `
        <h2 class="mb-4">Assigned Cases</h2>
        <div class="text-center">
            <p>Loading assigned cases...</p>
        </div>
    `;
    
    // Implementation for loading lawyer's assigned cases
}

async function loadAllCases() {
    document.getElementById('all-cases-section').innerHTML = `
        <h2 class="mb-4">All Cases</h2>
        <div class="text-center">
            <p>Loading all cases...</p>
        </div>
    `;
    
    // Implementation for loading all cases (admin/lawyer view)
}

async function loadHearings() {
    document.getElementById('hearings-section').innerHTML = `
        <h2 class="mb-4">Hearings</h2>
        <div class="text-center">
            <p>Loading hearings...</p>
        </div>
    `;
    
    // Implementation for loading hearings
}

async function loadDocuments() {
    document.getElementById('documents-section').innerHTML = `
        <h2 class="mb-4">Documents</h2>
        <div class="text-center">
            <p>Loading documents...</p>
        </div>
    `;
    
    // Implementation for loading documents
}

async function loadNewCaseForm() {
    document.getElementById('new-case-section').innerHTML = `
        <h2 class="mb-4">Create New Case</h2>
        <div class="row justify-content-center">
            <div class="col-md-8">
                <div class="card">
                    <div class="card-body">
                        <form id="new-case-form">
                            <div class="mb-3">
                                <label for="case-title" class="form-label">Case Title</label>
                                <input type="text" class="form-control" id="case-title" required>
                            </div>
                            <div class="mb-3">
                                <label for="case-type" class="form-label">Case Type</label>
                                <select class="form-select" id="case-type" required>
                                    <option value="">Select case type</option>
                                    <option value="criminal">Criminal Case</option>
                                    <option value="civil">Civil Case</option>
                                    <option value="family">Family Law Case</option>
                                    <option value="personal_injury">Personal Injury Case</option>
                                    <option value="divorce">Divorce Case</option>
                                    <option value="corporate">Corporate Case</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label for="case-description" class="form-label">Description</label>
                                <textarea class="form-control" id="case-description" rows="4" required></textarea>
                            </div>
                            <div class="mb-3">
                                <label for="filing-date" class="form-label">Filing Date</label>
                                <input type="date" class="form-control" id="filing-date" required>
                            </div>
                            <div class="mb-3">
                                <label for="court" class="form-label">Court</label>
                                <input type="text" class="form-control" id="court">
                            </div>
                            <button type="submit" class="btn btn-primary">Create Case</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add form submission handler
    document.getElementById('new-case-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const caseData = {
            title: document.getElementById('case-title').value,
            caseType: document.getElementById('case-type').value,
            description: document.getElementById('case-description').value,
            filingDate: document.getElementById('filing-date').value,
            court: document.getElementById('court').value
        };
        
        try {
            const response = await fetch(`${API_BASE}/cases`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(caseData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                showAlert('Case created successfully!', 'success');
                this.reset();
                loadSection('my-cases');
            } else {
                showAlert(data.message, 'danger');
            }
        } catch (error) {
            showAlert('Error creating case. Please try again.', 'danger');
        }
    });
}

async function loadNotifications() {
    document.getElementById('notifications-section').innerHTML = `
        <h2 class="mb-4">Notifications</h2>
        <div class="text-center">
            <p>Loading notifications...</p>
        </div>
    `;
    
    // Implementation for loading notifications
}

async function loadProfile() {
    document.getElementById('profile-section').innerHTML = `
        <h2 class="mb-4">My Profile</h2>
        <div class="row justify-content-center">
            <div class="col-md-8">
                <div class="card">
                    <div class="card-body">
                        <form id="profile-form">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label for="profile-firstName" class="form-label">First Name</label>
                                        <input type="text" class="form-control" id="profile-firstName" value="${currentUser.firstName}" required>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label for="profile-lastName" class="form-label">Last Name</label>
                                        <input type="text" class="form-control" id="profile-lastName" value="${currentUser.lastName}" required>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label for="profile-email" class="form-label">Email address</label>
                                <input type="email" class="form-control" id="profile-email" value="${currentUser.email}" disabled>
                                <div class="form-text">Email cannot be changed</div>
                            </div>
                            <div class="mb-3">
                                <label for="profile-phone" class="form-label">Phone Number</label>
                                <input type="tel" class="form-control" id="profile-phone" value="${currentUser.phone || ''}">
                            </div>
                            <div class="mb-3">
                                <label for="profile-address" class="form-label">Address</label>
                                <textarea class="form-control" id="profile-address" rows="2">${currentUser.address || ''}</textarea>
                            </div>
                            <button type="submit" class="btn btn-primary">Update Profile</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add form submission handler
    document.getElementById('profile-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const profileData = {
            firstName: document.getElementById('profile-firstName').value,
            lastName: document.getElementById('profile-lastName').value,
            phone: document.getElementById('profile-phone').value,
            address: document.getElementById('profile-address').value
        };
        
        try {
            const response = await fetch(`${API_BASE}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(profileData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                showAlert('Profile updated successfully!', 'success');
                currentUser = data.data.user;
                welcomeUser.textContent = `Welcome, ${currentUser.firstName} ${currentUser.lastName}`;
            } else {
                showAlert(data.message, 'danger');
            }
        } catch (error) {
            showAlert('Error updating profile. Please try again.', 'danger');
        }
    });
}