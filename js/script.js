
// ==========================================
// 1. Get HTML Elements
// ==========================================

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");


// ==========================================
// 2. Load Tasks from Local Storage
// ==========================================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


// ==========================================
// 3. Save Tasks to Local Storage
// ==========================================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// ==========================================
// 4. Display Tasks
// ==========================================

function displayTasks() {

    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <li class="empty-message">
                No tasks yet. Add your first task!
            </li>
        `;
    }

    tasks.forEach((task) => {

        const li = document.createElement("li");

        if (task.completed) {
            li.classList.add("completed");
        }

        li.innerHTML = `
            <input
                type="checkbox"
                ${task.completed ? "checked" : ""}
                onchange="toggleTask(${task.id})"
            >

            <span>${escapeHTML(task.text)}</span>

            <div class="task-actions">
                <button
                    class="edit-btn"
                    onclick="editTask(${task.id})"
                >
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})"
                >
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(li);

    });

    updateStats();
}


// ==========================================
// 5. Escape HTML
// ==========================================

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });

}


// ==========================================
// 6. Add New Task
// ==========================================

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
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    displayTasks();

    taskInput.value = "";
    taskInput.focus();

}


// ==========================================
// 7. Complete / Uncomplete Task
// ==========================================

function toggleTask(id) {

    tasks = tasks.map((task) => {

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


// ==========================================
// 8. Edit Task
// ==========================================

function editTask(id) {

    const task = tasks.find((task) => task.id === id);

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


// ==========================================
// 9. Delete Task
// ==========================================

function deleteTask(id) {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter((task) => task.id !== id);

    saveTasks();

    displayTasks();

}


// ==========================================
// 10. Update Task Statistics
// ==========================================

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const pending = total - completed;

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

}


// ==========================================
// 11. Button Click Event
// ==========================================

addTaskBtn.addEventListener("click", addTask);


// ==========================================
// 12. Enter Key Event
// ==========================================

taskInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        addTask();
    }

});


// ==========================================
// 13. Load Application
// ==========================================

displayTasks();
