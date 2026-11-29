const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const authMessage = document.getElementById("auth-message");

function showAuthMessage(text, isError) {
    authMessage.innerText = text;
    authMessage.style.color = isError ? "red" : "green";
}

registerForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: document.getElementById("reg-name").value,
                email: document.getElementById("reg-email").value,
                password: document.getElementById("reg-password").value
            })
        });
        const data = await response.json();

        if (response.ok) {
            showAuthMessage("Registration ho gaya! Ab login karein.", false);
            registerForm.reset();
        } else {
            showAuthMessage(data.message, true);
        }
    } catch (err) {
        showAuthMessage("Server se connect nahi ho saka.", true);
    }
});

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: document.getElementById("login-email").value,
                password: document.getElementById("login-password").value
            })
        });
        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("userId", data.user.id);
            localStorage.setItem("userName", data.user.name);
            showAuthMessage(`Welcome, ${data.user.name}!`, false);
            setTimeout(() => location.href = "index.html", 800);
        } else {
            showAuthMessage(data.message, true);
        }
    } catch (err) {
        showAuthMessage("Server se connect nahi ho saka.", true);
    }
});
