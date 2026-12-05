
// ==========================================
// QUIZPRO STUDENT DASHBOARD
// Dark Premium | Lavender + Blue
// Complete Dashboard + Leaderboard
// ==========================================

// 1. STUDENT LOGIN CHECK
if (
    localStorage.getItem("quizproLoggedIn") !== "true" ||
    localStorage.getItem("quizproRole") !== "student"
) {
    window.location.href = "/login.html";
}

// 2. STUDENT DETAILS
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

// 3. DASHBOARD NAVIGATION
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

// 4. LEVEL SYSTEM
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

// 5. QUIZ RESULTS
function getResults() {
    try {
        const results = JSON.parse(
            localStorage.getItem("quizproResults") || "[]"
        );

        return Array.isArray(results) ? results : [];
    } catch (error) {
        return [];
    }
}

function getResultEmail(result) {
    return String(
        result.studentEmail || result.email || ""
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
        return Math.round(getResultPercentage(result) * total / 100);
    }

    return Math.round(getResultPercentage(result) / 10);
}

// Each correct answer earns 10 points.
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
        ? Math.round(results.reduce(
            (sum, result) => sum + getResultPercentage(result), 0
        ) / total)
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

// 6. ACHIEVEMENTS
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

// 7. LEADERBOARD
let currentRankingView = "overall";

function getLeaderboardStudents() {
    const results = getResults();
    const students = {};

    results.forEach(result => {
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

        const student = students[email];

        student.points += getResultPoints(result);
        student.attempts++;
    });

    return Object.values(students);
}

function getFilteredLeaderboard() {
    const subjectFilter =
        getElement("leaderboardSubject")?.value || "all";

    const levelFilter =
        getElement("leaderboardLevel")?.value || "all";

    const results = getResults();
    const students = getLeaderboardStudents();

    return students.map(student => {
        const matchingResults = results.filter(result =>
            getResultEmail(result) === student.email &&
            (subjectFilter === "all" ||
                getResultSubject(result) === subjectFilter) &&
            (levelFilter === "all" ||
                getResultLevel(result) === levelFilter)
        );

        let points = 0;

        if (currentRankingView === "overall") {
            points = matchingResults.reduce(
                (sum, result) => sum + getResultPoints(result), 0
            );
        }

        if (currentRankingView === "subject") {
            points = matchingResults.reduce(
                (sum, result) => sum + getResultPoints(result), 0
            );
        }

        if (currentRankingView === "level") {
            points = matchingResults.reduce(
                (sum, result) => sum + getResultPoints(result), 0
            );
        }

        return {
            ...student,
            displayedPoints: points,
            filteredAttempts: matchingResults.length
        };
    })
    .filter(student => student.displayedPoints > 0)
    .sort((a, b) =>
        b.displayedPoints - a.displayedPoints ||
        a.name.localeCompare(b.name)
    );
}

function displayLeaderboard() {
    const container = getElement("leaderboardList");
    if (!container) return;

    const ranking = getFilteredLeaderboard();
    const allStudents = getLeaderboardStudents();

    const myOverallPoints =
        allStudents.find(student => student.email === studentEmail)?.points || 0;

    const myFilteredIndex = ranking.findIndex(
        student => student.email === studentEmail
    );

    setText(
        "myTotalPoints",
        myOverallPoints.toLocaleString("en-IN")
    );

    setText(
        "myRank",
        myFilteredIndex >= 0 ? "#" + (myFilteredIndex + 1) : "—"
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
                        ${isMe ? '<span style="color:#C4B5FD;"> (You)</span>' : ""}
                    </strong>

                    <small>
                        ${student.filteredAttempts} quiz
                        ${student.filteredAttempts === 1 ? "attempt" : "attempts"}
                    </small>
                </div>

                <div class="leaderboard-points">
                    <strong>${student.displayedPoints.toLocaleString("en-IN")}</strong>
                    <small>POINTS</small>
                </div>
            </div>
        `;
    }).join("");
}

// Leaderboard tabs
document.querySelectorAll(".ranking-tab").forEach(button => {
    button.addEventListener("click", () => {
        currentRankingView = button.dataset.rankingView || "overall";

        document.querySelectorAll(".ranking-tab").forEach(tab => {
            tab.classList.toggle("active", tab === button);
        });

        displayLeaderboard();
    });
});

// Leaderboard filters
addChange("leaderboardSubject", displayLeaderboard);
addChange("leaderboardLevel", displayLeaderboard);

function addChange(id, callback) {
    const element = getElement(id);
    if (element) element.addEventListener("change", callback);
}

// 8. HELPERS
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

// 9. LOGOUT
addClick("logoutBtn", () => {
    localStorage.removeItem("quizproLoggedIn");
    localStorage.removeItem("quizproRole");

    window.location.href = "/login.html";
});

// 10. START DASHBOARD
displayStudentDetails();
loadResults();
