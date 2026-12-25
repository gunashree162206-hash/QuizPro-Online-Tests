
const API_URL =
    window.QUIZPRO_API_URL ||
    (
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:"
            ? "http://127.0.0.1:8000/api"
            : "https://quizpro-backend-eaz2.onrender.com/api"
    );

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    // =====================================
    // INLINE MESSAGE SYSTEM
    // =====================================

    function showMessage(form, message, type = "error") {
        if (!form) return;

        let messageBox = form.querySelector(".quizpro-message");

        if (!messageBox) {
            messageBox = document.createElement("div");
            messageBox.className = "quizpro-message";
            messageBox.setAttribute("role", "status");
            messageBox.setAttribute("aria-live", "polite");

            form.prepend(messageBox);
        }

        messageBox.textContent = message;
        messageBox.className = `quizpro-message ${type}`;

        messageBox.style.display = "block";
    }

    function clearMessage(form) {
        const messageBox = form?.querySelector(".quizpro-message");

        if (messageBox) {
            messageBox.style.display = "none";
            messageBox.textContent = "";
        }
    }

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
            clearMessage(loginForm);

            const email = document
                .getElementById("loginEmail")
                .value.trim().toLowerCase();

            const password = document
                .getElementById("loginPassword")
                .value;

            if (!email || !password) {
                showMessage(loginForm, "Please enter email and password.");
                return;
            }

            const submitButton = loginForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
                if (submitButton.tagName === "BUTTON") {
                    submitButton.textContent = "Logging in...";
                }
            }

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

                const oldKeys = [
                    "quizproToken",
                    "token",
                    "authToken",
                    "access_token",
                    "quizproRole",
                    "quizproEmail",
                    "quizproName",
                    "quizproUserId",
                    "quizproCollege",
                    "quizproPlace",
                    "quizproLoggedIn"
                ];

                oldKeys.forEach((key) => localStorage.removeItem(key));

                localStorage.setItem("quizproLoggedIn", "true");
                localStorage.setItem("quizproToken", token);
                localStorage.setItem("quizproRole", role);
                localStorage.setItem("quizproUserId", String(user.id ?? ""));
                localStorage.setItem("quizproEmail", user.email);
                localStorage.setItem("quizproName", user.name);
                localStorage.setItem("quizproCollege", user.college || "");
                localStorage.setItem("quizproPlace", user.place || "");

                showMessage(loginForm, "Login successful! Redirecting...", "success");

                setTimeout(() => {
                    if (role === "admin") {
                        window.location.href = "/admin/admin-dashboard.html";
                    } else {
                        window.location.href = "/student/student-dashboard.html";
                    }
                }, 700);

            } catch (error) {
                console.error("Login error:", error);
                showMessage(loginForm, error.message, "error");
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    if (submitButton.tagName === "BUTTON") {
                        submitButton.innerHTML = "Sign In <span>→</span>";
                    }
                }
            }
        });
    }

    // =====================================
    // STUDENT REGISTRATION
    // =====================================

    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            clearMessage(registerForm);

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
                showMessage(registerForm, "Please fill in all required fields.");
                return;
            }

            if (password.length < 8) {
                showMessage(registerForm, "Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                showMessage(registerForm, "Passwords do not match.");
                return;
            }

            if (!agreeTerms) {
                showMessage(registerForm, "Please accept the Terms and Conditions.");
                return;
            }

            const submitButton = registerForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
                if (submitButton.tagName === "BUTTON") {
                    submitButton.textContent = "Creating account...";
                }
            }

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
                        ? Object.values(result.errors).flat().join(" ")
                        : result.message;

                    throw new Error(errors || "Registration failed.");
                }

                showMessage(
                    registerForm,
                    "Registration successful! Please log in.",
                    "success"
                );

                registerForm.reset();

                if (loginForm) {
                    setTimeout(() => {
                        registerForm.style.display = "none";
                        loginForm.style.display = "block";

                        showMessage(
                            loginForm,
                            "Your account was created successfully. Please log in.",
                            "success"
                        );
                    }, 1200);
                }

            } catch (error) {
                console.error("Registration error:", error);
                showMessage(registerForm, error.message, "error");
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    if (submitButton.tagName === "BUTTON") {
                        submitButton.innerHTML = "Create Account <span>→</span>";
                    }
                }
            }
        });
    }
});
