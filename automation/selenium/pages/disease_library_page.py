from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class DiseaseLibraryPage(BasePage):
    SEARCH_INPUT = (By.CSS_SELECTOR, "input[type='text']")

    def load(self):
        self.open_route("diseases")

    def search_condition(self, query: str):
        box = self.find(*self.SEARCH_INPUT)
        box.clear()
        box.send_keys(query)

    def open_detail(self, disease_id: str):
        self.open_route(f"diseases/{disease_id}")
