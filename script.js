const STORAGE_KEY = 'simple-kanban-board-v1';
const COLUMNS = ['todo', 'doing', 'done'];
const DEFAULT_TASKS = [
  { id: 'welcome-1', text: 'Запланировано', status: 'todo', createdAt: Date.now() },
  { id: 'welcome-2', text: 'В разработке', status: 'doing', createdAt: Date.now() },
  { id: 'welcome-3', text: 'Готово', status: 'done', createdAt: Date.now() }
];

const taskForm = document.querySelector('#task-form');
const taskInput = document.querySelector('#task-input');
const toast = document.querySelector('#toast');
let tasks = loadTasks();
if (tasks === null) {
  tasks = DEFAULT_TASKS;
}
let toastTimer;

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) {
      return null;
    }
    return JSON.parse(savedTasks);
  } catch (error) {
    console.error('Не удалось прочитать сохранённую доску:', error);
    return null;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(new Date(timestamp));
}

function renderBoard() {
  COLUMNS.forEach((status) => {
    const list = document.querySelector(`#list-${status}`);
    const columnTasks = tasks.filter((task) => task.status === status);
    list.replaceChildren();
    if (columnTasks.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Пусто';
      list.append(empty);
    }
    columnTasks.forEach((task) => list.append(createTaskCard(task)));
    document.querySelector(`[data-column="${status}"] .count`).textContent = columnTasks.length;
  });
}

function createTaskCard(task) {
  const card = document.createElement('article');
  card.className = 'task-card';
  const text = document.createElement('p');
  text.className = 'task-text';
  text.textContent = task.text;
  const meta = document.createElement('div');
  meta.className = 'task-meta';
  const date = document.createElement('span');
  date.textContent = `Добавлено ${formatDate(task.createdAt)}`;
  const actions = document.createElement('div');
  actions.className = 'task-actions';
  const statusIndex = COLUMNS.indexOf(task.status);
  if (statusIndex > 0) {
    actions.append(makeActionButton('←', 'Переместить назад', () => moveTask(task.id, COLUMNS[statusIndex - 1])));
  }
  if (statusIndex < COLUMNS.length - 1) {
    actions.append(makeActionButton('→', 'Переместить дальше', () => moveTask(task.id, COLUMNS[statusIndex + 1])));
  }
  actions.append(makeActionButton('×', 'Удалить задачу', () => deleteTask(task.id), 'delete-task'));
  meta.append(date, actions);
  card.append(text, meta);
  return card;
}

function makeActionButton(label, description, onClick, className = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.title = description;
  button.setAttribute('aria-label', description);
  button.addEventListener('click', onClick);
  return button;
}

function addTask(text) {
  tasks.unshift({ id: crypto.randomUUID(), text, status: 'todo', createdAt: Date.now() });
  persistAndRender();
  showToast('Задача добавлена');
}

function moveTask(taskId, nextStatus) {
  tasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, status: nextStatus };
    }
    return task;
  });
  persistAndRender();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  persistAndRender();
}

function persistAndRender() {
  saveTasks();
  renderBoard();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const taskText = taskInput.value.trim();
  if (!taskText) {
    taskInput.focus();
    return;
  }
  addTask(taskText);
  taskInput.value = '';
  taskInput.focus();
});

document.querySelector('#clear-board').addEventListener('click', () => {
  if (tasks.length === 0) {
    return;
  }
  tasks = [];
  persistAndRender();
  showToast('Доска очищена');
});

saveTasks();
renderBoard();
