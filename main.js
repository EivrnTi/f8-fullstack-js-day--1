let tasks = [];
const taskList = document.querySelector("#task-list");
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");

document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  initEventListeners();
  render();
  
});

function initEventListeners() {
  todoForm.addEventListener("submit", handleAddTask);
  taskList.addEventListener("click", handleTaskActions);
}

function loadTasks() {
  try {
    const stored = localStorage.getItem("tasks");
    tasks = stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error loading tasks:", error);
    tasks = [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (error) {
    console.error("Error saving tasks:", error);
    alert("Failed to save tasks. Storage might be full.");
  }
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function isDuplicateTask(title, excludeIndex = -1) {
  const normalizedTitle = title.toLowerCase().trim();
  return tasks.some(
    (task, index) =>
      task.title.toLowerCase().trim() === normalizedTitle && 
      index !== excludeIndex
  );
}

function validateTaskTitle(title) {
  const trimmedTitle = title.trim();
  
  if (!trimmedTitle) {
    throw new Error("Task title cannot be empty!");
  }
  
  if (trimmedTitle.length > 200) {
    throw new Error("Task title is too long (max 200 characters)!");
  }
  
  return trimmedTitle;
}

function handleAddTask(e) {
  e.preventDefault();
  
  try {
    const title = validateTaskTitle(todoInput.value);
    
    if (isDuplicateTask(title)) {
      throw new Error("Task with this title already exists! Please use a different title.");
    }

    const newTask = {
      id: Date.now(),
      title,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveTasks();
    render();
    
    todoInput.value = "";
    todoInput.focus();
    
  } catch (error) {
    alert(error.message);
  }
}

function handleTaskActions(e) {
  const taskItem = e.target.closest(".task-item");
  if (!taskItem) return;

  const taskIndex = parseInt(taskItem.dataset.index, 10);
  const task = tasks[taskIndex];
  
  if (!task) return;

  if (e.target.closest(".edit")) {
    editTask(task, taskIndex);
  } else if (e.target.closest(".done")) {
    toggleTask(task);
  } else if (e.target.closest(".delete")) {
    deleteTask(task, taskIndex);
  }
}

function editTask(task, taskIndex) {
  const newTitle = prompt("Enter new task title:", task.title);
  
  if (newTitle === null) return; // User cancelled
  
  try {
    const validatedTitle = validateTaskTitle(newTitle);
    
    if (isDuplicateTask(validatedTitle, taskIndex)) {
      throw new Error("Task with this title already exists!");
    }

    task.title = validatedTitle;
    task.updatedAt = new Date().toISOString();
    
    saveTasks();
    render();
    
  } catch (error) {
    alert(error.message);
  }
}

function toggleTask(task) {
  task.completed = !task.completed;
  task.updatedAt = new Date().toISOString();
  
  saveTasks();
  render();
}

function deleteTask(task, taskIndex) {
  const confirmMessage = `Are you sure you want to delete "${task.title}"?`;
  
  if (confirm(confirmMessage)) {
    tasks.splice(taskIndex, 1);
    saveTasks();
    render();
  }
}

function createTaskHTML(task, index) {
  const completedClass = task.completed ? "completed" : "";
  const buttonText = task.completed ? "Mark as undone" : "Mark as done";
  const escapedTitle = escapeHTML(task.title);

  return `
    <li class="task-item ${completedClass}" data-index="${index}">
      <span class="task-title" title="${escapedTitle}">${escapedTitle}</span>
      <div class="task-action">
        <button class="task-btn edit" type="button" aria-label="Edit task">Edit</button>
        <button class="task-btn done" type="button" aria-label="Toggle completion">${buttonText}</button>
        <button class="task-btn delete" type="button" aria-label="Delete task">Delete</button>
      </div>
    </li>
  `;
}

function render() {
  if (tasks.length === 0) {
    taskList.innerHTML = '<li class="empty-message">No tasks available. Add one above!</li>';
    return;
  }

  const tasksHTML = tasks
    .map((task, index) => createTaskHTML(task, index))
    .join("");

  taskList.innerHTML = tasksHTML;
}










