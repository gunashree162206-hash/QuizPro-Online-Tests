
// ==========================================
// QUIZPRO STUDENT DASHBOARD
// Dark Premium | Lavender + Blue
// Complete Dashboard + Laravel API
// ==========================================

// ==========================================
// 1. STUDENT LOGIN CHECK
// ==========================================

if (
    localStorage.getItem("quizproLoggedIn") !== "true" ||
    localStorage.getItem("quizproRole") !== "student"
) {
    window.location.href = "/login.html";
}

// ==========================================
// 2. API CONFIGURATION
// ==========================================

const API_URL = window.QUIZPRO_API_URL ||
    (
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:"
    )
        ? (window.QUIZPRO_API_URL || "http://127.0.0.1:8000/api")
        : "https://quizpro-backend-eaz2.onrender.com/api";

const authToken = localStorage.getItem("quizproToken") || "";

let backendQuizMap = {};
let backendResults = null;
let backendLeaderboard = null;

const studentName = localStorage.getItem("quizproName") || "Student";
const studentEmail = (localStorage.getItem("quizproEmail") || "").toLowerCase();
const college = localStorage.getItem("quizproCollege") || "Not provided";
const place = localStorage.getItem("quizproPlace") || "Not provided";

function getElement(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = getElement(id);
    if (element) element.textContent = value;
}

function addClick(id, callback) {
    const element = getElement(id);
    if (element) element.addEventListener("click", callback);
}

function addChange(id, callback) {
    const element = getElement(id);
    if (element) element.addEventListener("change", callback);
}

function displayStudentDetails() {
    const firstLetter = studentName.charAt(0).toUpperCase();

    const details = {
        studentName,
        welcomeName: studentName,
        avatar: firstLetter,
        profileAvatar: firstLetter,
        profileDetailsName: studentName,
        profileName: studentName,
        emailInfo: studentEmail,
        profileEmail: studentEmail,
        collegeInfo: college,
        placeInfo: place
    };

    Object.entries(details).forEach(([id, value]) => {
        setText(id, value);
    });
}

// ==========================================
// 3. DASHBOARD NAVIGATION
// ==========================================

function showSection(sectionId) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    const selectedSection = getElement(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active");
    }

    document.querySelectorAll(".menu-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === sectionId
        );
    });

    const sectionNames = {
        dashboardSection: "Dashboard",
        quizzesSection: "My Quizzes",
        achievementsSection: "Achievements",
        resultsSection: "My Results",
        leaderboardSection: "Leaderboard",
        profileSection: "My Profile"
    };

    const heading = sectionNames[sectionId] || "Dashboard";

    setText("pageHeading", heading);
    setText("pageBreadcrumb", heading);

    if (sectionId === "leaderboardSection") {
        displayLeaderboard();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".menu-item").forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.section);
    });
});

document.querySelectorAll("[data-open-section]").forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.openSection);
    });
});

addClick("exploreQuizzesBtn", () => {
    showSection("quizzesSection");
});

// ==========================================
// 4. LEVEL SYSTEM
// ==========================================

const levels = [
    {
        id: "beginner",
        name: "Beginner",
        icon: "🌱",
        description: "Start with basic questions and build your knowledge.",
        questions: 10,
        duration: 10
    },
    {
        id: "intermediate",
        name: "Intermediate",
        icon: "⚡",
        description: "Challenge yourself with more advanced questions.",
        questions: 15,
        duration: 15
    },
    {
        id: "advanced",
        name: "Advanced",
        icon: "🏆",
        description: "Test your expertise with challenging questions.",
        questions: 20,
        duration: 20
    }
];

function getProgress() {
    try {
        return JSON.parse(
            localStorage.getItem("quizproLevelProgress") || "{}"
        );
    } catch (error) {
        return {};
    }
}

function getStudentProgress() {
    const allProgress = getProgress();
    return allProgress[studentEmail] || {};
}

function isLevelUnlocked(subject, levelIndex) {
    if (levelIndex === 0) return true;

    const progress = getStudentProgress();
    const subjectProgress = progress[subject] || {};
    const previousLevel = levels[levelIndex - 1];

    return Number(
        subjectProgress[previousLevel.id]?.bestScore || 0
    ) >= 60;
}

function showLevels(subject, panelId, titleId, containerId) {
    const panel = getElement(panelId);
    const title = getElement(titleId);
    const container = getElement(containerId);

    if (!panel || !title || !container) return;

    title.textContent = subject + " — Choose Your Level";

    localStorage.setItem("quizproSelectedQuiz", subject);
    container.innerHTML = "";

    levels.forEach((level, index) => {
        const unlocked = isLevelUnlocked(subject, index);
        const progress = getStudentProgress();
        const saved = progress[subject]?.[level.id] || {};
        const bestScore = Number(saved.bestScore || 0);

        const card = document.createElement("article");
        card.className = "level-card" + (unlocked ? "" : " locked");

        card.innerHTML = `
            <div class="level-icon">${level.icon}</div>
            <h3>${level.name}</h3>
            <p>${level.description}</p>

            <span class="level-status">
                ${unlocked ? "🔓 Unlocked" : "🔒 Locked"}
            </span>

            <p>${level.questions} Questions · ${level.duration} Minutes</p>

            ${bestScore > 0
                ? `<p>Your best score: ${bestScore}%</p>`
                : `<p>Pass mark: 60%</p>`
            }

            <button class="level-start"
                ${unlocked ? "" : "disabled"}
                type="button">
                ${unlocked ? (saved.bestScore ? "Play Again" : "Start Level") : "Locked"}
            </button>
        `;

        const startButton = card.querySelector(".level-start");

        if (unlocked) {
            startButton.addEventListener("click", () => {
                localStorage.setItem("quizproSelectedQuiz", subject);
                localStorage.setItem("quizproSelectedLevel", level.id);
                localStorage.setItem("quizproSelectedLevelName", level.name);
                localStorage.setItem("quizproSelectedLevelQuestions", level.questions);
                localStorage.setItem("quizproSelectedLevelDuration", level.duration);

                const key = `${subject} - ${level.name}`.toLowerCase();
                const matchedQuiz = backendQuizMap[key];

                if (matchedQuiz) {
                    localStorage.setItem("quizproSelectedQuizId", String(matchedQuiz.id));
                    localStorage.setItem(
                        "quizproSelectedLevelDuration",
                        String(matchedQuiz.duration_minutes || level.duration)
                    );
                } else {
                    localStorage.removeItem("quizproSelectedQuizId");
                }

                window.location.href = "/quiz/quiz.html";
            });
        }

        container.appendChild(card);
    });

    panel.hidden = false;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll(".subject-button").forEach(button => {
    button.addEventListener("click", () => {
        const subject = button.dataset.subject;
        if (!subject) return;

        if (button.closest("#dashboardSection")) {
            showLevels(
                subject,
                "levelsPanel",
                "selectedSubjectTitle",
                "levelsContainer"
            );
        } else {
            showLevels(
                subject,
                "quizLevelsPanel",
                "quizSelectedSubjectTitle",
                "quizLevelsContainer"
            );
        }
    });
});

addClick("backToSubjects", () => {
    const panel = getElement("levelsPanel");
    if (panel) panel.hidden = true;
});

addClick("quizBackToSubjects", () => {
    const panel = getElement("quizLevelsPanel");
    if (panel) panel.hidden = true;
});

// ==========================================
// 5. LOAD QUIZZES FROM LARAVEL API
// ==========================================

async function loadAvailableQuizzes() {
    const container = getElement("availableQuizzes");

    if (!container) {
        console.warn("Available quizzes container was not found.");
        return;
    }

    container.textContent = "Loading available quizzes...";

    try {
        const response = await fetch(`${API_URL}/quizzes`, {
            headers: { "Accept": "application/json" }
        });

        if (!response.ok) {
            throw new Error("Server returned status " + response.status);
        }

        const result = await response.json();

        container.innerHTML = "";
        backendQuizMap = {};

        if (
            !result.success ||
            !Array.isArray(result.data) ||
            result.data.length === 0
        ) {
            container.textContent =
                "No published quizzes are available right now.";
            return;
        }

        result.data.forEach(quiz => {
            if (quiz.title) {
                backendQuizMap[String(quiz.title).trim().toLowerCase()] = quiz;
            }

            const card = document.createElement("article");
            card.className = "subject-card subject-blue";

            const top = document.createElement("div");
            top.className = "subject-top";

            const icon = document.createElement("div");
            icon.className = "subject-icon";
            icon.textContent = "📝";

            const status = document.createElement("span");
            status.className = "level-count";
            status.textContent = "Published";

            top.append(icon, status);

            const title = document.createElement("h3");
            title.textContent = quiz.title || "Untitled Quiz";

            const description = document.createElement("p");
            description.textContent =
                quiz.description || "No description provided.";

            const details = document.createElement("div");
            details.className = "subject-meta";

            const info = document.createElement("span");
            info.textContent =
                (quiz.duration_minutes ?? 0) +
                " Minutes · " +
                (quiz.total_marks ?? 0) +
                " Marks";

            details.appendChild(info);

            const startBtn = document.createElement("button");
            startBtn.className = "subject-button";
            startBtn.type = "button";
            startBtn.innerHTML = 'Start Quiz <i class="fa-solid fa-arrow-right"></i>';

            startBtn.addEventListener("click", () => {
                const rawTitle = quiz.title || "Quiz";
                const parts = rawTitle.split(" - ");
                const quizSubject = parts[0] || rawTitle;
                const quizLevelName = parts[1] || "Beginner";

                localStorage.setItem("quizproSelectedQuizId", String(quiz.id));
                localStorage.setItem("quizproSelectedQuiz", quizSubject);
                localStorage.setItem("quizproSelectedLevel", quizLevelName.toLowerCase());
                localStorage.setItem("quizproSelectedLevelName", quizLevelName);
                localStorage.setItem(
                    "quizproSelectedLevelDuration",
                    String(quiz.duration_minutes || 10)
                );

                window.location.href = "/quiz/quiz.html";
            });

            card.append(top, title, description, details, startBtn);
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Quiz loading error:", error);

        container.textContent =
            "Could not load quizzes. Please check your internet connection and try refreshing.";
    }
}

// ==========================================
// 6. QUIZ RESULTS
// ==========================================

function getResults() {
    if (Array.isArray(backendResults)) {
        return backendResults;
    }

    try {
        const results = JSON.parse(
            localStorage.getItem("quizproResults") || "[]"
        );

        return Array.isArray(results) ? results : [];
    } catch (error) {
        return [];
    }
}

async function syncBackendResults() {
    if (!authToken) return;

    try {
        const [attemptsRes, leaderboardRes] = await Promise.all([
            fetch(`${API_URL}/attempts`, {
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer ${authToken}`
                }
            }),
            fetch(`${API_URL}/leaderboard`, {
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer ${authToken}`
                }
            })
        ]);

        if (attemptsRes.ok) {
            const attemptsJson = await attemptsRes.json();

            if (attemptsJson.success && Array.isArray(attemptsJson.data)) {
                backendResults = attemptsJson.data;

                const progress = getProgress();

                if (!progress[studentEmail]) {
                    progress[studentEmail] = {};
                }

                backendResults.forEach(item => {
                    const subj = getResultSubject(item);
                    const lvl = getResultLevel(item);

                    if (!progress[studentEmail][subj]) {
                        progress[studentEmail][subj] = {};
                    }

                    const oldLevel =
                        progress[studentEmail][subj][lvl] || {};

                    const score = getResultPercentage(item);

                    progress[studentEmail][subj][lvl] = {
                        completed: true,
                        passed: oldLevel.passed === true || score >= 60,
                        lastScore: score,
                        bestScore: Math.max(
                            Number(oldLevel.bestScore || 0),
                            score
                        ),
                        completedAt:
                            item.submitted_at ||
                            item.date ||
                            new Date().toISOString()
                    };
                });

                localStorage.setItem(
                    "quizproLevelProgress",
                    JSON.stringify(progress)
                );
            }
        }

        if (leaderboardRes.ok) {
            const lbJson = await leaderboardRes.json();

            if (lbJson.success && Array.isArray(lbJson.data)) {
                backendLeaderboard = lbJson.data;
            }
        }

        loadResults();

    } catch (error) {
        console.warn(
            "Could not sync backend results; showing cached results.",
            error
        );
    }
}

function getResultEmail(result) {
    return String(
        result.studentEmail ||
        result.email ||
        ""
    ).toLowerCase();
}

function getResultName(result) {
    return result.studentName || result.name || "Student";
}

function getResultSubject(result) {
    return result.subject || result.quizSubject || "General Knowledge";
}

function getResultLevel(result) {
    return String(
        result.levelId || result.level || "beginner"
    ).toLowerCase();
}

function getResultTitle(result) {
    return result.quizTitle ||
        `${getResultSubject(result)} - ${getResultLevel(result)}`;
}

function getResultPercentage(result) {
    return Number(result.percentage ?? result.score ?? 0);
}

function getCorrectCount(result) {
    if (
        result.correctCount !== undefined &&
        Number.isFinite(Number(result.correctCount))
    ) {
        return Number(result.correctCount);
    }

    if (
        result.correctAnswers !== undefined &&
        Number.isFinite(Number(result.correctAnswers))
    ) {
        return Number(result.correctAnswers);
    }

    const total = Number(result.totalQuestions || 0);

    if (total > 0) {
        return Math.round(
            getResultPercentage(result) * total / 100
        );
    }

    return Math.round(getResultPercentage(result) / 10);
}

function getResultPoints(result) {
    return Math.max(0, getCorrectCount(result)) * 10;
}

function getMyResults() {
    return getResults().filter(result =>
        getResultEmail(result) === studentEmail
    );
}

function loadResults() {
    const results = getMyResults();
    const total = results.length;

    const average = total
        ? Math.round(
            results.reduce(
                (sum, result) => sum + getResultPercentage(result),
                0
            ) / total
        )
        : 0;

    const best = total
        ? Math.max(...results.map(getResultPercentage))
        : 0;

    setText("totalQuizzes", total);
    setText("averageScore", average + "%");
    setText("bestScore", best + "%");

    displayRecentResults(results);
    displayAllResults(results);
    displayAchievements(results);
    displayLeaderboard();
}

function displayRecentResults(results) {
    const container = getElement("recentResults");
    if (!container) return;

    if (!results.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-clipboard-list"></i>
                <p>No quiz attempts yet.</p>
                <small>Your completed quizzes will appear here.</small>
            </div>
        `;
        return;
    }

    container.innerHTML = results.slice(-4).reverse().map(result => `
        <div class="result-row">
            <div>
                <strong>${escapeHTML(getResultTitle(result))}</strong>
                <small>${formatDate(result.date || result.completedAt)}</small>
            </div>
            <span class="score-pill">${getResultPercentage(result)}%</span>
        </div>
    `).join("");
}

function displayAllResults(results) {
    const container = getElement("allResults");
    if (!container) return;

    if (!results.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-chart-column"></i>
                <p>No results available yet.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = results.slice().reverse().map(result => `
        <div class="result-table-row">
            <strong>${escapeHTML(getResultTitle(result))}</strong>
            <span>${formatDate(result.date || result.completedAt)}</span>
            <span class="score-pill">${getResultPercentage(result)}%</span>
        </div>
    `).join("");
}

// ==========================================
// 7. ACHIEVEMENTS
// ==========================================

const achievementDefinitions = [
    {
        id: "first",
        icon: "🌟",
        name: "First Step",
        description: "Complete your first quiz.",
        unlocked: results => results.length >= 1
    },
    {
        id: "master",
        icon: "🔥",
        name: "Quiz Master",
        description: "Complete 10 quizzes.",
        unlocked: results => results.length >= 10
    },
    {
        id: "perfect",
        icon: "💎",
        name: "Perfect Score",
        description: "Score 100% in a quiz.",
        unlocked: results => results.some(
            result => getResultPercentage(result) === 100
        )
    },
    {
        id: "levelup",
        icon: "🚀",
        name: "Level Up",
        description: "Unlock the Advanced level in any subject.",
        unlocked: () => {
            const progress = getStudentProgress();

            return Object.values(progress).some(subject =>
                Number(subject.intermediate?.bestScore || 0) >= 60
            );
        }
    }
];

function displayAchievements(results) {
    const grid = getElement("achievementGrid");
    if (!grid) return;

    const unlockedCount = achievementDefinitions.filter(item =>
        item.unlocked(results)
    ).length;

    setText("achievementCount", unlockedCount);

    grid.innerHTML = achievementDefinitions.map(item => {
        const unlocked = item.unlocked(results);

        return `
            <div class="achievement-card ${unlocked ? "" : "locked"}">
                <div class="badge-emoji">${item.icon}</div>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <p>${unlocked ? "✓ Unlocked" : "🔒 Locked"}</p>
            </div>
        `;
    }).join("");
}

// ==========================================
// 8. LEADERBOARD
// ==========================================

let currentRankingView = "overall";

function getLeaderboardRowPoints(result) {
    if (
        result.points !== undefined &&
        Number.isFinite(Number(result.points))
    ) {
        return Math.max(0, Number(result.points));
    }

    return getResultPoints(result);
}

function getLeaderboardStudents(results = null) {
    const source = Array.isArray(results)
        ? results
        : (
            Array.isArray(backendLeaderboard)
                ? backendLeaderboard
                : getResults()
        );

    const students = {};

    source.forEach(result => {
        const email = getResultEmail(result);
        if (!email) return;

        if (!students[email]) {
            students[email] = {
                email,
                name: getResultName(result),
                points: 0,
                attempts: 0
            };
        }

        students[email].points += getLeaderboardRowPoints(result);
        students[email].attempts++;
    });

    return Object.values(students);
}

function getFilteredLeaderboard() {
    const subjectFilter =
        getElement("leaderboardSubject")?.value || "all";

    const levelFilter =
        getElement("leaderboardLevel")?.value || "all";

    const results = Array.isArray(backendLeaderboard)
        ? backendLeaderboard
        : getResults();

    let filteredResults = results;

    if (
        (currentRankingView === "subject" ||
            currentRankingView === "overall") &&
        subjectFilter !== "all"
    ) {
        filteredResults = filteredResults.filter(result =>
            getResultSubject(result) === subjectFilter
        );
    }

    if (
        (currentRankingView === "level" ||
            currentRankingView === "overall") &&
        levelFilter !== "all"
    ) {
        filteredResults = filteredResults.filter(result =>
            getResultLevel(result) === levelFilter
        );
    }

    return getLeaderboardStudents(filteredResults)
        .filter(student => student.points > 0)
        .sort((a, b) =>
            b.points - a.points ||
            a.name.localeCompare(b.name)
        );
}

function displayLeaderboard() {
    const container = getElement("leaderboardList");
    if (!container) return;

    const ranking = getFilteredLeaderboard();
    const allStudents = getLeaderboardStudents();

    const myOverallPoints =
        allStudents.find(student =>
            student.email === studentEmail
        )?.points || 0;

    const myFilteredIndex = ranking.findIndex(
        student => student.email === studentEmail
    );

    setText(
        "myTotalPoints",
        myOverallPoints.toLocaleString("en-IN")
    );

    setText(
        "myRank",
        myFilteredIndex >= 0
            ? "#" + (myFilteredIndex + 1)
            : "—"
    );

    if (!ranking.length) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-ranking-star"></i>
                <p>No quiz points available for this selection.</p>
                <small>Complete a quiz to earn your first points!</small>
            </div>
        `;
        return;
    }

    container.innerHTML = ranking.slice(0, 10).map((student, index) => {
        const isMe = student.email === studentEmail;

        return `
            <div class="leaderboard-row ${isMe ? "current-user" : ""}">
                <div class="leaderboard-rank">
                    ${index + 1}
                </div>

                <div class="leaderboard-student">
                    <strong>
                        ${escapeHTML(student.name)}
                        ${isMe
                            ? '<span style="color:#C4B5FD;"> (You)</span>'
                            : ""
                        }
                    </strong>

                    <small>
                        ${student.attempts} quiz
                        ${student.attempts === 1 ? "attempt" : "attempts"}
                    </small>
                </div>

                <div class="leaderboard-points">
                    <strong>
                        ${student.points.toLocaleString("en-IN")}
                    </strong>
                    <small>POINTS</small>
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// 9. LEADERBOARD TABS AND FILTERS
// ==========================================

document.querySelectorAll(".ranking-tab").forEach(button => {
    button.addEventListener("click", () => {
        currentRankingView =
            button.dataset.rankingView || "overall";

        document.querySelectorAll(".ranking-tab").forEach(tab => {
            tab.classList.toggle("active", tab === button);
        });

        displayLeaderboard();
    });
});

addChange("leaderboardSubject", displayLeaderboard);
addChange("leaderboardLevel", displayLeaderboard);

// ==========================================
// 10. HELPERS
// ==========================================

function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return "Date unavailable";
    }

    return parsed.toLocaleDateString("en-IN");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// 11. LOGOUT
// ==========================================

addClick("logoutBtn", async () => {
    const token = localStorage.getItem("quizproToken");

    if (token) {
        try {
            await fetch(`${API_URL}/logout`, {
                method: "POST",
                headers: {
                    "Accept": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });
        } catch (error) {
            console.warn("Logout API unreachable:", error);
        }
    }

    localStorage.removeItem("quizproLoggedIn");
    localStorage.removeItem("quizproRole");
    localStorage.removeItem("quizproToken");

    window.location.href = "/login.html";
});

// ==========================================
// 12. START DASHBOARD
// ==========================================

displayStudentDetails();
loadResults();
loadAvailableQuizzes();
syncBackendResults();
