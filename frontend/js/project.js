const projectId = new URLSearchParams(location.search).get("id");
const myId = localStorage.getItem("userId");
let currentProject = null;

const columns = {
    todo: document.getElementById("col-todo"),
    doing: document.getElementById("col-doing"),
    done: document.getElementById("col-done")
};

// Assignee dropdown ke options (owner + members)
function peopleOptions(selectedId) {
    const people = [currentProject.owner, ...currentProject.members];
    return `<option value="">Unassigned</option>` + people.map(p =>
        `<option value="${p._id}" ${p._id === selectedId ? "selected" : ""}>${escapeHtml(p.name)}</option>`
    ).join("");
}

function renderHeader() {
    document.getElementById("project-name").innerText = currentProject.name;
    document.getElementById("project-desc").innerText = currentProject.description || "Description nahi hai.";

    const isOwner = currentProject.owner._id === myId;
    if (isOwner) {
        document.getElementById("owner-tools").style.display = "block";
    }
}

function renderMembers() {
    const people = [currentProject.owner, ...currentProject.members];
    document.getElementById("members-list").innerHTML = people.map(p =>
        `<li>${escapeHtml(p.name)} (${escapeHtml(p.email)})${p._id === currentProject.owner._id ? " - Owner" : ""}</li>`
    ).join("");
}

function taskCard(task) {
    return `
        <div class="task-card">
            <h4>${escapeHtml(task.title)}</h4>
            <p>${escapeHtml(task.description)}</p>

            <small>Assignee:</small>
            <select onchange="updateTask('${task._id}', { assignee: this.value })">
                ${peopleOptions(task.assignee ? task.assignee._id : "")}
            </select>

            <small>Status:</small>
            <select onchange="updateTask('${task._id}', { status: this.value })">
                <option value="todo" ${task.status === "todo" ? "selected" : ""}>To Do</option>
                <option value="doing" ${task.status === "doing" ? "selected" : ""}>In Progress</option>
                <option value="done" ${task.status === "done" ? "selected" : ""}>Done</option>
            </select>

            <div>
                <button onclick="toggleComments('${task._id}')">Comments</button>
                <button class="remove-btn" onclick="deleteTask('${task._id}')">Delete</button>
            </div>

            <div class="comments" id="comments-${task._id}" style="display:none"></div>
        </div>
    `;
}

async function loadProject() {
    if (!getToken()) {
        document.getElementById("project-name").innerText = "Pehle login karein";
        document.getElementById("task-form").style.display = "none";
        return;
    }

    if (!projectId) {
        document.getElementById("project-name").innerText = "Project nahi mila";
        return;
    }

    const response = await fetch(`${API_URL}/projects/${projectId}`, { headers: authHeaders() });
    const data = await response.json();

    if (!response.ok) {
        document.getElementById("project-name").innerText = data.message;
        document.getElementById("task-form").style.display = "none";
        return;
    }

    currentProject = data;
    renderHeader();
    renderMembers();
    document.getElementById("task-assignee").innerHTML = peopleOptions("");
    loadTasks();
}

async function loadTasks() {
    const response = await fetch(`${API_URL}/tasks/project/${projectId}`, { headers: authHeaders() });
    const tasks = await response.json();

    if (!response.ok) {
        alert(tasks.message);
        return;
    }

    Object.values(columns).forEach(col => col.innerHTML = "");
    tasks.forEach(task => {
        columns[task.status].innerHTML += taskCard(task);
    });
}

async function createTask() {
    const title = document.getElementById("task-title").value.trim();
    if (!title) {
        alert("Task ka title likhein");
        return;
    }

    const response = await fetch(`${API_URL}/tasks/project/${projectId}`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
            title,
            description: document.getElementById("task-desc").value,
            assignee: document.getElementById("task-assignee").value
        })
    });
    const data = await response.json();

    if (response.ok) {
        document.getElementById("task-title").value = "";
        document.getElementById("task-desc").value = "";
        loadTasks();
    } else {
        alert(data.message);
    }
}

async function updateTask(taskId, changes) {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(changes)
    });
    const data = await response.json();

    if (!response.ok) {
        alert(data.message);
    }
    loadTasks();
}

async function deleteTask(taskId) {
    if (!confirm("Ye task delete karna hai?")) return;

    await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "DELETE",
        headers: authHeaders()
    });
    loadTasks();
}

async function addMember() {
    const email = document.getElementById("member-email").value.trim();
    if (!email) {
        alert("Member ka email likhein");
        return;
    }

    const response = await fetch(`${API_URL}/projects/${projectId}/members`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ email })
    });
    const data = await response.json();

    if (response.ok) {
        location.reload();
    } else {
        alert(data.message);
    }
}

async function deleteProject() {
    if (!confirm("Pura project delete ho jayega. Kya aap sure hain?")) return;

    const response = await fetch(`${API_URL}/projects/${projectId}`, {
        method: "DELETE",
        headers: authHeaders()
    });
    const data = await response.json();

    if (response.ok) {
        location.href = "index.html";
    } else {
        alert(data.message);
    }
}

function toggleComments(taskId) {
    const box = document.getElementById(`comments-${taskId}`);
    if (box.style.display === "none") {
        box.style.display = "block";
        loadComments(taskId);
    } else {
        box.style.display = "none";
    }
}

async function loadComments(taskId) {
    const box = document.getElementById(`comments-${taskId}`);
    const response = await fetch(`${API_URL}/tasks/${taskId}/comments`, { headers: authHeaders() });
    const comments = await response.json();

    if (!response.ok) {
        box.innerHTML = `<p>${escapeHtml(comments.message)}</p>`;
        return;
    }

    const list = comments.length
        ? comments.map(c => `<p><strong>${escapeHtml(c.author.name)}:</strong> ${escapeHtml(c.text)}</p>`).join("")
        : "<p>Abhi koi comment nahi.</p>";

    box.innerHTML = list + `
        <input id="comment-input-${taskId}" placeholder="Comment likhein">
        <button onclick="addComment('${taskId}')">Send</button>
    `;
}

async function addComment(taskId) {
    const input = document.getElementById(`comment-input-${taskId}`);
    const text = input.value.trim();
    if (!text) return;

    const response = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ text })
    });

    if (response.ok) {
        loadComments(taskId);
    } else {
        const data = await response.json();
        alert(data.message);
    }
}

document.getElementById("create-task-btn").addEventListener("click", createTask);
document.getElementById("add-member-btn").addEventListener("click", addMember);
document.getElementById("delete-project-btn").addEventListener("click", deleteProject);

loadProject();
