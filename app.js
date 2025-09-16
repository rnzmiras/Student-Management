// Student Management app (CRUD) using AJAX to load initial students.json
// Changes are kept in-memory; use 'Save JSON (Download)' to export current data.

const API_JSON = 'students.json'; // initial data file
let students = []; // in-memory store
let editingIndex = -1;

const $ = sel => document.querySelector(sel);
const tbody = document.querySelector('#studentsTable tbody');
const btnAdd = $('#btnAdd');
const btnDownload = $('#btnDownload');
const formModal = $('#formModal');
const studentForm = $('#studentForm');
const formTitle = $('#formTitle');
const btnCancel = $('#btnCancel');
const searchInput = $('#search');

function fetchInitial() {
  fetch(API_JSON)
    .then(r => {
      if (!r.ok) throw new Error('Failed to load ' + API_JSON);
      return r.json();
    })
    .then(data => {
      students = Array.isArray(data) ? data : [];
      renderTable();
    })
    .catch(err => {
      console.error(err);
      // fallback: empty list
      students = [];
      renderTable();
    });
}

function renderTable(filter='') {
  tbody.innerHTML = '';
  const filtered = students.filter(s => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (s.id+'').toLowerCase().includes(q) || (s.name||'').toLowerCase().includes(q);
  });
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#64748b">No records</td></tr>';
    return;
  }
  filtered.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(s.id)}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.course)}</td>
      <td>${escapeHtml(s.year)}</td>
      <td class="actions">
        <button class="edit" data-idx="${idx}">Edit</button>
        <button class="delete" data-idx="${idx}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// helpers
function escapeHtml(s){ return String(s==null ? '' : s)
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

function openForm(mode='add', index=-1) {
  formModal.classList.remove('hidden');
  if (mode === 'add') {
    formTitle.textContent = 'Add Student';
    studentForm.id.value = '';
    studentForm.name.value = '';
    studentForm.course.value = '';
    studentForm.year.value = '';
    editingIndex = -1;
  } else {
    formTitle.textContent = 'Edit Student';
    const s = students[index];
    studentForm.id.value = s.id;
    studentForm.name.value = s.name;
    studentForm.course.value = s.course;
    studentForm.year.value = s.year;
    editingIndex = index;
  }
}

function closeForm() {
  formModal.classList.add('hidden');
  editingIndex = -1;
}

btnAdd.addEventListener('click', () => openForm('add'));
btnCancel.addEventListener('click', closeForm);

studentForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newObj = {
    id: studentForm.id.value.trim(),
    name: studentForm.name.value.trim(),
    course: studentForm.course.value.trim(),
    year: studentForm.year.value.trim()
  };
  if (!newObj.id || !newObj.name) {
    alert('ID and Name are required.');
    return;
  }
  if (editingIndex === -1) {
    // Create - ensure unique id
    if (students.some(s => s.id === newObj.id)) {
      alert('ID already exists. Use a unique ID.');
      return;
    }
    students.push(newObj);
  } else {
    // Update
    students[editingIndex] = newObj;
  }
  renderTable(searchInput.value);
  closeForm();
});

// delegate edit/delete
tbody.addEventListener('click', (ev) => {
  const btn = ev.target.closest('button');
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  if (btn.classList.contains('edit')) {
    openForm('edit', idx);
  } else if (btn.classList.contains('delete')) {
    if (confirm('Delete this student?')) {
      students.splice(idx,1);
      renderTable(searchInput.value);
    }
  }
});

btnDownload.addEventListener('click', () => {
  const dataStr = JSON.stringify(students, null, 2);
  const blob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'students_export.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

searchInput.addEventListener('input', (e) => {
  renderTable(e.target.value);
});

// initial load
fetchInitial();
