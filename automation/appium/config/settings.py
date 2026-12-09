import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MOBILE_DIR = os.path.join(ROOT_DIR, "mobile")
APK_PATH = os.environ.get(
    "APK_PATH",
    os.path.join(MOBILE_DIR, "build", "app", "outputs", "flutter-apk", "app-debug.apk"),
)
APPIUM_SERVER_URL = os.environ.get("APPIUM_URL", "http://127.0.0.1:4723")
ANDROID_PLATFORM_VERSION = os.environ.get("ANDROID_VERSION", "13.0")
DEVICE_NAME = os.environ.get("ANDROID_DEVICE_NAME", "emulator-5554")

MOBILE_RESULTS_DIR = os.path.join(ROOT_DIR, "Test Results", "Mobile")
EXCEL_DIR = os.path.join(MOBILE_RESULTS_DIR, "Excel")
HTML_DIR = os.path.join(MOBILE_RESULTS_DIR, "HTML")
JSON_DIR = os.path.join(MOBILE_RESULTS_DIR, "JSON")
SCREENSHOTS_DIR = os.path.join(MOBILE_RESULTS_DIR, "Screenshots")
LOGS_DIR = os.path.join(MOBILE_RESULTS_DIR, "Logs")
SUMMARY_DIR = os.path.join(MOBILE_RESULTS_DIR, "Summary")

PAGES_REPORTS_DIR = os.path.join(ROOT_DIR, "reports")
LATEST_REPORT_DIR = os.path.join(PAGES_REPORTS_DIR, "latest")

for d in [EXCEL_DIR, HTML_DIR, JSON_DIR, SCREENSHOTS_DIR, LOGS_DIR, SUMMARY_DIR, LATEST_REPORT_DIR]:
    os.makedirs(d, exist_ok=True)
