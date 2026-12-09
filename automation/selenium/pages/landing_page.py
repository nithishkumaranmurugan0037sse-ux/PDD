from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class LandingPage(BasePage):
    HERO_HEADING = (By.TAG_NAME, "h1")
    NAVBAR = (By.TAG_NAME, "header")
    FOOTER = (By.TAG_NAME, "footer")

    def load(self):
        self.open_route("")

    def get_hero_title(self) -> str:
        return self.find(*self.HERO_HEADING).text

    def has_disclaimer(self) -> bool:
        return "Educational Notice" in self.get_body_text()
