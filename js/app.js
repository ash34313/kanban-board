"use strict";

const STORAGE_KEY = 'kanban-board-tasks';
let tasks = []; 
let nextId = 1;

class Task {
    constructor(id, title, status) {
        this.id = id;
        this.title = title;
        this.status = status;
    }

    updateStatus(newStatus) {
        this.status = newStatus;
        console.log(`Task ${this.id} status updated to ${this.status}`);
        saveTasks();
    }
}

const saveTasks = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

const loadTasks = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        const parsed = JSON.parse(saved); 
        tasks = parsed.map(t => new Task(t.id, t.title, t.status));
        
        if (tasks.length > 0) {
            nextId = Math.max(...tasks.map(t => t.id)) + 1;
        }
    } else {
        createTask('Build Layout', 'To Do');
        createTask('Implement Logic', 'In Progress');
        createTask('Testing Phase', "Done");
    }
};

const createTask = (title, status = 'To Do') => {
    const task = new Task(nextId++, title, status);
    tasks.push(task);
    saveTasks();
    return task;
};

const filterTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
};

const cycleTaskStatus = (task) => {
    if (task.status === 'To Do') {
        task.updateStatus('In Progress');
    } else if (task.status === 'In Progress') {
        task.updateStatus('Done');
    } else {
        task.updateStatus('To Do');
    }
};

const renderTasks = () => {
    renderColumn('To Do', '#todo-column .task-container');
    renderColumn('In Progress', '#in-progress-column .task-container');
    renderColumn('Done', '#done-column .task-container');
};

const renderColumn = (status, columnSelector) => {
    const container = document.querySelector(columnSelector);
    if (!container) return;
    container.innerHTML = '';

    filterTasksByStatus(status).forEach(task => {
        const taskDiv = document.createElement('div');
        taskDiv.classList.add('task');
        taskDiv.textContent = task.title;
        taskDiv.setAttribute('draggable', 'true');
        taskDiv.dataset.id = task.id;

        taskDiv.addEventListener('click', () => {
            cycleTaskStatus(task);
            renderTasks();
        });

        taskDiv.addEventListener('dblclick', (event) => {
            event.stopPropagation();
            const taskIndex = tasks.indexOf(task);
            if (taskIndex > -1) {
                tasks.splice(taskIndex, 1);
                saveTasks();
                renderTasks();
            }
        });

        taskDiv.addEventListener('dragstart', (event) => {
            event.dataTransfer.setData('text/plain', task.id);
        });

        container.appendChild(taskDiv);
    });
};

const setupEventListeners = () => {
    const taskInput = document.getElementById('task-input');
    const addTaskBTN = document.getElementById('add-task-btn');
    const handleAddTask = () => {
        const title = taskInput.value.trim();
        if (title === '') {
            alert('Please enter a task title');
            return;
        }
        createTask(title);
        renderTasks();
        taskInput.value = '';
    };

    if (addTaskBTN) addTaskBTN.addEventListener('click', handleAddTask);
    
    if (taskInput) {
        taskInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') handleAddTask();
        });
    }

    document.querySelectorAll('.task-container').forEach(container => {
        container.addEventListener('dragover', (event) => {
            event.preventDefault();
            container.classList.add('drag-over');
        });

        container.addEventListener('dragleave', () => {
            container.classList.remove('drag-over');
        });

        container.addEventListener('drop', (event) => {
            event.preventDefault();
            container.classList.remove('drag-over');
            const taskId = Number(event.dataTransfer.getData('text/plain'));
            const task = tasks.find(t => t.id === taskId);

            if (!task) return;

            const columnId = container.closest('.column').id; 
            if (columnId === 'todo-column') task.updateStatus('To Do');
            else if (columnId === 'in-progress-column') task.updateStatus('In Progress');
            else if (columnId === 'done-column') task.updateStatus('Done');

            renderTasks();
        });
    });
};

loadTasks();
setupEventListeners();
renderTasks();