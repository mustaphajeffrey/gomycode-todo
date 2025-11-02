const $ = sel => document.querySelector(sel);
const qs = sel => document.querySelectorAll(sel);
const STORAGE_KEY = 'gomycode_todos_v1';

let state = { tasks: [], filter: 'all' };

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,7);
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state.tasks = raw ? JSON.parse(raw) : [];
  } catch (e) { state.tasks = []; }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function escapeHtml(s) {
  return s.replace(/[&<>\"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '\"':'&quot;', "'":'&#39;'
  }[c]));
}

function render() {
  const list = $('#tasksList');
  list.innerHTML = '';
  const filtered = state.tasks.filter(t => {
    if (state.filter === 'active') return !t.done;
    if (state.filter === 'completed') return t.done;
    return true;
  });

  $('#emptyState').hidden = filtered.length !== 0;

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task' + (task.done ? ' done' : '');
    li.dataset.id = task.id;
    li.innerHTML = `
      <label style="display:flex;align-items:center;gap:12px;flex:1">
        <input type="checkbox" ${task.done ? 'checked' : ''}>
        <div class="title">${escapeHtml(task.title)}</div>
      </label>
      <div class="actions">
        <button class="icon edit">✏️</button>
        <button class="icon delete">🗑️</button>
      </div>
    `;
    li.querySelector('input[type=checkbox]').addEventListener('change', e => toggleDone(task.id, e.target.checked));
    li.querySelector('.delete').addEventListener('click', () => removeTask(task.id));
    li.querySelector('.edit').addEventListener('click', () => startEdit(task.id));
    li.addEventListener('dblclick', () => startEdit(task.id));
    list.appendChild(li);
  });

  $('#count').textContent = `${state.tasks.length} task${state.tasks.length === 1 ? '' : 's'}`;
  qs('.filters button').forEach(b => b.classList.toggle('active', b.dataset.filter === state.filter));
}

function addTask(title) {
  if (!title || !title.trim()) return;
  const t = { id: uid(), title: title.trim(), done: false, created: Date.now() };
  state.tasks.unshift(t);
  save(); render();
}

function removeTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  save(); render();
}

function toggleDone(id, done) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  t.done = done;
  save(); render();
}

function startEdit(id) {
  const t = state.tasks.find(x => x.id === id);
  if (!t) return;
  const newTitle = prompt('Edit task', t.title);
  if (newTitle === null) return;
  t.title = newTitle.trim();
  save(); render();
}

function clearCompleted() {
  state.tasks = state.tasks.filter(t => !t.done);
  save(); render();
}

function exportTasks() {
  const data = JSON.stringify(state.tasks, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gomycode-todos.json';
  a.click();
  URL.revokeObjectURL(url);
}

$('#addBtn').addEventListener('click', () => {
  const v = $('#newTask').value;
  addTask(v);
  $('#newTask').value = '';
  $('#newTask').focus();
});
$('#newTask').addEventListener('keydown', e => { if (e.key === 'Enter') $('#addBtn').click(); });
qs('.filters button').forEach(b => b.addEventListener('click', () => { state.filter = b.dataset.filter; render(); }));
$('#clearCompleted').addEventListener('click', clearCompleted);
$('#exportBtn').addEventListener('click', exportTasks);

load();
render();

document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'k') {
    e.preventDefault();
    $('#newTask').focus();
  }
});

