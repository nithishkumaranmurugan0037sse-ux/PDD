from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class FormsPage(BasePage):
    def load_lifestyle(self):
        self.open_route("lifestyle")

    def save_lifestyle(self):
        self.safe_click(By.CSS_SELECTOR, "button[type='submit']")

    def load_family_history(self):
        self.open_route("family-history")

    def load_profile(self):
        self.open_route("profile")
