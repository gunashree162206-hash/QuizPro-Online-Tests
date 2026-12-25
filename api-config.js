
// ============================================
// QUIZPRO API CONFIGURATION
// Local Development + Production Deployment
// ============================================

(function () {
    "use strict";

    const hostname = window.location.hostname;

    const isLocal =
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        window.location.protocol === "file:";

    // Local Laravel API or deployed Render backend
    const API_URL = isLocal
        ? "http://127.0.0.1:8000/api"
        : "https://quizpro-backend-eaz2.onrender.com/api";

    // Make API URL available to all frontend JavaScript files
    window.QUIZPRO_API_URL = API_URL;

    console.log("QuizPro API URL:", window.QUIZPRO_API_URL);

})();
