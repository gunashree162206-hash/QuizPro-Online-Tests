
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

// Admin page
app.get("/admin-dashboard.html", (req, res) => {
    res.sendFile(path.join(ROOT, "admin", "admin-dashboard.html"));
});

// Admin CSS and JS
app.use("/admin", express.static(path.join(ROOT, "admin")));

// Student page
app.get("/student-dashboard.html", (req, res) => {
    res.sendFile(path.join(ROOT, "student", "student-dashboard.html"));
});

// Student CSS and JS
app.use("/student", express.static(path.join(ROOT, "student")));

// Other frontend files
app.use(express.static(ROOT, { index: false }));

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log("QuizPro Express Server Running!");
    console.log(`Port: ${PORT}`);
});
