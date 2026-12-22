// ============================================
// QUIZPRO API CONFIGURATION
// Local dev uses Laravel on 127.0.0.1:8000.
// For production deployment, replace the URL below
// with your deployed Laravel API URL (ending in /api).
// ============================================
(function () {
    const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:";

    if (!window.QUIZPRO_API_URL) {
        window.QUIZPRO_API_URL = isLocal
            ? "http://127.0.0.1:8000/api"
            : `${window.location.origin}/api`;
    }
})();
