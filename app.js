// State Management and DOM Elements
let tasks = [];

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const clearInputBtn = document.getElementById('clear-input-btn');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const statsCounter = document.getElementById('stats-counter');
const progressBarFill = document.getElementById('progress-bar-fill');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
  // Form submission for adding task
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (text) {
      addTask(text);
      todoInput.value = '';
      toggleClearButton();
    }
  });

  // Toggle clear input button visibility
  todoInput.addEventListener('input', toggleClearButton);

  // Clear button action
  clearInputBtn.addEventListener('click', () => {
    todoInput.value = '';
    todoInput.focus();
    toggleClearButton();
  });
}

// Show/hide the input clear button
function toggleClearButton() {
  if (todoInput.value.length > 0) {
    clearInputBtn.style.display = 'flex';
  } else {
    clearInputBtn.style.display = 'none';
  }
}

// Add task
function addTask(text) {
  const newTask = {
    id: Date.now().toString(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString()
  };
  
  // Add to start of list (newest first, or end as per PRD "order of addition")
  // "추가된 항목들이 위에서부터 순서대로 세로로 정렬되어 화면에 표시됨." -> This means in chronological order (oldest at top, newest at bottom) or simple list order. Let's push to end so they append chronologically.
  tasks.push(newTask);
  
  saveTasks();
  renderTasks();
  
  // Auto scroll to bottom of list to see the newly added task
  setTimeout(() => {
    todoList.scrollTop = todoList.scrollHeight;
  }, 50);
}

// Toggle task status
function toggleTask(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  
  saveTasks();
  
  // Find the element and toggle classes manually for smooth CSS transitions
  const taskElement = todoList.querySelector(`[data-id="${id}"]`);
  if (taskElement) {
    const isCompleted = tasks.find(t => t.id === id).completed;
    if (isCompleted) {
      taskElement.classList.add('completed');
    } else {
      taskElement.classList.remove('completed');
    }
  }
  
  updateStats();
}

// Delete task
function deleteTask(id) {
  const taskElement = todoList.querySelector(`[data-id="${id}"]`);
  if (taskElement) {
    // Add class to trigger collapse & slide-out keyframes animation
    taskElement.classList.add('removing');
    
    // Wait for the CSS transition/animation to complete (300ms) before changing DOM
    setTimeout(() => {
      tasks = tasks.filter(task => task.id !== id);
      saveTasks();
      renderTasks();
    }, 280);
  }
}

// Save tasks to LocalStorage
function saveTasks() {
  localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}

// Load tasks from LocalStorage
function loadTasks() {
  const storedTasks = localStorage.getItem('todo-tasks');
  if (storedTasks) {
    try {
      tasks = JSON.parse(storedTasks);
    } catch (e) {
      tasks = [];
    }
  }
  renderTasks();
}

// Update Statistics section
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  
  statsCounter.textContent = `${completed} / ${total} 완료`;
  
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressBarFill.style.width = `${percentage}%`;
}

// Helper to escape HTML characters (prevent XSS)
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Render task list
function renderTasks() {
  updateStats();
  
  if (tasks.length === 0) {
    emptyState.style.display = 'flex';
    todoList.style.display = 'none';
    todoList.innerHTML = '';
    return;
  }
  
  emptyState.style.display = 'none';
  todoList.style.display = 'flex';
  
  // Sync HTML elements without recreating items that haven't changed, 
  // or simply reconstruct list to keep it simple. Reconstructing is fast enough for local to-dos.
  todoList.innerHTML = '';
  
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', task.id);
    
    // Create HTML structure using SVGs for checkmark and trash icons
    li.innerHTML = `
      <div class="todo-item-left">
        <label class="checkbox-container">
          <input type="checkbox" ${task.completed ? 'checked' : ''}>
          <span class="checkmark">
            <svg width="12" height="10" viewBox="0 0 12 10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1.5 5 4.5 8 10.5 2"></polyline>
            </svg>
          </span>
        </label>
        <span class="todo-text">${escapeHtml(task.text)}</span>
      </div>
      <button class="delete-btn" aria-label="할 일 삭제">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      </button>
    `;
    
    // Bind Event Listeners
    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => toggleTask(task.id));
    
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    todoList.appendChild(li);
  });
}
