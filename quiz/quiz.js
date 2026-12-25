// ============================================
// QUIZPRO - LEVEL BASED QUIZ SYSTEM
// 10 Questions Per Level
// Beginner | Intermediate | Advanced
// ============================================

// STUDENT LOGIN CHECK
if (
    localStorage.getItem("quizproLoggedIn") !== "true" ||
    localStorage.getItem("quizproRole") !== "student"
) {
    window.location.href = "/login.html";
}

// SELECTED QUIZ DETAILS
const subject = localStorage.getItem("quizproSelectedQuiz") || "General Knowledge";
const levelId = (localStorage.getItem("quizproSelectedLevel") || "beginner").toLowerCase();
const levelName = localStorage.getItem("quizproSelectedLevelName") || levelId;
const studentEmail = localStorage.getItem("quizproEmail") || "student";

// ============================================
// QUESTION BANK - 90 QUESTIONS
// ============================================

const questionBank = {

    "General Knowledge": {

        beginner: [
            { q: "What is the capital of India?", options: ["Mumbai", "New Delhi", "Chennai", "Kolkata"], answer: 1, explanation: "New Delhi is the capital of India." },
            { q: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: 1, explanation: "Mars is called the Red Planet." },
            { q: "How many days are there in a leap year?", options: ["365", "366", "364", "360"], answer: 1, explanation: "A leap year has 366 days." },
            { q: "Which is the largest ocean?", options: ["Indian", "Atlantic", "Pacific", "Arctic"], answer: 2, explanation: "The Pacific Ocean is the largest." },
            { q: "What is the national animal of India?", options: ["Lion", "Elephant", "Tiger", "Peacock"], answer: 2, explanation: "The Bengal tiger is India's national animal." },
            { q: "Which is the largest planet in our solar system?", options: ["Earth", "Jupiter", "Mars", "Venus"], answer: 1, explanation: "Jupiter is the largest planet." },
            { q: "How many colours are there in a rainbow?", options: ["5", "6", "7", "8"], answer: 2, explanation: "A rainbow traditionally has seven colours." },
            { q: "Which animal is known as the Ship of the Desert?", options: ["Horse", "Camel", "Elephant", "Donkey"], answer: 1, explanation: "The camel is known as the Ship of the Desert." },
            { q: "Which festival is known as the Festival of Lights?", options: ["Holi", "Christmas", "Diwali", "Eid"], answer: 2, explanation: "Diwali is known as the Festival of Lights." },
            { q: "How many hours are there in a day?", options: ["12", "18", "24", "30"], answer: 2, explanation: "One day has 24 hours." }
        ],

        intermediate: [
            { q: "Who was the first woman Prime Minister of India?", options: ["Sarojini Naidu", "Indira Gandhi", "Pratibha Patil", "Sonia Gandhi"], answer: 1, explanation: "Indira Gandhi was India's first woman Prime Minister." },
            { q: "Which gas do plants absorb during photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], answer: 2, explanation: "Plants absorb carbon dioxide." },
            { q: "Which is the smallest continent?", options: ["Europe", "Australia", "South America", "Antarctica"], answer: 1, explanation: "Australia is the smallest continent." },
            { q: "Where is the headquarters of the United Nations?", options: ["London", "Paris", "New York", "Geneva"], answer: 2, explanation: "The UN headquarters is in New York City." },
            { q: "Which instrument measures atmospheric pressure?", options: ["Thermometer", "Barometer", "Hygrometer", "Speedometer"], answer: 1, explanation: "A barometer measures atmospheric pressure." },
            { q: "Which is the largest hot desert in the world?", options: ["Gobi", "Sahara", "Thar", "Kalahari"], answer: 1, explanation: "The Sahara is the largest hot desert." },
            { q: "Who wrote the Indian national anthem?", options: ["Bankim Chandra Chatterjee", "Rabindranath Tagore", "Sarojini Naidu", "Mahatma Gandhi"], answer: 1, explanation: "Rabindranath Tagore wrote India's national anthem." },
            { q: "Which vitamin is produced when skin is exposed to sunlight?", options: ["Vitamin A", "Vitamin B", "Vitamin C", "Vitamin D"], answer: 3, explanation: "Sunlight helps the body produce Vitamin D." },
            { q: "Which river is traditionally identified as the longest in the world?", options: ["Amazon", "Nile", "Ganga", "Yangtze"], answer: 1, explanation: "The Nile is traditionally identified as the longest river." },
            { q: "What is the currency of Japan?", options: ["Won", "Yuan", "Yen", "Dollar"], answer: 2, explanation: "Japan uses the Japanese Yen." }
        ],

        advanced: [
            { q: "Which Indian scientist is known for the Raman Effect?", options: ["Homi Bhabha", "C. V. Raman", "Vikram Sarabhai", "A. P. J. Abdul Kalam"], answer: 1, explanation: "C. V. Raman discovered the Raman Effect." },
            { q: "Which is the deepest ocean trench?", options: ["Java Trench", "Tonga Trench", "Mariana Trench", "Puerto Rico Trench"], answer: 2, explanation: "The Mariana Trench is the deepest known ocean trench." },
            { q: "The Treaty of Versailles was signed in which year?", options: ["1914", "1918", "1919", "1921"], answer: 2, explanation: "The Treaty of Versailles was signed in 1919." },
            { q: "Which atmospheric layer contains most of the ozone layer?", options: ["Troposphere", "Stratosphere", "Mesosphere", "Thermosphere"], answer: 1, explanation: "Most atmospheric ozone is found in the stratosphere." },
            { q: "Which country first launched an artificial satellite?", options: ["USA", "China", "Soviet Union", "Japan"], answer: 2, explanation: "The Soviet Union launched Sputnik 1 in 1957." },
            { q: "Who proposed the theory of relativity?", options: ["Isaac Newton", "Albert Einstein", "Galileo Galilei", "Nikola Tesla"], answer: 1, explanation: "Albert Einstein developed the theory of relativity." },
            { q: "Which element has the chemical symbol Au?", options: ["Silver", "Gold", "Aluminium", "Copper"], answer: 1, explanation: "Au is the chemical symbol for gold." },
            { q: "Which Indian mission landed near the Moon's south polar region in 2023?", options: ["Chandrayaan-1", "Mangalyaan", "Chandrayaan-3", "Aditya-L1"], answer: 2, explanation: "Chandrayaan-3 achieved this historic landing in 2023." },
            { q: "What is the SI unit of electric resistance?", options: ["Volt", "Ampere", "Ohm", "Watt"], answer: 2, explanation: "Electric resistance is measured in ohms." },
            { q: "Which scientist formulated the three laws of motion?", options: ["Charles Darwin", "Isaac Newton", "Albert Einstein", "James Watt"], answer: 1, explanation: "Isaac Newton formulated the three laws of motion." }
        ]
    },

    "Computer Fundamentals": {

        beginner: [
            { q: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Processing User"], answer: 0, explanation: "CPU stands for Central Processing Unit." },
            { q: "Which device is used to type text?", options: ["Monitor", "Keyboard", "Speaker", "Printer"], answer: 1, explanation: "A keyboard is used to enter text." },
            { q: "Which one is an operating system?", options: ["Google", "Windows", "HTML", "Mouse"], answer: 1, explanation: "Windows is an operating system." },
            { q: "What does RAM stand for?", options: ["Read Access Memory", "Random Access Memory", "Run Access Module", "Rapid Action Memory"], answer: 1, explanation: "RAM stands for Random Access Memory." },
            { q: "Which device displays computer output?", options: ["Mouse", "Keyboard", "Monitor", "Scanner"], answer: 2, explanation: "A monitor displays visual output." },
            { q: "Which of these is an input device?", options: ["Monitor", "Printer", "Mouse", "Speaker"], answer: 2, explanation: "A mouse provides input to a computer." },
            { q: "What does USB stand for?", options: ["Universal Serial Bus", "United System Board", "Universal Storage Box", "User Service Bus"], answer: 0, explanation: "USB stands for Universal Serial Bus." },
            { q: "Which device is used to print documents?", options: ["Scanner", "Printer", "Monitor", "Keyboard"], answer: 1, explanation: "A printer produces hard copies." },
            { q: "Which part is called the brain of a computer?", options: ["Monitor", "CPU", "Keyboard", "Mouse"], answer: 1, explanation: "The CPU processes instructions." },
            { q: "Which of these is an example of software?", options: ["Keyboard", "Mouse", "MS Word", "Monitor"], answer: 2, explanation: "MS Word is application software." }
        ],

        intermediate: [
            { q: "Which number system does a computer use internally?", options: ["Decimal", "Binary", "Octal", "Roman"], answer: 1, explanation: "Computers use binary digits, 0 and 1." },
            { q: "Which memory is volatile?", options: ["ROM", "Hard disk", "RAM", "DVD"], answer: 2, explanation: "RAM loses data when power is switched off." },
            { q: "What is the full form of URL?", options: ["Uniform Resource Locator", "Universal Record Link", "User Resource Location", "Uniform Read Link"], answer: 0, explanation: "URL stands for Uniform Resource Locator." },
            { q: "Which protocol is commonly used to transfer web pages securely?", options: ["HTTP", "FTP", "HTTPS", "SMTP"], answer: 2, explanation: "HTTPS secures web communication using encryption." },
            { q: "Which component performs arithmetic operations?", options: ["ALU", "CU", "RAM", "ROM"], answer: 0, explanation: "The ALU performs arithmetic and logical operations." },
            { q: "What does BIOS stand for?", options: ["Basic Input Output System", "Binary Internal Operating Setup", "Basic Internet Operating Service", "Built In Output Software"], answer: 0, explanation: "BIOS stands for Basic Input Output System." },
            { q: "Which file extension is commonly used for PDF documents?", options: [".docx", ".pdf", ".jpg", ".exe"], answer: 1, explanation: "PDF documents use the .pdf extension." },
            { q: "Which network device connects different networks?", options: ["Keyboard", "Router", "Monitor", "Printer"], answer: 1, explanation: "A router forwards data between networks." },
            { q: "What does GUI stand for?", options: ["General User Internet", "Graphical User Interface", "Global Utility Interface", "Graphic Universal Input"], answer: 1, explanation: "GUI stands for Graphical User Interface." },
            { q: "Which language is commonly used to query relational databases?", options: ["HTML", "CSS", "SQL", "XML"], answer: 2, explanation: "SQL queries and manages relational databases." }
        ],

        advanced: [
            { q: "What is the main purpose of cache memory?", options: ["Permanent storage", "Speed up CPU data access", "Display graphics", "Connect to networks"], answer: 1, explanation: "Cache stores frequently used data for faster CPU access." },
            { q: "Which scheduling algorithm uses a fixed time slice?", options: ["FCFS", "Round Robin", "SJF", "Priority only"], answer: 1, explanation: "Round Robin assigns each process a fixed time quantum." },
            { q: "What does ACID stand for in database transactions?", options: ["Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Atomicity, Control, Integrity, Database", "Accuracy, Consistency, Isolation, Design"], answer: 0, explanation: "ACID describes four key properties of reliable database transactions." },
            { q: "Which data structure follows LIFO?", options: ["Queue", "Tree", "Stack", "Graph"], answer: 2, explanation: "A stack follows Last In, First Out." },
            { q: "Which OSI layer is responsible for routing?", options: ["Data Link", "Network", "Transport", "Session"], answer: 1, explanation: "The Network layer handles logical addressing and routing." },
            { q: "Which normal form eliminates partial functional dependency?", options: ["1NF", "2NF", "3NF", "BCNF"], answer: 1, explanation: "Second Normal Form eliminates partial functional dependencies." },
            { q: "Which protocol provides reliable, connection-oriented data transmission?", options: ["UDP", "IP", "TCP", "DNS"], answer: 2, explanation: "TCP provides reliable, connection-oriented communication." },
            { q: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], answer: 1, explanation: "Binary search halves the search space in each step." },
            { q: "Which RAID level uses disk mirroring?", options: ["RAID 0", "RAID 1", "RAID 5", "RAID 6"], answer: 1, explanation: "RAID 1 stores mirrored copies of data." },
            { q: "Which operating system component manages processes and memory?", options: ["Browser", "Kernel", "Compiler", "Text editor"], answer: 1, explanation: "The kernel manages core operating system resources." }
        ]
    },

    "Web Development": {

        beginner: [
            { q: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyper Transfer Main Language", "Home Tool Markup Language"], answer: 0, explanation: "HTML stands for Hyper Text Markup Language." },
            { q: "Which tag creates a paragraph in HTML?", options: ["<h1>", "<p>", "<div>", "<br>"], answer: 1, explanation: "The p tag creates a paragraph." },
            { q: "Which language is used to style web pages?", options: ["HTML", "CSS", "SQL", "Python"], answer: 1, explanation: "CSS controls appearance and layout." },
            { q: "Which symbol is used for an ID selector in CSS?", options: [".", "#", "*", "&"], answer: 1, explanation: "The # symbol selects an element by ID." },
            { q: "Which language adds interactivity to web pages?", options: ["JavaScript", "SQL", "XML", "C"], answer: 0, explanation: "JavaScript adds dynamic behaviour." },
            { q: "Which tag is used to display an image in HTML?", options: ["<image>", "<img>", "<picturetext>", "<src>"], answer: 1, explanation: "The img element displays an image." },
            { q: "Which HTML tag creates an unordered list?", options: ["<ol>", "<li>", "<ul>", "<list>"], answer: 2, explanation: "The ul element creates an unordered list." },
            { q: "Which CSS property changes the background colour?", options: ["color", "background-color", "font-color", "text-style"], answer: 1, explanation: "background-color sets an element's background colour." },
            { q: "Which JavaScript keyword declares a variable that can be reassigned?", options: ["const", "let", "static", "fixed"], answer: 1, explanation: "let declares a block-scoped variable that can be reassigned." },
            { q: "Which HTML tag creates the largest heading?", options: ["<h6>", "<head>", "<h1>", "<heading>"], answer: 2, explanation: "The h1 element represents the highest-level heading." }
        ],

        intermediate: [
            { q: "Which HTML element creates a hyperlink?", options: ["<link>", "<a>", "<href>", "<url>"], answer: 1, explanation: "The a element creates hyperlinks." },
            { q: "Which CSS property controls text size?", options: ["font-style", "text-size", "font-size", "text-style"], answer: 2, explanation: "font-size controls text size." },
            { q: "Which JavaScript method selects an element by ID?", options: ["queryAll()", "getElementById()", "getClass()", "selectId()"], answer: 1, explanation: "getElementById() selects an element using its ID." },
            { q: "What does JSON stand for?", options: ["JavaScript Object Notation", "Java Source Open Network", "JavaScript Online Name", "Joined System Object Notation"], answer: 0, explanation: "JSON stands for JavaScript Object Notation." },
            { q: "Which HTTP method is commonly used to send new data?", options: ["GET", "POST", "HEAD", "TRACE"], answer: 1, explanation: "POST is commonly used to submit data." },
            { q: "Which CSS layout system is designed for one-dimensional layouts?", options: ["Flexbox", "Grid", "Float", "Position"], answer: 0, explanation: "Flexbox handles one-dimensional row or column layouts." },
            { q: "Which JavaScript method converts JSON text into an object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.object()"], answer: 1, explanation: "JSON.parse() converts JSON text into a JavaScript value." },
            { q: "Which HTML attribute provides alternative text for an image?", options: ["title", "src", "alt", "href"], answer: 2, explanation: "The alt attribute provides alternative text." },
            { q: "What does DOM stand for?", options: ["Document Object Model", "Data Output Method", "Digital Ordinance Model", "Document Oriented Method"], answer: 0, explanation: "DOM stands for Document Object Model." },
            { q: "Which HTTP status code means a resource was not found?", options: ["200", "301", "404", "500"], answer: 2, explanation: "HTTP 404 indicates that the requested resource was not found." }
        ],

        advanced: [
            { q: "What is the virtual DOM used for in React?", options: ["Database storage", "Efficient UI updates", "Server hosting", "CSS compilation"], answer: 1, explanation: "React uses the virtual DOM to calculate efficient UI updates." },
            { q: "What does REST commonly use to identify resources?", options: ["URLs", "CSS classes", "HTML tags", "File extensions"], answer: 0, explanation: "REST APIs identify resources through URLs." },
            { q: "Which Node.js feature handles asynchronous operations?", options: ["Event loop", "DOM tree", "CSS grid", "HTML parser"], answer: 0, explanation: "The event loop coordinates asynchronous callbacks." },
            { q: "What is middleware in Express.js?", options: ["A database table", "A function in the request-response cycle", "A CSS framework", "A browser extension"], answer: 1, explanation: "Express middleware processes requests and responses." },
            { q: "Which database type is MongoDB?", options: ["Relational", "Document-oriented NoSQL", "Graph-only", "Spreadsheet"], answer: 1, explanation: "MongoDB is a document-oriented NoSQL database." },
            { q: "Which React hook manages state in a functional component?", options: ["useEffect", "useState", "useRef", "useMemo"], answer: 1, explanation: "useState adds state management to functional components." },
            { q: "What does CORS stand for?", options: ["Cross-Origin Resource Sharing", "Common Online Request System", "Central Object Routing Service", "Cross Output Response Setup"], answer: 0, explanation: "CORS stands for Cross-Origin Resource Sharing." },
            { q: "Which JavaScript method creates a new array by transforming each element?", options: ["filter()", "reduce()", "map()", "find()"], answer: 2, explanation: "map() creates a new array from transformed elements." },
            { q: "What is the purpose of JWT?", options: ["Styling web pages", "Representing claims between parties as a token", "Creating database tables", "Compressing images"], answer: 1, explanation: "JWT transmits claims between parties as a token." },
            { q: "Which MongoDB method retrieves documents from a collection?", options: ["find()", "insertOne()", "deleteOne()", "updateOne()"], answer: 0, explanation: "find() retrieves documents matching a query." }
        ]
    }
};

// ============================================
// SELECT QUESTIONS
// ============================================

const API_URL =
    window.QUIZPRO_API_URL ||
    (
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:"
            ? "http://127.0.0.1:8000/api"
            : "https://quizpro-backend-eaz2.onrender.com/api"
    );
const authToken = localStorage.getItem("quizproToken") || "";
const studentName = localStorage.getItem("quizproName") || "Student";

const subjectQuestions = questionBank[subject];
const localQuestions = subjectQuestions ? subjectQuestions[levelId] : null;

const explanationMap = {};

Object.values(questionBank).forEach(levelsObj => {
    Object.values(levelsObj).forEach(arr => {
        arr.forEach(item => {
            explanationMap[item.q] = item.explanation || "";
        });
    });
});

// Active quiz state
let activeQuizId = Number(localStorage.getItem("quizproSelectedQuizId")) || null;
let attemptId = null;
let serverExpiresAtMs = null;
let serverClockOffsetMs = 0;
let questions = [];

// ============================================
// QUIZ VARIABLES
// ============================================

let currentQuestion = 0;
let userAnswers = [];
let timeLeft = Math.max(
    1,
    Number(localStorage.getItem("quizproSelectedLevelDuration")) || 10
) * 60;

let timerInterval = null;
let submitted = false;

// ============================================
// HTML ELEMENTS
// ============================================

const quizTitle = document.getElementById("quizTitle");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("options");
const timerElement = document.getElementById("timer");
const previousBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");
const submitBtn = document.getElementById("submitBtn");
const questionPalette = document.getElementById("questionPalette");
const questionNumber = document.getElementById("questionNumber");
const questionCount = document.getElementById("questionCount");
const progressBar = document.getElementById("progressBar");
const timerBox = document.getElementById("timerBox");
const answerMessage = document.getElementById("answerMessage");

// ============================================
// DISPLAY TITLE
// ============================================

if (quizTitle) {
    quizTitle.textContent = `${subject} - ${levelName}`;
}

function setStatusMessage(msg, isError = false) {
    if (!answerMessage) return;

    answerMessage.textContent = msg;
    answerMessage.style.color = isError ? "#fb7185" : "#9ca8c8";
}

// ============================================
// DISPLAY QUESTION
// ============================================

function displayQuestion() {
    if (!questions.length) return;

    const question = questions[currentQuestion];

    if (questionText) {
        questionText.textContent = question.q;
    }

    if (questionNumber) {
        questionNumber.textContent = String(currentQuestion + 1).padStart(2, "0");
    }

    if (questionCount) {
        questionCount.textContent =
            `Question ${currentQuestion + 1} of ${questions.length}`;
    }

    if (optionsContainer) {
        optionsContainer.innerHTML = "";

        question.options.forEach((option, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "option-btn";
            button.textContent = option.text;

            if (userAnswers[currentQuestion] === index) {
                button.classList.add("selected");
            }

            button.addEventListener("click", () => {
                if (submitted) return;
                userAnswers[currentQuestion] = index;
                displayQuestion();
                saveSelectedAnswer(question.id, option.id);
            });

            optionsContainer.appendChild(button);
        });
    }

    if (previousBtn) {
        previousBtn.disabled = currentQuestion === 0;
    }

    if (nextBtn) {
        nextBtn.disabled = currentQuestion === questions.length - 1;
    }

    if (progressBar) {
        progressBar.style.width =
            `${((currentQuestion + 1) / questions.length) * 100}%`;
    }

    displayPalette();
}

// ============================================
// QUESTION PALETTE
// ============================================

function displayPalette() {
    if (!questionPalette) return;

    questionPalette.innerHTML = "";

    questions.forEach((question, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = index + 1;
        button.className = "palette-btn";

        if (userAnswers[index] !== null) {
            button.classList.add("answered");
        }

        if (index === currentQuestion) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            currentQuestion = index;
            displayQuestion();
        });

        questionPalette.appendChild(button);
    });
}

// ============================================
// NEXT / PREVIOUS
// ============================================

if (nextBtn) {
    nextBtn.addEventListener("click", () => {
        if (currentQuestion < questions.length - 1) {
            currentQuestion++;
            displayQuestion();
        }
    });
}

if (previousBtn) {
    previousBtn.addEventListener("click", () => {
        if (currentQuestion > 0) {
            currentQuestion--;
            displayQuestion();
        }
    });
}

// ============================================
// SERVER-SYNCED TIMER
// ============================================

function computeRemainingSeconds() {
    if (serverExpiresAtMs !== null) {
        const syncedNow = Date.now() + serverClockOffsetMs;

        return Math.max(
            0,
            Math.floor((serverExpiresAtMs - syncedNow) / 1000)
        );
    }

    return Math.max(0, timeLeft);
}

function updateTimer() {
    timeLeft = computeRemainingSeconds();

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    if (timerElement) {
        timerElement.textContent =
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    if (timerBox) {
        timerBox.classList.toggle("warning", timeLeft <= 30);
    }

    // Auto-submit when server-synced timer expires
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        setStatusMessage("Time is up! Your quiz is being automatically submitted...", true);
        if (optionsContainer) {
            optionsContainer.querySelectorAll("button").forEach(btn => {
                btn.disabled = true;
            });
        }
        submitQuiz(true);
    }
}

function startTimerLoop() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

// ============================================
// SAFE API RESPONSE READER
// Removes accidental text such as "php" before JSON.
// ============================================

async function readApiJson(response) {
    const rawText = await response.text();

    // Find the beginning of the JSON object or array.
    const jsonStart = rawText.search(/[\[{]/);

    if (jsonStart === -1) {
        console.error("API did not return JSON:", rawText);
        throw new Error("Server did not return a valid JSON response.");
    }

    const jsonText = rawText.slice(jsonStart).trim();

    try {
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Invalid API JSON response:", rawText);
        throw new Error("Invalid response from QuizPro server.");
    }
}

// ============================================
// RESOLVE QUIZ ID
// ============================================

async function resolveQuizId() {
    if (activeQuizId) {
        return activeQuizId;
    }

    const listRes = await fetch(`${API_URL}/quizzes`, {
        headers: {
            "Accept": "application/json"
        }
    });

    const listJson = await readApiJson(listRes);

    if (
        !listRes.ok ||
        !listJson.success ||
        !Array.isArray(listJson.data)
    ) {
        throw new Error("Could not load published quizzes from server.");
    }

    const expectedTitle =
        `${subject} - ${levelName}`.trim().toLowerCase();

    const matched = listJson.data.find(
        q => String(q.title || "").trim().toLowerCase() === expectedTitle
    );

    if (!matched) {
        throw new Error(
            `Quiz "${subject} - ${levelName}" was not found in the database. Run QuestionBankSeeder first.`
        );
    }

    activeQuizId = Number(matched.id);

    localStorage.setItem(
        "quizproSelectedQuizId",
        String(activeQuizId)
    );

    return activeQuizId;
}

async function saveSelectedAnswer(questionId, answerId) {
    if (!attemptId || !authToken || submitted) return;

    try {
        const res = await fetch(`${API_URL}/attempts/${attemptId}/answers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Authorization": `Bearer ${authToken}`
            },
            body: JSON.stringify({
                question_id: questionId,
                answer_id: answerId
            })
        });

        if (res.status === 409) {
            const payload = await readApiJson(res).catch(() => ({}));
            if (payload.status === "expired" && !submitted) {
                submitted = true;
                clearInterval(timerInterval);
                setStatusMessage("Time expired on the server. Redirecting to your result...", true);
                window.location.href = `/quiz/result.html?attempt_id=${encodeURIComponent(attemptId)}`;
            }
        }
    } catch (error) {
        console.warn("Auto-save skipped (will send on submit):", error);
    }
}

// ============================================
// INITIALIZE BACKEND QUIZ
// ============================================

async function initBackendQuiz() {

    if (!authToken) {
        alert("Your login session has expired. Please log in again.");
        window.location.href = "/login.html";
        return;
    }

    try {
        setStatusMessage("Connecting to QuizPro server...");

        const quizId = await resolveQuizId();

        // Fetch quiz questions
        const quizRes = await fetch(`${API_URL}/quizzes/${quizId}`, {
            headers: {
                "Accept": "application/json"
            }
        });

        const quizJson = await readApiJson(quizRes);

        if (
            !quizRes.ok ||
            !quizJson.success ||
            !quizJson.data
        ) {
            throw new Error(
                quizJson.message || "Quiz could not be loaded."
            );
        }

        const apiQuestions = quizJson.data.questions || [];

        if (apiQuestions.length === 0) {
            throw new Error(
                "This quiz has no questions in the database yet."
            );
        }

        questions = apiQuestions.map(q => ({
            id: q.id,
            q: q.question_text,
            marks: Number(q.marks || 1),

            options: (q.answers || []).map(a => ({
                id: a.id,
                text: a.answer_text
            })),

            explanation: explanationMap[q.question_text] || ""
        }));

        // Start attempt through Laravel API
        const startRes = await fetch(
            `${API_URL}/quizzes/${quizId}/start`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": `Bearer ${authToken}`
                }
            }
        );

        const startJson = await readApiJson(startRes);

        if (startRes.status === 401) {
            alert("Your login session has expired. Please log in again.");
            window.location.href = "/login.html";
            return;
        }

        if (!startRes.ok || !startJson.success) {
            throw new Error(
                startJson.message || "Could not start quiz attempt."
            );
        }

        attemptId = startJson.data.attempt_id;

        localStorage.setItem(
            "quizproLastAttemptId",
            String(attemptId)
        );

        if (startJson.data.server_now) {
            serverClockOffsetMs =
                Date.parse(startJson.data.server_now) - Date.now();
        }

        if (startJson.data.expires_at) {
            serverExpiresAtMs =
                Date.parse(startJson.data.expires_at);
        } else {
            timeLeft =
                Number(
                    startJson.data.duration_minutes ||
                    quizJson.data.duration_minutes ||
                    10
                ) * 60;
        }

        userAnswers = new Array(questions.length).fill(null);

        // Restore previously saved answers when resuming an active attempt
        const savedAnswersMap = startJson.data.saved_answers;
        if (savedAnswersMap && typeof savedAnswersMap === "object") {
            questions.forEach((question, qIndex) => {
                const savedAnswerId = Number(savedAnswersMap[question.id] ?? savedAnswersMap[String(question.id)]);
                if (savedAnswerId) {
                    const optIndex = question.options.findIndex(opt => Number(opt.id) === savedAnswerId);
                    if (optIndex !== -1) {
                        userAnswers[qIndex] = optIndex;
                    }
                }
            });
        }

        if (quizTitle && quizJson.data.title) {
            quizTitle.textContent = quizJson.data.title;
        }

        if (startJson.data.resumed) {
            setStatusMessage("Resumed your active attempt. Timer continued from server.");
        } else {
            setStatusMessage("");
        }

        displayQuestion();
        startTimerLoop();

    } catch (error) {

        console.error("Quiz init error:", error);

        if (questionText) {
            questionText.textContent = "Unable to start quiz.";
        }

        setStatusMessage(
            error.message ||
            "Please ensure the Laravel API server is running and try again.",
            true
        );

        if (submitBtn) {
            submitBtn.disabled = true;
        }

        if (nextBtn) {
            nextBtn.disabled = true;
        }

        if (previousBtn) {
            previousBtn.disabled = true;
        }
    }
}

// ============================================
// SUBMIT QUIZ TO LARAVEL BACKEND
// ============================================

async function submitQuiz(isAutoSubmit = false) {

    if (submitted) {
        return;
    }

    if (!attemptId) {
        alert("Quiz attempt has not started yet.");
        return;
    }

    submitted = true;

    clearInterval(timerInterval);

    if (submitBtn) {
        submitBtn.disabled = true;

        submitBtn.textContent = isAutoSubmit
            ? "Time Up — Submitting..."
            : "Submitting...";
    }

    const answersPayload = [];

    questions.forEach((question, index) => {

        const selectedIndex = userAnswers[index];

        if (
            selectedIndex !== null &&
            question.options[selectedIndex]
        ) {
            answersPayload.push({
                question_id: question.id,
                answer_id: question.options[selectedIndex].id
            });
        }
    });

    try {

        const response = await fetch(
            `${API_URL}/attempts/${attemptId}/submit`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },

                body: JSON.stringify({
                    answers: answersPayload
                })
            }
        );

        const submitData = await readApiJson(response);

        // If attempt was already submitted or closed by server expiry, open real DB result
        if (response.status === 409) {
            window.location.href =
                `/quiz/result.html?attempt_id=${encodeURIComponent(attemptId)}`;
            return;
        }

        if (!response.ok) {
            throw new Error(
                submitData.message || "Failed to submit quiz."
            );
        }

        const scorePct = Number(
            submitData.percentage ?? 0
        );

        const passed = Boolean(
            submitData.passed ?? scorePct >= 60
        );

        const cachedResult = {
            attempt_id: attemptId,
            quizTitle: quizTitle?.textContent || `${subject} - ${levelName}`,
            subject,
            levelId,
            levelName,
            studentEmail,
            studentName,
            score: scorePct,
            raw_score: Number(submitData.score ?? 0),
            total_marks: Number(submitData.total_marks ?? questions.length),
            correctCount: Number(submitData.correct_count ?? 0),
            wrongCount: Number(submitData.wrong_count ?? 0),
            unansweredCount: Number(submitData.unanswered_count ?? 0),
            totalQuestions: Number(submitData.total_questions ?? questions.length),
            passed,
            status: submitData.status || "submitted",
            date: submitData.submitted_at || new Date().toISOString()
        };

        localStorage.setItem(
            "quizproLastResult",
            JSON.stringify(cachedResult)
        );

        localStorage.setItem(
            "quizproLastAttemptId",
            String(attemptId)
        );

        // Save explanations locally for review display
        const activeExplanations = {};

        questions.forEach(q => {
            if (q.explanation) {
                activeExplanations[q.q] = q.explanation;
            }
        });

        localStorage.setItem(
            "quizproLastExplanations",
            JSON.stringify(activeExplanations)
        );

        if (isAutoSubmit || submitData.status === "expired") {
            alert("Time is up! Your quiz has been automatically submitted.");
        }

        // Redirect to result page (loads authoritative data from backend)
        window.location.href =
            `/quiz/result.html?attempt_id=${encodeURIComponent(attemptId)}`;

    } catch (error) {

        console.error("Quiz submission error:", error);

        submitted = false;

        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Quiz ✓";
        }

        setStatusMessage(
            error.message ||
            "Could not submit quiz. Check your connection and try again.",
            true
        );
    }
}

// ============================================
// SUBMIT BUTTON
// ============================================

if (submitBtn) {
    submitBtn.addEventListener("click", () => {
        submitQuiz(false);
    });
}

// ============================================
// START QUIZ
// ============================================

initBackendQuiz();