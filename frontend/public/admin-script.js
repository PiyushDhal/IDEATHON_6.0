// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token || user.role !== 'admin') {
    window.location.href = 'admin-login.html';
}

document.getElementById('userInfo').textContent = `Logged in as: ${user.name}`;

let currentTab = 'users';

// Load stats
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/admin/stats`, {
            headers: getAuthHeaders()
        });

        const stats = await response.json();

        document.getElementById('totalUsers').textContent = stats.totalUsers;
        document.getElementById('totalStudents').textContent = stats.totalStudents;
        document.getElementById('totalRequests').textContent = stats.totalRequests;
        document.getElementById('activeRequests').textContent = stats.activeRequests;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Tab switching
function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    
    document.querySelector(`[data-testid="${tab}-tab"]`).classList.add('active');
    document.getElementById(`${tab}Tab`).classList.add('active');

    if (tab === 'users') loadUsers();
    else if (tab === 'students') loadStudents();
    else if (tab === 'requests') loadRequests();
    else if (tab === 'logs') loadLogs();
}

// Load users
async function loadUsers() {
    const container = document.getElementById('usersList');
    
    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            headers: getAuthHeaders()
        });

        const users = await response.json();

        if (users.length === 0) {
            container.innerHTML = '<div class="empty-state">No users found</div>';
            return;
        }

        const tableHTML = `
            <table data-testid="users-table">
                <thead>
                    <tr>
                        <th>User ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Department</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(u => `
                        <tr data-testid="user-row-${u.userId}">
                            <td>${u.userId}</td>
                            <td>${u.name}</td>
                            <td>${u.email}</td>
                            <td><span class="role-badge">${u.role}</span></td>
                            <td>${u.department || u.hostel || '-'}</td>
                            <td><button class="btn-danger btn-sm" data-testid="delete-user-${u.userId}" onclick="deleteUser('${u.userId}')">Delete</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    } catch (error) {
        container.innerHTML = '<div class="error-message">Failed to load users</div>';
    }
}

// Load students
async function loadStudents() {
    const container = document.getElementById('studentsList');
    
    try {
        const response = await fetch(`${API_URL}/admin/students`, {
            headers: getAuthHeaders()
        });

        const students = await response.json();

        if (students.length === 0) {
            container.innerHTML = '<div class="empty-state">No students found</div>';
            return;
        }

        const tableHTML = `
            <table data-testid="students-table">
                <thead>
                    <tr>
                        <th>Reg No</th>
                        <th>Name</th>
                        <th>Department</th>
                        <th>Year</th>
                        <th>Hostel</th>
                        <th>Phone</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.map(s => `
                        <tr data-testid="student-row-${s.registrationNumber}">
                            <td>${s.registrationNumber}</td>
                            <td>${s.name}</td>
                            <td>${s.department || '-'}</td>
                            <td>${s.year || '-'}</td>
                            <td>${s.hostel || '-'}</td>
                            <td>${s.phoneNumber || '-'}</td>
                            <td><button class="btn-danger btn-sm" data-testid="delete-student-${s.registrationNumber}" onclick="deleteStudent('${s.registrationNumber}')">Delete</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    } catch (error) {
        container.innerHTML = '<div class="error-message">Failed to load students</div>';
    }
}

// Load requests
async function loadRequests() {
    const container = document.getElementById('requestsList');
    
    try {
        const response = await fetch(`${API_URL}/admin/requests`, {
            headers: getAuthHeaders()
        });

        const requests = await response.json();

        if (requests.length === 0) {
            container.innerHTML = '<div class="empty-state">No requests found</div>';
            return;
        }

        const tableHTML = `
            <table data-testid="requests-table">
                <thead>
                    <tr>
                        <th>Request ID</th>
                        <th>Student</th>
                        <th>Requested By</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${requests.map(req => `
                        <tr>
                            <td>${req.requestId}</td>
                            <td>${req.student.name}<br><small>${req.student.registrationNumber}</small></td>
                            <td>${req.requestedBy.name}<br><small>(${req.requestedBy.role})</small></td>
                            <td>${req.location.description}</td>
                            <td><span class="status-badge status-${req.status.toLowerCase().replace(/ /g, '-')}">${req.status}</span></td>
                            <td>${formatDate(req.createdAt)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    } catch (error) {
        container.innerHTML = '<div class="error-message">Failed to load requests</div>';
    }
}

// Load audit logs
async function loadLogs() {
    const container = document.getElementById('logsList');
    
    try {
        const response = await fetch(`${API_URL}/admin/logs`, {
            headers: getAuthHeaders()
        });

        const logs = await response.json();

        if (logs.length === 0) {
            container.innerHTML = '<div class="empty-state">No logs found</div>';
            return;
        }

        const tableHTML = `
            <table data-testid="logs-table">
                <thead>
                    <tr>
                        <th>Action</th>
                        <th>Performed By</th>
                        <th>Timestamp</th>
                    </tr>
                </thead>
                <tbody>
                    ${logs.map(log => `
                        <tr>
                            <td>${log.action}</td>
                            <td>${log.performedBy ? log.performedBy.name : 'System'}<br><small>${log.performedBy ? log.performedBy.role : ''}</small></td>
                            <td>${formatDate(log.timestamp)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    } catch (error) {
        container.innerHTML = '<div class="error-message">Failed to load logs</div>';
    }
}

// User modal
function openUserModal() {
    document.getElementById('userModal').classList.add('active');
}

function closeUserModal() {
    document.getElementById('userModal').classList.remove('active');
    document.getElementById('userForm').reset();
    document.getElementById('userModalError').innerHTML = '';
    document.getElementById('userSuccessMessage').innerHTML = '';
}

// Student modal
function openStudentModal() {
    document.getElementById('studentModal').classList.add('active');
}

function closeStudentModal() {
    document.getElementById('studentModal').classList.remove('active');
    document.getElementById('studentForm').reset();
    document.getElementById('studentModalError').innerHTML = '';
    document.getElementById('studentSuccessMessage').innerHTML = '';
}

// Create user
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const modalError = document.getElementById('userModalError');
    const successMessage = document.getElementById('userSuccessMessage');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    modalError.innerHTML = '';
    successMessage.innerHTML = '';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating...';

    const formData = {
        userId: document.getElementById('userId').value,
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        password: document.getElementById('userPassword').value,
        role: document.getElementById('userRole').value,
        department: document.getElementById('userDepartment').value,
        hostel: document.getElementById('userHostel').value
    };

    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to create user');
        }

        successMessage.innerHTML = '<div class="alert-success">User created successfully!</div>';
        e.target.reset();
        
        setTimeout(() => {
            closeUserModal();
            loadUsers();
            loadStats();
        }, 1500);
    } catch (error) {
        modalError.appendChild(showError(error.message));
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create User';
    }
});

// Create student
document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const modalError = document.getElementById('studentModalError');
    const successMessage = document.getElementById('studentSuccessMessage');
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    modalError.innerHTML = '';
    successMessage.innerHTML = '';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating...';

    const formData = {
        registrationNumber: document.getElementById('studentRegNo').value,
        name: document.getElementById('studentName').value,
        department: document.getElementById('studentDepartment').value,
        year: document.getElementById('studentYear').value,
        hostel: document.getElementById('studentHostel').value,
        roomNumber: document.getElementById('studentRoom').value,
        phoneNumber: document.getElementById('studentPhone').value,
        emergencyContact: document.getElementById('studentEmergency').value,
        bloodGroup: document.getElementById('studentBlood').value,
        medicalHistory: document.getElementById('studentMedical').value
    };

    try {
        const response = await fetch(`${API_URL}/admin/students`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to create student');
        }

        successMessage.innerHTML = '<div class="alert-success">Student created successfully!</div>';
        e.target.reset();
        
        setTimeout(() => {
            closeStudentModal();
            loadStudents();
            loadStats();
        }, 1500);
    } catch (error) {
        modalError.appendChild(showError(error.message));
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Student';
    }
});

// Delete user
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const response = await fetch(`${API_URL}/admin/users/${userId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (response.ok) {
            loadUsers();
            loadStats();
        } else {
            alert('Failed to delete user');
        }
    } catch (error) {
        alert('Error deleting user');
    }
}

// Delete student
async function deleteStudent(regNo) {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
        const response = await fetch(`${API_URL}/admin/students/${regNo}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        if (response.ok) {
            loadStudents();
            loadStats();
        } else {
            alert('Failed to delete student');
        }
    } catch (error) {
        alert('Error deleting student');
    }
}

// Initial load
loadStats();
loadUsers();

// Auto-refresh stats every 30 seconds
setInterval(loadStats, 30000);
