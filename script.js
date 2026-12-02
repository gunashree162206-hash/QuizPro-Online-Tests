
/* ==========================================
   QUIZPRO - COMPLETE FRONTEND APPLICATION
========================================== */

/* ---------- LOGIN SESSION ---------- */

const currentUser = JSON.parse(
    localStorage.getItem("quizCurrentUser") || "null"
);

if (!currentUser) {
    window.location.href = "login.html";
}

const userName =
    currentUser?.name ||
    currentUser?.fullName ||
    currentUser?.username ||
    currentUser?.email?.split("@")[0] ||
    "User";

const userRole = String(currentUser?.role || "student").toLowerCase();

const isAdmin = userRole === "admin";

/* ---------- HELPER FUNCTIONS ---------- */

function getData(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* ---------- QUIZ DATA ---------- */

const defaultQuizzes = [
    {
        id: 1,
        title: "HTML Fundamentals",
        subject: "Web Development",
        duration: 5,
        questions: [
            {
                question: "What does HTML stand for?",
                options: [
                    "Hyper Text Markup Language",
                    "High Text Machine Language",
                    "Hyperlinks Text Mark Language",
                    "Home Tool Markup Language"
                ],
                answer: 0
            },
            {
                question: "Which tag is used for the largest heading?",
                options: ["<h6>", "<head>", "<h1>", "<heading>"],
                answer: 2
            },
            {
                question: "Which tag creates a hyperlink?",
                options: ["<link>", "<a>", "<href>", "<url>"],
                answer: 1
            },
            {
                question: "Which tag inserts an image?",
                options: ["<image>", "<picture>", "<src>", "<img>"],
                answer: 3
            },
            {
                question: "Which tag creates a paragraph?",
                options: ["<p>", "<para>", "<text>", "<pg>"],
                answer: 0
            }
        ]
    },
    {
        id: 2,
        title: "JavaScript Basics",
        subject: "Programming",
        duration: 5,
        questions: [
            {
                question: "Which keyword declares a variable?",
                options: ["int", "let", "string", "define"],
                answer: 1
            },
            {
                question: "Which symbol is used for comments?",
                options: ["<!-- -->", "#", "//", "**"],
                answer: 2
            },
            {
                question: "Which method displays a message?",
                options: ["alert()", "display()", "message()", "show()"],
                answer: 0
            },
            {
                question: "Which type stores true or false?",
                options: ["String", "Number", "Array", "Boolean"],
                answer: 3
            },
            {
                question: "Which keyword defines a constant?",
                options: ["var", "const", "let", "static"],
                answer: 1
            }
        ]
    },
    {
        id: 3,
        title: "Python Programming",
        subject: "Programming",
        duration: 5,
        questions: [
            {
                question: "Who developed Python?",
                options: [
                    "James Gosling",
                    "Dennis Ritchie",
                    "Guido van Rossum",
                    "Bjarne Stroustrup"
                ],
                answer: 2
            },
            {
                question: "Which function displays output?",
                options: ["echo()", "print()", "display()", "write()"],
                answer: 1
            },
            {
                question: "Which symbol starts a comment?",
                options: ["//", "/*", "<!--", "#"],
                answer: 3
            },
            {
                question: "Which data type stores decimal values?",
                options: ["int", "float", "str", "bool"],
                answer: 1
            },
            {
                question: "Which keyword defines a function?",
                options: ["function", "define", "def", "fun"],
                answer: 2
            }
        ]
    }
];

let quizzes = getData("quizData", null);

if (!Array.isArray(quizzes) || quizzes.length === 0) {
    quizzes = defaultQuizzes;
    saveData("quizData", quizzes);
}

/* ---------- RESULTS DATA ---------- */

let results = getData("quizResults", []);

if (!Array.isArray(results)) {
    results = [];
}

/* ---------- CURRENT QUIZ ---------- */

let currentQuiz = null;
let currentQuestionIndex = 0;
let selectedAnswers = [];
let remainingSeconds = 0;
let timerInterval = null;
let quizSubmitted = false;

/* ---------- USER DETAILS ---------- */

function updateUserDetails() {
    const firstLetter = userName.charAt(0).toUpperCase();

    document.getElementById("sidebarUserName").textContent = userName;
    document.getElementById("topUserName").textContent = userName;
    document.getElementById("welcomeUserName").textContent = userName;

    document.getElementById("sidebarUserRole").textContent =
        isAdmin ? "Administrator" : "Student";

    document.getElementById("topUserRole").textContent =
        isAdmin ? "Administrator" : "Student";

    document.getElementById("profileAvatar").textContent = firstLetter;
    document.getElementById("topAvatar").textContent = firstLetter;

    document.getElementById("welcomeMessage").textContent =
        isAdmin
            ? "Manage quizzes and monitor your learning platform."
            : "Ready to test your knowledge? Let's start learning.";

    document.getElementById("quizSectionTitle").textContent =
        isAdmin ? "Available Quizzes" : "Popular Quizzes";

    document.getElementById("quizSectionDescription").textContent =
        isAdmin
            ? "View and manage your available quizzes."
            : "Choose a quiz and improve your skills.";

    document.getElementById("statQuizLabel").textContent =
        isAdmin ? "Total Quizzes" : "Available Quizzes";

    document.querySelectorAll(".student-only").forEach(element => {
        element.hidden = isAdmin;
    });

    document.querySelectorAll(".admin-only").forEach(element => {
        element.hidden = !isAdmin;
    });

    if (isAdmin) {
        document.getElementById("pageTitle").textContent = "Admin Dashboard";
    }
}

/* ---------- PAGE NAVIGATION ---------- */

function showPage(pageId) {
    if (!document.getElementById(pageId)) return;

    if (isAdmin && ["explore", "results", "leaderboard", "exam"].includes(pageId)) {
        alert("This section is available to students only.");
        return;
    }

    if (!isAdmin && pageId === "admin") {
        alert("Admin access required.");
        return;
    }

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageId
        );
    });

    const titles = {
        dashboard: isAdmin ? "Admin Dashboard" : "Dashboard",
        explore: "Explore Quizzes",
        exam: "Online Examination",
        results: "My Results",
        leaderboard: "Leaderboard",
        admin: "Admin Dashboard"
    };

    document.getElementById("pageTitle").textContent =
        titles[pageId] || "QuizPro";

    if (pageId === "dashboard") renderDashboard();
    if (pageId === "explore") renderExploreQuizzes();
    if (pageId === "results") renderResults();
    if (pageId === "leaderboard") renderLeaderboard();
    if (pageId === "admin") renderAdmin();
}

window.showPage = showPage;

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

/* ---------- DASHBOARD ---------- */

function renderDashboard() {
    const attempts = results.filter(result => result.email === currentUser.email);

    document.getElementById("totalQuizzes").textContent = quizzes.length;

    document.getElementById("attemptedQuizzes").textContent =
        attempts.length;

    const average = attempts.length
        ? Math.round(
            attempts.reduce((total, item) => total + item.percentage, 0) /
            attempts.length
        )
        : 0;

    document.getElementById("averageScore").textContent = average + "%";

    const students = getData("quizUsers", []);

    document.getElementById("totalStudents").textContent =
        Array.isArray(students)
            ? students.filter(user => String(user.role).toLowerCase() !== "admin").length
            : 0;

    const container = document.getElementById("dashboardQuizList");

    container.innerHTML = quizzes.slice(0, 3).map((quiz, index) => `
        <div class="quiz-card">
            <div class="quiz-card-icon">${["🌐", "💻", "🐍"][index % 3]}</div>
            <h3>${escapeHTML(quiz.title)}</h3>
            <p>${escapeHTML(quiz.subject)} · ${quiz.questions.length} Questions</p>
            <p>⏱ ${quiz.duration} Minutes</p>
            ${
                isAdmin
                    ? `<button onclick="showPage('admin')">Manage Quiz</button>`
                    : `<button onclick="startQuiz(${quiz.id})">Start Quiz →</button>`
            }
        </div>
    `).join("") || "<p>No quizzes available.</p>";
}

/* ---------- EXPLORE QUIZZES ---------- */

function renderExploreQuizzes() {
    const container = document.getElementById("allQuizList");

    container.innerHTML = quizzes.map((quiz, index) => `
        <div class="quiz-card">
            <div class="quiz-card-icon">${["🌐", "💻", "🐍", "📘"][index % 4]}</div>
            <h3>${escapeHTML(quiz.title)}</h3>
            <p>${escapeHTML(quiz.subject)}</p>
            <p>📝 ${quiz.questions.length} Questions</p>
            <p>⏱ ${quiz.duration} Minutes</p>
            <button onclick="startQuiz(${quiz.id})">Start Quiz →</button>
        </div>
    `).join("") || "<p>No quizzes available yet.</p>";
}

/* ---------- START QUIZ ---------- */

function startQuiz(quizId) {
    if (isAdmin) return;

    currentQuiz = quizzes.find(quiz => quiz.id === quizId);

    if (!currentQuiz || !currentQuiz.questions.length) {
        alert("This quiz has no questions yet.");
        return;
    }

    currentQuestionIndex = 0;
    selectedAnswers = new Array(currentQuiz.questions.length).fill(null);
    quizSubmitted = false;

    remainingSeconds = Math.max(1, Number(currentQuiz.duration) || 5) * 60;

    document.getElementById("examTitle").textContent = currentQuiz.title;

    showPage("exam");
    renderQuestion();
    startTimer();
}

window.startQuiz = startQuiz;

/* ---------- DISPLAY QUESTION ---------- */

function renderQuestion() {
    if (!currentQuiz) return;

    const question = currentQuiz.questions[currentQuestionIndex];
    const total = currentQuiz.questions.length;
    const current = currentQuestionIndex + 1;
    const percentage = Math.round((current / total) * 100);

    document.getElementById("questionProgress").textContent =
        `Question ${current} of ${total}`;

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("questionText").textContent =
        question.question;

    document.getElementById("optionsList").innerHTML =
        question.options.map((option, index) => `
            <div class="option-item ${
                selectedAnswers[currentQuestionIndex] === index ? "selected" : ""
            }" data-option="${index}">
                <strong>${String.fromCharCode(65 + index)}.</strong>
                ${escapeHTML(option)}
            </div>
        `).join("");

    document.querySelectorAll(".option-item").forEach(option => {
        option.addEventListener("click", () => {
            selectedAnswers[currentQuestionIndex] =
                Number(option.dataset.option);

            renderQuestion();
        });
    });

    document.getElementById("previousBtn").disabled =
        currentQuestionIndex === 0;

    document.getElementById("nextBtn").style.display =
        currentQuestionIndex === total - 1 ? "none" : "inline-block";

    document.getElementById("submitQuizBtn").style.display =
        currentQuestionIndex === total - 1 ? "inline-block" : "none";
}

/* ---------- NEXT AND PREVIOUS ---------- */

document.getElementById("nextBtn").addEventListener("click", () => {
    if (!currentQuiz) return;

    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    }
});

document.getElementById("previousBtn").addEventListener("click", () => {
    if (!currentQuiz) return;

    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
});

/* ---------- TIMER ---------- */

function startTimer() {
    clearInterval(timerInterval);
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        remainingSeconds--;
        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            clearInterval(timerInterval);
            alert("Time is over! Your quiz will be submitted.");
            submitQuiz(true);
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    document.getElementById("timer").textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/* ---------- SUBMIT QUIZ ---------- */

document.getElementById("submitQuizBtn").addEventListener("click", () => {
    const unanswered = selectedAnswers.filter(answer => answer === null).length;

    if (unanswered > 0) {
        const confirmSubmit = confirm(
            `You have ${unanswered} unanswered question(s). Submit anyway?`
        );

        if (!confirmSubmit) return;
    }

    submitQuiz(false);
});

function submitQuiz(autoSubmitted) {
    if (!currentQuiz || quizSubmitted) return;

    quizSubmitted = true;
    clearInterval(timerInterval);

    let score = 0;

    currentQuiz.questions.forEach((question, index) => {
        if (selectedAnswers[index] === question.answer) {
            score++;
        }
    });

    const percentage = Math.round(
        (score / currentQuiz.questions.length) * 100
    );

    const result = {
        id: Date.now(),
        quizId: currentQuiz.id,
        quizTitle: currentQuiz.title,
        name: userName,
        email: currentUser.email || "",
        score,
        total: currentQuiz.questions.length,
        percentage,
        date: new Date().toLocaleDateString(),
        answers: [...selectedAnswers],
        questions: currentQuiz.questions,
        autoSubmitted
    };

    results.push(result);
    saveData("quizResults", results);

    alert(
        `Quiz submitted successfully!\nYour score: ${score}/${currentQuiz.questions.length}\nPercentage: ${percentage}%`
    );

    currentQuiz = null;
    showPage("results");
}

/* ---------- MY RESULTS ---------- */

function renderResults() {
    const attempts = results
        .filter(result => result.email === currentUser.email)
        .sort((a, b) => b.id - a.id);

    const total = attempts.length;

    const average = total
        ? Math.round(
            attempts.reduce((sum, item) => sum + item.percentage, 0) / total
        )
        : 0;

    document.getElementById("resultsSummary").innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon purple">📝</div>
                <div><p>Tests Attempted</p><h2>${total}</h2></div>
            </div>
            <div class="stat-card">
                <div class="stat-icon green">📊</div>
                <div><p>Average Score</p><h2>${average}%</h2></div>
            </div>
        </div>
    `;

    const tbody = document.getElementById("resultsTableBody");

    tbody.innerHTML = attempts.map(result => `
        <tr>
            <td>${escapeHTML(result.quizTitle)}</td>
            <td>${result.score}/${result.total}</td>
            <td>${result.percentage}%</td>
            <td>${escapeHTML(result.date)}</td>
            <td>
                <button class="text-btn" onclick="reviewResult(${result.id})">
                    Review
                </button>
            </td>
        </tr>
    `).join("") || `
        <tr><td colspan="5">You haven't attempted any quizzes yet.</td></tr>
    `;

    document.getElementById("reviewArea").innerHTML = "";
}

/* ---------- REVIEW ANSWERS ---------- */

function reviewResult(resultId) {
    const result = results.find(item => item.id === resultId);

    if (!result) return;

    const reviewArea = document.getElementById("reviewArea");

    reviewArea.innerHTML = `
        <div class="review-card">
            <h2>Review: ${escapeHTML(result.quizTitle)}</h2>
            <p>Your Score: ${result.score}/${result.total} (${result.percentage}%)</p>
            ${result.questions.map((question, index) => {
                const selected = result.answers[index];
                const correct = question.answer;

                return `
                    <div style="margin-top:20px;padding-bottom:15px;border-bottom:1px solid #eee;">
                        <h4>${index + 1}. ${escapeHTML(question.question)}</h4>
                        <p style="margin-top:8px;color:${
                            selected === correct ? "green" : "#d95370"
                        };">
                            Your answer: ${
                                selected === null
                                    ? "Not answered"
                                    : escapeHTML(question.options[selected])
                            }
                        </p>
                        <p style="color:green;">
                            Correct answer: ${escapeHTML(question.options[correct])}
                        </p>
                    </div>
                `;
            }).join("")}
        </div>
    `;

    reviewArea.scrollIntoView({ behavior: "smooth" });
}

window.reviewResult = reviewResult;

/* ---------- LEADERBOARD ---------- */

function renderLeaderboard() {
    const tbody = document.getElementById("leaderboardBody");

    const sorted = [...results]
        .sort((a, b) => b.percentage - a.percentage || b.score - a.score)
        .slice(0, 10);

    tbody.innerHTML = sorted.map((result, index) => `
        <tr>
            <td>${["🥇", "🥈", "🥉"][index] || index + 1}</td>
            <td>${escapeHTML(result.name)}</td>
            <td>${escapeHTML(result.quizTitle)}</td>
            <td>${result.score}/${result.total} (${result.percentage}%)</td>
        </tr>
    `).join("") || `
        <tr><td colspan="4">No quiz attempts yet.</td></tr>
    `;
}

/* ---------- ADMIN DASHBOARD ---------- */

function renderAdmin() {
    const students = getData("quizUsers", []);

    const studentCount = Array.isArray(students)
        ? students.filter(user => String(user.role).toLowerCase() !== "admin").length
        : 0;

    document.getElementById("adminQuizCount").textContent = quizzes.length;
    document.getElementById("adminStudentCount").textContent = studentCount;

    document.getElementById("totalQuizzes").textContent = quizzes.length;
    document.getElementById("totalStudents").textContent = studentCount;

    const select = document.getElementById("questionQuizSelect");

    select.innerHTML = `
        <option value="">Select a quiz</option>
        ${quizzes.map(quiz => `
            <option value="${quiz.id}">${escapeHTML(quiz.title)}</option>
        `).join("")}
    `;

    const list = document.getElementById("adminQuizList");

    list.innerHTML = quizzes.map(quiz => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div>
                <strong>${escapeHTML(quiz.title)}</strong>
                <p style="font-size:11px;color:#888;margin-top:5px;">
                    ${quiz.questions.length} Questions · ${quiz.duration} Minutes
                </p>
            </div>
            <button
                class="submit-btn"
                onclick="deleteQuiz(${quiz.id})"
                style="margin-left:0;"
            >
                Delete
            </button>
        </div>
    `).join("") || "<p>No quizzes created yet.</p>";
}

/* ---------- CREATE QUIZ ---------- */

document.getElementById("createQuizForm").addEventListener("submit", event => {
    event.preventDefault();

    if (!isAdmin) return;

    const title = document.getElementById("newQuizTitle").value.trim();
    const subject = document.getElementById("newQuizSubject").value.trim();
    const duration = Number(document.getElementById("newQuizDuration").value);

    if (!title || !subject || !Number.isFinite(duration) || duration < 1) {
        alert("Please enter valid quiz details.");
        return;
    }

    const quiz = {
        id: Date.now(),
        title,
        subject,
        duration,
        questions: []
    };

    quizzes.push(quiz);
    saveData("quizData", quizzes);

    event.target.reset();

    alert("New quiz created successfully!");

    renderAdmin();
    renderDashboard();
});

/* ---------- ADD QUESTION ---------- */

document.getElementById("addQuestionForm").addEventListener("submit", event => {
    event.preventDefault();

    if (!isAdmin) return;

    const quizId = Number(document.getElementById("questionQuizSelect").value);
    const quiz = quizzes.find(item => item.id === quizId);

    if (!quiz) {
        alert("Please select a valid quiz.");
        return;
    }

    const questionText = document.getElementById("newQuestion").value.trim();

    const options = [
        document.getElementById("optionA").value.trim(),
        document.getElementById("optionB").value.trim(),
        document.getElementById("optionC").value.trim(),
        document.getElementById("optionD").value.trim()
    ];

    const answer = Number(document.getElementById("correctAnswer").value);

    if (
        !questionText ||
        options.some(option => !option) ||
        !Number.isInteger(answer) ||
        answer < 0 ||
        answer > 3
    ) {
        alert("Please complete all question fields.");
        return;
    }

    quiz.questions.push({
        question: questionText,
        options,
        answer
    });

    saveData("quizData", quizzes);

    event.target.reset();

    alert("Question added successfully!");

    renderAdmin();
    renderDashboard();
});

/* ---------- DELETE QUIZ ---------- */

function deleteQuiz(quizId) {
    if (!isAdmin) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete this quiz?"
    );

    if (!confirmDelete) return;

    quizzes = quizzes.filter(quiz => quiz.id !== quizId);

    saveData("quizData", quizzes);

    renderAdmin();
    renderDashboard();
}

window.deleteQuiz = deleteQuiz;

/* ---------- LOGOUT ---------- */

document.getElementById("logoutBtn").addEventListener("click", () => {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    clearInterval(timerInterval);

    localStorage.removeItem("quizCurrentUser");

    window.location.href = "login.html";
});

/* ---------- INITIALIZE APPLICATION ---------- */

updateUserDetails();
renderDashboard();

if (isAdmin) {
    showPage("admin");
} else {
    showPage("dashboard");
}
