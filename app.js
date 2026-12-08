let CONFIG;
let categories = [];
let tasks = [];
let editingId = null;

const $ = (id) => document.getElementById(id);

function showMessage(text) { $('message').textContent = text || ''; }

async function api(path, options = {}) {
  const res = await fetch(`${CONFIG.supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: CONFIG.supabaseKey,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json().catch(() => null);
}

// GET /categories?select=*
async function loadCategories() {
  categories = await api('categories?select=*&order=id.asc');
  renderCategorySelects();
}

// GET /tasks?select=*,categories(name) + optional filters
async function loadTasks() {
  let q = 'tasks?select=*,categories(name)&order=id.asc';
  const cat = $('filter-category').value;
  const status = $('filter-status').value;
  if (cat) q += `&category_id=eq.${cat}`;
  if (status) q += `&completed=eq.${status}`;
  tasks = await api(q);
  renderTasks();
}

function renderCategorySelects() {
  const taskSel = $('task-category');
  const filterSel = $('filter-category');
  const prevTask = taskSel.value;
  const prevFilter = filterSel.value;

  taskSel.innerHTML = '';
  categories.forEach((c) => taskSel.add(new Option(c.name, c.id)));
  if (prevTask) taskSel.value = prevTask;

  filterSel.innerHTML = '';
  filterSel.add(new Option('All', ''));
  categories.forEach((c) => filterSel.add(new Option(c.name, c.id)));
  filterSel.value = prevFilter;
}

function renderTasks() {
  const list = $('task-list');
  list.innerHTML = '';
  if (!tasks.length) {
    list.innerHTML = '<li>No tasks found.</li>';
    return;
  }
  tasks.forEach((t) => {
    const li = document.createElement('li');
    if (t.completed) li.className = 'done';

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = t.completed;
    box.onchange = () => run(() => toggleTask(t));

    const info = document.createElement('div');
    info.className = 'info';
    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = t.title;
    const desc = document.createElement('small');
    desc.textContent = t.description || '';
    info.append(title, desc);

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = t.categories ? t.categories.name : 'No category';

    const edit = document.createElement('button');
    edit.textContent = 'Edit';
    edit.onclick = () => startEdit(t);

    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = () => run(() => deleteTask(t));

    li.append(box, info, badge, edit, del);
    list.append(li);
  });
}

// PATCH /tasks?id=eq.X
async function toggleTask(t) {
  await api(`tasks?id=eq.${t.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ completed: !t.completed })
  });
  await loadTasks();
}

async function deleteTask(t) {
  if (!confirm(`Delete "${t.title}"?`)) return;
  await api(`tasks?id=eq.${t.id}`, { method: 'DELETE' });
  await loadTasks();
}

function startEdit(t) {
  editingId = t.id;
  $('task-title').value = t.title;
  $('task-description').value = t.description || '';
  $('task-category').value = t.category_id;
  $('form-title').textContent = 'Edit task';
  $('task-submit').textContent = 'Save changes';
  $('task-cancel').hidden = false;
  $('task-title').focus();
}

function resetForm() {
  editingId = null;
  $('task-form').reset();
  $('form-title').textContent = 'Add task';
  $('task-submit').textContent = 'Add task';
  $('task-cancel').hidden = true;
}

async function run(fn) {
  try { showMessage(''); await fn(); }
  catch (e) { console.error(e); showMessage('Error: ' + e.message); }
}

$('task-form').onsubmit = (e) => {
  e.preventDefault();
  run(async () => {
    const body = {
      title: $('task-title').value.trim(),
      description: $('task-description').value.trim() || null,
      category_id: Number($('task-category').value)
    };
    if (editingId) {
      await api(`tasks?id=eq.${editingId}`, { method: 'PATCH', body: JSON.stringify(body) });
    } else {
      await api('tasks', { method: 'POST', body: JSON.stringify(body) });
    }
    resetForm();
    await loadTasks();
  });
};

$('task-cancel').onclick = resetForm;

// POST /categories
$('category-form').onsubmit = (e) => {
  e.preventDefault();
  run(async () => {
    await api('categories', {
      method: 'POST',
      body: JSON.stringify({ name: $('category-name').value.trim() })
    });
    $('category-name').value = '';
    await loadCategories();
  });
};

$('filter-category').onchange = () => run(loadTasks);
$('filter-status').onchange = () => run(loadTasks);

run(async () => {
  CONFIG = await (await fetch('config.json')).json();
  await loadCategories();
  await loadTasks();
});