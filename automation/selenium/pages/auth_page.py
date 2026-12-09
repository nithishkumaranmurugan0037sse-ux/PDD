from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class AuthPage(BasePage):
    EMAIL_INPUT = (By.CSS_SELECTOR, "input[type='email']")
    PASSWORD_INPUTS = (By.CSS_SELECTOR, "input[type='password']")
    SUBMIT_BTN = (By.CSS_SELECTOR, "button[type='submit']")

    def register_user(self, email: str, password: str, full_name: str = "QA Test User", display_name: str = "QATester"):
        self.open_route("register")
        self.find(*self.EMAIL_INPUT).send_keys(email)
        text_inputs = self.driver.find_elements(By.CSS_SELECTOR, "input[type='text']")
        if len(text_inputs) >= 1:
            text_inputs[0].send_keys(full_name)
        if len(text_inputs) >= 2:
            text_inputs[1].send_keys(display_name)
        pw_inputs = self.driver.find_elements(*self.PASSWORD_INPUTS)
        for pw in pw_inputs:
            pw.send_keys(password)
        self.find_clickable(*self.SUBMIT_BTN).click()

    def login_user(self, email: str, password: str):
        self.open_route("login")
        self.find(*self.EMAIL_INPUT).send_keys(email)
        pw = self.find(By.CSS_SELECTOR, "input[type='password']")
        pw.send_keys(password)
        self.find_clickable(*self.SUBMIT_BTN).click()
