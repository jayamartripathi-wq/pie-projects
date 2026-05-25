// Simple JavaScript for Public Issue Reporting System

// Helper functions for localStorage data
function getUsers() {
  const users = localStorage.getItem('pus_users');
  return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
  localStorage.setItem('pus_users', JSON.stringify(users));
}

function getComplaints() {
  const complaints = localStorage.getItem('pus_complaints');
  return complaints ? JSON.parse(complaints) : [];
}

function saveComplaints(complaints) {
  localStorage.setItem('pus_complaints', JSON.stringify(complaints));
}

function setCurrentUser(user) {
  localStorage.setItem('pus_currentUser', JSON.stringify(user));
}

function getCurrentUser() {
  const user = localStorage.getItem('pus_currentUser');
  return user ? JSON.parse(user) : null;
}

function clearCurrentUser() {
  localStorage.removeItem('pus_currentUser');
}

function showMessage(message) {
  const messageElement = document.getElementById('message');
  if (messageElement) {
    messageElement.textContent = message;
  }
}

function validateEmail(email) {
  return email.includes('@') && email.includes('.');
}

function goToPage(url) {
  window.location.href = url;
}

// Registration logic
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!name || !email || !password) {
      showMessage('Please fill in all fields.');
      return;
    }

    if (!validateEmail(email)) {
      showMessage('Please enter a valid email address.');
      return;
    }

    const users = getUsers();
    const existingUser = users.find((user) => user.email === email);

    if (existingUser) {
      showMessage('Email already registered. Try login.');
      return;
    }

    users.push({ name, email, password, role: 'user' });
    saveUsers(users);
    showMessage('Registration successful! Redirecting to login...');

    setTimeout(() => {
      goToPage('login.html');
    }, 1200);
  });
}

// User login logic
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      showMessage('Please enter email and password.');
      return;
    }

    const users = getUsers();
    const foundUser = users.find((user) => user.email === email && user.password === password);

    if (!foundUser) {
      showMessage('Invalid login credentials.');
      return;
    }

    setCurrentUser({ email: foundUser.email, name: foundUser.name, role: 'user' });
    showMessage('Login successful! Redirecting...');
    setTimeout(() => {
      goToPage('dashboard.html');
    }, 900);
  });
}

// Admin login logic
const adminLoginForm = document.getElementById('adminLoginForm');
if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value.trim();

    const adminEmail = 'admin@admin.com';
    const adminPassword = 'admin123';

    if (!email || !password) {
      showMessage('Please enter admin email and password.');
      return;
    }

    if (email === adminEmail && password === adminPassword) {
      setCurrentUser({ email, name: 'Admin', role: 'admin' });
      showMessage('Admin login successful! Redirecting...');
      setTimeout(() => {
        goToPage('admin-dashboard.html');
      }, 900);
    } else {
      showMessage('Invalid admin credentials.');
    }
  });
}

// Logout on pages that have button
const logoutButton = document.getElementById('logoutButton');
if (logoutButton) {
  logoutButton.addEventListener('click', function (event) {
    event.preventDefault();
    clearCurrentUser();
    goToPage('index.html');
  });
}

// Report issue page logic
const reportForm = document.getElementById('reportForm');
if (reportForm) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'user') {
    goToPage('login.html');
  }

  reportForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const title = document.getElementById('title').value.trim();
    const type = document.getElementById('type').value;
    const location = document.getElementById('location').value.trim();
    const description = document.getElementById('description').value.trim();

    if (!title || !type || !location || !description) {
      showMessage('Please fill in all fields.');
      return;
    }

    const complaints = getComplaints();
    const newComplaint = {
      id: Date.now(),
      title,
      type,
      location,
      description,
      status: 'New',
      owner: currentUser.email,
      createdAt: new Date().toLocaleString(),
    };

    complaints.push(newComplaint);
    saveComplaints(complaints);
    showMessage('Issue submitted successfully!');

    reportForm.reset();
  });
}

// Dashboard page logic for user
const complaintList = document.getElementById('complaintList');
if (complaintList) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'user') {
    goToPage('login.html');
  }

  const welcomeText = document.getElementById('welcomeText');
  welcomeText.textContent = `Hello, ${currentUser.name}.`;

  const complaints = getComplaints().filter((item) => item.owner === currentUser.email);

  if (complaints.length === 0) {
    document.getElementById('emptyMessage').textContent = 'You have not submitted any complaints yet. Please report an issue.';
  } else {
    complaints.reverse().forEach((complaint) => {
      const card = document.createElement('div');
      card.className = 'complaint-card';
      card.innerHTML = `
        <h3>${complaint.title}</h3>
        <p><strong>Type:</strong> ${complaint.type}</p>
        <p><strong>Location:</strong> ${complaint.location}</p>
        <p><strong>Description:</strong> ${complaint.description}</p>
        <p><strong>Submitted:</strong> ${complaint.createdAt}</p>
        <span class="status-badge ${complaint.status === 'New' ? 'status-new' : complaint.status === 'In Progress' ? 'status-progress' : 'status-resolved'}">${complaint.status}</span>
      `;
      complaintList.appendChild(card);
    });
  }
}

// Admin dashboard logic
const adminComplaintList = document.getElementById('adminComplaintList');
if (adminComplaintList) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    goToPage('admin.html');
  }

  const complaints = getComplaints();

  if (complaints.length === 0) {
    document.getElementById('emptyMessage').textContent = 'No complaints found. Waiting for user reports.';
  } else {
    complaints.slice().reverse().forEach((complaint) => {
      const card = document.createElement('div');
      card.className = 'complaint-card';
      card.innerHTML = `
        <h3>${complaint.title}</h3>
        <p><strong>User:</strong> ${complaint.owner}</p>
        <p><strong>Type:</strong> ${complaint.type}</p>
        <p><strong>Location:</strong> ${complaint.location}</p>
        <p><strong>Description:</strong> ${complaint.description}</p>
        <p><strong>Submitted:</strong> ${complaint.createdAt}</p>
        <span class="status-badge ${complaint.status === 'New' ? 'status-new' : complaint.status === 'In Progress' ? 'status-progress' : 'status-resolved'}">${complaint.status}</span>
        <div class="card-actions">
          <button class="btn-secondary-action" onclick="updateStatus(${complaint.id})">Update Status</button>
          <button class="btn-danger" onclick="deleteComplaint(${complaint.id})">Delete</button>
        </div>
      `;
      adminComplaintList.appendChild(card);
    });
  }
}

// This function is used by buttons in admin dashboard
function updateStatus(complaintId) {
  const complaints = getComplaints();
  const index = complaints.findIndex((item) => item.id === complaintId);
  if (index === -1) return;

  if (complaints[index].status === 'New') {
    complaints[index].status = 'In Progress';
  } else if (complaints[index].status === 'In Progress') {
    complaints[index].status = 'Resolved';
  } else {
    complaints[index].status = 'Resolved';
  }

  saveComplaints(complaints);
  goToPage('admin-dashboard.html');
}

function deleteComplaint(complaintId) {
  const complaints = getComplaints().filter((item) => item.id !== complaintId);
  saveComplaints(complaints);
  goToPage('admin-dashboard.html');
}

// Keep localStorage data simple and easy to explain in viva
