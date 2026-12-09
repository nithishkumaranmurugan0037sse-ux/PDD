import os
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from automation.selenium.config.settings import BASE_URL, EXPLICIT_WAIT_SEC, SCREENSHOTS_DIR


class BasePage:
    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(driver, EXPLICIT_WAIT_SEC)

    def open_route(self, hash_route: str = ""):
        clean = hash_route.lstrip("/")
        url = f"{BASE_URL}#/{clean}" if clean else BASE_URL
        self.driver.get(url)
        self.wait.until(lambda d: d.execute_script("return document.readyState") == "complete")

    def find(self, by: By, selector: str):
        return self.wait.until(EC.presence_of_element_located((by, selector)))

    def find_clickable(self, by: By, selector: str):
        return self.wait.until(EC.element_to_be_clickable((by, selector)))

    def safe_click(self, by: By, selector: str):
        el = self.find_clickable(by, selector)
        self.driver.execute_script(
            "arguments[0].scrollIntoView({block: 'center', inline: 'nearest'});", el
        )
        try:
            el.click()
        except Exception:
            self.driver.execute_script("arguments[0].click();", el)

    def capture_screenshot(self, filename: str) -> str:
        path = os.path.join(SCREENSHOTS_DIR, filename)
        self.driver.save_screenshot(path)
        return path

    def get_body_text(self) -> str:
        return self.find(By.TAG_NAME, "body").text

    def get_console_errors(self):
        try:
            logs = self.driver.get_log("browser")
            return [l for l in logs if l.get("level") == "SEVERE"]
        except Exception:
            return []
