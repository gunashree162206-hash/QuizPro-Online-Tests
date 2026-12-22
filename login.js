const API_URL = "http://127.0.0.1:8000/api";

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    async function readResponse(response) {
        const text = await response.text();

        try {
            return JSON.parse(text);
        } catch {
            console.error("Server response:", text);
            throw new Error("Invalid server response. Check Laravel backend.");
        }
    }

    // =====================================
    // LOGIN
    // =====================================

    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = document
                .getElementById("loginEmail")
                .value.trim().toLowerCase();

            const password = document
                .getElementById("loginPassword")
                .value;

            if (!email || !password) {
                alert("Please enter email and password.");
                return;
            }

            const submitButton = loginForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) submitButton.disabled = true;

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                });

                const result = await readResponse(response);

                if (!response.ok) {
                    throw new Error(
                        result.message || "Invalid email or password."
                    );
                }

                const user = result.data?.user;
                const token = result.data?.token;

                if (!user || !token) {
                    throw new Error(
                        "Login response is missing user or token."
                    );
                }

                const role = String(user.role || "")
                    .trim()
                    .toLowerCase();

                if (role !== "admin" && role !== "student") {
                    throw new Error(
                        "Your account does not have a valid role."
                    );
                }

                // Remove old authentication tokens
                const oldKeys = [
                    "quizproToken",
                    "token",
                    "authToken",
                    "access_token",
                    "quizproRole",
                    "quizproEmail",
                    "quizproName",
                    "quizproCollege",
                    "quizproPlace",
                    "quizproLoggedIn"
                ];

                oldKeys.forEach((key) => {
                    localStorage.removeItem(key);
                });

                // Save new authenticated user information
                localStorage.setItem("quizproLoggedIn", "true");
                localStorage.setItem("quizproToken", token);
                localStorage.setItem("quizproRole", role);
                localStorage.setItem("quizproEmail", user.email);
                localStorage.setItem("quizproName", user.name);
                localStorage.setItem("quizproCollege", user.college || "");
                localStorage.setItem("quizproPlace", user.place || "");

                // Redirect according to role
                if (role === "admin") {
                    window.location.href = "/admin/admin-dashboard.html";
                } else if (role === "student") {
                    window.location.href = "/student/student-dashboard.html";
                }

            } catch (error) {
                console.error("Login error:", error);
                alert(error.message);
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // =====================================
    // STUDENT REGISTRATION
    // =====================================

    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const name = document
                .getElementById("registerName").value.trim();

            const email = document
                .getElementById("registerEmail").value.trim().toLowerCase();

            const college = document
                .getElementById("registerCollege").value.trim();

            const place = document
                .getElementById("registerPlace").value.trim();

            const password = document
                .getElementById("registerPassword").value;

            const confirmPassword = document
                .getElementById("confirmPassword").value;

            const agreeTerms = document
                .getElementById("agreeTerms").checked;

            if (!name || !email || !college || !place || !password) {
                alert("Please fill in all required fields.");
                return;
            }

            if (password.length < 8) {
                alert("Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match.");
                return;
            }

            if (!agreeTerms) {
                alert("Please accept the Terms and Conditions.");
                return;
            }

            const submitButton = registerForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) submitButton.disabled = true;

            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        college,
                        place,
                        password,
                        password_confirmation: confirmPassword
                    })
                });

                const result = await readResponse(response);

                if (!response.ok) {
                    const errors = result.errors
                        ? Object.values(result.errors).flat().join("\n")
                        : result.message;

                    throw new Error(errors || "Registration failed.");
                }

                alert("Registration successful! Please log in.");

                registerForm.reset();

                if (loginForm) {
                    registerForm.style.display = "none";
                    loginForm.style.display = "block";
                }

            } catch (error) {
                console.error("Registration error:", error);
                alert(error.message);
            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }
});