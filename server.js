
const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================
// FILE PATHS
// =====================================

const DATA_FILE = path.join(__dirname, "quizzes.json");
const ADMIN_DIR = path.join(__dirname, "admin");
const STUDENT_DIR = path.join(__dirname, "student");

// Create quizzes.json if it does not exist
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// =====================================
// DATABASE FUNCTIONS
// =====================================

function readQuizzes() {
    try {
        const data = fs.readFileSync(DATA_FILE, "utf8");
        const quizzes = JSON.parse(data);

        return Array.isArray(quizzes) ? quizzes : [];
    } catch (error) {
        console.error("Error reading quizzes:", error);
        throw new Error("Could not read quiz database.");
    }
}

function saveQuizzes(quizzes) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(quizzes, null, 2),
        "utf8"
    );
}

// =====================================
// MAIN WEBSITE
// =====================================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

app.get("/login.html", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

// =====================================
// ADMIN DASHBOARD
// =====================================

app.get("/admin-dashboard.html", (req, res) => {
    res.sendFile(path.join(ADMIN_DIR, "admin-dashboard.html"));
});

app.use("/admin", express.static(ADMIN_DIR));

// =====================================
// STUDENT DASHBOARD
// =====================================

app.get("/student-dashboard.html", (req, res) => {
    res.sendFile(path.join(STUDENT_DIR, "student-dashboard.html"));
});

app.use("/student", express.static(STUDENT_DIR));

// =====================================
// SERVE OTHER FRONTEND FILES
// =====================================

app.use(express.static(__dirname, {
    index: false
}));

// =====================================
// GET ALL QUIZZES
// GET /api/quizzes
// =====================================

app.get("/api/quizzes", (req, res) => {
    try {
        const quizzes = readQuizzes();

        res.json(quizzes);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// =====================================
// CREATE NEW QUIZ
// POST /api/quizzes
// =====================================

app.post("/api/quizzes", (req, res) => {
    try {
        const { title, duration, questions, levels, questionData } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a quiz title."
            });
        }

        if (
            !Number.isInteger(Number(duration)) ||
            Number(duration) < 1 ||
            Number(duration) > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Duration must be between 1 and 180 minutes."
            });
        }

        if (!Array.isArray(questionData) || questionData.length !== 9) {
            return res.status(400).json({
                success: false,
                message: "A quiz must contain exactly 9 questions."
            });
        }

        const validLevels = ["Easy", "Medium", "Hard"];
        const validAnswers = ["A", "B", "C", "D"];

        for (let i = 0; i < questionData.length; i++) {
            const q = questionData[i];

            if (
                !q.question ||
                !q.options ||
                !q.options.A ||
                !q.options.B ||
                !q.options.C ||
                !q.options.D ||
                !validAnswers.includes(q.correctAnswer) ||
                !validLevels.includes(q.level)
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Please check Question ${i + 1}.`
                });
            }
        }

        const easyCount = questionData.filter(q => q.level === "Easy").length;
        const mediumCount = questionData.filter(q => q.level === "Medium").length;
        const hardCount = questionData.filter(q => q.level === "Hard").length;

        if (easyCount !== 3 || mediumCount !== 3 || hardCount !== 3) {
            return res.status(400).json({
                success: false,
                message: "Add exactly 3 Easy, 3 Medium and 3 Hard questions."
            });
        }

        const quizzes = readQuizzes();

        const newQuiz = {
            id: crypto.randomUUID(),
            title: title.trim(),
            duration: Number(duration),
            questions: 9,
            levels: levels || {
                easy: 3,
                medium: 3,
                hard: 3
            },
            questionData,
            status: "Active",
            attempts: 0,
            createdAt: new Date().toISOString()
        };

        quizzes.push(newQuiz);

        saveQuizzes(quizzes);

        console.log("New quiz created:", newQuiz.title);

        res.status(201).json({
            success: true,
            message: "Quiz created successfully!",
            quiz: newQuiz
        });

    } catch (error) {
        console.error("Quiz creation error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save quiz. Please try again."
        });
    }
});

// =====================================
// DELETE QUIZ
// DELETE /api/quizzes/:id
// =====================================

app.delete("/api/quizzes/:id", (req, res) => {
    try {
        const quizzes = readQuizzes();

        const updatedQuizzes = quizzes.filter(
            quiz => String(quiz.id) !== String(req.params.id)
        );

        if (updatedQuizzes.length === quizzes.length) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        saveQuizzes(updatedQuizzes);

        res.json({
            success: true,
            message: "Quiz deleted successfully."
        });

    } catch (error) {
        console.error("Quiz deletion error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete quiz."
        });
    }
});

// =====================================
// JSON ERROR HANDLER
// =====================================

app.use((error, req, res, next) => {
    console.error("Server error:", error);

    if (req.path.startsWith("/api/")) {
        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }

    res.status(500).send("Server error.");
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
    console.log("-----------------------------------");
    console.log("QuizPro Server is running!");
    console.log("Website: http://localhost:3000");
    console.log("Admin:   http://localhost:3000/admin-dashboard.html");
    console.log("Student: http://localhost:3000/student-dashboard.html");
    console.log("-----------------------------------");
});
