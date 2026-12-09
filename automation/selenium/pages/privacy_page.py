from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class PrivacyPage(BasePage):
    def load(self):
        self.open_route("privacy")

    def has_export_and_delete_controls(self) -> bool:
        body = self.get_body_text()
        return "Export Data Archive" in body and "Request Permanent Account Deletion" in body
