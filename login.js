
// ==========================================
// QUIZPRO - LOGIN & STUDENT REGISTRATION
// ==========================================

const ADMIN_EMAIL = "admin@quizpro.com";
const ADMIN_PASSWORD = "Admin@123";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// ==========================================
// USER STORAGE
// ==========================================

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("quizproUsers") || "[]");
    } catch (error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem("quizproUsers", JSON.stringify(users));
}

// ==========================================
// SHOW LOGIN / REGISTER
// ==========================================

function showRegister() {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
}

function showLogin() {
    registerForm.style.display = "none";
    loginForm.style.display = "block";
}

function forgotPassword() {
    alert("Please contact your QuizPro administrator to reset your password.");
}

// Start with login form
if (loginForm && registerForm) {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
}

// ==========================================
// LOGIN
// ==========================================

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        // ADMIN LOGIN
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            localStorage.setItem("quizproLoggedIn", "true");
            localStorage.setItem("quizproRole", "admin");
            localStorage.setItem("quizproEmail", email);
            localStorage.setItem("quizproName", "Admin");

            window.location.href = "admin-dashboard.html";
            return;
        }

        // STUDENT LOGIN
        const user = getUsers().find(item =>
            item.email.toLowerCase() === email &&
            item.password === password
        );

        if (!user) {
            alert("Invalid email or password.");
            return;
        }

        localStorage.setItem("quizproLoggedIn", "true");
        localStorage.setItem("quizproRole", "student");
        localStorage.setItem("quizproEmail", user.email);
        localStorage.setItem("quizproName", user.name);
        localStorage.setItem("quizproCollege", user.college || "");
        localStorage.setItem("quizproPlace", user.place || "");

        window.location.href = "student/student-dashboard.html";
    });
}

// ==========================================
// STUDENT REGISTRATION
// ==========================================

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const college = document.getElementById("registerCollege").value.trim();
        const place = document.getElementById("registerPlace").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const agreeTerms = document.getElementById("agreeTerms").checked;

        if (!name || !email || !college || !place || !password || !confirmPassword) {
            alert("Please fill in all fields.");
            return;
        }

        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (!agreeTerms) {
            alert("Please agree to the Terms and Conditions.");
            return;
        }

        const users = getUsers();

        if (users.some(user => user.email.toLowerCase() === email)) {
            alert("This email is already registered. Please log in.");
            return;
        }

        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            college: college,
            place: place,
            password: password,
            role: "student"
        };

        users.push(newUser);
        saveUsers(users);

        alert("Registration successful! Please log in.");

        registerForm.reset();
        showLogin();
    });
}
