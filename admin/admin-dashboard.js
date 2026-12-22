const API = "http://127.0.0.1:8000/api";
const token = localStorage.getItem("quizproToken");

let quizzes = [];
let students = [];
let loginHistory = [];
let activities = [];
let leaderboard = [];

// ==========================================
// API HELPER
// ==========================================

async function api(url, options = {}) {
    let response;

    try {
        response = await fetch(API + url, {
            ...options,
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers
            }
        });
    } catch {
        throw new Error("Cannot connect to Laravel. Make sure the backend is running on port 8000.");
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(result.message || `Request failed (${response.status})`);
    }

    return result;
}

function getArray(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.data)) return result.data.data;
    if (Array.isArray(result?.leaderboard)) return result.leaderboard;
    return [];
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    return isNaN(date.getTime())
        ? escapeHTML(value)
        : date.toLocaleString("en-IN");
}

function showMessage(message) {
    alert(message);
}

// ==========================================
// VERIFY ADMIN LOGIN
// ==========================================

function clearLogin() {
    [
        "quizproToken",
        "token",
        "authToken",
        "access_token",
        "quizproRole",
        "quizproLoggedIn",
        "quizproEmail",
        "quizproName",
        "quizproCollege",
        "quizproPlace"
    ].forEach(key => localStorage.removeItem(key));
}

async function verifyAdmin() {
    if (!token) {
        showMessage("Please log in using your admin account.");
        clearLogin();
        window.location.href = "/login.html";
        return false;
    }

    try {
        const result = await api("/user");
        const user = result.data || result;

        if (user.role !== "admin") {
            throw new Error(
                "This login belongs to a non-admin account. Please log in with your admin account."
            );
        }

        return true;
    } catch (error) {
        showMessage(error.message);
        clearLogin();
        window.location.href = "/login.html";
        return false;
    }
}

// ==========================================
// LOAD ADMIN DATA
// ==========================================

async function loadDashboard() {
    const requests = [
        ["/admin/dashboard", result => {
            updateStatistics(result.data || result);
        }],

        ["/quizzes", result => {
            quizzes = getArray(result);
            renderQuizzes();
            setText("totalQuizzes", quizzes.length);
        }],

        ["/admin/students", result => {
            students = getArray(result);
            renderStudents();
            setText("totalStudents", students.length);
        }],

        ["/admin/logins", result => {
            loginHistory = getArray(result);
            renderLoginHistory();
        }],

        ["/admin/activities", result => {
            activities = getArray(result);
            renderActivities();
            calculateAverageScore();
        }],

        ["/leaderboard", result => {
            leaderboard = getArray(result).slice(0, 10);
            renderLeaderboard();
        }]
    ];

    await Promise.all(requests.map(async ([url, render]) => {
        try {
            const result = await api(url);
            render(result);
        } catch (error) {
            console.error(url, error.message);

            if (url === "/admin/students") {
                const section = document.getElementById("students");

                if (section) {
                    section.innerHTML = `
                        <div class="content-card">
                            <h2>Student Management</h2>
                            <p>Unable to load students.</p>
                            <p>${escapeHTML(error.message)}</p>
                        </div>
                    `;
                }
            }
        }
    }));
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value ?? 0;
    }
}

function updateStatistics(data) {
    setText("totalStudents", data.total_students);
    setText("totalAttempts", data.total_attempts);
    setText("activeQuizzes", data.active_quizzes);
}

function calculateAverageScore() {
    const scores = activities
        .filter(item => item.score != null)
        .map(item => Number(item.score))
        .filter(score => Number.isFinite(score));

    const average = scores.length
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;

    setText("averageScore", average.toFixed(1));
}

// ==========================================
// QUIZ MANAGEMENT
// ==========================================

function renderQuizzes() {
    const table = document.getElementById("quizTable");
    const recent = document.getElementById("recentQuizzes");

    if (table) {
        table.innerHTML = quizzes.length
            ? quizzes.map(quiz => `
                <tr>
                    <td>${escapeHTML(quiz.title)}</td>
                    <td>${escapeHTML(quiz.questions_count ?? quiz.questions ?? "—")}</td>
                    <td>${escapeHTML(quiz.duration_minutes ?? quiz.duration ?? "—")} minutes</td>
                    <td>${escapeHTML(quiz.attempts_count ?? quiz.attempts ?? 0)}</td>
                    <td>${quiz.is_published ? "Published" : escapeHTML(quiz.status || "Draft")}</td>
                    <td>—</td>
                </tr>
            `).join("")
            : '<tr><td colspan="6">No quizzes found.</td></tr>';
    }

    if (recent) {
        recent.innerHTML = quizzes.length
            ? quizzes.slice(-5).reverse().map(quiz => `
                <tr>
                    <td>${escapeHTML(quiz.title)}</td>
                    <td>${escapeHTML(quiz.duration_minutes ?? quiz.duration ?? "—")} minutes</td>
                    <td>${quiz.is_published ? "Published" : escapeHTML(quiz.status || "Draft")}</td>
                </tr>
            `).join("")
            : '<tr><td colspan="3">No recent quizzes.</td></tr>';
    }
}

// ==========================================
// GENERATE 9 QUESTION FIELDS
// ==========================================

function generateQuestionFields() {
    const container = document.getElementById("questionsContainer");

    if (!container) return;

    const levels = [
        { name: "Easy", count: 3 },
        { name: "Medium", count: 3 },
        { name: "Hard", count: 3 }
    ];

    let questionNumber = 1;
    let html = "";

    levels.forEach(level => {
        html += `
            <h2 style="margin:25px 0 15px;">
                ${level.name} Questions
            </h2>
        `;

        for (let i = 1; i <= level.count; i++) {
            const number = questionNumber++;

            html += `
                <div class="content-card" style="margin-bottom:20px;">
                    <h3>Question ${number} - ${level.name}</h3>

                    <div class="form-group">
                        <label>Question</label>
                        <textarea
                            id="question${number}"
                            placeholder="Enter your question"
                            required
                        ></textarea>
                    </div>

                    <div class="form-grid">
                        ${["A", "B", "C", "D"].map(option => `
                            <div class="form-group">
                                <label>Option ${option}</label>
                                <input
                                    type="text"
                                    id="q${number}option${option}"
                                    placeholder="Enter option ${option}"
                                    required
                                >
                            </div>
                        `).join("")}
                    </div>

                    <div class="form-group">
                        <label>Correct Answer</label>
                        <select id="correct${number}" required>
                            <option value="">Select correct answer</option>
                            <option value="A">Option A</option>
                            <option value="B">Option B</option>
                            <option value="C">Option C</option>
                            <option value="D">Option D</option>
                        </select>
                    </div>
                </div>
            `;
        }
    });

    container.innerHTML = html;
}

// ==========================================
// CREATE QUIZ
// ==========================================

async function createQuiz(event) {
    event.preventDefault();

    const title = document.getElementById("quizTitle")?.value.trim();
    const duration = Number(document.getElementById("quizDuration")?.value);
    const description =
        document.getElementById("quizDescription")?.value.trim() || "";
    const totalMarks =
        Number(document.getElementById("totalMarks")?.value) || 9;

    if (!title || !duration || duration < 1) {
        showMessage("Enter a quiz title and valid duration.");
        return;
    }

    try {
        const result = await api("/admin/quizzes", {
            method: "POST",
            body: JSON.stringify({
                title,
                description,
                duration_minutes: duration,
                total_marks: totalMarks
            })
        });

        showMessage(result.message || "Quiz details created successfully.");

        document.getElementById("quizForm")?.reset();
        generateQuestionFields();
        await loadDashboard();

    } catch (error) {
        showMessage("Quiz creation failed: " + error.message);
    }
}

// ==========================================
// STUDENT MANAGEMENT
// ==========================================

function renderStudents() {
    const section = document.getElementById("students");

    if (!section) return;

    let card = section.querySelector(".content-card");

    if (!card) {
        card = document.createElement("div");
        card.className = "content-card";
        section.appendChild(card);
    }

    card.innerHTML = `
        <h2>Student Management</h2>
        <p>Total registered students: ${students.length}</p>

        <div style="overflow-x:auto">
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>College</th>
                        <th>Place</th>
                        <th>Registration Date</th>
                        <th>Last Login</th>
                        <th>Attempts</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.length
                        ? students.map(student => `
                            <tr>
                                <td>${escapeHTML(student.id)}</td>
                                <td>${escapeHTML(student.name)}</td>
                                <td>${escapeHTML(student.email)}</td>
                                <td>${escapeHTML(student.college || "—")}</td>
                                <td>${escapeHTML(student.place || "—")}</td>
                                <td>${formatDate(student.registration_date)}</td>
                                <td>${formatDate(student.last_login)}</td>
                                <td>${escapeHTML(student.total_attempts ?? 0)}</td>
                            </tr>
                        `).join("")
                        : '<tr><td colspan="8">No students registered yet.</td></tr>'
                    }
                </tbody>
            </table>
        </div>

        <h2 style="margin-top:30px">Student Login History</h2>

        <div style="overflow-x:auto">
            <table>
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Login Time</th>
                        <th>IP Address</th>
                    </tr>
                </thead>
                <tbody id="loginHistoryBody"></tbody>
            </table>
        </div>

        <h2 style="margin-top:30px">Quiz Activities</h2>

        <div style="overflow-x:auto">
            <table>
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Email</th>
                        <th>Quiz</th>
                        <th>Score</th>
                        <th>Status</th>
                        <th>Started</th>
                        <th>Completed</th>
                    </tr>
                </thead>
                <tbody id="activitiesBody"></tbody>
            </table>
        </div>
    `;

    renderLoginHistory();
    renderActivities();
}

// ==========================================
// LOGIN HISTORY
// ==========================================

function renderLoginHistory() {
    const body = document.getElementById("loginHistoryBody");

    if (!body) return;

    body.innerHTML = loginHistory.length
        ? loginHistory.map(login => `
            <tr>
                <td>${escapeHTML(login.student_name)}</td>
                <td>${escapeHTML(login.student_email)}</td>
                <td>${formatDate(login.login_at)}</td>
                <td>${escapeHTML(login.ip_address || "—")}</td>
            </tr>
        `).join("")
        : '<tr><td colspan="4">No login records found.</td></tr>';
}

// ==========================================
// QUIZ ACTIVITIES
// ==========================================

function renderActivities() {
    const body = document.getElementById("activitiesBody");

    if (!body) return;

    body.innerHTML = activities.length
        ? activities.map(item => `
            <tr>
                <td>${escapeHTML(item.student_name)}</td>
                <td>${escapeHTML(item.student_email)}</td>
                <td>${escapeHTML(item.quiz_name)}</td>
                <td>${escapeHTML(item.score ?? 0)}</td>
                <td>${escapeHTML(item.status)}</td>
                <td>${formatDate(item.started_at)}</td>
                <td>${formatDate(item.completed_at)}</td>
            </tr>
        `).join("")
        : '<tr><td colspan="7">No quiz activities found.</td></tr>';
}

// ==========================================
// LEADERBOARD
// ==========================================

function renderLeaderboard() {
    const section = document.getElementById("leaderboard");

    if (!section) return;

    let card = section.querySelector(".content-card");

    if (!card) {
        card = document.createElement("div");
        card.className = "content-card";
        section.appendChild(card);
    }

    card.innerHTML = `
        <h2>Top 10 Students Leaderboard</h2>

        <div style="overflow-x:auto">
            <table>
                <thead>
                    <tr>
                        <th>Rank</th>
                        <th>Student</th>
                        <th>Score</th>
                    </tr>
                </thead>
                <tbody>
                    ${leaderboard.length
                        ? leaderboard.map((item, index) => `
                            <tr>
                                <td>${escapeHTML(item.rank ?? index + 1)}</td>
                                <td>${escapeHTML(item.studentName ?? "Student")}</td>
                                <td>${escapeHTML(item.points ?? 0)}</td>
                            </tr>
                        `).join("")
                        : '<tr><td colspan="3">No leaderboard records available.</td></tr>'
                    }
                </tbody>
            </table>
        </div>
    `;
}

// ==========================================
// NAVIGATION
// ==========================================

function setupNavigation() {
    document.querySelectorAll(".menu-item[data-page]").forEach(item => {
        item.addEventListener("click", () => {
            const page = item.dataset.page;

            document.querySelectorAll(".menu-item").forEach(menu => {
                menu.classList.remove("active");
            });

            item.classList.add("active");

            document.querySelectorAll(".page-section").forEach(section => {
                section.style.display = "none";
            });

            const target = document.getElementById(page);

            if (target) target.style.display = "block";
        });
    });

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", () => {
            const page = button.dataset.go;

            document.querySelector(
                `.menu-item[data-page="${page}"]`
            )?.click();
        });
    });
}

// ==========================================
// LOGOUT
// ==========================================

function setupLogout() {
    document.getElementById("logoutBtn")?.addEventListener("click", async () => {
        try {
            await api("/logout", { method: "POST" });
        } catch (error) {
            console.warn("Logout API:", error.message);
        }

        clearLogin();
        window.location.href = "/login.html";
    });
}

// ==========================================
// INITIALIZE
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {
    const isAdmin = await verifyAdmin();

    if (!isAdmin) return;

    setupNavigation();
    setupLogout();
    generateQuestionFields();

    document.getElementById("quizForm")?.addEventListener(
        "submit",
        createQuiz
    );

    await loadDashboard();
});