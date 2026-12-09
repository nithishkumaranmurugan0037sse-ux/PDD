import os

DEFAULT_LIVE_URL = "https://nithishkumaranmurugan0037sse-ux.github.io/PDD/"
BASE_URL = os.environ.get("BASE_URL", DEFAULT_LIVE_URL).strip()

if not BASE_URL.endswith("/"):
    BASE_URL += "/"

# Enforce live deployment URL (never run Selenium against localhost)
lower_url = BASE_URL.lower()
if "localhost" in lower_url or "127.0.0.1" in lower_url:
    raise RuntimeError(
        f"Forbidden BASE_URL '{BASE_URL}': Selenium QA must execute strictly against the LIVE GitHub Pages deployment."
    )

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
TEST_RESULTS_DIR = os.path.join(ROOT_DIR, "Test Results")
EXCEL_DIR = os.path.join(TEST_RESULTS_DIR, "Excel")
HTML_DIR = os.path.join(TEST_RESULTS_DIR, "HTML")
SCREENSHOTS_DIR = os.path.join(TEST_RESULTS_DIR, "Screenshots")
LOGS_DIR = os.path.join(TEST_RESULTS_DIR, "Logs")
JSON_DIR = os.path.join(TEST_RESULTS_DIR, "JSON")
SUMMARY_DIR = os.path.join(TEST_RESULTS_DIR, "Summary")

for d in [EXCEL_DIR, HTML_DIR, SCREENSHOTS_DIR, LOGS_DIR, JSON_DIR, SUMMARY_DIR]:
    os.makedirs(d, exist_ok=True)

IMPLICIT_WAIT_SEC = 5
EXPLICIT_WAIT_SEC = 15
PAGE_LOAD_TIMEOUT_SEC = 30
RETRY_COUNT = 2
