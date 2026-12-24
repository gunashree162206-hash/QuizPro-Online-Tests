
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Login page
app.get("/", (req, res) => {
    res.sendFile(path.join(ROOT, "login.html"));
});

// Admin dashboard
app.get("/admin-dashboard.html", (req, res) => {
    res.sendFile(path.join(ROOT, "admin", "admin-dashboard.html"));
});

// Student dashboard
app.get("/student-dashboard.html", (req, res) => {
    res.sendFile(path.join(ROOT, "student", "student-dashboard.html"));
});

// Static frontend files
app.use(express.static(ROOT, { index: false }));

app.listen(PORT, "0.0.0.0", () => {
    console.log("QuizPro Express Server Running!");
    console.log(`Login: http://localhost:${PORT}`);
    console.log(`Admin: http://localhost:${PORT}/admin-dashboard.html`);
    console.log(`Student: http://localhost:${PORT}/student-dashboard.html`);
});
