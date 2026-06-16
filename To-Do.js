let todos = JSON.parse(localStorage.getItem('todos')) || [];

const todoForm = document.getElementById('todo-form');
const wichtigCheckbox = document.getElementById('wichtig');
const dringendCheckbox = document.getElementById('dringend');
const priorityBox = document.getElementById('priority-box');

wichtigCheckbox.addEventListener('change', updatePriorityDisplay);
dringendCheckbox.addEventListener('change', updatePriorityDisplay);

todoForm.addEventListener('submit', function(event) {
    event.preventDefault(); 

    const index = document.getElementById('todo-index').value;
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const category = document.getElementById('category').value;
    const type = document.getElementById('type').value;
    const wichtig = wichtigCheckbox.checked;
    const dringend = dringendCheckbox.checked;
    const startdate = document.getElementById('startdate').value;
    const enddate = document.getElementById('enddate').value;
    let progress = parseInt(document.getElementById('progress').value) || 0;
    const description = document.getElementById('description').value;

    if (progress < 0) progress = 0;
    if (progress > 100) progress = 100;

    const priority = calculatePriority(wichtig, dringend);

    const todoData = {
        title: title, 
        author: author, 
        category: category, 
        type: type, 
        wichtig: wichtig, 
        dringend: dringend, 
        priority: priority, 
        startdate: startdate, 
        enddate: enddate, 
        progress: progress, 
        description: description
    };

    if (index === "") {
        todos.push(todoData);
    } else {
        todos[index] = todoData;
    }

    saveToLocalStorage();
    renderTodos();
    resetForm();
});

function calculatePriority(wichtig, dringend) {
    if (wichtig && dringend) return 'A';
    if (wichtig && !dringend) return 'B';
    if (!wichtig && dringend) return 'C';
    return 'D';
}

function updatePriorityDisplay() {
    const wichtig = wichtigCheckbox.checked;
    const dringend = dringendCheckbox.checked;
    const prio = calculatePriority(wichtig, dringend);

    priorityBox.className = "priority-display";

    if (prio === 'A') {
        priorityBox.innerText = "A - Sofort erledigen";
        priorityBox.classList.add('prio-a');
    } else if (prio === 'B') {
        priorityBox.innerText = "B - Einplanen & Wohlfühlen";
        priorityBox.classList.add('prio-b');
    } else if (prio === 'C') {
        priorityBox.innerText = "C - Delegieren / Abgeben";
        priorityBox.classList.add('prio-c');
    } else {
        priorityBox.innerText = "D - Weg damit / Papierkorb";
        priorityBox.classList.add('prio-d');
    }
}

function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
    const listElement = document.getElementById('todo-list');
    
    // Beide Filter-Werte auslesen
    const searchQuery = document.getElementById('search').value.toLowerCase();
    const filterCategory = document.getElementById('filter-category').value;
    
    listElement.innerHTML = "";

    for (let i = 0; i < todos.length; i++) {
        const todo = todos[i];

        const safeTitle = (todo.title || "").toLowerCase();
        const safeDesc = (todo.description || "").toLowerCase();
        const safeAuthor = (todo.author || "").toLowerCase();
        const safeCategory = todo.category || "Arbeit";

        // 1. Kategorie-Filter anwenden (Überspringen, wenn es nicht passt)
        if (filterCategory !== "All" && safeCategory !== filterCategory) {
            continue;
        }

        // 2. Such-Filter anwenden (Überspringen, wenn Suchtext nicht gefunden wird)
        if (searchQuery && 
            !safeTitle.includes(searchQuery) && 
            !safeDesc.includes(searchQuery) &&
            !safeAuthor.includes(searchQuery)) {
            continue;
        }

        const prioClass = (todo.priority || "d").toLowerCase();
        const li = document.createElement('li');
        li.className = `todo-item border-${prioClass}`;

        li.innerHTML = `
            <h3>${escapeHtml(todo.title || "Ohne Titel")}</h3>
            <div class="todo-meta">
                <strong>Autor:</strong> ${escapeHtml(todo.author || "Unbekannt")} | 
                <strong>Kategorie:</strong> ${todo.category} | 
                <strong>Typ:</strong> ${todo.type} | 
                <strong>Fortschritt:</strong> ${todo.progress}% | 
                <strong>Prio:</strong> ${todo.priority}
            </div>
            ${todo.description ? `<div style="font-size:13px; margin-top:5px; color:#475569;">${escapeHtml(todo.description)}</div>` : ''}
            <div class="todo-actions">
                <span class="action-link action-edit" onclick="editTodo(${i})">✏️ Bearbeiten</span>
                <span class="action-link action-delete" onclick="deleteTodo(${i})">❌ Löschen</span>
            </div>
        `;

        listElement.appendChild(li);
    }
}

function deleteTodo(index) {
    if (confirm("Möchten Sie dieses TODO wirklich löschen?")) {
        todos.splice(index, 1);
        saveToLocalStorage();
        renderTodos();
        resetForm();
    }
}

function editTodo(index) {
    const todo = todos[index];
    
    document.getElementById('todo-index').value = index;
    document.getElementById('title').value = todo.title || "";
    document.getElementById('author').value = todo.author || "";
    document.getElementById('category').value = todo.category || "Arbeit";
    document.getElementById('type').value = todo.type || "Task";
    wichtigCheckbox.checked = todo.wichtig || false;
    dringendCheckbox.checked = todo.dringend || false;
    document.getElementById('startdate').value = todo.startdate || "";
    document.getElementById('enddate').value = todo.enddate || "";
    document.getElementById('progress').value = todo.progress || "0";
    document.getElementById('description').value = todo.description || "";

    document.getElementById('form-title').innerText = "TODO Bearbeiten (Eintrag #" + (index + 1) + ")";
    updatePriorityDisplay();
}

function resetForm() {
    todoForm.reset();
    document.getElementById('todo-index').value = "";
    document.getElementById('form-title').innerText = "TODO Erfassen / Ändern";
    updatePriorityDisplay();
}

function escapeHtml(text) {
    if (!text) return "";
    return text.toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Startet die Anzeige beim Öffnen der Seite
renderTodos();
updatePriorityDisplay();