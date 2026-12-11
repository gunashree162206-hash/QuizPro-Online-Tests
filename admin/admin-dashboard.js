
const API_URL = "/api/quizzes";

const levels = [
    { name: "Easy", className: "easy-level", count: 3 },
    { name: "Medium", className: "medium-level", count: 3 },
    { name: "Hard", className: "hard-level", count: 3 }
];

const questionsContainer = document.getElementById("questionsContainer");
const quizForm = document.getElementById("quizForm");
const toast = document.getElementById("toast");

let quizzes = [];

// =====================================
// TOAST
// =====================================

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// =====================================
// SERVER REQUESTS
// =====================================

async function loadQuizzes() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load quizzes.");
        }

        quizzes = await response.json();
        renderDashboard();

    } catch (error) {
        showToast("Cannot connect to server. Start server.js first.");
        console.error(error);
    }
}

async function createQuizOnServer(quiz) {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(quiz)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not create quiz.");
    }

    return result;
}

async function deleteQuizOnServer(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not delete quiz.");
    }

    return result;
}

// =====================================
// PAGE NAVIGATION
// =====================================

function openPage(pageId) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".menu-item[data-page]").forEach(item => {
        item.classList.remove("active");
    });

    const page = document.getElementById(pageId);

    if (page) {
        page.classList.add("active");
    }

    const menu = document.querySelector(
        `.menu-item[data-page="${pageId}"]`
    );

    if (menu) {
        menu.classList.add("active");
    }

    if (pageId === "dashboard" || pageId === "quizzes") {
        loadQuizzes();
    }
}

document.querySelectorAll(".menu-item[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.go);
    });
});

// =====================================
// CREATE QUESTION FIELDS
// =====================================

function createQuestionFields() {
    questionsContainer.innerHTML = "";

    let questionNumber = 1;

    levels.forEach(level => {
        const section = document.createElement("div");
        section.className = `level-section ${level.className}`;

        const heading = document.createElement("h3");
        heading.className = "level-heading";
        heading.innerHTML = `${level.name} Level <span>(3 Questions)</span>`;

        section.appendChild(heading);

        for (let i = 1; i <= level.count; i++) {
            const card = document.createElement("div");
            card.className = "question-card";

            card.innerHTML = `
                <div class="question-card-top">
                    <span class="question-number">Question ${questionNumber}</span>
                    <span class="difficulty-badge">${level.name}</span>
                </div>

                <textarea class="question-input"
                    placeholder="Enter your question here..."
                    required></textarea>

                <div class="options-grid">
                    <div class="option-group">
                        <span class="option-letter">A</span>
                        <input class="option-input" type="text"
                            placeholder="Option A" required>
                    </div>

                    <div class="option-group">
                        <span class="option-letter">B</span>
                        <input class="option-input" type="text"
                            placeholder="Option B" required>
                    </div>

                    <div class="option-group">
                        <span class="option-letter">C</span>
                        <input class="option-input" type="text"
                            placeholder="Option C" required>
                    </div>

                    <div class="option-group">
                        <span class="option-letter">D</span>
                        <input class="option-input" type="text"
                            placeholder="Option D" required>
                    </div>
                </div>

                <div class="answer-row">
                    <label>Correct Answer:</label>
                    <select class="answer-select" required>
                        <option value="">Select Answer</option>
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                    </select>
                </div>
            `;

            section.appendChild(card);
            questionNumber++;
        }

        questionsContainer.appendChild(section);
    });
}

// =====================================
// COLLECT QUESTIONS
// =====================================

function collectQuestions() {
    const cards = document.querySelectorAll(".question-card");

    return Array.from(cards).map((card, index) => {
        const optionInputs = card.querySelectorAll(".option-input");

        return {
            question: card.querySelector(".question-input").value.trim(),

            options: {
                A: optionInputs[0].value.trim(),
                B: optionInputs[1].value.trim(),
                C: optionInputs[2].value.trim(),
                D: optionInputs[3].value.trim()
            },

            correctAnswer: card.querySelector(".answer-select").value,

            level: index < 3
                ? "Easy"
                : index < 6
                    ? "Medium"
                    : "Hard"
        };
    });
}

// =====================================
// SAVE QUIZ TO SERVER
// =====================================

quizForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("quizTitle").value.trim();
    const duration = Number(document.getElementById("quizDuration").value);
    const questionData = collectQuestions();

    if (!title || !Number.isInteger(duration) || duration < 1 || duration > 180) {
        showToast("Enter a valid title and duration.");
        return;
    }

    if (questionData.length !== 9) {
        showToast("You must add all 9 questions.");
        return;
    }

    const incomplete = questionData.some(question =>
        !question.question ||
        !question.options.A ||
        !question.options.B ||
        !question.options.C ||
        !question.options.D ||
        !question.correctAnswer
    );

    if (incomplete) {
        showToast("Please complete all questions and answers.");
        return;
    }

    const quiz = {
        title,
        duration,
        questions: 9,
        levels: {
            easy: 3,
            medium: 3,
            hard: 3
        },
        questionData
    };

    const submitButton = quizForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {
        await createQuizOnServer(quiz);

        quizForm.reset();
        createQuestionFields();

        showToast("Quiz saved to server successfully!");

        await loadQuizzes();
        openPage("quizzes");

    } catch (error) {
        showToast(error.message);
        console.error(error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Save Quiz ✓";
    }
});

// =====================================
// RENDER DASHBOARD
// =====================================

function renderDashboard() {
    document.getElementById("totalQuizzes").textContent = quizzes.length;

    // These will be connected when student features are integrated.
    document.getElementById("totalStudents").textContent = "0";
    document.getElementById("totalAttempts").textContent = "0";
    document.getElementById("activeQuizzes").textContent = quizzes.length;

    renderQuizTable();
    renderRecentQuizzes();
}

// =====================================
// MANAGE QUIZ TABLE
// =====================================

function renderQuizTable() {
    const table = document.getElementById("quizTable");

    if (quizzes.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    No quizzes available. Create your first quiz!
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = "";

    quizzes.forEach(quiz => {
        const row = document.createElement("tr");

        const values = [
            quiz.title,
            quiz.questions,
            `${quiz.duration} minutes`,
            "Easy 3 | Medium 3 | Hard 3"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "status-badge";
        badge.textContent = "Active";
        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteQuiz(quiz.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// =====================================
// RECENT QUIZZES
// =====================================

function renderRecentQuizzes() {
    const table = document.getElementById("recentQuizzes");

    if (quizzes.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">
                    No quizzes created yet.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = "";

    quizzes.slice(-5).reverse().forEach(quiz => {
        const row = document.createElement("tr");

        const title = document.createElement("td");
        title.textContent = quiz.title;

        const questions = document.createElement("td");
        questions.textContent = quiz.questions;

        const duration = document.createElement("td");
        duration.textContent = `${quiz.duration} minutes`;

        const status = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "status-badge";
        badge.textContent = "Active";
        status.appendChild(badge);

        row.append(title, questions, duration, status);
        table.appendChild(row);
    });
}

// =====================================
// DELETE QUIZ FROM SERVER
// =====================================

async function deleteQuiz(id) {
    try {
        await deleteQuizOnServer(id);
        showToast("Quiz deleted successfully.");
        await loadQuizzes();

    } catch (error) {
        showToast(error.message);
        console.error(error);
    }
}

// =====================================
// CLEAR FORM
// =====================================

document.getElementById("clearFormBtn").addEventListener("click", () => {
    setTimeout(() => {
        createQuestionFields();
        showToast("Form cleared.");
    }, 0);
});

// =====================================
// LOGOUT
// =====================================

document.getElementById("logoutBtn").addEventListener("click", () => {
    window.location.href = "/login.html";
});

// =====================================
// START
// =====================================

createQuestionFields();
loadQuizzes();
