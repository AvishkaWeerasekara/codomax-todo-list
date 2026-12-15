
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressBar = document.getElementById("progressBar");
const progressPercentage = document.getElementById("progressPercentage");
const currentDate = document.getElementById("currentDate");

const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let searchQuery = "";

// Get today's date in local YYYY-MM-DD format
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Display current date
function showCurrentDate() {
    currentDate.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Escape HTML
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// Format due date
function formatDueDate(dateString) {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Get filtered tasks
function getFilteredTasks() {
    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    if (searchQuery.trim() !== "") {
        filteredTasks = filteredTasks.filter(task =>
            task.text.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    return filteredTasks;
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        let message = "No tasks yet. Add your first task! ✨";

        if (searchQuery.trim() !== "") {
            message = "No tasks found. Try another search.";
        } else if (currentFilter === "active") {
            message = "No active tasks. Great job! 🎉";
        } else if (currentFilter === "completed") {
            message = "No completed tasks yet.";
        }

        taskList.innerHTML = `
            <li class="empty-message">${message}</li>
        `;

        updateStats();
        return;
    }

    filteredTasks.forEach(function (task) {
        const li = document.createElement("li");

        if (task.completed) {
            li.classList.add("completed");
        }

        const priority = task.priority || "medium";
        const priorityLabel =
            priority.charAt(0).toUpperCase() + priority.slice(1);

        let dueDateHTML = "";

        if (task.dueDate) {
            const today = getTodayDate();
            let dateClass = "";

            if (!task.completed && task.dueDate < today) {
                dateClass = "overdue";
            } else if (!task.completed && task.dueDate === today) {
                dateClass = "due-today";
            }

            let dateLabel = formatDueDate(task.dueDate);

            if (dateClass === "overdue") {
                dateLabel = "Overdue: " + dateLabel;
            } else if (dateClass === "due-today") {
                dateLabel = "Due Today";
            }

            dueDateHTML = `
                <span class="due-date-badge ${dateClass}">
                    📅 ${dateLabel}
                </span>
            `;
        }

        li.innerHTML = `
            <input
                type="checkbox"
                ${task.completed ? "checked" : ""}
                onchange="toggleTask(${task.id})"
                aria-label="Mark task as completed"
            >

            <div class="task-content">
                <span class="task-text">${escapeHTML(task.text)}</span>

                <div class="task-meta">
                    <span class="priority-badge priority-${priority}">
                        ${priorityLabel} Priority
                    </span>

                    ${dueDateHTML}
                </div>
            </div>

            <div class="task-actions">
                <button class="edit-btn" onclick="editTask(${task.id})">
                    Edit
                </button>

                <button class="delete-btn" onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(li);
    });

    updateStats();
}

// Change filter
filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(function (btn) {
            btn.classList.toggle("active", btn === button);
        });

        displayTasks();
    });
});

// Search tasks
searchInput.addEventListener("input", function () {
    searchQuery = searchInput.value.trim();

    clearSearchBtn.style.display =
        searchInput.value ? "block" : "none";

    displayTasks();
});

// Clear search
clearSearchBtn.addEventListener("click", function () {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.style.display = "none";

    displayTasks();
    searchInput.focus();
});

// Add task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        priority: taskPriority.value,
        dueDate: taskDueDate.value
    };

    tasks.unshift(newTask);

    saveTasks();

    currentFilter = "all";
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.style.display = "none";

    filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.filter === "all");
    });

    displayTasks();

    taskInput.value = "";
    taskPriority.value = "medium";
    taskDueDate.value = "";
    taskInput.focus();
}

// Complete task
function toggleTask(id) {
    tasks = tasks.map(function (task) {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

// Edit task name
function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const updatedText = prompt("Edit your task:", task.text);

    if (updatedText === null) return;

    if (updatedText.trim() === "") {
        alert("Task cannot be empty!");
        return;
    }

    task.text = updatedText.trim();

    saveTasks();
    displayTasks();
}

// Delete task
function deleteTask(id) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

// Update statistics
function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    progressPercentage.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";
}

// Events
addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});

// Set minimum due date to today
taskDueDate.min = getTodayDate();

// Initialize application
showCurrentDate();
displayTasks();
