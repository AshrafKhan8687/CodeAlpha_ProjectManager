const API_URL = "http://localhost:5000/api";

function getToken() {
    return localStorage.getItem("token");
}

function authHeaders() {
    const headers = { "Content-Type": "application/json" };
    if (getToken()) {
        headers["Authorization"] = `Bearer ${getToken()}`;
    }
    return headers;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
}

function setupNav() {
    const nav = document.getElementById("nav-links");
    if (!nav) return;

    if (getToken()) {
        nav.innerHTML = `
            <li><a href="index.html">My Projects</a></li>
            <li><span>Hi, ${escapeHtml(localStorage.getItem("userName"))}</span></li>
            <li><a href="#" id="logout-link">Logout</a></li>
        `;
        document.getElementById("logout-link").addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.clear();
            location.href = "auth.html";
        });
    } else {
        nav.innerHTML = `
            <li><a href="auth.html">Login</a></li>
        `;
    }
}

setupNav();
