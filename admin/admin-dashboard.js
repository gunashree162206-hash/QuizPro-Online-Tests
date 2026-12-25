const API =
    window.QUIZPRO_API_URL ||
    (
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:"
            ? "http://127.0.0.1:8000/api"
            : "https://quizpro-backend-eaz2.onrender.com/api"
    );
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
        throw new Error(
            "Cannot connect to the QuizPro API server. Please check your connection and try again."
        );
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        const validationErrors = result.errors
            ? Object.values(result.errors).flat().join("\n")
            : "";

        throw new Error(
            validationErrors ||
            result.message ||
            `Request failed (${response.status})`
        );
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

// ==========================================
// NEAT TOAST NOTIFICATIONS
// ==========================================

function showMessage(message, type = "success") {
    let container = document.getElementById("toastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";

        Object.assign(container.style, {
            position: "fixed",
            top: "25px",
            right: "25px",
            zIndex: "99999",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            maxWidth: "calc(100vw - 30px)"
        });

        document.body.appendChild(container);
    }

    const isError = type === "error";
    const toast = document.createElement("div");

    const icon = isError ? "✕" : "✓";

    toast.innerHTML = `
        <span style="
            display:inline-flex;
            align-items:center;
            justify-content:center;
            width:25px;
            height:25px;
            border-radius:50%;
            background:${isError ? "#dc3545" : "#28a745"};
            color:white;
            font-size:14px;
            flex-shrink:0;
        ">${icon}</span>

        <span>${escapeHTML(message)}</span>
    `;

    Object.assign(toast.style, {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        background: isError ? "#fff1f1" : "#effff4",
        color: isError ? "#b42318" : "#187a3d",
        border: `1px solid ${isError ? "#f5b5b5" : "#b7ebc6"}`,
        padding: "13px 18px",
        minWidth: "260px",
        maxWidth: "380px",
        borderRadius: "10px",
        boxShadow: "0 5px 20px rgba(0,0,0,0.12)",
        fontSize: "14px",
        fontWeight: "500",
        opacity: "0",
        transform: "translateX(25px)",
        transition: "all 0.3s ease"
    });

    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateX(0)";
    });

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(25px)";

        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// CUSTOM DELETE CONFIRMATION
// ==========================================

function showConfirm(message) {
    return new Promise(resolve => {
        const overlay = document.createElement("div");

        Object.assign(overlay.style, {
            position: "fixed",
            inset: "0",
            background: "rgba(0,0,0,0.45)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: "100000",
            padding: "20px"
        });

        const modal = document.createElement("div");

        Object.assign(modal.style, {
            background: "#ffffff",
            padding: "28px",
            borderRadius: "14px",
            width: "100%",
            maxWidth: "390px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.2)",
            textAlign: "center"
        });

        modal.innerHTML = `
            <div style="
                font-size:36px;
                margin-bottom:12px;
            ">⚠️</div>

            <h3 style="
                margin:0 0 12px;
                color:#222;
                font-size:20px;
            ">Delete Quiz?</h3>

            <p style="
                color:#666;
                font-size:14px;
                line-height:1.6;
                margin-bottom:25px;
            ">${escapeHTML(message)}</p>

            <div style="
                display:flex;
                justify-content:center;
                gap:12px;
            ">
                <button type="button" id="cancelDelete"
                    style="
                        padding:10px 22px;
                        border:1px solid #ddd;
                        background:#fff;
                        border-radius:7px;
                        cursor:pointer;
                        font-weight:600;
                    ">
                    Cancel
                </button>

                <button type="button" id="confirmDelete"
                    style="
                        padding:10px 22px;
                        border:none;
                        background:#dc3545;
                        color:white;
                        border-radius:7px;
                        cursor:pointer;
                        font-weight:600;
                    ">
                    Yes, Delete
                </button>
            </div>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        function finish(value) {
            overlay.remove();
            resolve(value);
        }

        modal.querySelector("#cancelDelete").addEventListener(
            "click",
            () => finish(false)
        );

        modal.querySelector("#confirmDelete").addEventListener(
            "click",
            () => finish(true)
        );

        overlay.addEventListener("click", event => {
            if (event.target === overlay) {
                finish(false);
            }
        });
    });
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
        "quizproUserId",
        "quizproCollege",
        "quizproPlace"
    ].forEach(key => localStorage.removeItem(key));
}

async function verifyAdmin() {
    if (!token) {
        showMessage("Please log in using your admin account.", "error");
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
        showMessage(error.message, "error");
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

    await Promise.all(
        requests.map(async ([url, render]) => {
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
                } else if (url === "/leaderboard") {
                    const section = document.getElementById("leaderboard");

                    if (section) {
                        let card = section.querySelector(".content-card");
                        if (!card) {
                            card = document.createElement("div");
                            card.className = "content-card";
                            section.appendChild(card);
                        }
                        card.innerHTML = `
                            <h2>Top 10 Students Leaderboard</h2>
                            <p>Unable to load leaderboard: ${escapeHTML(error.message)}</p>
                        `;
                    }
                } else if (url === "/admin/logins") {
                    const body = document.getElementById("loginHistoryBody");
                    if (body) {
                        body.innerHTML = `<tr><td colspan="4">Unable to load login history: ${escapeHTML(error.message)}</td></tr>`;
                    }
                } else if (url === "/admin/activities") {
                    const body = document.getElementById("activitiesBody");
                    if (body) {
                        body.innerHTML = `<tr><td colspan="7">Unable to load quiz activities: ${escapeHTML(error.message)}</td></tr>`;
                    }
                } else {
                    showMessage(`Failed to load ${url}: ${error.message}`, "error");
                }
            }
        })
    );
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
    if (data.total_quizzes !== undefined) {
        setText("totalQuizzes", data.total_quizzes);
    }
}

function calculateAverageScore() {
    const scores = activities
        .filter(item => item.status === "submitted" || item.status === "expired")
        .map(item => {
            if (item.percentage !== undefined && item.percentage !== null) {
                return Number(item.percentage);
            }
            if (item.total_marks > 0 && item.score != null) {
                return (Number(item.score) / Number(item.total_marks)) * 100;
            }
            return NaN;
        })
        .filter(score => Number.isFinite(score));

    const average = scores.length
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;

    setText("averageScore", `${average.toFixed(1)}%`);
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
                    <td>
                        <button
                            type="button"
                            onclick="deleteQuiz(${Number(quiz.id)})"
                            style="
                                background:#dc3545;
                                color:white;
                                border:none;
                                padding:8px 14px;
                                border-radius:6px;
                                cursor:pointer;
                                font-weight:600;
                            "
                        >
                            Delete
                        </button>
                    </td>
                </tr>
            `).join("")
            : '<tr><td colspan="6">No quizzes found.</td></tr>';
    }

    if (recent) {
        recent.innerHTML = quizzes.length
            ? quizzes.slice(-5).reverse().map(quiz => `
                <tr>
                    <td>${escapeHTML(quiz.title)}</td>
                    <td>${escapeHTML(quiz.questions_count ?? quiz.questions ?? "—")}</td>
                    <td>${escapeHTML(quiz.duration_minutes ?? quiz.duration ?? "—")} minutes</td>
                    <td>${quiz.is_published ? "Published" : escapeHTML(quiz.status || "Draft")}</td>
                </tr>
            `).join("")
            : '<tr><td colspan="4">No recent quizzes.</td></tr>';
    }
}

// ==========================================
// DELETE QUIZ
// ==========================================

async function deleteQuiz(id) {
    const confirmed = await showConfirm(
        "Are you sure you want to delete this quiz? Its questions, answers and attempts will also be deleted. This action cannot be undone."
    );

    if (!confirmed) return;

    try {
        const result = await api(`/admin/quizzes/${id}`, {
            method: "DELETE"
        });

        showMessage(
            result.message || "Quiz deleted successfully!"
        );

        await loadDashboard();

    } catch (error) {
        showMessage(
            "Unable to delete quiz: " + error.message,
            "error"
        );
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
// CREATE QUIZ WITH 9 QUESTIONS
// ==========================================

async function createQuiz(event) {
    event.preventDefault();

    const title =
        document.getElementById("quizTitle")?.value.trim();

    const duration =
        Number(document.getElementById("quizDuration")?.value);

    const description =
        document.getElementById("quizDescription")?.value.trim() || "";

    const totalMarks =
        Number(document.getElementById("totalMarks")?.value) || 9;

    if (!title || !duration || duration < 1) {
        showMessage("Enter a quiz title and valid duration.", "error");
        return;
    }

    if (!Number.isInteger(totalMarks) || totalMarks < 9) {
        showMessage("Total marks must be a whole number of at least 9.", "error");
        return;
    }

    const questions = [];

    for (let number = 1; number <= 9; number++) {
        const questionText =
            document.getElementById(`question${number}`)?.value.trim();

        const correctAnswer =
            document.getElementById(`correct${number}`)?.value;

        if (!questionText) {
            showMessage(`Please enter Question ${number}.`, "error");
            return;
        }

        if (!correctAnswer) {
            showMessage(
                `Please select the correct answer for Question ${number}.`,
                "error"
            );
            return;
        }

        const answers = ["A", "B", "C", "D"].map(option => {
            const answerText =
                document.getElementById(
                    `q${number}option${option}`
                )?.value.trim();

            return {
                answer_text: answerText,
                is_correct: option === correctAnswer
            };
        });

        if (answers.some(answer => !answer.answer_text)) {
            showMessage(
                `Please fill all four options for Question ${number}.`,
                "error"
            );
            return;
        }

        const questionMarks =
            Math.floor(totalMarks / 9) +
            (number <= totalMarks % 9 ? 1 : 0);

        questions.push({
            question_text: questionText,
            marks: questionMarks,
            answers
        });
    }

    try {
        const result = await api("/admin/quizzes", {
            method: "POST",
            body: JSON.stringify({
                title,
                description,
                duration_minutes: duration,
                total_marks: totalMarks,
                questions
            })
        });

        showMessage(
            result.message ||
            "Quiz and all 9 questions created successfully!"
        );

        document.getElementById("quizForm")?.reset();

        generateQuestionFields();

        await loadDashboard();

    } catch (error) {
        showMessage("Quiz creation failed: " + error.message, "error");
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
        ? activities.map(item => {
            const totalMarks = Number(item.total_marks || 0);
            const rawScore = Number(item.score ?? 0);
            const pct = item.percentage !== undefined && item.percentage !== null
                ? Number(item.percentage)
                : (totalMarks > 0 ? Math.round((rawScore / totalMarks) * 100) : 0);
            const scoreLabel = totalMarks > 0
                ? `${rawScore}/${totalMarks} (${pct}%)`
                : `${rawScore}`;

            return `
            <tr>
                <td>${escapeHTML(item.student_name)}</td>
                <td>${escapeHTML(item.student_email)}</td>
                <td>${escapeHTML(item.quiz_name || "Deleted Quiz")}</td>
                <td>${escapeHTML(scoreLabel)}</td>
                <td>${escapeHTML(item.status)}</td>
                <td>${formatDate(item.started_at)}</td>
                <td>${formatDate(item.completed_at)}</td>
            </tr>
        `;
        }).join("")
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

            if (target) {
                target.style.display = "block";
            }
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
    document.getElementById("logoutBtn")?.addEventListener(
        "click",
        async () => {
            try {
                await api("/logout", { method: "POST" });
            } catch (error) {
                console.warn("Logout API:", error.message);
            }

            clearLogin();
            window.location.href = "/login.html";
        }
    );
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
