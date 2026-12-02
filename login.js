
/* QUIZPRO LOGIN AND REGISTRATION */

let selectedRole = "student";
let isRegistering = false;

function selectRole(role, button) {
    selectedRole = role;

    document.querySelectorAll(".role").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");

    isRegistering = false;
    updateForm();
}

function toggleMode(event) {
    event.preventDefault();
    isRegistering = !isRegistering;
    updateForm();
}

function updateForm() {
    const admin = selectedRole === "admin";

    document.getElementById("nameGroup").classList.toggle(
        "hidden", !isRegistering
    );

    document.getElementById("confirmGroup").classList.toggle(
        "hidden", !isRegistering
    );

    document.getElementById("formTitle").textContent =
        isRegistering ? "Create Account" : "Welcome Back!";

    document.getElementById("formSubtitle").textContent =
        isRegistering
        ? "Enter your details to create your student account."
        : admin
        ? "Sign in to manage your QuizPro platform."
        : "Please enter your details to sign in.";

    document.getElementById("submitBtn").textContent =
        isRegistering ? "Create Account →" : "Sign In →";

    document.getElementById("switchText").innerHTML =
        isRegistering
        ? 'Already have an account? <a href="#" onclick="toggleMode(event)">Sign in</a>'
        : !admin
        ? 'Don\'t have an account? <a href="#" onclick="toggleMode(event)">Create account</a>'
        : "Administrator access only";

    document.getElementById("message").textContent = "";
}

function togglePassword() {
    const password = document.getElementById("password");

    password.type =
        password.type === "password" ? "text" : "password";
}

function forgotPassword(event) {
    event.preventDefault();

    alert("Password recovery will be available after backend integration.");
}

/* DEMO AUTHENTICATION */

document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("message");

    message.className = "message";

    if (!email || !password) {
        showMessage("Please complete all required fields.", "error");
        return;
    }

    if (isRegistering) {
        if (!name) {
            showMessage("Please enter your full name.", "error");
            return;
        }

        if (password.length < 6) {
            showMessage("Password must contain at least 6 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Passwords do not match.", "error");
            return;
        }

        const users = JSON.parse(
            localStorage.getItem("quizUsers") || "[]"
        );

        if (users.some(user => user.email === email)) {
            showMessage("This email is already registered.", "error");
            return;
        }

        users.push({
            name,
            email,
            password,
            role: "student"
        });

        localStorage.setItem("quizUsers", JSON.stringify(users));

        showMessage("Registration successful! Please sign in.", "success");

        isRegistering = false;
        updateForm();
        return;
    }

    if (selectedRole === "admin") {
        // Temporary demonstration credentials only.
        if (
            email === "admin@quizpro.com" &&
            password === "Admin@123"
        ) {
            localStorage.setItem("quizCurrentUser", JSON.stringify({
                name: "Administrator",
                email,
                role: "admin"
            }));

            showMessage("Admin login successful!", "success");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 700);

        } else {
            showMessage("Invalid admin credentials.", "error");
        }

        return;
    }

    const users = JSON.parse(
        localStorage.getItem("quizUsers") || "[]"
    );

    const user = users.find(
        item =>
            item.email === email &&
            item.password === password &&
            item.role === "student"
    );

    if (!user) {
        showMessage("Account not found. Please register first.", "error");
        return;
    }

    localStorage.setItem("quizCurrentUser", JSON.stringify({
        name: user.name,
        email: user.email,
        role: "student"
    }));

    showMessage("Login successful! Welcome to QuizPro.", "success");

    setTimeout(() => {
        window.location.href = "index.html";
    }, 700);
});

function showMessage(text, type) {
    const message = document.getElementById("message");
    message.textContent = text;
    message.className = "message " + type;
}
