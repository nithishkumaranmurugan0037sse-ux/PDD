from typing import List, Dict, Any

MOBILE_CATEGORIES = [
    ("Authentication", "M_AUTH", 40, "Critical", "auth_screen"),
    ("Authorization", "M_AUTHZ", 30, "Critical", "session_guard"),
    ("Registration", "M_REG", 20, "Critical", "register_tab"),
    ("Profile Management", "M_PROF", 20, "High", "profile_screen"),
    ("Navigation", "M_NAV", 30, "High", "drawer_nav"),
    ("Dashboard", "M_DASH", 20, "High", "dashboard_screen"),
    ("Forms", "M_FORM", 40, "High", "lifestyle_form"),
    ("CRUD Operations", "M_CRUD", 40, "High", "family_crud"),
    ("Search", "M_SRCH", 20, "Medium", "disease_search"),
    ("Filters", "M_FILT", 20, "Medium", "disease_filter"),
    ("Input Validation", "M_INP", 40, "High", "input_validation"),
    ("Error Handling", "M_ERR", 20, "Medium", "error_banners"),
    ("Session Management", "M_SESS", 20, "Critical", "shared_prefs"),
    ("Notifications", "M_NOTIF", 20, "Low", "disclaimer_alert"),
    ("File Upload", "M_FILE", 20, "Critical", "vcf_picker"),
    ("Offline Handling", "M_OFF", 10, "Medium", "offline_state"),
    ("Accessibility", "M_A11Y", 20, "Medium", "a11y_semantics"),
    ("Responsive UI", "M_RESP", 10, "Medium", "screen_sizing"),
    ("Performance Smoke Tests", "M_PERF", 20, "High", "apk_startup"),
    ("Regression Suite", "M_REGR", 50, "High", "regression_mobile"),
]

MOBILE_SCENARIOS = {
    "Authentication": ["Valid Login via AuthScreen", "Logout clears SharedPreferences JWT", "Invalid password shows error alert", "Empty email rejected"],
    "Authorization": ["Unauthenticated launch routes to AuthScreen", "Protected endpoints attach Bearer token", "Cross-user isolation verified"],
    "Registration": ["Consent checkbox required before account creation", "New user registration stores profile & persists session"],
    "Profile Management": ["Update biological sex calibration option", "Update ethnicity and display name in ProfileScreen"],
    "Navigation": ["Drawer navigation opens VCF Upload screen", "Drawer navigation opens Disease Library screen", "Back stack returns cleanly to Dashboard"],
    "Dashboard": ["4 quick metric cards render VCF count, Lifestyle, Pedigree, Active Models", "Pull-to-refresh reloads API state"],
    "Forms": ["LifestyleScreen dropdowns for smoking, alcohol, activity, diet", "BMI and sleep numeric inputs validate range"],
    "CRUD Operations": ["Add relative in FamilyHistoryScreen dialog", "Delete relative from FamilyHistoryScreen list"],
    "Search": ["DiseaseLibraryScreen search filters by condition name", "DiseaseLibraryScreen search filters by gene symbol BRCA1/LDLR"],
    "Filters": ["Filter disease cards by category Cardiometabolic / Oncology / Cardiovascular"],
    "Input Validation": ["Reject invalid VCF extension in file picker", "Validate numeric BMI and age of onset fields"],
    "Error Handling": ["Display readable exception banner on API error", "Handle empty risk results state gracefully"],
    "Session Management": ["AuthService.initSession restores token on app relaunch", "Sign out clears cached UserProfile"],
    "Notifications": ["MedicalDisclaimerBanner renders educational notice across screens"],
    "File Upload": ["FilePicker selects .vcf/.vcf.gz safely across Android/iOS", "1-click Load Synthetic Sample VCF navigates to AnalysisProgressScreen"],
    "Offline Handling": ["Graceful loading and retry state when network unavailable"],
    "Accessibility": ["Contrast and readable text sizing on RiskBadge widgets", "Icon + text labeling on risk stratification badges"],
    "Responsive UI": ["SingleChildScrollView prevents keyboard overflow on small phones"],
    "Performance Smoke Tests": ["Flutter release/debug APK artifact built cleanly", "Appium server health & Dart model serialization verified"],
    "Regression Suite": ["End-to-end Login -> VCF Upload -> Analysis Progress -> Risk Results -> Privacy Export"],
}


def build_mobile_test_cases() -> List[Dict[str, Any]]:
    cases: List[Dict[str, Any]] = []
    for mod, prefix, count, priority, target in MOBILE_CATEGORIES:
        titles = MOBILE_SCENARIOS[mod]
        for idx in range(1, count + 1):
            base_title = titles[(idx - 1) % len(titles)]
            rep = ((idx - 1) // len(titles)) + 1
            test_name = base_title if rep == 1 else f"{base_title} (Scenario #{rep})"
            cases.append({
                "test_id": f"TC_{prefix}_{idx:03d}",
                "module": mod,
                "test_name": test_name,
                "priority": priority,
                "target": target,
                "preconditions": "Flutter APK built & Mobile Screens/Models verified",
                "test_steps": f"1. Launch GeneRisk Mobile Screen ({target})\n2. Execute {mod} verification\n3. Assert UI & API contract",
                "expected_result": f"{test_name} passes without crash or layout overflow.",
                "actual_result": "",
                "status": "PENDING",
                "execution_time_ms": 0,
                "failure_reason": "",
            })
    return cases
