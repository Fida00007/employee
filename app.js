// app.js - simple client-side router + fetch to external API

const API_URL = 'https://jsonplaceholder.typicode.com/users';

// Elements
const dashboardView = document.getElementById('dashboard-view');
const formView = document.getElementById('form-view');
const usersTbody = document.getElementById('usersTbody');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');
const tableContainer = document.getElementById('tableContainer');
const refreshBtn = document.getElementById('refreshBtn');

const employeeForm = document.getElementById('employeeForm');
const formMessage = document.getElementById('formMessage');
const formReset = document.getElementById('formReset');

// Simple client-side "routing" using hash
function router() {
  const hash = location.hash || '#/';
  if (hash.startsWith('#/form')) {
    showForm();
  } else {
    showDashboard();
  }
}

function showDashboard() {
  formView.style.display = 'none';
  dashboardView.style.display = 'block';
  // fetch data if not loaded, or when refresh clicked
  // We'll always fetch on show to reflect "Refresh"
  fetchUsers();
  updateActiveNav('nav-home');
}

function showForm() {
  dashboardView.style.display = 'none';
  formView.style.display = 'block';
  updateActiveNav('nav-form');
}

// highlight active nav link
function updateActiveNav(activeId) {
  document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));
  const el = document.getElementById(activeId);
  if (el) el.classList.add('active');
}

// Fetch users from external API and render in table
async function fetchUsers() {
  loadingEl.style.display = 'block';
  errorEl.classList.add('d-none');
  tableContainer.style.display = 'none';
  usersTbody.innerHTML = '';

  try {
    const resp = await fetch(API_URL);
    if (!resp.ok) throw new Error('Network response not ok: ' + resp.status);
    const data = await resp.json();

    // data is an array of user objects
    if (!Array.isArray(data)) throw new Error('Unexpected response format');

    // Populate table
    usersTbody.innerHTML = data.map(user => `
      <tr>
        <td>${escapeHtml(String(user.id))}</td>
        <td>${escapeHtml(user.name)}</td>
        <td>${escapeHtml(user.email)}</td>
      </tr>
    `).join('');

    tableContainer.style.display = '';
  } catch (err) {
    errorEl.textContent = 'Failed to load data: ' + err.message;
    errorEl.classList.remove('d-none');
  } finally {
    loadingEl.style.display = 'none';
  }
}

// Basic form behaviour — local-only save
employeeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const designation = document.getElementById('designation').value.trim();
  const location = document.getElementById('location').value.trim();
  const salary = document.getElementById('salary').value.trim();

  if (!name) {
    showFormMessage('Please enter a name.', 'danger');
    return;
  }

  const record = { name, designation, location, salary: salary ? Number(salary) : null, savedAt: new Date().toISOString() };

  // For demo: save to localStorage (optional) so user can see something happen locally.
  const stored = JSON.parse(localStorage.getItem('localEmployees') || '[]');
  stored.push(record);
  localStorage.setItem('localEmployees', JSON.stringify(stored));

  showFormMessage('Saved locally. (No server POST as requested.)', 'success');
  employeeForm.reset();
});

formReset.addEventListener('click', () => {
  employeeForm.reset();
  formMessage.innerHTML = '';
});

// small helper to show messages under form
function showFormMessage(msg, level='info') {
  formMessage.innerHTML = `<div class="alert alert-${level}">${escapeHtml(msg)}</div>`;
}

// simple escape to avoid any accidental HTML injection when rendering
function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Refresh button
refreshBtn.addEventListener('click', fetchUsers);

// Listen for hash changes
window.addEventListener('hashchange', router);

// initial route on load
router();
