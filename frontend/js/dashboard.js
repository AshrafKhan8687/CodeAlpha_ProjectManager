const projectsList = document.getElementById("projects-list");
const dashboardMessage = document.getElementById("dashboard-message");

if (!getToken()) {
    document.getElementById("new-project-box").style.display = "none";
    dashboardMessage.innerHTML = `Projects dekhne ke liye pehle <a href="auth.html">login</a> karein.`;
}

async function loadProjects() {
    if (!getToken()) {
        projectsList.innerHTML = "";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/projects`, { headers: authHeaders() });
        const projects = await response.json();

        if (!response.ok) {
            dashboardMessage.innerText = projects.message;
            return;
        }

        projectsList.innerHTML = projects.length
            ? projects.map(p => `
                <div class="project-card">
                    <h3><a href="project.html?id=${p._id}">${escapeHtml(p.name)}</a></h3>
                    <p>${escapeHtml(p.description) || "Description nahi hai."}</p>
                    <small>Created: ${new Date(p.createdAt).toLocaleDateString()}</small>
                </div>
            `).join("")
            : "<p>Abhi koi project nahi hai. Upar se naya project banayein.</p>";
    } catch (err) {
        dashboardMessage.innerText = "Server se connect nahi ho saka.";
    }
}

async function createProject() {
    const name = document.getElementById("project-name").value.trim();
    const description = document.getElementById("project-desc").value.trim();

    if (!name) {
        alert("Project ka naam likhein");
        return;
    }

    const response = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ name, description })
    });
    const data = await response.json();

    if (response.ok) {
        document.getElementById("project-name").value = "";
        document.getElementById("project-desc").value = "";
        loadProjects();
    } else {
        alert(data.message);
    }
}

document.getElementById("create-project-btn").addEventListener("click", createProject);
loadProjects();
