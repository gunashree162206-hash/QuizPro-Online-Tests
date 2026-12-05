
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve project files
app.use(express.static(__dirname));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

// Student dashboard
app.get("/student-dashboard.html", (req, res) => {
    res.sendFile(path.join(__dirname, "student", "student-dashboard.html"));
});

// Dashboard shortcut
app.get("/student", (req, res) => {
    res.redirect("/student/student-dashboard.html");
});

// Quiz shortcut
app.get("/quiz", (req, res) => {
    res.redirect("/quiz/quiz.html");
});

// Result shortcut
app.get("/result", (req, res) => {
    res.redirect("/quiz/result.html");
});

// Start server
app.listen(PORT, () => {
    console.log("================================");
    console.log("       QUIZPRO RUNNING");
    console.log("================================");
    console.log("Open: http://localhost:3000");
});
