<?php

namespace Database\Seeders;

use App\Models\Answer;
use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Database\Seeder;

class QuestionBankSeeder extends Seeder
{
    /**
     * Imports the exact 90 existing QuizPro questions from quiz/quiz.js
     * into the existing quizzes, questions, and answers tables without
     * deleting existing records or creating duplicates on re-runs.
     */
    public function run(): void
    {
        $questionBank = [
            'General Knowledge' => [
                'description' => 'Improve your awareness of the world, science, history and more.',
                'levels' => [
                    'beginner' => [
                        'name' => 'Beginner',
                        'duration' => 10,
                        'questions' => [
                            ['q' => 'What is the capital of India?', 'options' => ['Mumbai', 'New Delhi', 'Chennai', 'Kolkata'], 'answer' => 1],
                            ['q' => 'Which planet is known as the Red Planet?', 'options' => ['Venus', 'Mars', 'Jupiter', 'Saturn'], 'answer' => 1],
                            ['q' => 'How many days are there in a leap year?', 'options' => ['365', '366', '364', '360'], 'answer' => 1],
                            ['q' => 'Which is the largest ocean?', 'options' => ['Indian', 'Atlantic', 'Pacific', 'Arctic'], 'answer' => 2],
                            ['q' => 'What is the national animal of India?', 'options' => ['Lion', 'Elephant', 'Tiger', 'Peacock'], 'answer' => 2],
                            ['q' => 'Which is the largest planet in our solar system?', 'options' => ['Earth', 'Jupiter', 'Mars', 'Venus'], 'answer' => 1],
                            ['q' => 'How many colours are there in a rainbow?', 'options' => ['5', '6', '7', '8'], 'answer' => 2],
                            ['q' => 'Which animal is known as the Ship of the Desert?', 'options' => ['Horse', 'Camel', 'Elephant', 'Donkey'], 'answer' => 1],
                            ['q' => 'Which festival is known as the Festival of Lights?', 'options' => ['Holi', 'Christmas', 'Diwali', 'Eid'], 'answer' => 2],
                            ['q' => 'How many hours are there in a day?', 'options' => ['12', '18', '24', '30'], 'answer' => 2],
                        ],
                    ],
                    'intermediate' => [
                        'name' => 'Intermediate',
                        'duration' => 15,
                        'questions' => [
                            ['q' => 'Who was the first woman Prime Minister of India?', 'options' => ['Sarojini Naidu', 'Indira Gandhi', 'Pratibha Patil', 'Sonia Gandhi'], 'answer' => 1],
                            ['q' => 'Which gas do plants absorb during photosynthesis?', 'options' => ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 'answer' => 2],
                            ['q' => 'Which is the smallest continent?', 'options' => ['Europe', 'Australia', 'South America', 'Antarctica'], 'answer' => 1],
                            ['q' => 'Where is the headquarters of the United Nations?', 'options' => ['London', 'Paris', 'New York', 'Geneva'], 'answer' => 2],
                            ['q' => 'Which instrument measures atmospheric pressure?', 'options' => ['Thermometer', 'Barometer', 'Hygrometer', 'Speedometer'], 'answer' => 1],
                            ['q' => 'Which is the largest hot desert in the world?', 'options' => ['Gobi', 'Sahara', 'Thar', 'Kalahari'], 'answer' => 1],
                            ['q' => 'Who wrote the Indian national anthem?', 'options' => ['Bankim Chandra Chatterjee', 'Rabindranath Tagore', 'Sarojini Naidu', 'Mahatma Gandhi'], 'answer' => 1],
                            ['q' => 'Which vitamin is produced when skin is exposed to sunlight?', 'options' => ['Vitamin A', 'Vitamin B', 'Vitamin C', 'Vitamin D'], 'answer' => 3],
                            ['q' => 'Which river is traditionally identified as the longest in the world?', 'options' => ['Amazon', 'Nile', 'Ganga', 'Yangtze'], 'answer' => 1],
                            ['q' => 'What is the currency of Japan?', 'options' => ['Won', 'Yuan', 'Yen', 'Dollar'], 'answer' => 2],
                        ],
                    ],
                    'advanced' => [
                        'name' => 'Advanced',
                        'duration' => 20,
                        'questions' => [
                            ['q' => 'Which Indian scientist is known for the Raman Effect?', 'options' => ['Homi Bhabha', 'C. V. Raman', 'Vikram Sarabhai', 'A. P. J. Abdul Kalam'], 'answer' => 1],
                            ['q' => 'Which is the deepest ocean trench?', 'options' => ['Java Trench', 'Tonga Trench', 'Mariana Trench', 'Puerto Rico Trench'], 'answer' => 2],
                            ['q' => 'The Treaty of Versailles was signed in which year?', 'options' => ['1914', '1918', '1919', '1921'], 'answer' => 2],
                            ['q' => 'Which atmospheric layer contains most of the ozone layer?', 'options' => ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'], 'answer' => 1],
                            ['q' => 'Which country first launched an artificial satellite?', 'options' => ['USA', 'China', 'Soviet Union', 'Japan'], 'answer' => 2],
                            ['q' => 'Who proposed the theory of relativity?', 'options' => ['Isaac Newton', 'Albert Einstein', 'Galileo Galilei', 'Nikola Tesla'], 'answer' => 1],
                            ['q' => 'Which element has the chemical symbol Au?', 'options' => ['Silver', 'Gold', 'Aluminium', 'Copper'], 'answer' => 1],
                            ['q' => "Which Indian mission landed near the Moon's south polar region in 2023?", 'options' => ['Chandrayaan-1', 'Mangalyaan', 'Chandrayaan-3', 'Aditya-L1'], 'answer' => 2],
                            ['q' => 'What is the SI unit of electric resistance?', 'options' => ['Volt', 'Ampere', 'Ohm', 'Watt'], 'answer' => 2],
                            ['q' => 'Which scientist formulated the three laws of motion?', 'options' => ['Charles Darwin', 'Isaac Newton', 'Albert Einstein', 'James Watt'], 'answer' => 1],
                        ],
                    ],
                ],
            ],
            'Computer Fundamentals' => [
                'description' => 'Learn computer basics, operating systems and essential concepts.',
                'levels' => [
                    'beginner' => [
                        'name' => 'Beginner',
                        'duration' => 10,
                        'questions' => [
                            ['q' => 'What does CPU stand for?', 'options' => ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Utility', 'Control Processing User'], 'answer' => 0],
                            ['q' => 'Which device is used to type text?', 'options' => ['Monitor', 'Keyboard', 'Speaker', 'Printer'], 'answer' => 1],
                            ['q' => 'Which one is an operating system?', 'options' => ['Google', 'Windows', 'HTML', 'Mouse'], 'answer' => 1],
                            ['q' => 'What does RAM stand for?', 'options' => ['Read Access Memory', 'Random Access Memory', 'Run Access Module', 'Rapid Action Memory'], 'answer' => 1],
                            ['q' => 'Which device displays computer output?', 'options' => ['Mouse', 'Keyboard', 'Monitor', 'Scanner'], 'answer' => 2],
                            ['q' => 'Which of these is an input device?', 'options' => ['Monitor', 'Printer', 'Mouse', 'Speaker'], 'answer' => 2],
                            ['q' => 'What does USB stand for?', 'options' => ['Universal Serial Bus', 'United System Board', 'Universal Storage Box', 'User Service Bus'], 'answer' => 0],
                            ['q' => 'Which device is used to print documents?', 'options' => ['Scanner', 'Printer', 'Monitor', 'Keyboard'], 'answer' => 1],
                            ['q' => 'Which part is called the brain of a computer?', 'options' => ['Monitor', 'CPU', 'Keyboard', 'Mouse'], 'answer' => 1],
                            ['q' => 'Which of these is an example of software?', 'options' => ['Keyboard', 'Mouse', 'MS Word', 'Monitor'], 'answer' => 2],
                        ],
                    ],
                    'intermediate' => [
                        'name' => 'Intermediate',
                        'duration' => 15,
                        'questions' => [
                            ['q' => 'Which number system does a computer use internally?', 'options' => ['Decimal', 'Binary', 'Octal', 'Roman'], 'answer' => 1],
                            ['q' => 'Which memory is volatile?', 'options' => ['ROM', 'Hard disk', 'RAM', 'DVD'], 'answer' => 2],
                            ['q' => 'What is the full form of URL?', 'options' => ['Uniform Resource Locator', 'Universal Record Link', 'User Resource Location', 'Uniform Read Link'], 'answer' => 0],
                            ['q' => 'Which protocol is commonly used to transfer web pages securely?', 'options' => ['HTTP', 'FTP', 'HTTPS', 'SMTP'], 'answer' => 2],
                            ['q' => 'Which component performs arithmetic operations?', 'options' => ['ALU', 'CU', 'RAM', 'ROM'], 'answer' => 0],
                            ['q' => 'What does BIOS stand for?', 'options' => ['Basic Input Output System', 'Binary Internal Operating Setup', 'Basic Internet Operating Service', 'Built In Output Software'], 'answer' => 0],
                            ['q' => 'Which file extension is commonly used for PDF documents?', 'options' => ['.docx', '.pdf', '.jpg', '.exe'], 'answer' => 1],
                            ['q' => 'Which network device connects different networks?', 'options' => ['Keyboard', 'Router', 'Monitor', 'Printer'], 'answer' => 1],
                            ['q' => 'What does GUI stand for?', 'options' => ['General User Internet', 'Graphical User Interface', 'Global Utility Interface', 'Graphic Universal Input'], 'answer' => 1],
                            ['q' => 'Which language is commonly used to query relational databases?', 'options' => ['HTML', 'CSS', 'SQL', 'XML'], 'answer' => 2],
                        ],
                    ],
                    'advanced' => [
                        'name' => 'Advanced',
                        'duration' => 20,
                        'questions' => [
                            ['q' => 'What is the main purpose of cache memory?', 'options' => ['Permanent storage', 'Speed up CPU data access', 'Display graphics', 'Connect to networks'], 'answer' => 1],
                            ['q' => 'Which scheduling algorithm uses a fixed time slice?', 'options' => ['FCFS', 'Round Robin', 'SJF', 'Priority only'], 'answer' => 1],
                            ['q' => 'What does ACID stand for in database transactions?', 'options' => ['Atomicity, Consistency, Isolation, Durability', 'Access, Control, Index, Data', 'Atomicity, Control, Integrity, Database', 'Accuracy, Consistency, Isolation, Design'], 'answer' => 0],
                            ['q' => 'Which data structure follows LIFO?', 'options' => ['Queue', 'Tree', 'Stack', 'Graph'], 'answer' => 2],
                            ['q' => 'Which OSI layer is responsible for routing?', 'options' => ['Data Link', 'Network', 'Transport', 'Session'], 'answer' => 1],
                            ['q' => 'Which normal form eliminates partial functional dependency?', 'options' => ['1NF', '2NF', '3NF', 'BCNF'], 'answer' => 1],
                            ['q' => 'Which protocol provides reliable, connection-oriented data transmission?', 'options' => ['UDP', 'IP', 'TCP', 'DNS'], 'answer' => 2],
                            ['q' => 'What is the time complexity of binary search?', 'options' => ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], 'answer' => 1],
                            ['q' => 'Which RAID level uses disk mirroring?', 'options' => ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 6'], 'answer' => 1],
                            ['q' => 'Which operating system component manages processes and memory?', 'options' => ['Browser', 'Kernel', 'Compiler', 'Text editor'], 'answer' => 1],
                        ],
                    ],
                ],
            ],
            'Web Development' => [
                'description' => 'Test your knowledge of HTML, CSS, JavaScript and web technologies.',
                'levels' => [
                    'beginner' => [
                        'name' => 'Beginner',
                        'duration' => 10,
                        'questions' => [
                            ['q' => 'What does HTML stand for?', 'options' => ['Hyper Text Markup Language', 'High Text Machine Language', 'Hyper Transfer Main Language', 'Home Tool Markup Language'], 'answer' => 0],
                            ['q' => 'Which tag creates a paragraph in HTML?', 'options' => ['<h1>', '<p>', '<div>', '<br>'], 'answer' => 1],
                            ['q' => 'Which language is used to style web pages?', 'options' => ['HTML', 'CSS', 'SQL', 'Python'], 'answer' => 1],
                            ['q' => 'Which symbol is used for an ID selector in CSS?', 'options' => ['.', '#', '*', '&'], 'answer' => 1],
                            ['q' => 'Which language adds interactivity to web pages?', 'options' => ['JavaScript', 'SQL', 'XML', 'C'], 'answer' => 0],
                            ['q' => 'Which tag is used to display an image in HTML?', 'options' => ['<image>', '<img>', '<picturetext>', '<src>'], 'answer' => 1],
                            ['q' => 'Which HTML tag creates an unordered list?', 'options' => ['<ol>', '<li>', '<ul>', '<list>'], 'answer' => 2],
                            ['q' => 'Which CSS property changes the background colour?', 'options' => ['color', 'background-color', 'font-color', 'text-style'], 'answer' => 1],
                            ['q' => 'Which JavaScript keyword declares a variable that can be reassigned?', 'options' => ['const', 'let', 'static', 'fixed'], 'answer' => 1],
                            ['q' => 'Which HTML tag creates the largest heading?', 'options' => ['<h6>', '<head>', '<h1>', '<heading>'], 'answer' => 2],
                        ],
                    ],
                    'intermediate' => [
                        'name' => 'Intermediate',
                        'duration' => 15,
                        'questions' => [
                            ['q' => 'Which HTML element creates a hyperlink?', 'options' => ['<link>', '<a>', '<href>', '<url>'], 'answer' => 1],
                            ['q' => 'Which CSS property controls text size?', 'options' => ['font-style', 'text-size', 'font-size', 'text-style'], 'answer' => 2],
                            ['q' => 'Which JavaScript method selects an element by ID?', 'options' => ['queryAll()', 'getElementById()', 'getClass()', 'selectId()'], 'answer' => 1],
                            ['q' => 'What does JSON stand for?', 'options' => ['JavaScript Object Notation', 'Java Source Open Network', 'JavaScript Online Name', 'Joined System Object Notation'], 'answer' => 0],
                            ['q' => 'Which HTTP method is commonly used to send new data?', 'options' => ['GET', 'POST', 'HEAD', 'TRACE'], 'answer' => 1],
                            ['q' => 'Which CSS layout system is designed for one-dimensional layouts?', 'options' => ['Flexbox', 'Grid', 'Float', 'Position'], 'answer' => 0],
                            ['q' => 'Which JavaScript method converts JSON text into an object?', 'options' => ['JSON.stringify()', 'JSON.parse()', 'JSON.convert()', 'JSON.object()'], 'answer' => 1],
                            ['q' => 'Which HTML attribute provides alternative text for an image?', 'options' => ['title', 'src', 'alt', 'href'], 'answer' => 2],
                            ['q' => 'What does DOM stand for?', 'options' => ['Document Object Model', 'Data Output Method', 'Digital Ordinance Model', 'Document Oriented Method'], 'answer' => 0],
                            ['q' => 'Which HTTP status code means a resource was not found?', 'options' => ['200', '301', '404', '500'], 'answer' => 2],
                        ],
                    ],
                    'advanced' => [
                        'name' => 'Advanced',
                        'duration' => 20,
                        'questions' => [
                            ['q' => 'What is the virtual DOM used for in React?', 'options' => ['Database storage', 'Efficient UI updates', 'Server hosting', 'CSS compilation'], 'answer' => 1],
                            ['q' => 'What does REST commonly use to identify resources?', 'options' => ['URLs', 'CSS classes', 'HTML tags', 'File extensions'], 'answer' => 0],
                            ['q' => 'Which Node.js feature handles asynchronous operations?', 'options' => ['Event loop', 'DOM tree', 'CSS grid', 'HTML parser'], 'answer' => 0],
                            ['q' => 'What is middleware in Express.js?', 'options' => ['A database table', 'A function in the request-response cycle', 'A CSS framework', 'A browser extension'], 'answer' => 1],
                            ['q' => 'Which database type is MongoDB?', 'options' => ['Relational', 'Document-oriented NoSQL', 'Graph-only', 'Spreadsheet'], 'answer' => 1],
                            ['q' => 'Which React hook manages state in a functional component?', 'options' => ['useEffect', 'useState', 'useRef', 'useMemo'], 'answer' => 1],
                            ['q' => 'What does CORS stand for?', 'options' => ['Cross-Origin Resource Sharing', 'Common Online Request System', 'Central Object Routing Service', 'Cross Output Response Setup'], 'answer' => 0],
                            ['q' => 'Which JavaScript method creates a new array by transforming each element?', 'options' => ['filter()', 'reduce()', 'map()', 'find()'], 'answer' => 2],
                            ['q' => 'What is the purpose of JWT?', 'options' => ['Styling web pages', 'Representing claims between parties as a token', 'Creating database tables', 'Compressing images'], 'answer' => 1],
                            ['q' => 'Which MongoDB method retrieves documents from a collection?', 'options' => ['find()', 'insertOne()', 'deleteOne()', 'updateOne()'], 'answer' => 0],
                        ],
                    ],
                ],
            ],
        ];

        $quizCount = 0;
        $questionCount = 0;
        $answerCount = 0;

        foreach ($questionBank as $subject => $subjectData) {
            foreach ($subjectData['levels'] as $levelData) {
                $title = "{$subject} - {$levelData['name']}";

                $quiz = Quiz::firstOrCreate(
                    ['title' => $title],
                    [
                        'description' => "{$subjectData['description']} ({$levelData['name']} level — 10 questions)",
                        'duration_minutes' => $levelData['duration'],
                        'total_marks' => count($levelData['questions']),
                        'is_published' => true,
                    ]
                );

                // Ensure quiz is published without overwriting custom fields
                if (!$quiz->is_published) {
                    $quiz->update(['is_published' => true]);
                }

                $quizCount++;

                foreach ($levelData['questions'] as $item) {
                    $question = Question::firstOrCreate(
                        [
                            'quiz_id' => $quiz->id,
                            'question_text' => $item['q'],
                        ],
                        [
                            'marks' => 1,
                        ]
                    );

                    $questionCount++;

                    foreach ($item['options'] as $index => $optionText) {
                        Answer::firstOrCreate(
                            [
                                'question_id' => $question->id,
                                'answer_text' => $optionText,
                            ],
                            [
                                'is_correct' => $index === $item['answer'],
                            ]
                        );
                        $answerCount++;
                    }
                }
            }
        }

        if ($this->command) {
            $this->command->info("QuestionBankSeeder complete: {$quizCount} quizzes, {$questionCount} questions, {$answerCount} answers processed (no existing records deleted).");
        }
    }
}
