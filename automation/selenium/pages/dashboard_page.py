from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class DashboardPage(BasePage):
    HEADING = (By.TAG_NAME, "h1")

    def load(self):
        self.open_route("dashboard")

    def is_loaded(self) -> bool:
        return "Welcome back" in self.get_body_text()
